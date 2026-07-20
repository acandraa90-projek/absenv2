import { supabase } from '../../config/supabase';
import Swal from 'sweetalert2';

export const renderSiswaJurnal = async () => {
  const app = document.getElementById('router-view');
  
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      <!-- Header -->
      <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30 px-4 py-3 flex items-center justify-between">
        <div class="flex items-center">
          <a href="#/siswa" class="mr-3 text-gray-600 dark:text-gray-300">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
          </a>
          <h1 class="text-lg font-bold text-gray-800 dark:text-white">Jurnal Harian</h1>
        </div>
      </header>

      <main class="p-4 max-w-md mx-auto space-y-4">
        <div class="flex justify-between items-center mb-2">
           <h2 class="font-bold text-gray-700 dark:text-gray-200">Riwayat Jurnal</h2>
           <span class="text-sm text-primary-500 font-medium" id="total-jurnal">0 Entri</span>
        </div>
        
        <div id="jurnal-list" class="space-y-3">
           <div class="skeleton h-24 w-full"></div>
           <div class="skeleton h-24 w-full"></div>
        </div>
      </main>

      <!-- FAB to Add Jurnal -->
      <button id="btn-add-jurnal" class="fab">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
      </button>

      <!-- Modal Add Jurnal -->
      <div id="modal-add-jurnal" class="fixed inset-0 bg-black/50 z-50 hidden flex-col justify-end transition-opacity">
         <div class="bg-white dark:bg-gray-800 rounded-t-2xl p-4 h-[85vh] overflow-y-auto w-full max-w-md mx-auto transform transition-transform translate-y-full" id="modal-content">
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-xl font-bold">Tulis Jurnal Baru</h2>
              <button id="btn-close-modal" class="text-gray-500 hover:text-gray-800"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <form id="form-jurnal" class="space-y-4">
               <div>
                 <label class="block mb-1 text-sm font-medium">Kegiatan / Judul</label>
                 <input type="text" id="j-title" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
               </div>
               <div>
                 <label class="block mb-1 text-sm font-medium">Bentuk Aktivitas</label>
                 <select id="j-activity" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                   <option value="Observasi">Observasi</option>
                   <option value="Implementasi">Implementasi / Praktik</option>
                   <option value="Maintanance">Maintenance / Perbaikan</option>
                   <option value="Lainnya">Lainnya</option>
                 </select>
               </div>
               <div class="grid grid-cols-2 gap-3">
                 <div>
                   <label class="block mb-1 text-sm font-medium">Jam Mulai</label>
                   <input type="time" id="j-time-start" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                 </div>
                 <div>
                   <label class="block mb-1 text-sm font-medium">Jam Selesai</label>
                   <input type="time" id="j-time-end" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                 </div>
               </div>
               <div>
                 <label class="block mb-1 text-sm font-medium">Deskripsi Pekerjaan</label>
                 <textarea id="j-desc" rows="4" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"></textarea>
               </div>
               <button type="submit" id="btn-submit-form" class="btn-primary w-full mt-2">Simpan Jurnal</button>
            </form>
         </div>
      </div>
    </div>
  `;

  // Logic
  const listContainer = document.getElementById('jurnal-list');
  const modal = document.getElementById('modal-add-jurnal');
  const modalContent = document.getElementById('modal-content');
  const btnAdd = document.getElementById('btn-add-jurnal');
  const btnClose = document.getElementById('btn-close-modal');
  const form = document.getElementById('form-jurnal');
  
  let studentData = null;

  // Load Journals
  const loadJournals = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data: student } = await supabase.from('students').select('id').eq('id', session.user.id).single();
      studentData = student;

      const { data: journals, error } = await supabase
        .from('journals')
        .select('*')
        .eq('student_id', student.id)
        .order('date', { ascending: false })
        .order('time_start', { ascending: false });

      if (error) throw error;

      document.getElementById('total-jurnal').textContent = `${journals.length} Entri`;
      
      if (journals.length === 0) {
        listContainer.innerHTML = `
          <div class="card text-center p-8">
             <div class="bg-gray-100 dark:bg-gray-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
               <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
             </div>
             <h3 class="font-semibold text-gray-700 dark:text-gray-200">Belum ada jurnal</h3>
             <p class="text-sm text-gray-500 mt-1">Tekan tombol + untuk menambah jurnal hari ini.</p>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = journals.map(j => `
        <div class="card !p-4">
          <div class="flex justify-between items-start mb-2">
            <div>
              <h3 class="font-bold text-gray-800 dark:text-white text-sm">${j.title}</h3>
              <p class="text-xs text-primary-600">${j.activity}</p>
            </div>
            <div class="text-right">
              <span class="text-xs font-semibold px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300">
                ${new Date(j.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
              </span>
            </div>
          </div>
          <p class="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mt-2">${j.description}</p>
          <div class="mt-3 flex justify-between items-center border-t border-gray-100 dark:border-gray-700 pt-2">
             <span class="text-[10px] text-gray-500 font-mono">${j.time_start.slice(0,5)} - ${j.time_end.slice(0,5)}</span>
             <div class="flex gap-1">
               ${j.industri_approved === 'approved' 
                 ? '<span class="w-2 h-2 rounded-full bg-green-500" title="Disetujui Industri"></span>' 
                 : '<span class="w-2 h-2 rounded-full bg-orange-400" title="Menunggu Industri"></span>'}
               ${j.guru_approved === 'approved' 
                 ? '<span class="w-2 h-2 rounded-full bg-green-500" title="Disetujui Guru"></span>' 
                 : '<span class="w-2 h-2 rounded-full bg-orange-400" title="Menunggu Guru"></span>'}
             </div>
          </div>
        </div>
      `).join('');

    } catch (error) {
      console.error(error);
      listContainer.innerHTML = `<p class="text-red-500 text-sm">Gagal memuat jurnal: ${error.message}</p>`;
    }
  };

  // Modal Handlers
  const openModal = () => {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
      modalContent.classList.remove('translate-y-full');
    }, 10);
  };

  const closeModal = () => {
    modalContent.classList.add('translate-y-full');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }, 300);
  };

  btnAdd.addEventListener('click', openModal);
  btnClose.addEventListener('click', closeModal);
  
  // Submit Form
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btnSubmitForm = document.getElementById('btn-submit-form');
    btnSubmitForm.disabled = true;
    btnSubmitForm.textContent = 'Menyimpan...';

    try {
      if(!studentData) throw new Error('Data siswa belum dimuat');
      
      const payload = {
        student_id: studentData.id,
        title: document.getElementById('j-title').value,
        activity: document.getElementById('j-activity').value,
        time_start: document.getElementById('j-time-start').value,
        time_end: document.getElementById('j-time-end').value,
        description: document.getElementById('j-desc').value,
      };

      const { error } = await supabase.from('journals').insert([payload]);
      if (error) throw error;

      Swal.fire('Berhasil', 'Jurnal harian tersimpan', 'success');
      form.reset();
      closeModal();
      loadJournals(); // Reload data
    } catch (error) {
      Swal.fire('Gagal', error.message, 'error');
    } finally {
      btnSubmitForm.disabled = false;
      btnSubmitForm.textContent = 'Simpan Jurnal';
    }
  });

  // Init
  loadJournals();
};
