import { supabase } from '../../config/supabase';
import Swal from 'sweetalert2';
import { navigate } from '../../router';
import { renderAdminLayout, attachAdminLayoutEvents } from '../../components/AdminLayout';

export const renderAdminDashboard = async () => {
  const app = document.getElementById('router-view');
  
  const content = `
    <!-- Stats Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="card bg-blue-50 dark:bg-blue-900/20 border-none">
        <h3 class="text-gray-500 text-sm font-medium">Total Siswa</h3>
        <p id="stat-siswa" class="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">...</p>
      </div>
      <div class="card bg-green-50 dark:bg-green-900/20 border-none">
        <h3 class="text-gray-500 text-sm font-medium">Hadir Hari Ini</h3>
        <p id="stat-hadir" class="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">...</p>
      </div>
      <div class="card bg-purple-50 dark:bg-purple-900/20 border-none">
        <h3 class="text-gray-500 text-sm font-medium">Tempat PKL</h3>
        <p id="stat-pkl" class="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">...</p>
      </div>
      <div class="card bg-orange-50 dark:bg-orange-900/20 border-none">
        <h3 class="text-gray-500 text-sm font-medium">Total Pengguna</h3>
        <p id="stat-guru" class="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">...</p>
      </div>
    </div>

    <!-- TOMBOL TESTING FITUR (DITAMBAHKAN UNTUK PENGUJIAN) -->
    <div class="card border-2 border-primary-500 bg-primary-50 dark:bg-primary-900/10 mb-6">
      <h2 class="text-lg font-bold mb-2 text-primary-700 dark:text-primary-400">Alat Pengujian Fitur (Khusus Admin)</h2>
      <p class="text-sm text-gray-600 dark:text-gray-300 mb-4">
        Fitur utama aplikasi (seperti Kamera AI, GPS, dan Jurnal) dirancang untuk <b>Siswa</b>. 
        Klik tombol di bawah ini untuk mengubah akun Admin Anda sementara menjadi Siswa yang sedang PKL agar Anda bisa mencoba semua fitur tersebut.
      </p>
      <div class="space-y-3 md:flex md:space-y-0 md:space-x-3">
         <button id="btn-setup-dummy" class="btn-primary flex-1 flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
            1. Setup Data PKL & Ubah Saya Jadi Siswa
         </button>
         <button id="btn-test-absen" class="bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 px-4 rounded-xl flex-1 transition-all hidden shadow-md">
            2. Test Fitur Absen (GPS & Kamera AI)
         </button>
         <button id="btn-test-jurnal" class="bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2.5 px-4 rounded-xl flex-1 transition-all hidden shadow-md">
            3. Test Fitur Jurnal Harian
         </button>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="card">
      <h2 class="text-lg font-bold mb-4">Aktivitas Absensi Terbaru</h2>
      <div id="recent-activity" class="space-y-3">
        <div class="skeleton h-12 w-full"></div>
        <div class="skeleton h-12 w-full"></div>
        <div class="skeleton h-12 w-full"></div>
      </div>
    </div>
  `;

  app.innerHTML = renderAdminLayout('Dashboard Utama', content);
  attachAdminLayoutEvents();

  // Fetch real data
  try {
    const { count: countSiswa } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'siswa');
    document.getElementById('stat-siswa').textContent = countSiswa || 0;

    const today = new Date().toISOString().split('T')[0];
    const { count: countHadir } = await supabase.from('presences').select('*', { count: 'exact', head: true }).eq('date', today);
    document.getElementById('stat-hadir').textContent = countHadir || 0;

    const { count: countPKL } = await supabase.from('companies').select('*', { count: 'exact', head: true });
    document.getElementById('stat-pkl').textContent = countPKL || 0;

    const { count: countUsers } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    document.getElementById('stat-guru').textContent = countUsers || 0;

    const { data: recent } = await supabase
      .from('presences')
      .select('*, students(profiles(full_name))')
      .order('created_at', { ascending: false })
      .limit(5);

    const activityContainer = document.getElementById('recent-activity');
    if (!recent || recent.length === 0) {
      activityContainer.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">Belum ada aktivitas hari ini.</p>';
    } else {
      activityContainer.innerHTML = recent.map(r => `
        <div class="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
           <div>
             <p class="font-medium text-sm text-gray-800 dark:text-gray-200">
               ${r.students?.profiles?.full_name || 'Siswa tidak diketahui'}
             </p>
             <p class="text-xs text-gray-500">${r.type.toUpperCase()} - ${r.status}</p>
           </div>
           <span class="text-xs font-mono text-gray-400">${r.time.slice(0,5)}</span>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Error fetching admin stats:', error);
  }

  // LOGIC FOR TESTING TOOLS
  const btnSetup = document.getElementById('btn-setup-dummy');
  const btnAbsen = document.getElementById('btn-test-absen');
  const btnJurnal = document.getElementById('btn-test-jurnal');

  btnSetup.addEventListener('click', async () => {
    try {
      Swal.fire({ title: 'Menyiapkan Simulasi...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session.user.id;

      // 1. Dapatkan lokasi saat ini
      let currentLat = -6.2088;
      let currentLng = 106.8456;
      
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        currentLat = position.coords.latitude;
        currentLng = position.coords.longitude;
      } catch (err) {
        console.warn('GPS belum diizinkan, menggunakan lokasi Jakarta Pusat');
      }

      // 2. Buat Dummy Company
      const { data: company, error: compErr } = await supabase.from('companies').insert([{
        name: 'PT. Simulasi Testing',
        address: 'Lokasi Anda Saat Ini',
        latitude: currentLat,
        longitude: currentLng,
        radius_meters: 500
      }]).select().single();

      if (compErr) throw compErr;

      // 3. Ubah role user menjadi 'siswa'
      await supabase.from('profiles').update({ role: 'siswa' }).eq('id', userId);

      // 4. Masukkan data ke tabel students
      await supabase.from('students').delete().eq('id', userId);
      const { error: studentErr } = await supabase.from('students').insert([{
        id: userId,
        nisn: '1234567890',
        kelas: 'XII RPL',
        jurusan: 'Rekayasa Perangkat Lunak',
        company_id: company.id
      }]);

      if (studentErr) throw studentErr;

      Swal.fire({
        title: 'Berhasil!',
        text: 'Akun Anda sekarang disimulasikan sebagai Siswa di lokasi Anda saat ini. Tombol pengujian telah diaktifkan.',
        icon: 'success'
      });

      btnSetup.classList.add('hidden');
      btnAbsen.classList.remove('hidden');
      btnJurnal.classList.remove('hidden');

    } catch (e) {
      Swal.fire('Error Simulasi', e.message, 'error');
    }
  });

  btnAbsen.addEventListener('click', () => navigate('/absen'));
  btnJurnal.addEventListener('click', () => navigate('/jurnal'));
};
