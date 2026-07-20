import { supabase } from '../../config/supabase';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';
import { renderAdminLayout, attachAdminLayoutEvents } from '../../components/AdminLayout';

export const renderAdminGuru = async () => {
  const app = document.getElementById('router-view');

  const content = `
    <div class="p-6 max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Data Guru Pembimbing</h2>
          <p class="text-sm text-gray-500 mt-1">Kelola informasi NIP dan Kontak Guru</p>
        </div>
        <div class="flex items-center gap-3">
          <button id="btn-refresh" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 shadow-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Refresh
          </button>
          <button id="btn-add-guru" class="btn-primary px-4 py-2 rounded-xl font-medium flex items-center gap-2 shadow-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            Tambah Guru
          </button>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-300">
              <tr>
                <th scope="col" class="px-6 py-4">Nama Lengkap</th>
                <th scope="col" class="px-6 py-4">Email</th>
                <th scope="col" class="px-6 py-4">NIP</th>
                <th scope="col" class="px-6 py-4">Telepon</th>
                <th scope="col" class="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody id="guru-table-body">
              <tr>
                <td colspan="5" class="px-6 py-4 text-center">Memuat data...</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Form Edit Guru -->
    <div id="modal-guru" class="fixed inset-0 bg-gray-900/50 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">Lengkapi Data Guru</h3>
          <button id="btn-close-modal" class="text-gray-400 hover:text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        <form id="guru-form" class="p-6 space-y-4">
          <input type="hidden" id="guru-id">
          
          <div>
            <label class="block mb-2 text-sm font-medium">Nama Guru</label>
            <input type="text" id="guru-name" readonly class="bg-gray-100 border border-gray-300 text-gray-500 text-sm rounded-lg block w-full p-2.5 cursor-not-allowed">
            <p class="text-xs text-gray-500 mt-1">*Nama diatur oleh guru saat registrasi.</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-medium">NIP (Nomor Induk Pegawai)</label>
            <input type="text" id="guru-nip" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="Masukkan NIP">
          </div>

          <div>
            <label class="block mb-2 text-sm font-medium">No. Telepon / WhatsApp</label>
            <input type="text" id="guru-phone" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="Contoh: 08123456789">
          </div>

          <div class="flex justify-end gap-3 mt-6">
            <button type="button" id="btn-cancel-modal" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50">Batal</button>
            <button type="submit" id="btn-save-guru" class="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors">Simpan Data</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Tambah Guru -->
    <div id="modal-add-guru" class="fixed inset-0 bg-gray-900/50 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            Tambah Guru Baru
          </h3>
          <button id="btn-close-add-modal" class="text-gray-400 hover:text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        <form id="add-guru-form" class="p-6 overflow-y-auto space-y-4">
          <div class="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded mb-4 text-xs shadow-sm">
             <p class="font-bold mb-1">Penting!</p>
             <p>Penambahan akun tanpa proses logout memerlukan <strong>Service Role Key</strong> dari Dashboard Supabase Anda (Settings > API).</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-bold text-red-600">Service Role Key</label>
            <input type="password" id="add-guru-service-key" required class="bg-red-50 border border-red-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block w-full p-2.5" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...">
          </div>

          <hr class="border-gray-200 dark:border-gray-700 my-4">

          <div>
            <label class="block mb-2 text-sm font-medium">Nama Lengkap</label>
            <input type="text" id="add-guru-name" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="Masukkan nama lengkap">
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-2 text-sm font-medium">Email</label>
              <input type="email" id="add-guru-email" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="guru@sekolah.com">
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Password Login</label>
              <input type="password" id="add-guru-password" required minlength="6" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="Minimal 6 karakter">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-2 text-sm font-medium">NIP (Opsional)</label>
              <input type="text" id="add-guru-nip" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="Masukkan NIP">
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Telepon (Opsional)</label>
              <input type="text" id="add-guru-phone" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="08123...">
            </div>
          </div>

          <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button type="button" id="btn-cancel-add-modal" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50">Batal</button>
            <button type="submit" id="btn-submit-add-guru" class="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors shadow-sm">Tambahkan Guru</button>
          </div>
        </form>
      </div>
    </div>
  `;

  app.innerHTML = renderAdminLayout('Data Guru', content);
  attachAdminLayoutEvents();

  const tbody = document.getElementById('guru-table-body');
  const modal = document.getElementById('modal-guru');
  const modalAdd = document.getElementById('modal-add-guru');
  let currentGurus = [];

  const loadData = async () => {
    tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center">Memuat data...</td></tr>';
    try {
      const { data: profiles, error: pError } = await supabase.from('profiles').select('*').eq('role', 'guru');
      if (pError) throw pError;

      const { data: teachers, error: tError } = await supabase.from('teachers').select('*');
      if (tError) throw tError;

      currentGurus = profiles.map(p => {
        const teacherData = teachers.find(t => t.id === p.id) || {};
        return {
          ...p,
          nip: teacherData.nip || '',
          phone: teacherData.phone || ''
        };
      });

      renderTable();
    } catch (error) {
      Swal.fire('Error', 'Gagal memuat data guru: ' + error.message, 'error');
      tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-red-500">Gagal memuat data</td></tr>';
    }
  };

  const renderTable = () => {
    if (currentGurus.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-gray-500">Belum ada data guru. Silakan tambah guru baru.</td></tr>';
      return;
    }

    tbody.innerHTML = currentGurus.map(g => `
      <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
        <td class="px-6 py-4 font-medium text-gray-900 dark:text-white">
          <div class="flex items-center gap-3">
             <div class="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold shadow-sm border border-orange-200">
               ${g.full_name ? g.full_name.charAt(0).toUpperCase() : 'G'}
             </div>
             ${g.full_name || 'Tanpa Nama'}
          </div>
        </td>
        <td class="px-6 py-4">${g.email || '-'}</td>
        <td class="px-6 py-4">${g.nip || '<span class="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md border border-red-100 uppercase tracking-wider">Belum diisi</span>'}</td>
        <td class="px-6 py-4">${g.phone || '-'}</td>
        <td class="px-6 py-4 text-right">
          <button class="btn-edit font-medium text-primary-600 hover:underline hover:text-primary-800" data-id="${g.id}">Lengkapi Data</button>
        </td>
      </tr>
    `).join('');

    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        openModal(id);
      });
    });
  };

  // --- Modals Logic ---
  const openModal = (id) => {
    const guru = currentGurus.find(g => g.id === id);
    if (!guru) return;
    document.getElementById('guru-id').value = guru.id;
    document.getElementById('guru-name').value = guru.full_name || guru.email;
    document.getElementById('guru-nip').value = guru.nip || '';
    document.getElementById('guru-phone').value = guru.phone || '';
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  const closeModal = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.getElementById('guru-form').reset();
  };

  const openAddModal = () => {
    modalAdd.classList.remove('hidden');
    modalAdd.classList.add('flex');
  };

  const closeAddModal = () => {
    modalAdd.classList.add('hidden');
    modalAdd.classList.remove('flex');
    document.getElementById('add-guru-form').reset();
  };

  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);
  
  document.getElementById('btn-add-guru').addEventListener('click', openAddModal);
  document.getElementById('btn-close-add-modal').addEventListener('click', closeAddModal);
  document.getElementById('btn-cancel-add-modal').addEventListener('click', closeAddModal);
  
  document.getElementById('btn-refresh').addEventListener('click', loadData);

  // --- Edit Guru Form Submit ---
  document.getElementById('guru-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('guru-id').value;
    const nip = document.getElementById('guru-nip').value;
    const phone = document.getElementById('guru-phone').value;

    const btnSave = document.getElementById('btn-save-guru');
    btnSave.disabled = true;
    btnSave.innerHTML = '<span class="animate-pulse">Menyimpan...</span>';

    try {
      const payload = { id, nip, phone };
      const { error } = await supabase.from('teachers').upsert([payload]);
      
      if (error) throw error;
      Swal.fire({ title: 'Sukses', text: 'Data guru berhasil diperbarui.', icon: 'success', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
      closeModal();
      loadData();
    } catch (error) {
      Swal.fire('Error', 'Gagal menyimpan data: ' + error.message, 'error');
    } finally {
      btnSave.disabled = false;
      btnSave.textContent = 'Simpan Data';
    }
  });

  // --- Add Guru Form Submit ---
  document.getElementById('add-guru-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const serviceKey = document.getElementById('add-guru-service-key').value.trim();
    const name = document.getElementById('add-guru-name').value.trim();
    const email = document.getElementById('add-guru-email').value.trim();
    const password = document.getElementById('add-guru-password').value;
    const nip = document.getElementById('add-guru-nip').value.trim();
    const phone = document.getElementById('add-guru-phone').value.trim();

    const btnSubmit = document.getElementById('btn-submit-add-guru');
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span class="animate-pulse">Memproses...</span>';

    try {
      // Create admin client
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const adminClient = createClient(supabaseUrl, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false }
      });

      // 1. Create Auth User
      const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true,
      });

      if (authError) throw new Error(`Gagal membuat akun: ${authError.message}`);
      const newUserId = authData.user.id;

      // 2. Insert Profile
      const { error: profileError } = await adminClient.from('profiles').insert({
        id: newUserId,
        email: email,
        full_name: name,
        role: 'guru'
      });
      if (profileError) throw new Error(`Gagal membuat profil: ${profileError.message}`);

      // 3. Insert Teachers record (if NIP or phone provided)
      if (nip || phone) {
        const { error: teacherError } = await adminClient.from('teachers').insert({
          id: newUserId,
          nip: nip || null,
          phone: phone || null
        });
        if (teacherError) throw new Error(`Gagal menyimpan NIP/Telepon: ${teacherError.message}`);
      }

      Swal.fire('Berhasil!', `Akun guru ${name} telah dibuat dan siap login.`, 'success');
      closeAddModal();
      loadData();
    } catch (error) {
      Swal.fire('Error Penambahan Data', error.message, 'error');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Tambahkan Guru';
    }
  });

  // Initial load
  loadData();
};
