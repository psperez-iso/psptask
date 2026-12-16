import {
  DEFAULT_SETTINGS,
  DEFAULT_FIELD_DEFS,
  INITIAL_SEED_CATALOGS,
  INITIAL_SEED_TASKS
} from '../constants/defaults';

const DB_NAME = 'psptask_local_db';
const DB_VERSION = 1;

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('by_mode', 'mode', { unique: false });
        taskStore.createIndex('by_status', 'status', { unique: false });
      }
      if (!db.objectStoreNames.contains('boards')) {
        const boardStore = db.createObjectStore('boards', { keyPath: 'id' });
        boardStore.createIndex('by_mode', 'mode', { unique: false });
      }
      if (!db.objectStoreNames.contains('fieldDefs')) {
        const fieldStore = db.createObjectStore('fieldDefs', { keyPath: 'id' });
        fieldStore.createIndex('by_mode', 'mode', { unique: false });
      }
      if (!db.objectStoreNames.contains('catalogs')) {
        const catStore = db.createObjectStore('catalogs', { keyPath: 'id' });
        catStore.createIndex('by_mode', 'mode', { unique: false });
      }
      if (!db.objectStoreNames.contains('infoItems')) {
        const infoStore = db.createObjectStore('infoItems', { keyPath: 'id' });
        infoStore.createIndex('by_mode', 'mode', { unique: false });
      }
      if (!db.objectStoreNames.contains('attachments')) {
        const attStore = db.createObjectStore('attachments', { keyPath: 'id' });
        attStore.createIndex('by_task', 'taskId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

function txRun(storeName, mode, callback) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = callback(store);
        tx.oncomplete = () => resolve(req?.result);
        tx.onerror = () => reject(tx.error);
      })
  );
}

export async function getAllFromStore(storeName) {
  return txRun(storeName, 'readonly', (store) => store.getAll());
}

export async function putInStore(storeName, item) {
  await txRun(storeName, 'readwrite', (store) => store.put(item));
  return item;
}

export async function deleteFromStore(storeName, id) {
  return txRun(storeName, 'readwrite', (store) => store.delete(id));
}

export async function initializeDatabaseIfNeeded() {
  const existingSettings = await txRun('settings', 'readonly', (s) => s.get('global'));
  if (!existingSettings) {
    await putInStore('settings', DEFAULT_SETTINGS);
  }

  const fields = await getAllFromStore('fieldDefs');
  if (!fields || fields.length === 0) {
    for (const fd of DEFAULT_FIELD_DEFS) {
      await putInStore('fieldDefs', fd);
    }
  }

  const catalogs = await getAllFromStore('catalogs');
  if (!catalogs || catalogs.length === 0) {
    for (const c of INITIAL_SEED_CATALOGS) {
      await putInStore('catalogs', c);
    }
  }

  const tasks = await getAllFromStore('tasks');
  if (!tasks || tasks.length === 0) {
    for (const t of INITIAL_SEED_TASKS) {
      await putInStore('tasks', t);
    }
  }
}

/**
 * Auto-learns values entered in autocomplete fields so PSPtask feeds itself over time.
 */
export async function learnCatalogEntries(mode, entriesToLearn = []) {
  if (!entriesToLearn.length) return;
  const allCatalogs = await getAllFromStore('catalogs');

  for (const { category, value } of entriesToLearn) {
    const clean = (value || '').trim();
    if (!clean || !category) continue;

    const existing = allCatalogs.find(
      (c) =>
        c.mode === mode &&
        c.category === category &&
        c.value.toLowerCase() === clean.toLowerCase()
    );

    if (existing) {
      await putInStore('catalogs', {
        ...existing,
        value: clean,
        usageCount: (existing.usageCount || 1) + 1,
        updatedAt: Date.now()
      });
    } else {
      await putInStore('catalogs', {
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode,
        category,
        value: clean,
        usageCount: 1,
        updatedAt: Date.now()
      });
    }
  }
}

export async function getStorageHealth() {
  let usage = 0;
  let quota = 0;
  let persisted = false;

  if (navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    usage = est.usage || 0;
    quota = est.quota || 0;
  }
  if (navigator.storage && navigator.storage.persisted) {
    persisted = await navigator.storage.persisted();
  }

  const [tasks, catalogs, fieldDefs, attachments] = await Promise.all([
    getAllFromStore('tasks'),
    getAllFromStore('catalogs'),
    getAllFromStore('fieldDefs'),
    getAllFromStore('attachments')
  ]);

  return {
    usageBytes: usage,
    quotaBytes: quota,
    persisted,
    counts: {
      tasks: tasks.length,
      catalogs: catalogs.length,
      fieldDefs: fieldDefs.length,
      attachments: attachments.length
    }
  };
}

export async function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    return await navigator.storage.persist();
  }
  return false;
}

export async function exportFullDatabaseJSON() {
  const [settings, tasks, fieldDefs, catalogs, boards, infoItems] = await Promise.all([
    getAllFromStore('settings'),
    getAllFromStore('tasks'),
    getAllFromStore('fieldDefs'),
    getAllFromStore('catalogs'),
    getAllFromStore('boards'),
    getAllFromStore('infoItems')
  ]);

  return {
    app: 'PSPtask',
    version: '0.1.0',
    exportedAt: new Date().toISOString(),
    data: { settings, tasks, fieldDefs, catalogs, boards, infoItems }
  };
}

export async function importFullDatabaseJSON(payload) {
  if (!payload || payload.app !== 'PSPtask' || !payload.data) {
    throw new Error('Archivo JSON no válido para PSPtask');
  }
  const stores = ['settings', 'tasks', 'fieldDefs', 'catalogs', 'boards', 'infoItems'];
  for (const s of stores) {
    const list = payload.data[s];
    if (Array.isArray(list)) {
      for (const item of list) {
        await putInStore(s, item);
      }
    }
  }
}
