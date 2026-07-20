import { supabase } from '../../config/supabase';
import { loadFaceApiModels, startCamera, stopCamera, detectFaceDescriptor, compareFaces, captureImage } from '../../modules/absensi/camera';
import { getCurrentLocation, initMap, addUserMarker, calculateDistance } from '../../modules/absensi/location';
import Swal from 'sweetalert2';

export const renderSiswaAbsen = async () => {
  const app = document.getElementById('router-view');
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <!-- Header -->
      <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30 px-4 py-3 flex items-center">
        <a href="#/siswa" class="mr-3 text-gray-600 dark:text-gray-300">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
        </a>
        <h1 class="text-lg font-bold text-gray-800 dark:text-white">Absensi Kehadiran</h1>
      </header>

      <main class="p-4 space-y-4 max-w-md mx-auto">
        <!-- Map Section -->
        <div class="card overflow-hidden !p-0 relative">
          <div id="map-container" class="h-48 w-full bg-gray-200 dark:bg-gray-700 z-10"></div>
          <div id="map-overlay" class="absolute inset-0 bg-white/80 dark:bg-gray-900/80 z-20 flex items-center justify-center">
             <div class="text-center">
               <svg class="animate-spin h-8 w-8 text-primary-500 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <p class="text-sm font-medium" id="location-status">Mencari Lokasi...</p>
             </div>
          </div>
        </div>
        
        <div id="distance-info" class="text-center text-sm font-medium py-1 hidden">
          Jarak Anda: <span id="distance-value">0</span> meter
        </div>

        <!-- Camera Section -->
        <div class="card overflow-hidden !p-0 relative bg-black">
          <video id="camera-feed" class="w-full h-64 object-cover" autoplay playsinline muted></video>
          <div id="camera-overlay" class="absolute inset-0 bg-black/80 z-20 flex items-center justify-center">
             <div class="text-center text-white">
               <svg class="animate-spin h-8 w-8 text-primary-500 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <p class="text-sm font-medium" id="camera-status">Memuat Model AI...</p>
             </div>
          </div>
        </div>

        <!-- Form Section -->
        <div class="card space-y-4">
          <div>
            <label class="block mb-2 text-sm font-medium">Jenis Absen</label>
            <select id="presence-type" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
              <option value="masuk">Masuk</option>
              <option value="pulang">Pulang</option>
            </select>
          </div>
          
          <button id="btn-submit-absen" class="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed" disabled>
            Rekam Kehadiran
          </button>
        </div>
      </main>
    </div>
  `;

  // Variables
  let mapInstance = null;
  let userCoords = null;
  let companyData = null;
  let studentData = null;
  const videoElement = document.getElementById('camera-feed');
  const btnSubmit = document.getElementById('btn-submit-absen');

  // Initialize process
  try {
    // 1. Get Session & Student Profile
    const { data: { session } } = await supabase.auth.getSession();
    const { data: student, error: studentError } = await supabase.from('students').select('*, companies(*)').eq('id', session.user.id).single();
    
    // Fetch profile data separately to avoid "multiple relationships" join error
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();

    if (studentError) {
      throw new Error(`Gagal memuat data siswa: ${studentError.message}`);
    }
    if (profileError) {
      throw new Error(`Gagal memuat profil: ${profileError.message}`);
    }
    if (!student || !profile) {
      throw new Error('Data profil siswa tidak ditemukan.');
    }
    if (!student.company_id) {
      throw new Error('Anda belum ditempatkan di Tempat PKL manapun oleh Admin.');
    }
    if (!student.companies) {
      throw new Error('Data detail Tempat PKL tidak ditemukan (ID Perusahaan tidak valid).');
    }
    
    studentData = student;
    studentData.profiles = profile;
    companyData = student.companies;

    // 2. Initialize Location
    const locStatus = document.getElementById('location-status');
    try {
      userCoords = await getCurrentLocation();
      mapInstance = initMap('map-container', companyData.latitude, companyData.longitude, companyData.radius_meters);
      addUserMarker(mapInstance, userCoords.latitude, userCoords.longitude);
      
      const distance = calculateDistance(userCoords.latitude, userCoords.longitude, companyData.latitude, companyData.longitude);
      document.getElementById('map-overlay').classList.add('hidden');
      
      const distInfo = document.getElementById('distance-info');
      const distVal = document.getElementById('distance-value');
      distInfo.classList.remove('hidden');
      distVal.textContent = Math.round(distance);
      
      if (distance > companyData.radius_meters) {
        distInfo.classList.add('text-red-500');
        Swal.fire('Di Luar Jangkauan', `Anda berada ${Math.round(distance)}m dari lokasi PKL (Maks: ${companyData.radius_meters}m).`, 'warning');
      } else {
        distInfo.classList.add('text-green-500');
      }
    } catch (e) {
      locStatus.textContent = e.message;
      locStatus.classList.add('text-red-500');
      Swal.fire('Error Lokasi', e.message, 'error');
    }

    // 3. Initialize Camera & AI Models
    const camStatus = document.getElementById('camera-status');
    const modelsLoaded = await loadFaceApiModels();
    if (!modelsLoaded) {
      camStatus.textContent = 'Gagal memuat model Face API';
      throw new Error('Gagal memuat model Face API');
    }

    camStatus.textContent = 'Membuka Kamera...';
    await startCamera(videoElement);
    document.getElementById('camera-overlay').classList.add('hidden');
    
    // Enable submit button if location is grabbed
    if (userCoords) {
      btnSubmit.disabled = false;
    }

  } catch (error) {
    Swal.fire('Error', error.message, 'error');
  }

  // Handle Submit
  btnSubmit.addEventListener('click', async () => {
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Memproses...';

    try {
      // 1. Validasi Lokasi Lagi
      if (!userCoords) throw new Error('Lokasi tidak ditemukan.');
      const distance = calculateDistance(userCoords.latitude, userCoords.longitude, companyData.latitude, companyData.longitude);
      const isLocationValid = distance <= companyData.radius_meters;
      
      if (!isLocationValid) {
        throw new Error(`Anda berada di luar radius PKL (${Math.round(distance)}m).`);
      }

      // 2. Deteksi Wajah
      Swal.fire({ title: 'Mendeteksi Wajah...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      const currentDescriptor = await detectFaceDescriptor(videoElement);
      
      if (!currentDescriptor) {
        throw new Error('Wajah tidak terdeteksi. Pastikan wajah terlihat jelas di kamera.');
      }

      // 3. Bandingkan Wajah (if student has registered face)
      let faceConfidence = null;
      if (studentData.profiles.face_descriptor) {
        const storedDescriptor = new Float32Array(JSON.parse(studentData.profiles.face_descriptor));
        const matchResult = compareFaces(storedDescriptor, currentDescriptor);
        faceConfidence = matchResult.confidence;

        if (!matchResult.isMatch) {
           throw new Error(`Wajah tidak cocok dengan profil (Kecocokan: ${Math.round(matchResult.confidence)}%). Absensi ditolak.`);
        }
      } else {
        // If no face registered yet, optionally we save this one as their baseline, but ideally admin/guru verifies first.
        // For now, we proceed without match validation, but save confidence as null.
        console.warn('Student has no reference face registered.');
      }

      // 4. Capture Image for proof
      const photoDataUrl = captureImage(videoElement);

      // 5. Submit to Supabase
      const type = document.getElementById('presence-type').value;
      const { error } = await supabase.from('presences').insert([{
        student_id: studentData.id,
        type: type,
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
        location_valid: isLocationValid,
        distance_meters: Math.round(distance),
        photo_url: 'placeholder_for_storage', // Ideally upload photoDataUrl to Supabase Storage first
        face_confidence: faceConfidence,
        status: 'pending' // Menunggu approval Industri/Guru
      }]);

      if (error) throw error;

      stopCamera(videoElement);
      Swal.fire('Berhasil', 'Absensi berhasil direkam.', 'success').then(() => {
        window.location.hash = '/siswa';
      });

    } catch (error) {
      Swal.fire('Gagal', error.message, 'error');
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Rekam Kehadiran';
    }
  });
  
  // Cleanup camera when leaving page
  window.addEventListener('hashchange', function cleanup() {
    if (window.location.hash !== '#/absen') {
      stopCamera(videoElement);
      window.removeEventListener('hashchange', cleanup);
    }
  });
};
