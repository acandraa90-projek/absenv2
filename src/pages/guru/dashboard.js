import { supabase } from '../../config/supabase';
import { renderGuruLayout, attachGuruLayoutEvents } from '../../components/GuruLayout';
import Swal from 'sweetalert2';

export const renderGuruDashboard = async () => {
  const app = document.getElementById('router-view');

  const content = `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div class="relative z-10">
          <h2 class="text-2xl md:text-3xl font-bold mb-2">Selamat Datang, Guru Pembimbing!</h2>
          <p class="opacity-90 max-w-2xl">Pantau absensi dan validasi jurnal harian siswa bimbingan Anda dengan mudah melalui dashboard ini.</p>
        </div>
        <svg class="absolute right-0 top-0 text-white/10 w-48 h-48 -mr-10 -mt-10" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14l9-5-9-5-9 5 9 5z"></path><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"></path></svg>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-6">
          <div class="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          </div>
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Siswa Bimbingan</p>
            <p class="text-3xl font-bold text-gray-800 dark:text-white mt-1" id="stat-siswa">...</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-6">
          <div class="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          </div>
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">Jurnal Menunggu Validasi</p>
            <p class="text-3xl font-bold text-gray-800 dark:text-white mt-1" id="stat-jurnal">...</p>
          </div>
        </div>
      </div>

      <!-- Informasi Tempat PKL -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Tempat PKL Penugasan</h3>
        <div id="company-info-container" class="space-y-4">
          <div class="text-center text-gray-500 py-4">Memuat data lokasi...</div>
        </div>
      </div>
    </div>
  `;

  app.innerHTML = renderGuruLayout('Dashboard Guru', content);
  attachGuruLayoutEvents();

  // Fetch stats and companies
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    // Fetch Company assigned to this Guru
    const { data: companies, error: compErr } = await supabase
      .from('companies')
      .select('*')
      .eq('guru_id', session.user.id);
      
    if (companies && companies.length > 0) {
      const companyInfoContainer = document.getElementById('company-info-container');
      companyInfoContainer.innerHTML = companies.map(c => `
        <div class="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div>
            <h4 class="font-bold text-gray-800 dark:text-white text-lg">${c.name}</h4>
            <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">${c.address || 'Alamat belum diisi'}</p>
            <div class="flex items-center gap-3 mt-3 text-xs font-mono bg-white dark:bg-gray-800 p-2 rounded-md border border-gray-100 dark:border-gray-600 w-fit">
              <span class="text-blue-600 dark:text-blue-400">Lat: <span id="lat-${c.id}">${c.latitude}</span></span>
              <span class="text-gray-300">|</span>
              <span class="text-blue-600 dark:text-blue-400">Lng: <span id="lng-${c.id}">${c.longitude}</span></span>
            </div>
          </div>
          <button class="btn-update-location shrink-0 flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-white dark:border-gray-600 px-4 py-2.5 rounded-xl font-medium transition-colors" data-id="${c.id}">
            <svg class="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            Tandai Lokasi Saat Ini
          </button>
        </div>
      `).join('');

      // Attach Event Location
      document.querySelectorAll('.btn-update-location').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          btn.innerHTML = '<svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Membaca GPS...';
          
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              const lat = pos.coords.latitude;
              const lng = pos.coords.longitude;
              
              try {
                const { error } = await supabase.from('companies').update({ latitude: lat, longitude: lng }).eq('id', id);
                if(error) throw error;
                
                document.getElementById(`lat-${id}`).textContent = lat;
                document.getElementById(`lng-${id}`).textContent = lng;
                
                Swal.fire('Berhasil', 'Titik kordinat lokasi telah diperbarui!', 'success');
              } catch (err) {
                Swal.fire('Gagal', err.message, 'error');
              } finally {
                btn.innerHTML = '<svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Lokasi Diperbarui';
                setTimeout(() => {
                  btn.innerHTML = '<svg class="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Tandai Lokasi Saat Ini';
                }, 3000);
              }
            },
            (err) => {
              Swal.fire('Error GPS', 'Gagal mendapatkan kordinat: ' + err.message, 'error');
              btn.innerHTML = '<svg class="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Tandai Lokasi Saat Ini';
            },
            { enableHighAccuracy: true }
          );
        });
      });

      // Get all students across all assigned companies
      const companyIds = companies.map(c => c.id);
      
      const { data: myStudents } = await supabase
        .from('students')
        .select('id')
        .in('company_id', companyIds);

      document.getElementById('stat-siswa').textContent = myStudents ? myStudents.length : 0;

      if (myStudents && myStudents.length > 0) {
        const studentIds = myStudents.map(s => s.id);
        const { count: countJurnal } = await supabase
          .from('journals')
          .select('*', { count: 'exact', head: true })
          .in('student_id', studentIds)
          .eq('guru_approved', 'pending');
        
        document.getElementById('stat-jurnal').textContent = countJurnal || 0;
      } else {
        document.getElementById('stat-jurnal').textContent = 0;
      }

    } else {
      document.getElementById('company-info-container').innerHTML = '<div class="text-center text-gray-500 py-4 bg-gray-50 dark:bg-gray-900 rounded-xl">Anda belum ditugaskan ke Tempat PKL manapun.</div>';
      document.getElementById('stat-siswa').textContent = 0;
      document.getElementById('stat-jurnal').textContent = 0;
    }

  } catch (error) {
    console.error('Error fetching guru stats:', error);
  }
};
