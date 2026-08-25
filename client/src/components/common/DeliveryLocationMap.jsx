import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Compass, Check, ExternalLink, Search, AlertCircle, Info } from 'lucide-react';

// Dark Cyberpunk theme styling for Google Maps matching PC Tech aesthetics
const GOOGLE_MAP_DARK_STYLES = [
  { elementType: 'geometry', stylers: [{ color: '#0b1120' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1120' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#38bdf8' }]
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#64748b' }]
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#0f172a' }]
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#06b6d4' }]
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#1e293b' }]
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#0f172a' }]
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#cbd5e1' }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#0284c7' }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#0369a1' }]
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#e0f2fe' }]
  },
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#1e293b' }]
  },
  {
    featureType: 'transit.station',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#38bdf8' }]
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#030712' }]
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#38bdf8' }]
  },
  {
    featureType: 'water',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#030712' }]
  }
];

// Helper to asynchronously load Google Maps Script with Places and Geometry libraries
let googleMapsPromise = null;
function loadGoogleMapsScript(apiKey) {
  if (window.google && window.google.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    if (!apiKey) {
      reject(new Error('NO_API_KEY'));
      return;
    }

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google.maps));
      existingScript.addEventListener('error', () => reject(new Error('FAILED_TO_LOAD_MAPS')));
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google && window.google.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('GOOGLE_MAPS_NOT_AVAILABLE'));
      }
    };

    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error('FAILED_TO_LOAD_MAPS'));
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

export default function DeliveryLocationMap({
  latitude = 12.9716,
  longitude = 77.5946,
  pinCode = '560038',
  address = '',
  isInteractive = true,
  onLocationSelect = null,
  height = '320px'
}) {
  const mapContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const autocompleteRef = useRef(null);
  const geocoderRef = useRef(null);

  const [currentLat, setCurrentLat] = useState(parseFloat(latitude) || 12.9716);
  const [currentLng, setCurrentLng] = useState(parseFloat(longitude) || 77.5946);
  const [currentAddress, setCurrentAddress] = useState(address || '');
  const [currentPinCode, setCurrentPinCode] = useState(pinCode || '560038');
  const [isLocating, setIsLocating] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(null);

  // Obtain API Key from Vite env
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  // Reverse geocode helper to extract formatted address, city, district, state, PIN code
  const reverseGeocode = (lat, lng) => {
    if (!geocoderRef.current) return;
    geocoderRef.current.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const place = results[0];
        const formatted = place.formatted_address || '';
        let extractedPin = currentPinCode;
        let extractedCity = '';
        let extractedDistrict = '';
        let extractedState = '';
        let extractedCountry = 'India';

        place.address_components.forEach((comp) => {
          if (comp.types.includes('postal_code')) extractedPin = comp.long_name;
          if (comp.types.includes('locality')) extractedCity = comp.long_name;
          if (comp.types.includes('administrative_area_level_2')) extractedDistrict = comp.long_name;
          if (comp.types.includes('administrative_area_level_1')) extractedState = comp.long_name;
          if (comp.types.includes('country')) extractedCountry = comp.long_name;
        });

        setCurrentAddress(formatted);
        if (extractedPin) setCurrentPinCode(extractedPin);

        if (onLocationSelect) {
          onLocationSelect({
            latitude: lat,
            longitude: lng,
            address: formatted,
            city: extractedCity,
            district: extractedDistrict,
            state: extractedState,
            country: extractedCountry,
            pinCode: extractedPin,
            confirmed: false
          });
        }
      }
    });
  };

  // Initialize Google Maps
  useEffect(() => {
    let isMounted = true;

    loadGoogleMapsScript(apiKey)
      .then((maps) => {
        if (!isMounted || !mapContainerRef.current) return;

        geocoderRef.current = new maps.Geocoder();

        const initialCenter = {
          lat: parseFloat(latitude) || 12.9716,
          lng: parseFloat(longitude) || 77.5946
        };

        // Create Map instance
        const map = new maps.Map(mapContainerRef.current, {
          center: initialCenter,
          zoom: 15,
          styles: GOOGLE_MAP_DARK_STYLES,
          disableDefaultUI: !isInteractive,
          zoomControl: isInteractive,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: isInteractive,
          gestureHandling: isInteractive ? 'auto' : 'none'
        });

        mapInstanceRef.current = map;

        // Custom Neon Pin Marker
        const marker = new maps.Marker({
          position: initialCenter,
          map: map,
          draggable: isInteractive,
          animation: maps.Animation.DROP,
          title: 'Delivery Pinpoint Location'
        });

        markerInstanceRef.current = marker;

        if (isInteractive) {
          // Marker drag end event
          marker.addListener('dragend', (e) => {
            const newLat = parseFloat(e.latLng.lat().toFixed(6));
            const newLng = parseFloat(e.latLng.lng().toFixed(6));
            setCurrentLat(newLat);
            setCurrentLng(newLng);
            setHasConfirmed(false);
            reverseGeocode(newLat, newLng);
          });

          // Map click to reposition marker
          map.addListener('click', (e) => {
            const newLat = parseFloat(e.latLng.lat().toFixed(6));
            const newLng = parseFloat(e.latLng.lng().toFixed(6));
            marker.setPosition(e.latLng);
            setCurrentLat(newLat);
            setCurrentLng(newLng);
            setHasConfirmed(false);
            reverseGeocode(newLat, newLng);
          });

          // Setup Places Autocomplete Search Box
          if (searchInputRef.current && maps.places) {
            const autocomplete = new maps.places.Autocomplete(searchInputRef.current, {
              types: ['geocode', 'establishment'],
              componentRestrictions: { country: 'in' }
            });

            autocomplete.bindTo('bounds', map);
            autocompleteRef.current = autocomplete;

            autocomplete.addListener('place_changed', () => {
              const place = autocomplete.getPlace();
              if (!place.geometry || !place.geometry.location) {
                return;
              }

              const newLat = parseFloat(place.geometry.location.lat().toFixed(6));
              const newLng = parseFloat(place.geometry.location.lng().toFixed(6));

              map.setCenter(place.geometry.location);
              map.setZoom(16);
              marker.setPosition(place.geometry.location);

              setCurrentLat(newLat);
              setCurrentLng(newLng);
              setHasConfirmed(false);

              let extractedPin = currentPinCode;
              let extractedCity = '';
              let extractedDistrict = '';
              let extractedState = '';
              let extractedCountry = 'India';

              if (place.address_components) {
                place.address_components.forEach((comp) => {
                  if (comp.types.includes('postal_code')) extractedPin = comp.long_name;
                  if (comp.types.includes('locality')) extractedCity = comp.long_name;
                  if (comp.types.includes('administrative_area_level_2')) extractedDistrict = comp.long_name;
                  if (comp.types.includes('administrative_area_level_1')) extractedState = comp.long_name;
                  if (comp.types.includes('country')) extractedCountry = comp.long_name;
                });
              }

              const formatted = place.formatted_address || place.name || '';
              setCurrentAddress(formatted);
              if (extractedPin) setCurrentPinCode(extractedPin);

              if (onLocationSelect) {
                onLocationSelect({
                  latitude: newLat,
                  longitude: newLng,
                  address: formatted,
                  city: extractedCity,
                  district: extractedDistrict,
                  state: extractedState,
                  country: extractedCountry,
                  pinCode: extractedPin,
                  confirmed: false
                });
              }
            });
          }
        }

        setMapLoaded(true);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Google Maps Load Status:', err.message);
        setMapError(err.message);
        setMapLoaded(false);
      });

    return () => {
      isMounted = false;
    };
  }, [apiKey, isInteractive]);

  // Sync external coordinates when props change
  useEffect(() => {
    if (latitude && longitude && mapInstanceRef.current && markerInstanceRef.current) {
      const latNum = parseFloat(latitude);
      const lngNum = parseFloat(longitude);
      if (!isNaN(latNum) && !isNaN(lngNum)) {
        const newPos = { lat: latNum, lng: lngNum };
        markerInstanceRef.current.setPosition(newPos);
        mapInstanceRef.current.panTo(newPos);
        setCurrentLat(latNum);
        setCurrentLng(lngNum);
      }
    }
  }, [latitude, longitude]);

  // "Use My Location" via HTML5 Geolocation + Google Maps Geocoder
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = parseFloat(position.coords.latitude.toFixed(6));
        const lng = parseFloat(position.coords.longitude.toFixed(6));
        setCurrentLat(lat);
        setCurrentLng(lng);
        setIsLocating(false);
        setHasConfirmed(false);

        if (mapInstanceRef.current && markerInstanceRef.current) {
          const newPos = new window.google.maps.LatLng(lat, lng);
          markerInstanceRef.current.setPosition(newPos);
          mapInstanceRef.current.panTo(newPos);
          mapInstanceRef.current.setZoom(16);
        }

        reverseGeocode(lat, lng);
      },
      (error) => {
        console.warn('Geolocation error:', error.message);
        setIsLocating(false);
        alert('Could not detect device GPS location. Please ensure location permissions are enabled.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleConfirmLocation = () => {
    setHasConfirmed(true);
    if (onLocationSelect) {
      onLocationSelect({
        latitude: currentLat,
        longitude: currentLng,
        address: currentAddress,
        pinCode: currentPinCode,
        confirmed: true
      });
    }
  };

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-cyan-500/30 bg-slate-950/95 shadow-xl relative group font-sans">
      
      {/* Map Header Controls */}
      <div className="px-4 py-2.5 bg-slate-900/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-cyan-400 animate-bounce" />
          <span className="font-bold text-white uppercase tracking-wider font-mono text-[11px]">
            Delivery Location Map
          </span>
          <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
            OFFICIAL GOOGLE MAPS
          </span>
        </div>

        <div className="flex items-center space-x-2 font-mono text-[10px]">
          <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
            PIN: {currentPinCode || '560038'}
          </span>
          <span className="text-slate-400 hidden sm:inline">
            {currentLat.toFixed(4)}° N, {currentLng.toFixed(4)}° E
          </span>
        </div>
      </div>

      {/* Google Maps Places Autocomplete Search Box (When Interactive) */}
      {isInteractive && (
        <div className="p-3 bg-slate-900/90 border-b border-white/5 relative z-10">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-cyan-400 absolute left-3 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search delivery location (e.g. Indiranagar, Bengaluru or street address)..."
              className="w-full pl-9 pr-24 py-2 rounded-xl glass-input text-xs text-white placeholder:text-slate-500 border border-cyan-500/30 focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              className="absolute right-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold flex items-center space-x-1 transition-all"
              title="Locate via device GPS"
            >
              <Navigation className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Locating...' : 'Use My Location'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Real Google Map Container */}
      <div className="relative w-full" style={{ height }}>
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Fallback / Setup Alert if API Key is not set or network blocked */}
        {!mapLoaded && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center z-20 space-y-3">
            {mapError === 'NO_API_KEY' ? (
              <div className="max-w-md space-y-2">
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto border border-cyan-500/40">
                  <MapPin className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Google Maps Ready to Connect</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Add your Google Maps API key in <code className="text-cyan-300 font-mono bg-slate-900 px-1.5 py-0.5 rounded">client/.env</code> as <code className="text-cyan-300 font-mono bg-slate-900 px-1.5 py-0.5 rounded">VITE_GOOGLE_MAPS_API_KEY</code> to enable live Google Maps satellite & road tiles.
                </p>
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 text-[11px] font-mono text-slate-300 flex items-center justify-center space-x-2">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Lat: {currentLat.toFixed(4)} | Lng: {currentLng.toFixed(4)} | PIN: {currentPinCode}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-400 font-mono">Loading official Google Maps instance...</p>
              </div>
            )}
          </div>
        )}

        {/* Floating Quick Action Overlay */}
        <div className="absolute bottom-2 right-2 flex items-center space-x-1.5 z-20">
          <a
            href={`https://www.google.com/maps?q=${currentLat},${currentLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-lg bg-slate-900/95 hover:bg-cyan-500/20 text-slate-200 hover:text-white border border-white/10 text-[10px] flex items-center space-x-1 shadow-lg transition-all"
            title="Open in Google Maps"
          >
            <ExternalLink className="w-3 h-3 text-cyan-400" />
            <span className="font-mono">Open in Google Maps</span>
          </a>
        </div>
      </div>

      {/* Bottom Confirmation Bar */}
      {isInteractive && (
        <div className="px-4 py-3 bg-slate-900/95 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            {hasConfirmed ? (
              <div className="text-emerald-400 font-bold text-xs flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>✓ Delivery location confirmed</span>
              </div>
            ) : (
              <p className="text-[11px] text-slate-300 font-medium">
                Drag the marker or click the map to position the delivery pin at your exact doorstep.
              </p>
            )}
            <div className="text-[10px] font-mono text-slate-400 flex flex-wrap items-center gap-x-3">
              <span>Latitude: <b className="text-white">{currentLat.toFixed(6)}</b></span>
              <span>Longitude: <b className="text-white">{currentLng.toFixed(6)}</b></span>
              <span>PIN Code: <b className="text-cyan-300">{currentPinCode}</b></span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmLocation}
            className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center space-x-1.5 shadow-md ${
              hasConfirmed
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-glow'
                : 'bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 text-white shadow-glow-cyan hover:scale-105'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{hasConfirmed ? 'Location Confirmed' : 'Confirm Location'}</span>
          </button>
        </div>
      )}

    </div>
  );
}

