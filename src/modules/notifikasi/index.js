/**
 * Requests notification permission and handles push subscriptions
 */
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.warn('Browser ini tidak mendukung desktop notification');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

/**
 * Shows a local notification if permission is granted
 */
export const showLocalNotification = (title, options = {}) => {
  if (Notification.permission === 'granted') {
    const defaultOptions = {
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      vibrate: [200, 100, 200]
    };
    
    // In a PWA, it's better to use ServiceWorker registration to show notification 
    // so it works in background, but standard Notification API works when app is open.
    navigator.serviceWorker.ready.then((registration) => {
      registration.showNotification(title, { ...defaultOptions, ...options });
    }).catch(() => {
      // Fallback
      new Notification(title, { ...defaultOptions, ...options });
    });
  }
};
