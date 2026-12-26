/* Run: node verify-ranking.cjs (from any directory). Uses archived V4 and V6 HTML. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(version) {
  const html = fs.readFileSync(path.join(__dirname, `outfit-weather-lab-${version}.html`), 'utf8');
  const js = html.split('<script>')[1].split('</script>')[0]
    .replace(/const assets=.*?; const controls/, 'const assets={}; const controls');
  // Run the solver and data only, not the DOM renderer or embedded images.
  const end = js.includes('const arrangements=') ? js.indexOf('const arrangements=') : js.indexOf('function render()');
  return vm.runInNewContext(js.slice(0, end) + '\n({solve,wardrobe,presets});');
}

const v4=load('v4'), v6=load('v6');
const cases=Array.from(v6.presets, ([name,temp,feel,wind,gust,rain,intensity]) =>
  ({name,temp,feel,wind,gust,rain,intensity,cold:true,few:true,exposure:0,bias:0}));
for (let i=0;i<80;i++) {
  cases.push({name:'grid '+i,feel:-20+i%45,temp:-15+i%40,wind:i%40,gust:i%50,
    rain:(i*17)%101,intensity:i%3,cold:i%2===0,few:i%3===0,exposure:i%2,bias:0});
}

function verify(c) {
  const a=v4.solve(c), b=v6.solve(c);
  assert.equal(a.valid,b.valid,c.name);
  assert.equal(b.matches.length,b.valid,c.name);
  assert.equal(a.score,b.matches[0]?.score??null,c.name);
  assert.equal(Array.from(a.items,g=>g.id).join(','),Array.from(b.matches[0]?.items??[],g=>g.id).join(','),c.name);
  assert.ok(b.matches.every((x,i,arr)=>i===0||arr[i-1].score<=x.score),c.name);
  return b;
}

cases.forEach((c,i)=>{
  const result=verify(c);
  if(i<6) console.log(c.name, result.valid, 'valid outfits');
});
for (const id of ['raincoat','parka','wind','puffer']) {
  v4.wardrobe.find(g=>g.id===id).available=false;
  v6.wardrobe.find(g=>g.id===id).available=false;
}
const noMatch=verify({...cases[3],name:'Wet & windy, four outerwear items disabled'});
assert.equal(noMatch.valid,0);
console.log('PASS: 87 cases; rankings non-decreasing by penalty, V4 winner preserved, no-match handled.');
