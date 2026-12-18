/**
 * Eliquery Offline Storage
 * IndexedDB wrapper for offline data storage
 */

// Database name and version
const DB_NAME = 'eliquick-offline'
const DB_VERSION = 1

// Store names
const STORES = {
  NOTIFICATIONS: 'notifications',
  DATA: 'data',
  FORMS: 'forms',
  QUEUE: 'queue'
}

// IndexedDB class
export class OfflineStorage {
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Create notifications store
        if (!db.objectStoreNames.contains(STORES.NOTIFICATIONS)) {
          const notificationStore = db.createObjectStore(STORES.NOTIFICATIONS, { keyPath: 'id' })
          notificationStore.createIndex('created_at', 'created_at')
          notificationStore.createIndex('status', 'status')
        }

        // Create data store
        if (!db.objectStoreNames.contains(STORES.DATA)) {
          const dataStore = db.createObjectStore(STORES.DATA, { keyPath: 'id' })
          dataStore.createIndex('type', 'type')
          dataStore.createIndex('synced', 'synced')
        }

        // Create forms store for offline form submissions
        if (!db.objectStoreNames.contains(STORES.FORMS)) {
          const formsStore = db.createObjectStore(STORES.FORMS, { keyPath: 'id' })
          formsStore.createIndex('created_at', 'created_at')
          formsStore.createIndex('synced', 'synced')
        }

        // Create queue store for background sync tasks
        if (!db.objectStoreNames.contains(STORES.QUEUE)) {
          const queueStore = db.createObjectStore(STORES.QUEUE, { keyPath: 'id' })
          queueStore.createIndex('created_at', 'created_at')
          queueStore.createIndex('status', 'status')
        }
      }
    })
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }

  // ================== NOTIFICATIONS ==================

  async addNotification(notification: any): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.NOTIFICATIONS, 'readwrite')
      const store = transaction.objectStore(STORES.NOTIFICATIONS)
      const request = store.add(notification)
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getNotifications(): Promise<any[]> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.NOTIFICATIONS, 'readonly')
      const store = transaction.objectStore(STORES.NOTIFICATIONS)
      const request = store.getAll()
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async clearNotifications(): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.NOTIFICATIONS, 'readwrite')
      const store = transaction.objectStore(STORES.NOTIFICATIONS)
      const request = store.clear()
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  // ================== DATA ==================

  async addData(data: any): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.DATA, 'readwrite')
      const store = transaction.objectStore(STORES.DATA)
      const request = store.add(data)
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getData(type?: string): Promise<any[]> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.DATA, 'readonly')
      const store = transaction.objectStore(STORES.DATA)
      
      let request: IDBRequest
      if (type) {
        request = store.index('type').getAll(type)
      } else {
        request = store.getAll()
      }
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async updateData(id: string, updates: any): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.DATA, 'readwrite')
      const store = transaction.objectStore(STORES.DATA)
      const request = store.put({ ...updates, id })
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async clearData(): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.DATA, 'readwrite')
      const store = transaction.objectStore(STORES.DATA)
      const request = store.clear()
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  // ================== FORMS ==================

  async addForm(form: any): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.FORMS, 'readwrite')
      const store = transaction.objectStore(STORES.FORMS)
      const request = store.add({
        ...form,
        synced: false,
        created_at: new Date().toISOString()
      })
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getForms(): Promise<any[]> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.FORMS, 'readonly')
      const store = transaction.objectStore(STORES.FORMS)
      const request = store.getAll()
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async markFormSynced(id: string): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.FORMS, 'readwrite')
      const store = transaction.objectStore(STORES.FORMS)
      const getRequest = store.get(id)
      
      getRequest.onsuccess = () => {
        const data = getRequest.result
        const updateRequest = store.put({ ...data, synced: true })
        updateRequest.onsuccess = () => resolve()
        updateRequest.onerror = () => reject(updateRequest.error)
      }
      
      getRequest.onerror = () => reject(getRequest.error)
    })
  }

  async clearSyncedForms(): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.FORMS, 'readwrite')
      const store = transaction.objectStore(STORES.FORMS)
      const index = store.index('synced')
      const request = index.openCursor(IDBKeyRange.only(true))
      
      const deletes: Promise<void>[] = []
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result
        if (cursor) {
          deletes.push(
            new Promise((res, rej) => {
              const deleteRequest = cursor.delete()
              deleteRequest.onsuccess = () => res()
              deleteRequest.onerror = () => rej(deleteRequest.error)
            })
          )
          cursor.continue()
        } else {
          Promise.all(deletes).then(() => resolve()).catch(reject)
        }
      }
      
      request.onerror = () => reject(request.error)
    })
  }

  // ================== QUEUE ==================

  async addToQueue(task: any): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.QUEUE, 'readwrite')
      const store = transaction.objectStore(STORES.QUEUE)
      const request = store.add({
        ...task,
        status: 'pending',
        created_at: new Date().toISOString()
      })
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getQueue(): Promise<any[]> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.QUEUE, 'readonly')
      const store = transaction.objectStore(STORES.QUEUE)
      const request = store.getAll()
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async updateQueueItem(id: string, updates: any): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.QUEUE, 'readwrite')
      const store = transaction.objectStore(STORES.QUEUE)
      const request = store.put({ ...updates, id })
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async clearCompletedQueue(): Promise<void> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORES.QUEUE, 'readwrite')
      const store = transaction.objectStore(STORES.QUEUE)
      const index = store.index('status')
      const request = index.openCursor(IDBKeyRange.only('completed'))
      
      const deletes: Promise<void>[] = []
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result
        if (cursor) {
          deletes.push(
            new Promise((res, rej) => {
              const deleteRequest = cursor.delete()
              deleteRequest.onsuccess = () => res()
              deleteRequest.onerror = () => rej(deleteRequest.error)
            })
          )
          cursor.continue()
        } else {
          Promise.all(deletes).then(() => resolve()).catch(reject)
        }
      }
      
      request.onerror = () => reject(request.error)
    })
  }
}

// Export singleton instance
export const offlineStorage = new OfflineStorage()