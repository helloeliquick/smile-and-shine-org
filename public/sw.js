// Service worker completely disabled to fix chunk loading issues
// All caching is handled by Vercel CDN
self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          return caches.delete(cacheName)
        })
      )
    })
  )
})

// Pass all requests through without caching
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request))
})

// Handle sync events for background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-notifications') {
    event.waitUntil(syncNotifications())
  }
  if (event.tag === 'sync-data') {
    event.waitUntil(syncData())
  }
})

// Sync notifications with server
async function syncNotifications() {
  try {
    // Get offline notifications from IndexedDB
    const offlineNotifications = await getOfflineNotifications()
    
    // Send each notification to server
    for (const notification of offlineNotifications) {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notification)
      })
    }
    
    // Clear offline notifications
    await clearOfflineNotifications()
  } catch (error) {
    console.error('Failed to sync notifications:', error)
  }
}

// Sync data with server
async function syncData() {
  try {
    // Get offline data from IndexedDB
    const offlineData = await getOfflineData()
    
    // Sync each data type
    for (const data of offlineData) {
      await syncDataItem(data)
    }
    
    // Clear offline data
    await clearOfflineData()
  } catch (error) {
    console.error('Failed to sync data:', error)
  }
}

// IndexedDB helpers
async function getOfflineNotifications() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('eliquick-offline', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['notifications'], 'readonly')
      const store = transaction.objectStore('notifications')
      const getRequest = store.getAll()
      getRequest.onsuccess = () => resolve(getRequest.result)
      getRequest.onerror = () => reject(getRequest.error)
    }
  })
}

async function clearOfflineNotifications() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('eliquick-offline', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['notifications'], 'readwrite')
      const store = transaction.objectStore('notifications')
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => resolve()
      clearRequest.onerror = () => reject(clearRequest.error)
    }
  })
}

async function getOfflineData() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('eliquick-offline', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['data'], 'readonly')
      const store = transaction.objectStore('data')
      const getRequest = store.getAll()
      getRequest.onsuccess = () => resolve(getRequest.result)
      getRequest.onerror = () => reject(getRequest.error)
    }
  })
}

async function clearOfflineData() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('eliquick-offline', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['data'], 'readwrite')
      const store = transaction.objectStore('data')
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => resolve()
      clearRequest.onerror = () => reject(clearRequest.error)
    }
  })
}

async function syncDataItem(data) {
  // Implement data sync logic based on data type
  const { type, payload } = data
  
  switch (type) {
    case 'student':
      await fetch('/api/students', {
        method: data.method || 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      break
    case 'grade':
      await fetch('/api/grades', {
        method: data.method || 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      break
    default:
      console.log('Unknown data type:', type)
  }
}