import { openDB } from 'idb';

const DB_NAME = 'simpka-offline-db';
const DB_VERSION = 1;

// Initialize Database
export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create store for pending offline presences
      if (!db.objectStoreNames.contains('pending_presences')) {
        db.createObjectStore('pending_presences', { keyPath: 'id', autoIncrement: true });
      }
      // Create store for pending offline journals
      if (!db.objectStoreNames.contains('pending_journals')) {
        db.createObjectStore('pending_journals', { keyPath: 'id', autoIncrement: true });
      }
      // Cache for user profile
      if (!db.objectStoreNames.contains('user_profile')) {
        db.createObjectStore('user_profile', { keyPath: 'id' });
      }
    },
  });
};

// Add offline presence
export const saveOfflinePresence = async (data) => {
  const db = await initDB();
  return db.add('pending_presences', { ...data, timestamp: Date.now() });
};

// Get all offline presences
export const getOfflinePresences = async () => {
  const db = await initDB();
  return db.getAll('pending_presences');
};

// Delete offline presence after sync
export const deleteOfflinePresence = async (id) => {
  const db = await initDB();
  return db.delete('pending_presences', id);
};

// Add offline journal
export const saveOfflineJournal = async (data) => {
  const db = await initDB();
  return db.add('pending_journals', { ...data, timestamp: Date.now() });
};

// Get all offline journals
export const getOfflineJournals = async () => {
  const db = await initDB();
  return db.getAll('pending_journals');
};

// Delete offline journal after sync
export const deleteOfflineJournal = async (id) => {
  const db = await initDB();
  return db.delete('pending_journals', id);
};

// Background Sync Function (Call this when app comes online)
export const syncOfflineData = async (supabaseClient) => {
  if (!navigator.onLine) return;

  const db = await initDB();
  const presences = await db.getAll('pending_presences');
  const journals = await db.getAll('pending_journals');

  // Sync Presences
  for (const p of presences) {
    try {
      // Remove local id and timestamp before sending to Supabase
      const { id, timestamp, ...payload } = p;
      const { error } = await supabaseClient.from('presences').insert([payload]);
      if (!error) {
        await db.delete('pending_presences', id);
        console.log('Synced presence to cloud');
      }
    } catch (err) {
      console.error('Error syncing presence', err);
    }
  }

  // Sync Journals
  for (const j of journals) {
    try {
      const { id, timestamp, ...payload } = j;
      const { error } = await supabaseClient.from('journals').insert([payload]);
      if (!error) {
        await db.delete('pending_journals', id);
        console.log('Synced journal to cloud');
      }
    } catch (err) {
      console.error('Error syncing journal', err);
    }
  }
};

// Listen for online event to trigger sync
window.addEventListener('online', () => {
  console.log('App is online. Attempting to sync background data...');
  // Note: syncOfflineData should be called from main.js or a global context where supabaseClient is available.
});
