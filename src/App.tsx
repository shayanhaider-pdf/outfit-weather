import { useState } from 'react'
import { Layout } from './components/Layout'
import { WardrobePanel } from './components/EditorialWardrobe'
import { WeatherDisplay } from './components/WeatherDisplay'
import { DevTests } from './components/DevTests'
import { InstallButton } from './components/InstallButton'
import { CitySearch } from './components/CitySearch'
import { BackgroundGradient } from './components/ui/background-gradient'
import { useGeolocation, saveLocation, loadStoredLocation } from './hooks/useGeolocation'
import { useAdaptiveTextColors } from './hooks/useAdaptiveTextColors'
import { useWeatherGradient } from './hooks/useWeatherGradient'
import { useWeather } from './hooks/useWeather'
import { useOutfit, type OutfitRecommendation } from './hooks/useOutfit'
import { useAIOutfit } from './hooks/useAIOutfit'
import { usePwaInstall } from './hooks/usePwaInstall'
import { useLocationName } from './hooks/useLocationName'
import { useDarkMode } from './hooks/useDarkMode'
import { useSettingsContext } from './contexts/SettingsContext'

/**
 * Location permission prompt screen component
 * Shown before requesting geolocation to explain why location is needed
 */
function LocationPermissionPrompt({ onAllow, textColors }: { onAllow: () => void; textColors: ReturnType<typeof useAdaptiveTextColors>['classes'] }) {
  return (
    <section aria-labelledby="permission-title" className="flex flex-col items-center justify-center py-16 space-y-6 px-4">
      <div className="text-6xl" role="img" aria-label="Location icon">📍</div>
      <div className="text-center max-w-md">
        <h2 id="permission-title" className={`text-xl font-semibold ${textColors.primary} mb-3`}>
          Enable Location Access
        </h2>
        <p className={`${textColors.secondary} mb-2`}>
          OutFitWeather needs your location to show accurate weather and outfit recommendations for your area.
        </p>
        <p className={`text-sm ${textColors.muted} mb-6`}>
          Your location is only used to fetch weather data and is never stored or shared.
        </p>
        <button
          onClick={onAllow}
          className="w-full px-6 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 active:bg-blue-700 transition-colors font-medium text-lg"
          type="button"
        >
          Allow Location Access
        </button>
      </div>
    </section>
  )
}

/**
 * Location permission denied screen component
 * Shown when user denies location access
 */
function LocationPermissionDenied({
  onRetry,
  onManualLocation,
  textColors
}: {
  onRetry: () => void
  onManualLocation: () => void
  textColors: ReturnType<typeof useAdaptiveTextColors>['classes']
}) {
  return (
    <section role="alert" aria-labelledby="permission-denied-title" className="flex flex-col items-center justify-center py-16 space-y-6 px-4">
      <div className="text-6xl" role="img" aria-label="Location icon">📍</div>
      <div className="text-center max-w-md">
        <h2 id="permission-denied-title" className={`text-xl font-semibold ${textColors.primary} mb-3`}>
          We need your location
        </h2>
        <p className={`${textColors.secondary} mb-2`}>
          OutFitWeather uses your location to show accurate weather and outfit recommendations.
        </p>
        <p className={`text-sm ${textColors.muted} mb-6`}>
          Your location is only used to fetch weather data and is never stored or shared.
        </p>
        <div className="space-y-3">
          <button
            onClick={onRetry}
            className="w-full px-6 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 active:bg-blue-700 transition-colors font-medium text-lg"
            type="button"
          >
            Try Again
          </button>
          <button
            onClick={onManualLocation}
            className="w-full px-6 py-4 bg-white text-gray-900 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors font-medium text-lg border border-gray-300"
            type="button"
          >
            Enter Location Manually
          </button>
          <p className={`text-xs ${textColors.muted}`}>
            To enable location: Open your browser settings and allow location access for this site.
          </p>
        </div>
      </div>
    </section>
  )
}

/**
 * Loading screen shown while fetching location
 */
function LocationLoading({ textColors }: { textColors: ReturnType<typeof useAdaptiveTextColors>['classes'] }) {
  return (
    <section aria-live="polite" aria-busy="true" aria-label="Finding your location" className="flex flex-col items-center justify-center py-16 space-y-4">
      <div className="text-6xl animate-pulse" role="img" aria-label="Loading location">📍</div>
      <p className={`${textColors.secondary} text-lg`}>Finding your location...</p>
    </section>
  )
}

/**
 * Location timeout error screen component
 * Shown when GPS location request times out (10 seconds)
 */
export function LocationTimeout({ onRetry, textColors }: { onRetry: () => void; textColors: ReturnType<typeof useAdaptiveTextColors>['classes'] }) {
  return (
    <section role="alert" aria-labelledby="timeout-title" className="flex flex-col items-center justify-center py-16 space-y-6 px-4">
      <div className="text-6xl" role="img" aria-label="Clock icon">⏱️</div>
      <div className="text-center max-w-md">
        <h2 id="timeout-title" className={`text-xl font-semibold ${textColors.primary} mb-3`}>
          Taking longer than expected
        </h2>
        <p className={`${textColors.secondary} mb-2`}>
          We couldn't find your location within 10 seconds.
        </p>
        <p className={`text-sm ${textColors.muted} mb-6`}>
          This can happen if GPS signal is weak or you're indoors. Try moving near a window or going outside.
        </p>
        <div className="space-y-3">
          <button
            onClick={onRetry}
            className="w-full px-6 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 active:bg-blue-700 transition-colors font-medium text-lg"
            type="button"
          >
            Try Again
          </button>
        </div>
      </div>
    </section>
  )
}


function App() {
  const { position, error: locationError, loading: locationLoading, requestLocation, permissionShown, grantPermission } = useGeolocation()
  const { isInstallable, promptInstall, dismissInstall } = usePwaInstall()
  const { themePreference } = useSettingsContext()
  const { isDarkMode } = useDarkMode(themePreference) // Feature #56: Detect system dark mode preference
  // Manual location entry state (with optional cityName for display)
  // Initialize from localStorage if there's a stored city name (from city search)
  const [manualLocation, setManualLocation] = useState<{ latitude: number; longitude: number; cityName?: string } | null>(() => {
    const stored = loadStoredLocation()
    if (stored?.cityName) {
      return {
        latitude: stored.latitude,
        longitude: stored.longitude,
        cityName: stored.cityName
      }
    }
    return null
  })
  const [showManualEntry, setShowManualEntry] = useState(false)
  const [weatherForBackground, setWeatherForBackground] = useState<{
    temperature: number
    weatherCode: number
    isDay: number
  } | null>(null)
  // Active day index for drawer (0 = today, 1 = tomorrow, 2-6 = future days)
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0)

  // Handlers for manual location (used in LocationPermissionDenied and CitySearch)
  const handleManualLocationClick = () => setShowManualEntry(true)
  const handleManualLocationSubmit = (lat: number, lon: number, cityName?: string) => {
    // Save to localStorage for persistence across sessions (24hr TTL)
    saveLocation({ latitude: lat, longitude: lon }, cityName)
    setManualLocation({ latitude: lat, longitude: lon, cityName })
    setShowManualEntry(false)
  }

  // Fetch weather for background when we have position (GPS or manual)
  const currentPosition = position || manualLocation
  const { weather: bgWeather } = useWeather(
    currentPosition?.latitude,
    currentPosition?.longitude
  )

  // Fetch location name using reverse geocoding (Feature #10)
  // If manual location has cityName, use it directly; otherwise fetch via API
  const { locationName } = useLocationName(
    currentPosition?.latitude,
    currentPosition?.longitude,
    manualLocation?.cityName
  )

  // Generate outfit recommendations based on weather (static fallback)
  const { outfits: staticOutfits } = useOutfit(bgWeather)

  // Get AI-powered outfit recommendation for the active day in drawer
  const { aiResponse, loading: aiLoading } = useAIOutfit(bgWeather, activeDayIndex)

  // Build day outfits array for drawer, merging AI response for active day
  const dayOutfits: (OutfitRecommendation | null)[] = staticOutfits.days.map((outfit, index) => {
    if (!outfit) return null

    // Override the active day's outfit with AI response if available
    if (aiResponse && index === activeDayIndex) {
      return {
        ...outfit,
        emojis: aiResponse.emojis,
        oneLiner: aiResponse.oneLiner
      }
    }

    return outfit
  })

  // Now outfit for main page - also try AI if we're looking at current time
  const nowOutfit = staticOutfits.now

  // Log AI status for debugging (only in development)
  if (import.meta.env.DEV && bgWeather) {
    if (aiLoading) {
      console.log('[App] AI recommendation loading for day:', activeDayIndex)
    } else if (aiResponse) {
      console.log('[App] Using AI recommendation for day:', activeDayIndex)
    }
  }

  // Update background weather data when available
  if (bgWeather && !weatherForBackground) {
    setWeatherForBackground({
      temperature: bgWeather.temperature,
      weatherCode: bgWeather.weatherCode,
      isDay: bgWeather.isDay,
    })
  }

  // Compute adaptive gradient colors for background
  const gradientColors = useWeatherGradient(
    weatherForBackground?.temperature ?? null,
    weatherForBackground?.weatherCode ?? null,
    weatherForBackground?.isDay ?? null,
    'F',
    isDarkMode // Feature #56: Pass system dark mode preference
  )

  // Compute adaptive text colors for WCAG AA compliance
  const { classes: textColors } = useAdaptiveTextColors(
    weatherForBackground?.temperature ?? null,
    weatherForBackground?.weatherCode ?? null,
    weatherForBackground?.isDay ?? null,
    'F',
    isDarkMode // Feature #56: Pass system dark mode preference
  )

  // Show city search form (replaces manual lat/lon entry)
  if (showManualEntry) {
    return (
      <BackgroundGradient {...gradientColors}>
        <Layout>
          <CitySearch
            onSubmit={handleManualLocationSubmit}
            onCancel={() => setShowManualEntry(false)}
            textColors={textColors}
          />
          <DevTests />
        </Layout>
      </BackgroundGradient>
    )
  }

  // Show permission prompt before requesting location
  if (permissionShown) {
    return (
      <BackgroundGradient {...gradientColors}>
        <Layout>
          <LocationPermissionPrompt onAllow={grantPermission} textColors={textColors} />
          <DevTests />
        </Layout>
      </BackgroundGradient>
    )
  }

  // Handle location loading state
  if (locationLoading) {
    return (
      <BackgroundGradient {...gradientColors}>
        <Layout>
          <LocationLoading textColors={textColors} />
          <DevTests />
        </Layout>
        <InstallButton isInstallable={isInstallable} onInstall={promptInstall} onDismiss={dismissInstall} />
      </BackgroundGradient>
    )
  }

  // Handle location error state - show appropriate error screen based on error code
  if (locationError) {
    // Error code 3 = timeout, show timeout-specific screen
    if (locationError.code === 3) {
      return (
        <BackgroundGradient {...gradientColors}>
          <Layout>
            <LocationTimeout onRetry={requestLocation} textColors={textColors} />
            <DevTests />
          </Layout>
          <InstallButton isInstallable={isInstallable} onInstall={promptInstall} onDismiss={dismissInstall} />
        </BackgroundGradient>
      )
    }

    // Error code 1 = permission denied, show permission-specific screen
    // Error code 2 = position unavailable, show generic error screen
    return (
      <BackgroundGradient {...gradientColors}>
        <Layout>
          <LocationPermissionDenied
            onRetry={requestLocation}
            onManualLocation={handleManualLocationClick}
            textColors={textColors}
          />
          <DevTests />
        </Layout>
        <InstallButton isInstallable={isInstallable} onInstall={promptInstall} onDismiss={dismissInstall} />
      </BackgroundGradient>
    )
  }

  // If we have position (GPS or manual), show weather
  const positionForDisplay = position || manualLocation
  if (positionForDisplay) {
    return (
      <BackgroundGradient {...gradientColors}>
        <Layout
          dayOutfits={dayOutfits}
          temperature={bgWeather?.temperature}
          weatherCode={bgWeather?.weatherCode}
          isDay={bgWeather?.isDay}
          activeDayIndex={activeDayIndex}
          onDayChange={setActiveDayIndex}
        >
          <div className="py-8 space-y-8">
            {/* Main weather display with Now outfit */}
            <WeatherDisplay
              lat={positionForDisplay.latitude}
              lon={positionForDisplay.longitude}
              locationName={locationName ?? undefined}
              nowOutfit={nowOutfit}
              weather={bgWeather ?? undefined}
            />

            <WardrobePanel />

            {/* Development tests only - removed from production build */}
            <DevTests />
          </div>
        </Layout>
        <InstallButton isInstallable={isInstallable} onInstall={promptInstall} onDismiss={dismissInstall} />
      </BackgroundGradient>
    )
  }

  // Fallback: should not reach here
  return null
}

export default App
