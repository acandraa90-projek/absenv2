import { supabase } from '../../config/supabase';
import { renderGuruLayout, attachGuruLayoutEvents } from '../../components/GuruLayout';
import Swal from 'sweetalert2';

export const renderGuruSiswa = async () => {
  const app = document.getElementById('router-view');

  const content = `
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-gray-800 dark:text-white">Daftar Siswa Bimbingan</h2>
          <p class="text-sm text-gray-500 mt-1">Pantau rekap absensi anak didik Anda.</p>
        </div>
        <button id="btn-refresh" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          Refresh
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-300">
            <tr>
              <th scope="col" class="px-6 py-4">Nama Siswa</th>
              <th scope="col" class="px-6 py-4">Kelas & Jurusan</th>
              <th scope="col" class="px-6 py-4">Tempat PKL</th>
              <th scope="col" class="px-6 py-4 text-center">Rekap Hadir</th>
              <th scope="col" class="px-6 py-4 text-center">Rekap Sakit</th>
              <th scope="col" class="px-6 py-4 text-center">Rekap Izin</th>
            </tr>
          </thead>
          <tbody id="table-body">
            <tr>
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">Memuat data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  app.innerHTML = renderGuruLayout('Siswa Bimbingan', content);
  attachGuruLayoutEvents();

  const tbody = document.getElementById('table-body');
  const btnRefresh = document.getElementById('btn-refresh');

  const loadData = async () => {
    tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">Memuat data...</td></tr>';
    btnRefresh.disabled = true;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      // 1. Fetch companies assigned to this guru
      const { data: companies, error: cError } = await supabase
        .from('companies')
        .select('id, name')
        .eq('guru_id', session.user.id);
        
      if (cError) throw cError;
      
      if (!companies || companies.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">Anda belum ditugaskan ke Tempat PKL manapun.</td></tr>';
        btnRefresh.disabled = false;
        return;
      }
      
      const companyIds = companies.map(c => c.id);

      // 2. Fetch students assigned to those companies
      const { data: students, error: sError } = await supabase
        .from('students')
        .select('*, companies(name)')
        .in('company_id', companyIds);

      if (sError) throw sError;

      if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">Belum ada siswa yang ditugaskan kepada Anda.</td></tr>';
        btnRefresh.disabled = false;
        return;
      }

      const studentIds = students.map(s => s.id);

      // Fetch profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', studentIds);

      // Fetch presences
      const { data: presences } = await supabase
        .from('presences')
        .select('*')
        .in('student_id', studentIds);

      const html = students.map(s => {
        const profile = profiles?.find(p => p.id === s.id) || {};
        const stuPresences = presences?.filter(p => p.student_id === s.id) || [];
        
        // Cukup simpel: asumsikan valid=hadir, (sakit/izin ditarik dari type atau status jika ada tabel izin khusus. 
        // Saat ini sistem absen_v2 kita hanya punya status valid/invalid dan type datang/pulang.
        // Kita hitung Datang yang Valid sebagai Hadir.
        const hadir = stuPresences.filter(p => p.status === 'valid' && p.type === 'datang').length;
        const sakit = 0; // Fitur pengajuan sakit/izin belum diimplementasikan di tabel presences
        const izin = 0;  // Fitur pengajuan sakit/izin belum diimplementasikan

        return `
          <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <td class="px-6 py-4 font-medium text-gray-900 dark:text-white flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                ${profile.full_name ? profile.full_name.charAt(0).toUpperCase() : '?'}
              </div>
              ${profile.full_name || 'Tanpa Nama'}
            </td>
            <td class="px-6 py-4">${s.kelas || '-'} ${s.jurusan || ''}</td>
            <td class="px-6 py-4">
              ${s.companies?.name ? `<span class="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">${s.companies.name}</span>` : '<span class="text-xs text-red-500">Belum ditempatkan</span>'}
            </td>
            <td class="px-6 py-4 text-center">
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-50 text-green-600 font-bold">${hadir}</span>
            </td>
            <td class="px-6 py-4 text-center">
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-50 text-orange-600 font-bold">${sakit}</span>
            </td>
            <td class="px-6 py-4 text-center">
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-50 text-red-600 font-bold">${izin}</span>
            </td>
          </tr>
        `;
      }).join('');

      tbody.innerHTML = html;
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
      tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-red-500">Gagal memuat data</td></tr>';
    } finally {
      btnRefresh.disabled = false;
    }
  };

  btnRefresh.addEventListener('click', loadData);
  loadData();
};
