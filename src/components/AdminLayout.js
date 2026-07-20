import { supabase } from '../config/supabase';
import { navigate } from '../router';

export const renderAdminLayout = (title, contentHTML) => {
  const currentPath = window.location.hash.replace('#', '');
  
  const navItems = [
    { path: '/admin', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Dashboard' },
    { path: '/admin/siswa', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', label: 'Data Siswa' },
    { path: '/admin/guru', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', label: 'Data Guru' },
    { path: '/admin/company', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4', label: 'Tempat PKL' },
    { path: '/admin/absensi', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', label: 'Rekap Absensi' },
  ];

  const sidebarLinks = navItems.map(item => `
    <a href="#${item.path}" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentPath === item.path ? 'bg-primary-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${item.icon}"></path></svg>
      <span class="font-medium">${item.label}</span>
    </a>
  `).join('');

  const layout = `
    <div class="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      
      <!-- Sidebar Desktop -->
      <aside class="hidden md:flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-full">
        <div class="p-6">
          <h1 class="text-2xl font-bold text-primary-600 tracking-tight">SIMPKL</h1>
          <p class="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">Admin Panel</p>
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
             <div class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">A</div>
             <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Administrator</span>
           </div>
        </header>

        <!-- Content Area -->
        <main class="flex-1 overflow-y-auto p-4 md:p-8">
          ${contentHTML}
        </main>
        
        <!-- Mobile Sidebar Overlay (Hidden by default) -->
        <div id="mobile-sidebar" class="fixed inset-0 bg-gray-900/50 z-40 hidden md:hidden transition-opacity">
           <div class="w-64 h-full bg-white dark:bg-gray-900 shadow-xl transform transition-transform -translate-x-full" id="mobile-sidebar-panel">
              <div class="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-800">
                <h1 class="text-xl font-bold text-primary-600 tracking-tight">SIMPKL</h1>
                <button id="btn-close-menu" class="text-gray-500 hover:text-gray-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
              </div>
              <nav class="p-4 space-y-1">
                ${sidebarLinks}
              </nav>
           </div>
        </div>

      </div>
    </div>
  `;

  return layout;
};

export const attachAdminLayoutEvents = () => {
  const logout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  document.getElementById('btn-logout-desktop')?.addEventListener('click', logout);
  document.getElementById('btn-logout-mobile')?.addEventListener('click', logout);

  // Mobile menu logic
  const mobileMenuBtn = document.getElementById('btn-mobile-menu');
  const closeMenuBtn = document.getElementById('btn-close-menu');
  const sidebarOverlay = document.getElementById('mobile-sidebar');
  const sidebarPanel = document.getElementById('mobile-sidebar-panel');

  if (mobileMenuBtn && sidebarOverlay) {
    mobileMenuBtn.addEventListener('click', () => {
      sidebarOverlay.classList.remove('hidden');
      setTimeout(() => sidebarPanel.classList.remove('-translate-x-full'), 10);
    });

    const closeMenu = () => {
      sidebarPanel.classList.add('-translate-x-full');
      setTimeout(() => sidebarOverlay.classList.add('hidden'), 300);
    };

    closeMenuBtn?.addEventListener('click', closeMenu);
    sidebarOverlay.addEventListener('click', (e) => {
      if (e.target === sidebarOverlay) closeMenu();
    });
  }
};
