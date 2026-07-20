import { supabase } from '../../config/supabase';
import { renderGuruLayout, attachGuruLayoutEvents } from '../../components/GuruLayout';
import Swal from 'sweetalert2';

export const renderGuruJurnal = async () => {
  const app = document.getElementById('router-view');

  const content = `
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-gray-800 dark:text-white">Validasi Jurnal Kegiatan</h2>
          <p class="text-sm text-gray-500 mt-1">Review dan setujui jurnal harian siswa.</p>
        </div>
        <button id="btn-refresh" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          Refresh
        </button>
      </div>
      
      <div class="p-6">
        <div id="jurnal-container" class="space-y-4">
           <div class="text-center text-gray-500 py-8">Memuat data jurnal...</div>
        </div>
      </div>
    </div>
  `;

  app.innerHTML = renderGuruLayout('Validasi Jurnal', content);
  attachGuruLayoutEvents();

  const container = document.getElementById('jurnal-container');
  const btnRefresh = document.getElementById('btn-refresh');
  
  let currentJournals = [];

  const loadData = async () => {
    container.innerHTML = '<div class="text-center text-gray-500 py-8"><svg class="animate-spin h-8 w-8 mx-auto text-orange-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Memuat jurnal...</div>';
    btnRefresh.disabled = true;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      // 1. Fetch Company assigned to this guru
      const { data: companies, error: cError } = await supabase
        .from('companies')
        .select('id')
        .eq('guru_id', session.user.id);
        
      if (cError) throw cError;

      if (!companies || companies.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-8">Anda belum ditugaskan ke Tempat PKL manapun.</div>';
        btnRefresh.disabled = false;
        return;
      }
      
      const companyIds = companies.map(c => c.id);

      // 2. Get students in those companies
      const { data: students, error: sError } = await supabase
        .from('students')
        .select('id, companies(name)')
        .in('company_id', companyIds);

      if (sError) throw sError;

      if (!students || students.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-8">Belum ada siswa yang ditugaskan kepada Anda.</div>';
        btnRefresh.disabled = false;
        return;
      }

      const studentIds = students.map(s => s.id);

      // Fetch profiles for names
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', studentIds);

      // Fetch journals
      const { data: journals, error: jError } = await supabase
        .from('journals')
        .select('*')
        .in('student_id', studentIds)
        .order('date', { ascending: false })
        .order('time_start', { ascending: false });
        
      if (jError) throw jError;

      if (!journals || journals.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-8 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">Belum ada jurnal yang disubmit oleh siswa bimbingan Anda.</div>';
        btnRefresh.disabled = false;
        return;
      }

      currentJournals = journals;

      const html = journals.map(j => {
        const student = students.find(s => s.id === j.student_id);
        const profile = profiles.find(p => p.id === j.student_id);
        const studentName = profile?.full_name || 'Tanpa Nama';
        const companyName = student?.companies?.name || '-';
        
        const isApproved = j.guru_approved === 'approved';
        
        return `
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex flex-col md:flex-row justify-between gap-4">
              
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <span class="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-gray-700 dark:text-gray-300">${j.date}</span>
                  <span class="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">${j.activity_type}</span>
                  ${isApproved ? '<span class="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded flex items-center gap-1"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Disetujui</span>' : '<span class="bg-orange-100 text-orange-800 text-xs font-semibold px-2.5 py-0.5 rounded flex items-center gap-1"><svg class="w-3 h-3 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Menunggu</span>'}
                </div>
                
                <h3 class="text-lg font-bold text-gray-900 dark:text-white mt-2 mb-1">${j.title}</h3>
                
                <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-3">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                  <span class="font-medium">${studentName}</span>
                  <span class="text-gray-300 dark:text-gray-600">•</span>
                  <span>${companyName}</span>
                  <span class="text-gray-300 dark:text-gray-600">•</span>
                  <span class="font-mono text-xs bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200 dark:bg-gray-700 dark:border-gray-600">${j.time_start.slice(0,5)} - ${j.time_end.slice(0,5)}</span>
                </div>
                
                <p class="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800 leading-relaxed">
                  ${j.description.replace(/n/g, '<br>')}
                </p>
              </div>

              <div class="flex md:flex-col justify-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-gray-100 dark:border-gray-700 pt-4 md:pt-0 md:pl-4">
                ${isApproved ? `
                  <button class="btn-reject w-full bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300 font-medium rounded-lg text-sm px-4 py-2.5 text-center transition-colors shadow-sm" data-id="${j.id}">
                    Batalkan Validasi
                  </button>
                ` : `
                  <button class="btn-approve w-full bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg text-sm px-4 py-2.5 text-center transition-colors shadow-sm flex items-center justify-center gap-2" data-id="${j.id}">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                    Setujui Jurnal
                  </button>
                `}
              </div>
              
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = html;

      // Attach events
      document.querySelectorAll('.btn-approve').forEach(btn => {
        btn.addEventListener('click', (e) => updateStatus(e.target.closest('button').getAttribute('data-id'), 'approved'));
      });
      document.querySelectorAll('.btn-reject').forEach(btn => {
        btn.addEventListener('click', (e) => updateStatus(e.target.closest('button').getAttribute('data-id'), 'pending'));
      });

    } catch (error) {
      console.error(error);
      container.innerHTML = `<div class="text-center text-red-500 py-8">Gagal memuat data: ${error.message}</div>`;
    } finally {
      btnRefresh.disabled = false;
    }
  };

  const updateStatus = async (id, status) => {
    try {
      Swal.fire({
        title: 'Memproses...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const { error } = await supabase
        .from('journals')
        .update({ guru_approved: status })
        .eq('id', id);

      if (error) throw error;

      Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: status === 'approved' ? 'Jurnal disetujui.' : 'Validasi jurnal dibatalkan.',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
      });

      loadData();
    } catch (error) {
      Swal.fire('Gagal', error.message, 'error');
    }
  };

  btnRefresh.addEventListener('click', loadData);
  loadData();
};
