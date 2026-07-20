import { supabase } from '../config/supabase';
import { renderLogin } from '../pages/auth/login';
import { renderRegister } from '../pages/auth/register';
import { renderAdminDashboard } from '../pages/admin/dashboard';
import { renderGuruDashboard } from '../pages/guru/dashboard';
import { renderGuruSiswa } from '../pages/guru/siswa';
import { renderGuruJurnal } from '../pages/guru/jurnal';
import { renderIndustriDashboard } from '../pages/industri/dashboard';
import { renderSiswaDashboard } from '../pages/siswa/dashboard';
import { renderSiswaAbsen } from '../pages/siswa/absen';
import { renderSiswaJurnal } from '../pages/siswa/jurnal';
import { renderAdminCompany } from '../pages/admin/company';
import { renderAdminSiswa } from '../pages/admin/siswa';
import { renderAdminAbsensi } from '../pages/admin/absensi';
import { renderAdminGuru } from '../pages/admin/guru';

const routes = {
  '/': () => checkAuthAndRedirect(),
  '/login': renderLogin,
  '/register': renderRegister,
  '/admin': () => protectRoute(['admin'], renderAdminDashboard),
  '/admin/company': () => protectRoute(['admin'], renderAdminCompany),
  '/admin/siswa': () => protectRoute(['admin'], renderAdminSiswa),
  '/admin/guru': () => protectRoute(['admin'], renderAdminGuru),
  '/admin/absensi': () => protectRoute(['admin'], renderAdminAbsensi),
  '/guru': () => protectRoute(['guru'], renderGuruDashboard),
  '/guru/siswa': () => protectRoute(['guru'], renderGuruSiswa),
  '/guru/jurnal': () => protectRoute(['guru'], renderGuruJurnal),
  '/industri': () => protectRoute(['industri'], renderIndustriDashboard),
  '/siswa': () => protectRoute(['siswa'], renderSiswaDashboard),
  '/absen': () => protectRoute(['siswa'], renderSiswaAbsen),
  '/jurnal': () => protectRoute(['siswa'], renderSiswaJurnal),
};

export const navigate = (path) => {
  window.location.hash = path;
};

const checkAuthAndRedirect = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) {
      navigate('/login');
      return;
    }
    
    // Get user role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (profile && profile.role) {
      navigate(`/${profile.role}`);
    } else {
      navigate('/login');
    }
  } catch (err) {
    console.error('Auth check error:', err);
    navigate('/login');
  }
};

const protectRoute = async (allowedRoles, renderFn) => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) {
      navigate('/login');
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (profile && allowedRoles.includes(profile.role)) {
      renderFn();
    } else {
      navigate('/login');
    }
  } catch (err) {
    console.error('Route error:', err);
    navigate('/login');
  }
};

const handleRouting = () => {
  const path = window.location.hash.replace('#', '') || '/';
  const renderFn = routes[path] || (() => {
    document.getElementById('router-view').innerHTML = `
      <div class="flex h-screen items-center justify-center">
        <h1 class="text-2xl font-bold">404 - Halaman Tidak Ditemukan</h1>
      </div>
    `;
  });
  renderFn();
};

export const initRouter = () => {
  window.addEventListener('hashchange', handleRouting);
  handleRouting(); // Initial call
};
