import L from 'leaflet';

/**
 * Validates geolocation accuracy to prevent some simple Mock Locations / Fake GPS.
 * Real GPS usually has accuracy < 30m. Network based might have 100-300m.
 * Very high accuracy (e.g. exactly 1.0 or 0.0) on some devices indicates mock.
 */
const validateLocation = (position) => {
  const { accuracy, latitude, longitude } = position.coords;
  
  if (!latitude || !longitude) throw new Error('Koordinat tidak valid.');
  
  // Fake GPS often sets a fixed accuracy (e.g., exactly 1, 5, or very high)
  if (accuracy <= 1.0 && typeof position.coords.altitude !== 'number') {
     console.warn('Kemungkinan Fake GPS terdeteksi (Accuracy terlalu sempurna tanpa Altitude).');
     // We log warning, but in strict mode we might throw Error
  }
  
  // Too inaccurate (Strict security)
  if (accuracy > 150) {
     throw new Error(`Sinyal GPS lemah (Akurasi: ${Math.round(accuracy)}m). Pindah ke ruang terbuka.`);
  }
  
  return position.coords;
};

export const getCurrentLocation = (options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }) => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Browser Anda tidak mendukung Geolocation.'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          const validCoords = validateLocation(position);
          resolve(validCoords);
        } catch (error) {
          reject(error);
        }
      },
      (error) => {
        let msg = 'Gagal mendapatkan lokasi.';
        if (error.code === 1) msg = 'Akses lokasi ditolak pengguna.';
        if (error.code === 2) msg = 'Lokasi tidak tersedia (Sinyal GPS hilang).';
        if (error.code === 3) msg = 'Waktu permintaan lokasi habis (Timeout).';
        reject(new Error(msg));
      },
      options
    );
  });
};

/**
 * Initialize Leaflet Map
 */
export const initMap = (containerId, lat, lng, radius = 100) => {
  const map = L.map(containerId).setView([lat, lng], 16);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 19
  }).addTo(map);

  // Center Marker (Company Location)
  L.marker([lat, lng]).addTo(map)
    .bindPopup('Pusat Lokasi PKL')
    .openPopup();
    
  // Allowed Radius Circle
  L.circle([lat, lng], {
    color: 'red',
    fillColor: '#f03',
    fillOpacity: 0.1,
    radius: radius
  }).addTo(map);

  return map;
};

/**
 * Add user marker to map
 */
export const addUserMarker = (map, lat, lng) => {
  // Use a different color/icon for user
  const userIcon = L.divIcon({
    className: 'custom-user-marker',
    html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-md animate-pulse"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
  
  const marker = L.marker([lat, lng], { icon: userIcon }).addTo(map);
  map.setView([lat, lng], 17);
  return marker;
};

/**
 * Haversine Formula to calculate distance between two coordinates in meters
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth radius in meters
  const f1 = lat1 * Math.PI / 180;
  const f2 = lat2 * Math.PI / 180;
  const df = (lat2 - lat1) * Math.PI / 180;
  const dl = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(df / 2) * Math.sin(df / 2) +
            Math.cos(f1) * Math.cos(f2) *
            Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; 
};
