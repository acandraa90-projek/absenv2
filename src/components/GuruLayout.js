import { supabase } from '../config/supabase';
import { navigate } from '../router';

export const renderGuruLayout = (title, contentHTML) => {
  const currentPath = window.location.hash.replace('#', '');
  
  const navItems = [
    { path: '/guru', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Dashboard' },
    { path: '/guru/siswa', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', label: 'Siswa Bimbingan' },
    { path: '/guru/jurnal', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', label: 'Validasi Jurnal' },
  ];

  const sidebarLinks = navItems.map(item => `
    <a href="#${item.path}" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentPath === item.path ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${item.icon}"></path></svg>
      <span class="font-medium">${item.label}</span>
    </a>
  `).join('');

  const layout = `
    <div class="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      
      <!-- Sidebar Desktop -->
      <aside class="hidden md:flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-full">
        <div class="p-6">
          <h1 class="text-2xl font-bold text-orange-600 tracking-tight">SIMPKL</h1>
          <p class="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">Panel Guru</p>
        </div>
        <nav class="flex-1 px-4 space-y-1 overflow-y-auto">
          ${sidebarLinks}
        </nav>
        <div class="p-4 border-t border-gray-200 dark:border-gray-800">
          <button id="btn-logout-desktop" class="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            <span class="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col h-full overflow-hidden relative">
        
        <!-- Mobile Header -->
        <header class="md:hidden bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 z-30 px-4 py-3 flex justify-between items-center sticky top-0">
          <div class="flex items-center gap-3">
            <button id="btn-mobile-menu" class="text-gray-600 dark:text-gray-300">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <h1 class="text-lg font-bold text-gray-800 dark:text-white">${title}</h1>
          </div>
          <button id="btn-logout-mobile" class="text-sm font-medium text-red-500 hover:text-red-700">Logout</button>
        </header>

        <!-- Desktop Header -->
        <header class="hidden md:flex bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 z-30 px-8 py-4 items-center justify-between">
           <h1 class="text-xl font-bold text-gray-800 dark:text-white">${title}</h1>
           <div class="flex items-center gap-4">
             <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold">G</div>
             <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Guru Pembimbing</span>
           </div>
        </header>

        <!-- Page Content -->
        <main class="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <!-- Mobile Menu Overlay -->
          <div id="mobile-menu" class="fixed inset-0 bg-gray-900/50 z-40 hidden md:hidden backdrop-blur-sm transition-opacity opacity-0"></div>
          
          <!-- Mobile Sidebar -->
          <div id="mobile-sidebar" class="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-900 shadow-2xl z-50 transform -translate-x-full transition-transform duration-300 md:hidden flex flex-col">
            <div class="p-6 flex justify-between items-center">
              <div>
                <h1 class="text-2xl font-bold text-orange-600 tracking-tight">SIMPKL</h1>
                <p class="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">Panel Guru</p>
              </div>
              <button id="btn-close-menu" class="text-gray-500 hover:text-gray-700">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <nav class="flex-1 px-4 space-y-1 overflow-y-auto">
              ${sidebarLinks}
            </nav>
          </div>

          ${contentHTML}
        </main>
      </div>
    </div>
  `;

  return layout;
};

export const attachGuruLayoutEvents = () => {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const btnLogoutDesktop = document.getElementById('btn-logout-desktop');
  const btnLogoutMobile = document.getElementById('btn-logout-mobile');
  
  if (btnLogoutDesktop) btnLogoutDesktop.addEventListener('click', handleLogout);
  if (btnLogoutMobile) btnLogoutMobile.addEventListener('click', handleLogout);

  // Mobile Menu Logic
  const btnMobileMenu = document.getElementById('btn-mobile-menu');
  const btnCloseMenu = document.getElementById('btn-close-menu');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileSidebar = document.getElementById('mobile-sidebar');

  const openMenu = () => {
    mobileMenu.classList.remove('hidden');
    // trigger reflow
    void mobileMenu.offsetWidth;
    mobileMenu.classList.remove('opacity-0');
    mobileSidebar.classList.remove('-translate-x-full');
  };

  const closeMenu = () => {
    mobileSidebar.classList.add('-translate-x-full');
    mobileMenu.classList.add('opacity-0');
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
    }, 300);
  };

  if (btnMobileMenu) btnMobileMenu.addEventListener('click', openMenu);
  if (btnCloseMenu) btnCloseMenu.addEventListener('click', closeMenu);
  if (mobileMenu) mobileMenu.addEventListener('click', closeMenu);
};
