import { supabase } from '../../config/supabase';
import Swal from 'sweetalert2';
import { renderAdminLayout, attachAdminLayoutEvents } from '../../components/AdminLayout';

export const renderAdminAbsensi = async () => {
  const app = document.getElementById('router-view');
  
  const content = `
    <div class="card mb-6">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
        <div>
          <h2 class="text-lg font-bold">Rekap Absensi Siswa</h2>
          <p class="text-sm text-gray-500">Log kehadiran harian (Datang & Pulang) beserta validasi sistem.</p>
        </div>
        <div class="flex gap-2 w-full md:w-auto">
          <input type="date" id="filter-date" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
          <button id="btn-filter" class="btn-primary py-2 px-4 text-sm">Filter</button>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" class="px-6 py-3">Nama Siswa</th>
              <th scope="col" class="px-6 py-3">Tanggal & Waktu</th>
              <th scope="col" class="px-6 py-3">Tipe</th>
              <th scope="col" class="px-6 py-3">Status Sistem</th>
              <th scope="col" class="px-6 py-3">Jarak (m)</th>
              <th scope="col" class="px-6 py-3 text-right">Bukti Foto</th>
            </tr>
          </thead>
          <tbody id="absensi-table-body">
            <tr>
              <td colspan="6" class="px-6 py-4 text-center">Memuat data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Foto -->
    <div id="modal-foto" class="fixed inset-0 bg-gray-900/80 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative">
        <button id="btn-close-foto" class="absolute top-3 right-3 text-white bg-black/50 hover:bg-black/70 rounded-full p-1 z-10">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
        <img id="img-preview" src="" class="w-full h-auto max-h-[80vh] object-cover" alt="Bukti Absen">
        <div class="p-4 border-t border-gray-200 dark:border-gray-700">
           <h3 class="font-bold text-gray-900 dark:text-white mb-1" id="foto-nama">Nama Siswa</h3>
           <p class="text-xs text-gray-500" id="foto-info">Waktu - Status</p>
        </div>
      </div>
    </div>
  `;

  app.innerHTML = renderAdminLayout('Monitoring Absensi', content);
  attachAdminLayoutEvents();

  // Set default filter to today
  const filterDate = document.getElementById('filter-date');
  filterDate.value = new Date().toISOString().split('T')[0];

  const loadData = async () => {
    const dateStr = filterDate.value;
    
    let query = supabase
      .from('presences')
      .select(`
        *,
        students (
          profiles (full_name)
        )
      `)
      .order('created_at', { ascending: false });

    if (dateStr) {
      query = query.eq('date', dateStr);
    }

    const { data, error } = await query;
    
    const tbody = document.getElementById('absensi-table-body');
    
    if (error) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-6 py-4 text-center text-red-500">${error.message}</td></tr>`;
      return;
    }

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-6 py-4 text-center">Tidak ada data absensi${dateStr ? ' pada tanggal ini.' : '.'}</td></tr>`;
      return;
    }

    // Make global for modal
    window.__currentAbsensiData = data;

    tbody.innerHTML = data.map(r => {
      const typeBadge = r.type === 'datang' 
        ? '<span class="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-blue-900 dark:text-blue-300">DATANG</span>'
        : '<span class="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-purple-900 dark:text-purple-300">PULANG</span>';
        
      let statusClass = 'bg-gray-100 text-gray-800';
      if(r.status === 'valid') statusClass = 'bg-green-100 text-green-800';
      if(r.status === 'invalid_face') statusClass = 'bg-red-100 text-red-800';
      if(r.status === 'out_of_range') statusClass = 'bg-orange-100 text-orange-800';

      return `
      <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
        <th scope="row" class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
          ${r.students?.profiles?.full_name || '-'}
        </th>
        <td class="px-6 py-4">
          ${r.date} <br> <span class="font-mono text-xs">${r.time}</span>
        </td>
        <td class="px-6 py-4">
          ${typeBadge}
        </td>
        <td class="px-6 py-4">
          <span class="${statusClass} text-xs font-medium px-2.5 py-0.5 rounded">${r.status.toUpperCase()}</span>
        </td>
        <td class="px-6 py-4 font-mono text-xs">
          ${r.distance_meters ? r.distance_meters + 'm' : '-'}
        </td>
        <td class="px-6 py-4 text-right">
          ${r.photo_url ? `<button class="font-medium text-primary-600 dark:text-primary-500 hover:underline btn-foto" data-id="${r.id}">Lihat Foto</button>` : '-'}
        </td>
      </tr>
    `}).join('');

    // Attach foto events
    document.querySelectorAll('.btn-foto').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const absensi = window.__currentAbsensiData.find(x => x.id === id);
        if(absensi && absensi.photo_url) {
          // Get public URL
          const { data: publicUrlData } = supabase.storage.from('absensi').getPublicUrl(absensi.photo_url);
          
          document.getElementById('img-preview').src = publicUrlData.publicUrl;
          document.getElementById('foto-nama').textContent = absensi.students?.profiles?.full_name || 'Tanpa Nama';
          document.getElementById('foto-info').textContent = `${absensi.date} ${absensi.time} - ${absensi.type.toUpperCase()}`;
          document.getElementById('modal-foto').classList.remove('hidden');
        }
      });
    });
  };

  document.getElementById('btn-filter').addEventListener('click', loadData);
  document.getElementById('btn-close-foto').addEventListener('click', () => {
    document.getElementById('modal-foto').classList.add('hidden');
  });

  // Initial load
  loadData();
};
