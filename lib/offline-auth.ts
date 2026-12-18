// Offline Authentication for Kenya's connectivity challenges

import { offlineStorage } from './offline-storage'

interface CachedCredentials {
  userId: string
  email: string
  token: string
  userProfile: any
  timestamp: number
}

class OfflineAuth {
  private readonly CREDENTIALS_KEY = 'offline_credentials'

  async cacheCredentials(userId: string, email: string, token: string, userProfile: any): Promise<void> {
    const credentials: CachedCredentials = {
      userId,
      email,
      token,
      userProfile,
      timestamp: Date.now()
    }

    // Store in localStorage for quick access
    localStorage.setItem(this.CREDENTIALS_KEY, JSON.stringify(credentials))

    // Also store in IndexedDB for persistence
    await offlineStorage.storeData('userProfile', credentials, 'auth_credentials')
  }

  async getCachedCredentials(): Promise<CachedCredentials | null> {
    try {
      // First try localStorage
      const localData = localStorage.getItem(this.CREDENTIALS_KEY)
      if (localData) {
        const credentials = JSON.parse(localData)
        // Check if credentials are not too old (7 days)
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000)
        if (credentials.timestamp > sevenDaysAgo) {
          return credentials
        }
      }

      // Fallback to IndexedDB
      const cachedData = await offlineStorage.getData('userProfile')
      const authData = cachedData.find((item: any) => item.id === 'auth_credentials')
      if (authData) {
        const credentials = authData.data
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000)
        if (credentials.timestamp > sevenDaysAgo) {
          return credentials
        }
      }

      return null
    } catch (error) {
      console.error('Failed to get cached credentials:', error)
      return null
    }
  }

  async clearCredentials(): Promise<void> {
    localStorage.removeItem(this.CREDENTIALS_KEY)
    // Note: We don't clear IndexedDB here as it may contain other user data
  }

  async isAuthenticatedOffline(): Promise<boolean> {
    const credentials = await this.getCachedCredentials()
    return credentials !== null
  }

  async getUserProfileOffline(): Promise<any | null> {
    const credentials = await this.getCachedCredentials()
    return credentials?.userProfile || null
  }

  async getUserIdOffline(): Promise<string | null> {
    const credentials = await this.getCachedCredentials()
    return credentials?.userId || null
  }
}

export const offlineAuth = new OfflineAuth()
