const DATABASE_NAME = "nexus-ai-images";
const STORE_NAME = "images";
const DATABASE_VERSION = 1;

function openDatabase() {
  if (!window.indexedDB) {
    return Promise.reject(new Error("This browser does not support saving image attachments."));
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open image storage."));
  });
}

export async function saveStoredImages(images) {
  if (images.length === 0) return;
  const database = await openDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      images.forEach(({ id, dataUrl }) => store.put({ id, dataUrl }));
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not save image attachments."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Could not save image attachments."));
    });
  } finally {
    database.close();
  }
}

export async function loadStoredImages(ids) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const images = new Map();
      let remaining = ids.length;
      if (remaining === 0) {
        resolve(images);
        return;
      }

      ids.forEach((id) => {
        const request = store.get(id);
        request.onsuccess = () => {
          if (request.result) images.set(id, request.result.dataUrl);
          remaining -= 1;
          if (remaining === 0) resolve(images);
        };
        request.onerror = () => reject(request.error ?? new Error("Could not restore an image attachment."));
      });
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not restore image attachments."));
    });
  } finally {
    database.close();
  }
}

export async function deleteStoredImages(ids) {
  if (ids.length === 0) return;
  const database = await openDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      ids.forEach((id) => store.delete(id));
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not remove image attachments."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Could not remove image attachments."));
    });
  } finally {
    database.close();
  }
}
