import { supabase } from '../../config/supabase';
import Swal from 'sweetalert2';
import { loadFaceApiModels, startCamera, stopCamera, detectFaceDescriptor } from '../../modules/absensi/camera';

export const renderSiswaDashboard = async () => {
  const app = document.getElementById('router-view');
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50 pb-20 dark:bg-gray-900">
      <!-- Header Profile -->
      <div class="bg-primary-600 rounded-b-[2rem] p-6 text-white shadow-md relative">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-xl font-bold" id="ui-name">Halo, Siswa!</h2>
            <p class="text-sm opacity-90 text-primary-100" id="ui-school">Memuat data...</p>
          </div>
          <div id="ui-avatar-container" class="w-14 h-14 rounded-full border-2 border-white shadow-sm bg-primary-500 flex items-center justify-center font-bold text-xl">?</div>
        </div>
        <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/20">
          <p class="text-sm opacity-90 mb-1">Tempat PKL</p>
          <p class="font-semibold truncate" id="ui-company">Memuat lokasi PKL...</p>
          <div class="mt-2 pt-2 border-t border-white/20">
            <p class="text-[10px] uppercase tracking-wider opacity-80 mb-0.5 font-bold">Guru Pembimbing</p>
            <p class="font-medium text-sm truncate" id="ui-guru">Memuat...</p>
          </div>
        </div>
      </div>

      <!-- Peringatan Registrasi Wajah -->
      <div id="face-warning" class="hidden px-4 mt-4">
         <div class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded shadow-sm" role="alert">
           <p class="font-bold text-sm mb-1">Aksi Diperlukan!</p>
           <p class="text-xs mb-3">Anda belum mendaftarkan Wajah Master. Anda tidak dapat melakukan absensi sebelum mendaftarkan wajah.</p>
           <button id="btn-open-register-face" class="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-1.5 px-3 rounded text-xs transition-colors shadow-sm">
             📷 Daftarkan Wajah Sekarang
           </button>
         </div>
      </div>

      <!-- Quick Stats -->
      <div class="px-4 mt-4 grid grid-cols-3 gap-3 relative z-10" id="stats-container">
        <div class="card p-3 text-center !rounded-xl shadow-sm bg-white dark:bg-gray-800">
          <p class="text-xs text-gray-500 mb-1">Hadir</p>
          <p class="text-xl font-bold text-green-500" id="stat-hadir">-</p>
        </div>
        <div class="card p-3 text-center !rounded-xl shadow-sm bg-white dark:bg-gray-800">
          <p class="text-xs text-gray-500 mb-1">Sakit</p>
          <p class="text-xl font-bold text-orange-500" id="stat-sakit">-</p>
        </div>
        <div class="card p-3 text-center !rounded-xl shadow-sm bg-white dark:bg-gray-800">
          <p class="text-xs text-gray-500 mb-1">Izin</p>
          <p class="text-xl font-bold text-red-500" id="stat-izin">-</p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="p-4 grid grid-cols-2 gap-4 mt-2">
        <a href="#/absen" class="card shadow-sm bg-white dark:bg-gray-800 flex flex-col items-center justify-center p-4 hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-95 transition-transform">
          <div class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mb-2 text-blue-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <span class="font-medium text-sm">Absen Sekarang</span>
        </a>
        <a href="#/jurnal" class="card shadow-sm bg-white dark:bg-gray-800 flex flex-col items-center justify-center p-4 hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-95 transition-transform">
          <div class="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center mb-2 text-purple-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
          </div>
          <span class="font-medium text-sm">Isi Jurnal</span>
        </a>
      </div>

      <!-- Recent Presences -->
      <div class="p-4">
        <h3 class="font-bold text-gray-800 dark:text-gray-200 mb-3 flex justify-between items-center">
          Riwayat Terakhir
        </h3>
        <div class="space-y-3" id="recent-history">
          <p class="text-sm text-gray-500 text-center py-4">Memuat riwayat...</p>
        </div>
      </div>

      <!-- Bottom Navigation -->
      <nav class="fixed bottom-0 w-full bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-around pb-safe z-40">
        <a href="#/siswa" class="flex flex-col items-center p-3 text-primary-600">
          <svg class="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path></svg>
          <span class="text-[10px] font-medium">Home</span>
        </a>
        <a href="#/jurnal" class="flex flex-col items-center p-3 text-gray-500 hover:text-primary-600 transition-colors">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
          <span class="text-[10px] font-medium">Jurnal</span>
        </a>
        <a id="btn-logout-siswa" href="#" class="flex flex-col items-center p-3 text-red-500 hover:text-red-700 transition-colors">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          <span class="text-[10px] font-medium">Logout</span>
        </a>
      </nav>

      <!-- Face Registration Modal -->
      <div id="modal-face-register" class="fixed inset-0 bg-gray-900/90 z-50 hidden flex-col items-center justify-center p-4 backdrop-blur-md transition-opacity">
         <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col">
           <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
             <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Perekaman Wajah Master
             </h3>
             <button id="btn-close-register" class="text-gray-400 hover:text-gray-600">
               <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
             </button>
           </div>
           
           <div class="p-4 flex flex-col items-center relative">
             <div class="w-full aspect-square bg-black rounded-xl overflow-hidden relative border-2 border-dashed border-gray-300 dark:border-gray-600">
                <video id="register-video" class="w-full h-full object-cover" playsinline autoplay muted></video>
                <div id="register-loading" class="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white z-10">
                   <svg class="animate-spin h-8 w-8 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                     <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                     <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                   </svg>
                   <span class="text-sm">Menyiapkan Kamera...</span>
                </div>
                <!-- Frame overlay -->
                <div class="absolute inset-0 border-[40px] border-black/30 pointer-events-none rounded-xl"></div>
             </div>
             
             <p class="text-xs text-center text-gray-500 mt-4 px-2">
               Pastikan wajah Anda berada di tengah kotak, pencahayaan cukup terang, dan tidak memakai masker/kacamata hitam.
             </p>
           </div>
           
           <div class="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
             <button id="btn-scan-face" class="w-full btn-primary py-3 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50 flex justify-center items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                Scan & Simpan Wajah
             </button>
           </div>
         </div>
      </div>
    </div>
  `;

  document.getElementById('btn-logout-siswa').addEventListener('click', async (e) => {
    e.preventDefault();
    await supabase.auth.signOut();
    window.location.hash = '/login';
  });

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const userId = session.user.id;

    // Fetch Profile & Student Data
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();
    const { data: student } = await supabase.from('students').select('*, companies(name, guru_id)').eq('id', userId).single();

    if (profile) {
      document.getElementById('ui-name').textContent = `Halo, ${profile.full_name?.split(' ')[0] || 'Siswa'}!`;
      document.getElementById('ui-avatar-container').textContent = profile.full_name?.charAt(0).toUpperCase() || 'S';
      
      // Tampilkan banner pendaftaran wajah jika belum ada
      if (!profile.face_descriptor) {
         document.getElementById('face-warning').classList.remove('hidden');
         // Geser stats agar tidak tertutup jika di mobile
         document.getElementById('stats-container').classList.remove('-mt-6');
      } else {
         document.getElementById('stats-container').classList.add('-mt-6');
      }
    }

    if (student) {
      document.getElementById('ui-school').textContent = `${student.kelas || 'Kelas -'} ${student.jurusan || ''}`;
      document.getElementById('ui-company').textContent = student.companies?.name || 'Belum Ditempatkan';
      
      if (student.companies?.guru_id) {
        const { data: guruProfile } = await supabase.from('profiles').select('full_name').eq('id', student.companies.guru_id).single();
        document.getElementById('ui-guru').textContent = guruProfile?.full_name || 'Tanpa Nama';
      } else {
        document.getElementById('ui-guru').textContent = 'Belum Ditentukan';
      }
    } else {
      document.getElementById('ui-school').textContent = 'Data Siswa Belum Lengkap';
      document.getElementById('ui-company').textContent = 'Menunggu Setup Admin';
      document.getElementById('ui-guru').textContent = 'Menunggu Setup Admin';
    }

    // Fetch Presences for Stats
    const { data: presences } = await supabase.from('presences').select('*').eq('student_id', userId);
    
    if (presences) {
      const hadir = presences.filter(p => p.status === 'valid' && p.type === 'datang').length;
      document.getElementById('stat-hadir').textContent = hadir;
      document.getElementById('stat-sakit').textContent = '0';
      document.getElementById('stat-izin').textContent = '0';

      const recent = presences.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
      const historyContainer = document.getElementById('recent-history');
      
      if (recent.length === 0) {
        historyContainer.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">Belum ada riwayat absensi.</p>';
      } else {
        historyContainer.innerHTML = recent.map(r => {
          const isMasuk = r.type === 'datang';
          const title = isMasuk ? 'Masuk' : 'Pulang';
          let statusColor = 'bg-gray-100 text-gray-800';
          if(r.status === 'valid') statusColor = 'bg-green-100 text-green-800';
          if(r.status === 'invalid_face') statusColor = 'bg-red-100 text-red-800';
          if(r.status === 'out_of_range') statusColor = 'bg-orange-100 text-orange-800';

          return `
          <div class="card p-3 flex items-center justify-between !rounded-xl shadow-sm bg-white dark:bg-gray-800 border dark:border-gray-700">
             <div>
               <p class="font-semibold text-sm">${title}</p>
               <p class="text-xs text-gray-500">${r.date}, ${r.time.slice(0,5)}</p>
             </div>
             <span class="px-2 py-1 text-[10px] font-bold rounded-md ${statusColor}">${r.status.replace('_', ' ').toUpperCase()}</span>
          </div>
          `;
        }).join('');
      }
    }

    // --- Face Registration Logic ---
    const btnOpenRegister = document.getElementById('btn-open-register-face');
    const modalRegister = document.getElementById('modal-face-register');
    const btnCloseRegister = document.getElementById('btn-close-register');
    const btnScanFace = document.getElementById('btn-scan-face');
    const videoElement = document.getElementById('register-video');
    const loadingOverlay = document.getElementById('register-loading');

    if (btnOpenRegister) {
      btnOpenRegister.addEventListener('click', async () => {
        modalRegister.classList.remove('hidden');
        modalRegister.classList.add('flex');
        
        loadingOverlay.querySelector('span').textContent = 'Memuat AI (Mungkin butuh waktu)...';
        loadingOverlay.classList.remove('hidden');

        try {
          await loadFaceApiModels();
          loadingOverlay.querySelector('span').textContent = 'Menyalakan Kamera...';
          await startCamera(videoElement);
          loadingOverlay.classList.add('hidden');
        } catch (err) {
          Swal.fire('Error Kamera', err.message, 'error');
          closeModal();
        }
      });
    }

    const closeModal = () => {
      stopCamera(videoElement);
      modalRegister.classList.add('hidden');
      modalRegister.classList.remove('flex');
    };

    if (btnCloseRegister) btnCloseRegister.addEventListener('click', closeModal);

    if (btnScanFace) {
      btnScanFace.addEventListener('click', async () => {
        btnScanFace.disabled = true;
        btnScanFace.innerHTML = '<span class="animate-pulse">Memindai Wajah...</span>';
        
        try {
          const descriptor = await detectFaceDescriptor(videoElement);
          
          if (!descriptor) {
            Swal.fire('Gagal', 'Wajah tidak terdeteksi dengan jelas. Pastikan melihat lurus ke kamera dengan cahaya yang cukup.', 'error');
            btnScanFace.disabled = false;
            btnScanFace.innerHTML = 'Scan & Simpan Wajah';
            return;
          }

          // Save to Supabase
          const stringifiedDescriptor = JSON.stringify(Array.from(descriptor));
          
          const { error } = await supabase
            .from('profiles')
            .update({ face_descriptor: stringifiedDescriptor })
            .eq('id', userId);

          if (error) throw error;

          Swal.fire('Sukses!', 'Wajah Master Anda berhasil disimpan. Anda sekarang bisa melakukan absensi.', 'success')
            .then(() => {
              closeModal();
              // Reload page to hide warning
              window.location.reload();
            });

        } catch (err) {
          Swal.fire('Error', 'Gagal menyimpan wajah: ' + err.message, 'error');
          btnScanFace.disabled = false;
          btnScanFace.innerHTML = 'Scan & Simpan Wajah';
        }
      });
    }

  } catch (error) {
    console.error('Dashboard Error:', error);
  }
};
