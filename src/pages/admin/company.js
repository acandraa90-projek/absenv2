import { supabase } from '../../config/supabase';
import Swal from 'sweetalert2';
import { renderAdminLayout, attachAdminLayoutEvents } from '../../components/AdminLayout';

export const renderAdminCompany = async () => {
  const app = document.getElementById('router-view');
  
  const content = `
    <div class="card mb-6">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-lg font-bold">Data Tempat PKL</h2>
        <button id="btn-add-company" class="btn-primary py-2 px-4 text-sm flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          Tambah Tempat
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" class="px-6 py-3">Nama Perusahaan</th>
              <th scope="col" class="px-6 py-3">Alamat</th>
              <th scope="col" class="px-6 py-3">Radius (m)</th>
              <th scope="col" class="px-6 py-3">Titik Koordinat</th>
              <th scope="col" class="px-6 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody id="company-table-body">
            <tr>
              <td colspan="5" class="px-6 py-4 text-center">Memuat data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form -->
    <div id="modal-company" class="fixed inset-0 bg-gray-900/50 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 id="modal-title" class="text-lg font-bold text-gray-900 dark:text-white">Tambah Tempat PKL</h3>
          <button id="btn-close-modal" class="text-gray-400 hover:text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        <form id="company-form" class="p-6 space-y-4">
          <input type="hidden" id="company-id">
          <div>
            <label class="block mb-2 text-sm font-medium">Nama Perusahaan / Tempat</label>
            <input type="text" id="company-name" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
          </div>
          <div>
            <label class="block mb-2 text-sm font-medium">Alamat Lengkap</label>
            <textarea id="company-address" rows="3" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-2 text-sm font-medium">Latitude</label>
              <input type="number" step="any" id="company-lat" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="-6.200000">
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Longitude</label>
              <input type="number" step="any" id="company-lng" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="106.816666">
            </div>
          </div>
          <div class="flex gap-2">
            <button type="button" id="btn-get-location" class="text-xs bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white py-2 px-3 rounded-lg flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              Gunakan Lokasi Saat Ini
            </button>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-2 text-sm font-medium">Batas Radius Absen (Meter)</label>
              <input type="number" id="company-radius" required min="10" value="50" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Guru Pembimbing</label>
              <select id="company-guru" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <option value="">Belum Ditentukan</option>
              </select>
            </div>
          </div>
          <div class="flex justify-end gap-3 mt-6">
            <button type="button" id="btn-cancel-modal" class="px-5 py-2.5 text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:text-white">Batal</button>
            <button type="submit" id="btn-save-company" class="btn-primary px-5 py-2.5 text-sm font-medium">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;

  app.innerHTML = renderAdminLayout('Manajemen Tempat PKL', content);
  attachAdminLayoutEvents();

  let gurusList = [];
  const loadData = async () => {
    // 1. Fetch gurus
    const { data: gurus } = await supabase.from('profiles').select('id, full_name').eq('role', 'guru');
    const select = document.getElementById('company-guru');
    if (gurus) {
      gurusList = gurus;
      select.innerHTML = '<option value="">Belum Ditentukan</option>' + 
        gurus.map(g => `<option value="${g.id}">${g.full_name || 'Tanpa Nama'}</option>`).join('');
    }

    const { data, error } = await supabase.from('companies').select('*').order('name');
    const tbody = document.getElementById('company-table-body');
    
    if (error) {
      tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-red-500">${error.message}</td></tr>`;
      return;
    }

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center">Belum ada data tempat PKL.</td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(c => `
      <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
        <th scope="row" class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
          ${c.name}
        </th>
        <td class="px-6 py-4 max-w-xs truncate" title="${c.address || '-'}">
          ${c.address || '-'}
          <div class="mt-1 text-xs text-gray-500 font-medium">Guru: ${gurusList.find(g => g.id === c.guru_id)?.full_name || '-'}</div>
        </td>
        <td class="px-6 py-4">
          <span class="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-primary-900 dark:text-primary-300">${c.radius_meters}m</span>
        </td>
        <td class="px-6 py-4 font-mono text-xs">
          ${c.latitude},<br>${c.longitude}
        </td>
        <td class="px-6 py-4 text-right space-x-2">
          <button class="font-medium text-blue-600 dark:text-blue-500 hover:underline btn-edit" data-id="${c.id}">Edit</button>
          <button class="font-medium text-red-600 dark:text-red-500 hover:underline btn-delete" data-id="${c.id}">Hapus</button>
        </td>
      </tr>
    `).join('');

    // Attach edit/delete events
    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const company = data.find(x => x.id === id);
        openModal(company);
      });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const result = await Swal.fire({
          title: 'Hapus Tempat PKL?',
          text: "Semua siswa yang terhubung akan kehilangan tempat PKL ini!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          confirmButtonText: 'Ya, Hapus!'
        });
        if (result.isConfirmed) {
          const { error } = await supabase.from('companies').delete().eq('id', id);
          if (error) Swal.fire('Gagal', error.message, 'error');
          else {
            Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
            loadData();
          }
        }
      });
    });
  };

  // Modal Logic
  const modal = document.getElementById('modal-company');
  const form = document.getElementById('company-form');
  
  const openModal = (data = null) => {
    form.reset();
    document.getElementById('modal-title').textContent = data ? 'Edit Tempat PKL' : 'Tambah Tempat PKL';
    if (data) {
      document.getElementById('company-id').value = data.id;
      document.getElementById('company-name').value = data.name;
      document.getElementById('company-address').value = data.address || '';
      document.getElementById('company-lat').value = data.latitude;
      document.getElementById('company-lng').value = data.longitude;
      document.getElementById('company-radius').value = data.radius_meters;
      document.getElementById('company-guru').value = data.guru_id || '';
    } else {
      document.getElementById('company-id').value = '';
    }
    modal.classList.remove('hidden');
  };

  const closeModal = () => modal.classList.add('hidden');

  document.getElementById('btn-add-company').addEventListener('click', () => openModal());
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);

  // Get current location
  document.getElementById('btn-get-location').addEventListener('click', () => {
    const btn = document.getElementById('btn-get-location');
    btn.textContent = 'Mencari...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById('company-lat').value = pos.coords.latitude;
        document.getElementById('company-lng').value = pos.coords.longitude;
        btn.innerHTML = 'Berhasil Ditemukan ✓';
        setTimeout(() => btn.innerHTML = 'Gunakan Lokasi Saat Ini', 2000);
      },
      (err) => {
        alert('Gagal mendapatkan lokasi: ' + err.message);
        btn.innerHTML = 'Gunakan Lokasi Saat Ini';
      },
      { enableHighAccuracy: true }
    );
  });

  // Save data
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('company-id').value;
    const payload = {
      name: document.getElementById('company-name').value,
      address: document.getElementById('company-address').value,
      latitude: parseFloat(document.getElementById('company-lat').value),
      longitude: parseFloat(document.getElementById('company-lng').value),
      radius_meters: parseInt(document.getElementById('company-radius').value),
      guru_id: document.getElementById('company-guru').value || null
    };

    const btnSave = document.getElementById('btn-save-company');
    btnSave.disabled = true;
    btnSave.textContent = 'Menyimpan...';

    let error;
    if (id) {
      const res = await supabase.from('companies').update(payload).eq('id', id);
      error = res.error;
    } else {
      const res = await supabase.from('companies').insert([payload]);
      error = res.error;
    }

    btnSave.disabled = false;
    btnSave.textContent = 'Simpan';

    if (error) {
      Swal.fire('Gagal Menyimpan', error.message, 'error');
    } else {
      Swal.fire('Berhasil', 'Data Tempat PKL berhasil disimpan', 'success');
      closeModal();
      loadData();
    }
  });

  // Initial load
  loadData();
};
