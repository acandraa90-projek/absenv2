import { supabase } from '../../config/supabase';
import Swal from 'sweetalert2';

export const renderRegister = () => {
  const app = document.getElementById('router-view');
  app.innerHTML = `
    <div class="flex min-h-screen items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <div class="card w-full max-w-md">
        <div class="text-center mb-8">
          <h1 class="text-2xl font-bold text-primary-600 mb-2">Buat Akun Baru</h1>
          <p class="text-gray-500 text-sm">Sistem Monitoring Praktik Kerja Lapangan</p>
        </div>
        
        <form id="register-form" class="space-y-4">
          <div>
            <label for="reg-name" class="block mb-2 text-sm font-medium">Nama Lengkap</label>
            <input type="text" id="reg-name" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required placeholder="John Doe">
          </div>
          <div>
            <label for="reg-email" class="block mb-2 text-sm font-medium">Email</label>
            <input type="email" id="reg-email" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required placeholder="admin@simpka.com">
          </div>
          <div>
            <label for="reg-password" class="block mb-2 text-sm font-medium">Password (Min 6 Karakter)</label>
            <input type="password" id="reg-password" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required minlength="6">
          </div>
          <div>
            <label for="reg-role" class="block mb-2 text-sm font-medium">Daftar Sebagai</label>
            <select id="reg-role" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
              <option value="admin">Administrator (Admin)</option>
              <option value="siswa">Siswa PKL</option>
              <option value="guru">Guru Pembimbing</option>
              <option value="industri">Pembimbing Industri</option>
            </select>
            <p class="text-xs text-orange-500 mt-1">*Untuk keperluan testing, Anda bisa memilih Role apa saja.</p>
          </div>
          
          <button type="submit" id="btn-submit-reg" class="btn-primary w-full mt-4">Daftar Sekarang</button>
        </form>
        
        <div class="mt-6 text-center text-sm">
          <p class="text-gray-500">Sudah punya akun? <a href="#/login" class="text-primary-600 hover:underline font-semibold">Masuk di sini</a></p>
        </div>
      </div>
    </div>
  `;

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;
    
    const btn = document.getElementById('btn-submit-reg');
    btn.textContent = 'Memproses...';
    btn.disabled = true;

    try {
      // Create user in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: role // This will be caught by our SQL trigger to assign role in profiles table
          }
        }
      });

      if (error) throw error;
      
      // Fallback: Jika trigger database (Langkah 3) belum dijalankan oleh user,
      // kita bantu insert manual ke tabel profiles agar tidak tersangkut di login.
      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').insert([{
          id: data.user.id,
          full_name: name,
          role: role
        }]);
        
        if (profileError) {
          console.warn('Manual profile insert failed (trigger might have worked):', profileError.message);
        }
      }
      
      Swal.fire({
        title: 'Registrasi Berhasil!',
        text: 'Akun Anda telah dibuat. Jika Email Confirmation tidak aktif di Supabase, Anda bisa langsung masuk.',
        icon: 'success',
        confirmButtonText: 'Lanjut ke Halaman Login'
      }).then(() => {
        window.location.hash = '/login';
      });
      
    } catch (error) {
      console.error('Registration Error:', error);
      let errorMsg = 'Unknown Error';
      if (error && error.message) {
         errorMsg = error.message;
      } else if (error && error.msg) {
         errorMsg = error.msg;
      } else {
         errorMsg = String(error);
      }
      Swal.fire('Registrasi Gagal', errorMsg, 'error');
    } finally {
      btn.textContent = 'Daftar Sekarang';
      btn.disabled = false;
    }
  });
};
