import { supabase } from '../../config/supabase';
import { navigate } from '../../router';

export const renderLogin = () => {
  const app = document.getElementById('router-view');
  app.innerHTML = `
    <div class="flex min-h-screen items-center justify-center p-4">
      <div class="card w-full max-w-md">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-primary-600 mb-2">SIMPKL</h1>
          <p class="text-gray-500">Sistem Monitoring Praktik Kerja Lapangan</p>
        </div>
        
        <form id="login-form" class="space-y-4">
          <div>
            <label for="email" class="block mb-2 text-sm font-medium">Email</label>
            <input type="email" id="email" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
          </div>
          <div>
            <label for="password" class="block mb-2 text-sm font-medium">Password</label>
            <input type="password" id="password" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
          </div>
          
          <button type="submit" class="btn-primary w-full mt-4">Login</button>
        </form>
        
        <div class="mt-6 text-center text-sm">
          <p class="text-gray-500">Belum punya akun? <a href="#/register" class="text-primary-600 hover:underline">Daftar sekarang</a></p>
        </div>
      </div>
    </div>
  `;

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
      // Import Swal dynamically to save initial load time if needed, or just standard import
      // const Swal = (await import('sweetalert2')).default;
      const btn = e.target.querySelector('button');
      btn.textContent = 'Memuat...';
      btn.disabled = true;

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      // Routing logic in router will handle redirect based on role
      window.location.hash = '/'; // Let router decide
      
    } catch (error) {
      alert(error.message); // Will replace with SweetAlert later
      e.target.querySelector('button').textContent = 'Login';
      e.target.querySelector('button').disabled = false;
    }
  });
};
