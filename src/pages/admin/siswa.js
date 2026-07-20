import { supabase } from '../../config/supabase';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';
import { renderAdminLayout, attachAdminLayoutEvents } from '../../components/AdminLayout';
import * as XLSX from 'xlsx';

export const renderAdminSiswa = async () => {
  const app = document.getElementById('router-view');
  
  const content = `
    <div class="card mb-6">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
        <div>
          <h2 class="text-lg font-bold">Data Siswa PKL</h2>
          <p class="text-sm text-gray-500">Daftar akun siswa yang terdaftar di sistem. Klik Edit untuk menempatkan mereka di Tempat PKL.</p>
        </div>
        <div class="flex gap-2">
           <button id="btn-import-siswa" class="btn-primary py-2 px-4 text-sm flex items-center gap-2 bg-green-600 hover:bg-green-700">
             <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
             Import Excel/CSV
           </button>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" class="px-6 py-3">Nama Siswa</th>
              <th scope="col" class="px-6 py-3">NISN</th>
              <th scope="col" class="px-6 py-3">Kelas & Jurusan</th>
              <th scope="col" class="px-6 py-3">Tempat PKL</th>
              <th scope="col" class="px-6 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody id="siswa-table-body">
            <tr>
              <td colspan="5" class="px-6 py-4 text-center">Memuat data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form Edit Siswa (Existing) -->
    <div id="modal-siswa" class="fixed inset-0 bg-gray-900/50 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">Lengkapi Data & Penempatan PKL</h3>
          <button id="btn-close-modal" class="text-gray-400 hover:text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        <form id="siswa-form" class="p-6 space-y-4">
          <input type="hidden" id="siswa-id">
          
          <div>
            <label class="block mb-2 text-sm font-medium">Nama Siswa</label>
            <input type="text" id="siswa-name" readonly class="bg-gray-100 border border-gray-300 text-gray-500 text-sm rounded-lg block w-full p-2.5 cursor-not-allowed">
            <p class="text-xs text-gray-500 mt-1">*Nama diubah oleh siswa sendiri di profilnya.</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-2 text-sm font-medium">NISN</label>
              <input type="text" id="siswa-nisn" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Kelas</label>
              <input type="text" id="siswa-kelas" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Contoh: XII">
            </div>
          </div>
          
          <div>
            <label class="block mb-2 text-sm font-medium">Jurusan</label>
            <input type="text" id="siswa-jurusan" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
          </div>

          <div>
            <label class="block mb-2 text-sm font-medium">Penempatan PKL (Perusahaan)</label>
            <select id="siswa-company" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
              <option value="">Belum Ditempatkan</option>
            </select>
          </div>

          <div class="flex justify-end gap-3 mt-6">
            <button type="button" id="btn-cancel-modal" class="px-5 py-2.5 text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:text-white">Batal</button>
            <button type="submit" id="btn-save-siswa" class="btn-primary px-5 py-2.5 text-sm font-medium">Simpan Data</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Import Excel/CSV -->
    <div id="modal-import" class="fixed inset-0 bg-gray-900/50 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
             <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
             Import Data Siswa (Excel/CSV)
          </h3>
          <button id="btn-close-import" class="text-gray-400 hover:text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        <div class="p-6 overflow-y-auto flex-1 space-y-4">
           <div class="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-4 rounded-lg text-sm border border-blue-200 dark:border-blue-800">
             <p class="font-bold mb-1">Panduan Import:</p>
             <ul class="list-disc ml-5 space-y-1 mb-3">
                <li>Siapkan file Excel (.xlsx) atau CSV dengan format Header (Baris 1): <b>nama, email, password, nisn, kelas, jurusan</b>.</li>
                <li>Pastikan email belum pernah terdaftar di sistem. Password minimal 6 karakter.</li>
                <li>Untuk mengeksekusi import akun, Anda wajib memasukkan <b>Service Role Key</b> dari Supabase (Settings > API).</li>
             </ul>
             <button id="btn-download-template" class="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 py-1.5 px-3 rounded-lg font-medium flex items-center gap-1 transition-colors">
               <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
               Download Format Excel (.xlsx)
             </button>
           </div>

           <div class="space-y-3">
             <label class="block text-sm font-medium">Service Role Key (Bypass Auth Limit)</label>
             <input type="password" id="import-service-key" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...">
             <p class="text-xs text-gray-500">Kunci ini tidak disimpan dan hanya digunakan 1x untuk pembuatan akun secara bulk.</p>
           </div>

           <div class="space-y-3">
             <label class="block text-sm font-medium">Pilih File Excel atau CSV</label>
             <input type="file" id="import-file" accept=".xlsx, .xls, .csv" class="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400">
           </div>

           <!-- Preview Table -->
           <div id="import-preview-container" class="hidden mt-4">
              <h4 class="font-bold text-sm mb-2">Pratinjau Data (<span id="import-count">0</span> baris)</h4>
              <div class="overflow-x-auto max-h-60 border rounded-lg">
                <table class="w-full text-xs text-left text-gray-500">
                  <thead class="bg-gray-100 sticky top-0">
                     <tr id="import-preview-head"></tr>
                  </thead>
                  <tbody id="import-preview-body"></tbody>
                </table>
              </div>
           </div>
        </div>

        <div class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3 bg-gray-50 dark:bg-gray-800">
           <button type="button" id="btn-cancel-import" class="px-5 py-2.5 text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded-lg hover:bg-gray-100">Batal</button>
           <button type="button" id="btn-execute-import" class="btn-primary px-5 py-2.5 text-sm font-medium hidden bg-green-600 hover:bg-green-700">Mulai Import</button>
        </div>
      </div>
    </div>
  `;

  app.innerHTML = renderAdminLayout('Manajemen Siswa PKL', content);
  attachAdminLayoutEvents();

  // Load companies for the select dropdown
  let companiesList = [];
  const loadSelectOptions = async () => {
    const { data: companies } = await supabase.from('companies').select('id, name, guru_id').order('name');
    if (companies) {
      companiesList = companies;
      const select = document.getElementById('siswa-company');
      select.innerHTML = '<option value="">Belum Ditempatkan</option>' + 
        companies.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
  };

  const loadData = async () => {
    // 1. Get all profiles with role 'siswa'
    const { data: profiles, error: pError } = await supabase.from('profiles').select('*').eq('role', 'siswa');
    
    // 2. Get all student details with company info
    const { data: students, error: sError } = await supabase.from('students').select('*, companies(name)');
    
    const tbody = document.getElementById('siswa-table-body');
    
    if (pError) {
      tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-red-500">${pError.message}</td></tr>`;
      return;
    }

    if (!profiles || profiles.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center">Belum ada akun siswa yang terdaftar. Arahkan siswa untuk mendaftar lewat halaman Registrasi atau gunakan fitur Import.</td></tr>`;
      return;
    }

    // Combine data
    const combined = profiles.map(p => {
      const detail = students?.find(s => s.id === p.id) || {};
      return { ...p, ...detail, detail_exists: !!detail.id };
    });

    // Make global for modal
    window.__currentSiswaData = combined;

    tbody.innerHTML = combined.map(s => `
      <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
        <th scope="row" class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-bold">${s.full_name?.charAt(0) || '?'}</div>
          ${s.full_name || '-'}
        </th>
        <td class="px-6 py-4">
          ${s.nisn || '<span class="text-red-500 italic">Belum diisi</span>'}
        </td>
        <td class="px-6 py-4">
          ${s.kelas ? s.kelas + ' ' + s.jurusan : '-'}
        </td>
        <td class="px-6 py-4">
          ${s.companies?.name ? `<span class="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">${s.companies.name}</span>` : '<span class="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">Belum Ditempatkan</span>'}
        </td>
        <td class="px-6 py-4 text-right">
          <button class="font-medium text-blue-600 dark:text-blue-500 hover:underline btn-edit" data-id="${s.id}">${s.detail_exists ? 'Edit' : 'Lengkapi & Tempatkan'}</button>
        </td>
      </tr>
    `).join('');

    // Attach edit events
    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const siswa = window.__currentSiswaData.find(x => x.id === id);
        openModal(siswa);
      });
    });
  };

  // ----- EDIT MODAL LOGIC -----
  const modal = document.getElementById('modal-siswa');
  const form = document.getElementById('siswa-form');
  
  const openModal = (data) => {
    form.reset();
    document.getElementById('siswa-id').value = data.id;
    document.getElementById('siswa-name').value = data.full_name || '';
    document.getElementById('siswa-nisn').value = data.nisn || '';
    document.getElementById('siswa-kelas').value = data.kelas || '';
    document.getElementById('siswa-jurusan').value = data.jurusan || '';
    document.getElementById('siswa-company').value = data.company_id || '';
    
    modal.classList.remove('hidden');
  };

  const closeModal = () => modal.classList.add('hidden');

  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('siswa-id').value;
    const companyId = document.getElementById('siswa-company').value;
    
    const payload = {
      id: id,
      nisn: document.getElementById('siswa-nisn').value,
      kelas: document.getElementById('siswa-kelas').value,
      jurusan: document.getElementById('siswa-jurusan').value,
      company_id: companyId ? companyId : null
    };

    const btnSave = document.getElementById('btn-save-siswa');
    btnSave.disabled = true;
    btnSave.textContent = 'Menyimpan...';

    const { error } = await supabase.from('students').upsert([payload]);

    btnSave.disabled = false;
    btnSave.textContent = 'Simpan Data';

    if (error) {
      Swal.fire('Gagal Menyimpan', error.message, 'error');
    } else {
      Swal.fire('Berhasil', 'Data Siswa & Penempatan berhasil disimpan', 'success');
      closeModal();
      loadData();
    }
  });


  // ----- IMPORT MODAL LOGIC -----
  const modalImport = document.getElementById('modal-import');
  let parsedExcelData = [];

  document.getElementById('btn-import-siswa').addEventListener('click', () => {
    document.getElementById('import-file').value = '';
    document.getElementById('import-preview-container').classList.add('hidden');
    document.getElementById('btn-execute-import').classList.add('hidden');
    parsedExcelData = [];
    modalImport.classList.remove('hidden');
  });

  const closeImportModal = () => modalImport.classList.add('hidden');
  document.getElementById('btn-close-import').addEventListener('click', closeImportModal);
  document.getElementById('btn-cancel-import').addEventListener('click', closeImportModal);

  document.getElementById('btn-download-template').addEventListener('click', () => {
    // Generate an Excel workbook from array of arrays
    const ws_data = [
      ["nama", "email", "password", "nisn", "kelas", "jurusan"],
      ["Andi Candra", "andi@tes.com", "rahasia123", "12345678", "XII", "RPL"],
      ["Budi Santoso", "budi@tes.com", "rahasia123", "87654321", "XII", "RPL"]
    ];
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    
    // Auto size columns roughly
    ws['!cols'] = [{wch: 20}, {wch: 25}, {wch: 15}, {wch: 15}, {wch: 10}, {wch: 20}];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");
    
    // Trigger download
    XLSX.writeFile(wb, "Format_Import_Siswa.xlsx");
  });

  // Excel Parser
  document.getElementById('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Ambil Sheet pertama
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Konversi ke JSON (array of objects)
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // read as array of arrays
        
        if (jsonData.length < 2) {
          Swal.fire('Error', 'File Excel kosong atau tidak memiliki baris data di bawah header.', 'error');
          return;
        }

        const rawHeaders = jsonData[0];
        const headers = rawHeaders.map(h => (h ? String(h).trim().toLowerCase() : ''));
        
        // Validation headers
        const requiredHeaders = ['nama', 'email', 'password', 'nisn', 'kelas', 'jurusan'];
        const missing = requiredHeaders.filter(rh => !headers.includes(rh));
        if(missing.length > 0) {
          Swal.fire('Error', `Format tabel salah. Kolom hilang: ${missing.join(', ')}`, 'error');
          return;
        }

        parsedExcelData = [];
        const thead = document.getElementById('import-preview-head');
        const tbody = document.getElementById('import-preview-body');
        
        thead.innerHTML = headers.map(h => `<th class="px-3 py-2">${h.toUpperCase()}</th>`).join('');
        tbody.innerHTML = '';

        for (let i = 1; i < jsonData.length; i++) {
          const rowValues = jsonData[i];
          // Abaikan baris kosong sepenuhnya
          if (!rowValues || rowValues.length === 0) continue;
          
          const rowData = {};
          let rowHtml = '';
          let isEmptyRow = true;

          headers.forEach((h, index) => {
            let val = rowValues[index] !== undefined ? String(rowValues[index]).trim() : '';
            if (val) isEmptyRow = false;
            rowData[h] = val;
            rowHtml += `<td class="px-3 py-2 truncate max-w-[150px]">${val}</td>`;
          });
          
          if (!isEmptyRow) {
            parsedExcelData.push(rowData);
            tbody.innerHTML += `<tr class="border-b">${rowHtml}</tr>`;
          }
        }

        document.getElementById('import-count').textContent = parsedExcelData.length;
        document.getElementById('import-preview-container').classList.remove('hidden');
        document.getElementById('btn-execute-import').classList.remove('hidden');
      } catch (err) {
        Swal.fire('Error Parsing Excel', 'Gagal membaca file. Pastikan formatnya .xlsx atau .xls yang valid. ' + err.message, 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  });

  // Execute Import
  document.getElementById('btn-execute-import').addEventListener('click', async () => {
    const serviceKey = document.getElementById('import-service-key').value.trim();
    if (!serviceKey) {
      Swal.fire('Error', 'Service Role Key wajib diisi untuk melakukan bulk import', 'warning');
      return;
    }

    if (parsedExcelData.length === 0) return;

    // Create Admin Client
    const adminClient = createClient(import.meta.env.VITE_SUPABASE_URL, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const btn = document.getElementById('btn-execute-import');
    btn.disabled = true;
    let successCount = 0;
    let errorCount = 0;

    Swal.fire({
      title: 'Proses Import...',
      html: 'Mohon tunggu, jangan tutup halaman ini.',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    for (let i = 0; i < parsedExcelData.length; i++) {
      const row = parsedExcelData[i];
      try {
        // Skip invalid rows
        if (!row.email || !row.password) {
          throw new Error('Email atau Password kosong');
        }

        // 1. Create Auth User
        const { data: authData, error: authErr } = await adminClient.auth.admin.createUser({
          email: row.email,
          password: row.password,
          email_confirm: true,
          user_metadata: { full_name: row.nama }
        });

        if (authErr) throw authErr;

        const userId = authData.user.id;

        // 2. Insert into Profiles (might fail if trigger already created it, so use upsert)
        await adminClient.from('profiles').upsert({
          id: userId,
          full_name: row.nama,
          role: 'siswa'
        });

        // 3. Insert into Students
        await adminClient.from('students').upsert({
          id: userId,
          nisn: row.nisn,
          kelas: row.kelas,
          jurusan: row.jurusan
        });

        successCount++;
      } catch (err) {
        console.error('Failed importing row', row.email, err);
        errorCount++;
      }
    }

    btn.disabled = false;
    closeImportModal();
    loadData();

    Swal.fire(
      'Import Selesai',
      `Berhasil: ${successCount} siswa<br>Gagal: ${errorCount} siswa (mungkin email ganda atau kosong)`,
      errorCount > 0 ? 'warning' : 'success'
    );
  });


  // Initial load
  loadSelectOptions();
  loadData();
};
