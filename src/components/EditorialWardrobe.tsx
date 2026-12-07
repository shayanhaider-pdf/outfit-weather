import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'

const categories = ['outerwear','knitwear','shirts','t-shirts','trousers','shorts','footwear','headwear','scarves','gloves-accessories'] as const
type Category = typeof categories[number]
const slots: Record<string, {category: Category; label: string}> = {
  '🧥':{category:'outerwear',label:'Coat or jacket'}, '🧶':{category:'knitwear',label:'Knitwear'},
  '👔':{category:'shirts',label:'Shirt'}, '👕':{category:'t-shirts',label:'T-shirt'},
  '👖':{category:'trousers',label:'Trousers'}, '🩳':{category:'shorts',label:'Shorts'},
  '🥾':{category:'footwear',label:'Boots'}, '👟':{category:'footwear',label:'Sneakers'},
  '👞':{category:'footwear',label:'Shoes'}, '🧢':{category:'headwear',label:'Cap'},
  '🎩':{category:'headwear',label:'Hat'}, '🧣':{category:'scarves',label:'Scarf'},
  '🧤':{category:'gloves-accessories',label:'Gloves'}, '☂':{category:'gloves-accessories',label:'Umbrella'},
  '🕶':{category:'gloves-accessories',label:'Sunglasses'}
}
interface Article { id:string; name:string; category:Category; slot:string; image:Blob; status:'source'|'approved'; createdAt:number }
const changed='outfit-weather-wardrobe-change'
function database():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('outfit-weather-editorial',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('articles',{keyPath:'id'})
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
async function readArticles():Promise<Article[]>{
  const db=await database()
  return new Promise((resolve,reject)=>{
    const req=db.transaction('articles').objectStore('articles').getAll()
    req.onsuccess=()=>{db.close();resolve(req.result as Article[])}
    req.onerror=()=>{db.close();reject(req.error)}
  })
}
async function writeArticle(article:Article|string):Promise<void>{
  const db=await database()
  await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction('articles','readwrite')
    if(typeof article==='string')tx.objectStore('articles').delete(article)
    else tx.objectStore('articles').put(article)
    tx.oncomplete=()=>{db.close();resolve()}
    tx.onerror=()=>{db.close();reject(tx.error)}
    tx.onabort=()=>{db.close();reject(tx.error)}
  })
  window.dispatchEvent(new Event(changed))
}
function useArticles(){
  const [articles,setArticles]=useState<Article[]>([])
  const [error,setError]=useState('')
  useEffect(()=>{
    let active=true
    const refresh=()=>void readArticles().then(a=>{if(active){setArticles(a.sort((a,b)=>b.createdAt-a.createdAt));setError('')}}).catch(()=>{if(active)setError('Wardrobe storage is unavailable.')})
    refresh()
    window.addEventListener(changed,refresh)
    return()=>{active=false;window.removeEventListener(changed,refresh)}
  },[])
  return {articles,error}
}
function GarmentImage({article,className}:{article:Article;className:string}){
  const [url,setUrl]=useState('')
  useEffect(()=>{
    const next=URL.createObjectURL(article.image)
    setUrl(next)
    return()=>URL.revokeObjectURL(next)
  },[article.image])
  return url?<img src={url} alt={article.name} className={className} style={{objectFit:'contain',background:'transparent'}}/>:null
}
async function validate(file:File,approved:boolean):Promise<Blob>{
  if(file.size>15*1024*1024)throw new Error('Maximum file size is 15 MB.')
  if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('Choose a PNG, JPEG or WebP image.')
  if(approved && file.type!=='image/png')throw new Error('Finished editorial assets must be transparent PNGs.')
  if(approved){
    const signature=new Uint8Array(await file.slice(0,8).arrayBuffer())
    if(![137,80,78,71,13,10,26,10].every((v,i)=>signature[i]===v))throw new Error('The file is not a valid PNG.')
  }
  const bitmap=await createImageBitmap(file)
  try{
    if(bitmap.width*bitmap.height>24_000_000)throw new Error('Image exceeds the 24 megapixel limit.')
    if(approved && Math.max(bitmap.width,bitmap.height)<1024)throw new Error('Finished asset must be at least 1024 px on its longest side.')
    const canvas=document.createElement('canvas')
    canvas.width=bitmap.width;canvas.height=bitmap.height
    const ctx=canvas.getContext('2d',{willReadFrequently:approved})
    if(!ctx)throw new Error('Image processing is unavailable.')
    ctx.drawImage(bitmap,0,0)
    if(approved){
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
      let clear=0,opaque=0
      for(let i=3;i<pixels.length;i+=4){if(pixels[i]<16)clear++;if(pixels[i]>200)opaque++}
      const count=canvas.width*canvas.height
      if(clear/count<0.01 || opaque/count<0.01)throw new Error('PNG must contain both visible artwork and genuine transparent background.')
      const alpha=(x:number,y:number)=>pixels[(y*canvas.width+x)*4+3]
      if([[0,0],[canvas.width-1,0],[0,canvas.height-1],[canvas.width-1,canvas.height-1]].some(([x,y])=>alpha(x,y)>16))throw new Error('Leave transparent padding around the cutout.')
    }
    return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not encode image.')),'image/png'))
  }finally{bitmap.close()}
}
export function WardrobePanel(){
  const {articles,error:storageError}=useArticles()
  const [category,setCategory]=useState<Category>('outerwear')
  const [slot,setSlot]=useState('🧥')
  const [approved,setApproved]=useState(true)
  const [name,setName]=useState('')
  const [confirmed,setConfirmed]=useState(false)
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  async function importFile(e:ChangeEvent<HTMLInputElement>){
    const file=e.target.files?.[0];e.target.value=''
    if(!file)return
    if(approved&&!confirmed){setMessage('Confirm one article and the editorial treatment before importing.');return}
    setBusy(true);setMessage('')
    try{
      const image=await validate(file,approved)
      await writeArticle({id:crypto.randomUUID(),name:name.trim()||file.name.replace(/\.[^.]+$/,''),category,slot,image,status:approved?'approved':'source',createdAt:Date.now()})
      setMessage(approved?'Editorial asset imported.':'Source saved locally. Generate a cutout using the style specification, then import the finished PNG.')
      setName('');setConfirmed(false)
    }catch(err){setMessage(err instanceof Error?err.message:'Could not import image.')}
    finally{setBusy(false)}
  }
  const slotOptions=Object.entries(slots).filter(([,s])=>s.category===category)
  return <section aria-label="Digital wardrobe" className="rounded-xl border border-current/20 p-4 space-y-3">
    <h2 className="font-semibold text-lg">Your wardrobe</h2>
    <p className="text-sm opacity-80">One garment per image. Keep the torn white paper edge and transparent outer background.</p>
    <div className="flex flex-wrap gap-3 text-sm">
      <label><input type="radio" checked={approved} onChange={()=>{setApproved(true);setConfirmed(false)}}/> Finished cutout</label>
      <label><input type="radio" checked={!approved} onChange={()=>{setApproved(false);setConfirmed(false)}}/> Original photo</label>
    </div>
    <label className="block text-sm">Article name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Brown leather jacket" className="block w-full border rounded p-2 bg-transparent"/></label>
    <label className="block text-sm">Category<select value={category} onChange={e=>{const c=e.target.value as Category;setCategory(c);setSlot(Object.keys(slots).find(k=>slots[k].category===c)||'')}} className="block w-full border rounded p-2 bg-transparent">{categories.map(c=><option className="text-black" key={c} value={c}>{c.replace(/-/g,' ')}</option>)}</select></label>
    <label className="block text-sm">Recommendation type<select value={slot} onChange={e=>setSlot(e.target.value)} className="block w-full border rounded p-2 bg-transparent"><option className="text-black" value="">Wardrobe only</option>{slotOptions.map(([k,s])=><option className="text-black" key={k} value={k}>{s.label}</option>)}</select></label>
    {approved&&<label className="block text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I confirm one complete article, accurate garment details and ripped-paper styling.</label>}
    <label className="block text-sm font-medium">{approved?'Import transparent PNG':'Save original photograph'}<input type="file" accept={approved?'image/png':'image/png,image/jpeg,image/webp'} disabled={busy||(approved&&!confirmed)} onChange={importFile} className="block w-full text-sm mt-1"/></label>
    {!approved&&<p className="text-xs opacity-80">AI transformation is not connected yet. Originals remain private on this device.</p>}
    <p role="status" className="text-sm">{busy?'Processing image…':message||storageError}</p>
    {articles.length>0&&<div className="grid grid-cols-2 gap-3">{articles.map(article=><div key={article.id} className="min-w-0 border rounded p-2"><GarmentImage article={article} className="w-full h-28"/><p className="text-sm truncate">{article.name}</p><p className="text-xs opacity-70">{article.status==='approved'?'Editorial cutout':'Source • pending'}</p><button type="button" className="text-xs underline mt-1" onClick={()=>void writeArticle(article.id).catch(()=>setMessage('Could not remove article.'))}>Remove {article.name}</button></div>)}</div>}
  </section>
}
// Position independent photographic cutouts around an implied body. Never draw a
// person beneath them or replace an approved raster asset with a vector garment.
// Coordinates are percentages of a portrait canvas; images retain their aspect ratio.
type Placement = { x:number; y:number; w:number; h:number; z:number; angle:number }
function editorialPlacement(key:string, hasOuter:boolean, hasKnitwear:boolean, extraIndex:number):Placement {
  const cat=slots[key]?.category
  if(cat==='trousers'||cat==='shorts') return {x:25,y:43,w:49,h:cat==='shorts'?31:49,z:2,angle:1.4}
  if(cat==='footwear') return {x:27,y:85,w:47,h:14,z:5,angle:-1.6}
  if(cat==='headwear') return {x:33,y:1,w:34,h:17,z:9,angle:-2}
  if(cat==='scarves') return {x:32,y:17,w:36,h:35,z:8,angle:2.5}
  if(cat==='outerwear') return {x:hasKnitwear?30:24,y:23,w:66,h:37,z:6,angle:2.5}
  if(cat==='knitwear') return {x:hasOuter?4:20,y:22,w:hasOuter?62:60,h:35,z:4,angle:-2.5}
  if(cat==='shirts'||cat==='t-shirts') return {x:hasOuter||hasKnitwear?4:18,y:19,w:hasOuter||hasKnitwear?58:64,h:37,z:3,angle:-3}
  if(key==='🧤') return {x:1,y:49,w:26,h:19,z:9,angle:-3}
  return {x:78-extraIndex%2*4,y:33+Math.floor(extraIndex/2)*15+extraIndex%2*14,w:22,h:16,z:9,angle:2}
}
export function EditorialOutfit({emojis}:{emojis:string}){
  const {articles}=useArticles()
  const tokens=Array.from(new Set(Array.from(emojis.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu),m=>m[0].replace(/\uFE0F/g,''))))
  const hasOuter=tokens.some(k=>slots[k]?.category==='outerwear')
  const hasKnitwear=tokens.some(k=>slots[k]?.category==='knitwear')
  const used=new Set<string>()
  let extras=0
  const pieces=tokens.map((key,i)=>{
    const article=articles.find(a=>a.status==='approved'&&a.slot===key&&!used.has(a.id))
    if(article)used.add(article.id)
    const extra=slots[key]?.category==='gloves-accessories'&&key!=='🧤'
    const p=editorialPlacement(key,hasOuter,hasKnitwear,extra?extras++:0)
    return {key,i,article,p,label:article?.name??slots[key]?.label??key}
  })
  if(!pieces.length)return null
  return <div className="mx-auto w-full max-w-[340px] text-sm">
    <div role="img" aria-label={pieces.map(p=>p.label+(p.article?'':' (suggested, no approved photo)')).join(', ')}
      className="relative mx-auto w-full isolate" style={{aspectRatio:'3 / 4',maxHeight:440}}>
      {pieces.map(({key,i,article,p,label})=><div key={i} aria-hidden="true"
        className="absolute flex items-center justify-center"
        style={{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%',zIndex:p.z,transform:'rotate('+p.angle+'deg)'}}>
        {article?<GarmentImage article={article} className="block h-full w-full object-contain drop-shadow-sm motion-safe:transition-transform motion-safe:hover:scale-[1.03]"/>
          :<div className="flex flex-col items-center justify-center gap-1 text-center">
            <span className="text-2xl sm:text-3xl leading-none">{key}</span>
            <span className="text-[10px] leading-tight">{label}</span>
          </div>}
      </div>)}
    </div>
    <p className="mt-1 text-xs opacity-70">{pieces.some(p=>!p.article)?'Icons indicate suggested items without an approved photo.':'Outfit assembled from your wardrobe.'}</p>
  </div>
}
