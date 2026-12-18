// Offline Data Sync Service for Kenya's connectivity challenges

import { offlineStorage } from './offline-storage'

interface SyncResult {
  success: boolean
  synced: number
  failed: number
  errors: string[]
}

class OfflineSync {
  private isOnline: boolean = true
  private syncInProgress: boolean = false
  private syncCallbacks: ((result: SyncResult) => void)[] = []

  constructor() {
    if (typeof window !== 'undefined') {
      this.isOnline = navigator.onLine
      window.addEventListener('online', this.handleOnline.bind(this))
      window.addEventListener('offline', this.handleOffline.bind(this))
    }
  }

  private handleOnline(): void {
    this.isOnline = true
    console.log('Connection restored. Starting sync...')
    this.sync()
  }

  private handleOffline(): void {
    this.isOnline = false
    console.log('Connection lost. Offline mode activated.')
  }

  private async sync(): Promise<SyncResult> {
    if (this.syncInProgress || !this.isOnline) {
      return { success: false, synced: 0, failed: 0, errors: [] }
    }

    this.syncInProgress = true
    const result: SyncResult = { success: true, synced: 0, failed: 0, errors: [] }

    try {
      const unsyncedData = await offlineStorage.getUnsyncedData()

      for (const item of unsyncedData) {
        try {
          await this.syncItem(item)
          await offlineStorage.markAsSynced(item.id)
          result.synced++
        } catch (error) {
          result.failed++
          result.errors.push(`Failed to sync ${item.type}: ${error}`)
        }
      }

      // Clean up old data
      await offlineStorage.clearOldData()

    } catch (error) {
      result.success = false
      result.errors.push(`Sync failed: ${error}`)
    } finally {
      this.syncInProgress = false
      this.notifyCallbacks(result)
    }

    return result
  }

  private async syncGrades(data: any): Promise<void> {
    // Sync grades to server
    const response = await fetch('/api/grades/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync grades')
  }

  private async syncSchedules(data: any): Promise<void> {
    // Sync schedules to server
    const response = await fetch('/api/schedules/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync schedules')
  }

  private async syncAssignments(data: any): Promise<void> {
    // Sync assignments to server
    const response = await fetch('/api/assignments/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync assignments')
  }

  private async syncAttendance(data: any): Promise<void> {
    // Sync attendance to server
    const response = await fetch('/api/attendance/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync attendance')
  }

  private async syncResources(data: any): Promise<void> {
    // Sync resources to server
    const response = await fetch('/api/resources/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync resources')
  }

  private async syncExams(data: any): Promise<void> {
    // Sync exams to server
    const response = await fetch('/api/exams/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync exams')
  }

  private async syncTests(data: any): Promise<void> {
    // Sync tests to server
    const response = await fetch('/api/tests/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync tests')
  }

  private async syncGamified(data: any): Promise<void> {
    // Sync gamified elements to server
    const response = await fetch('/api/gamified/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync gamified elements')
  }

  private async syncNotifications(data: any): Promise<void> {
    // Sync notifications to server
    const response = await fetch('/api/notifications/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync notifications')
  }

  private async syncUserProfile(data: any): Promise<void> {
    // Sync user profile to server
    const response = await fetch('/api/user-profile/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) throw new Error('Failed to sync user profile')
  }

  private async syncItem(item: any): Promise<void> {
    // Sync based on data type
    switch (item.type) {
      case 'grades':
        await this.syncGrades(item.data)
        break
      case 'schedules':
        await this.syncSchedules(item.data)
        break
      case 'assignments':
        await this.syncAssignments(item.data)
        break
      case 'attendance':
        await this.syncAttendance(item.data)
        break
      case 'resources':
        await this.syncResources(item.data)
        break
      case 'exams':
        await this.syncExams(item.data)
        break
      case 'tests':
        await this.syncTests(item.data)
        break
      case 'gamified':
        await this.syncGamified(item.data)
        break
      case 'notifications':
        await this.syncNotifications(item.data)
        break
      case 'userProfile':
        await this.syncUserProfile(item.data)
        break
      default:
        console.warn(`Unknown sync type: ${item.type}`)
    }
  }

  public manualSync(): Promise<SyncResult> {
    return this.sync()
  }

  public isSyncing(): boolean {
    return this.syncInProgress
  }

  public getConnectionStatus(): boolean {
    return this.isOnline
  }

  public onSyncComplete(callback: (result: SyncResult) => void): void {
    this.syncCallbacks.push(callback)
  }

  private notifyCallbacks(result: SyncResult): void {
    this.syncCallbacks.forEach(callback => callback(result))
  }

  // Cache essential data for offline use
  public async cacheEssentialData(userId: string): Promise<void> {
    try {
      // Cache user profile
      const profileResponse = await fetch(`/api/user-profile?userId=${userId}`)
      if (profileResponse.ok) {
        const profile = await profileResponse.json()
        await offlineStorage.storeData('userProfile', profile, `user_${userId}_profile`)
      }

      // Cache grades
      const gradesResponse = await fetch(`/api/grades?userId=${userId}`)
      if (gradesResponse.ok) {
        const grades = await gradesResponse.json()
        await offlineStorage.storeData('grades', grades, `user_${userId}_grades`)
      }

      // Cache schedules
      const schedulesResponse = await fetch(`/api/schedules?userId=${userId}`)
      if (schedulesResponse.ok) {
        const schedules = await schedulesResponse.json()
        await offlineStorage.storeData('schedules', schedules, `user_${userId}_schedules`)
      }

      // Cache assignments
      const assignmentsResponse = await fetch(`/api/assignments?userId=${userId}`)
      if (assignmentsResponse.ok) {
        const assignments = await assignmentsResponse.json()
        await offlineStorage.storeData('assignments', assignments, `user_${userId}_assignments`)
      }

      // Cache resources
      const resourcesResponse = await fetch(`/api/resources?userId=${userId}`)
      if (resourcesResponse.ok) {
        const resources = await resourcesResponse.json()
        await offlineStorage.storeData('resources', resources, `user_${userId}_resources`)
      }

      // Cache exams
      const examsResponse = await fetch(`/api/exams?userId=${userId}`)
      if (examsResponse.ok) {
        const exams = await examsResponse.json()
        await offlineStorage.storeData('exams', exams, `user_${userId}_exams`)
      }

      // Cache tests
      const testsResponse = await fetch(`/api/tests?userId=${userId}`)
      if (testsResponse.ok) {
        const tests = await testsResponse.json()
        await offlineStorage.storeData('tests', tests, `user_${userId}_tests`)
      }

      // Cache gamified elements
      const gamifiedResponse = await fetch(`/api/gamified?userId=${userId}`)
      if (gamifiedResponse.ok) {
        const gamified = await gamifiedResponse.json()
        await offlineStorage.storeData('gamified', gamified, `user_${userId}_gamified`)
      }

      // Cache notifications
      const notificationsResponse = await fetch(`/api/notifications?userId=${userId}`)
      if (notificationsResponse.ok) {
        const notifications = await notificationsResponse.json()
        await offlineStorage.storeData('notifications', notifications, `user_${userId}_notifications`)
      }

      console.log('Essential data cached for offline use')
    } catch (error) {
      console.error('Failed to cache essential data:', error)
    }
  }
}

export const offlineSync = new OfflineSync()
