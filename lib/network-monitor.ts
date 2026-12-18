/**
 * Eliquery Network Monitor
 * Network connectivity monitoring and offline detection
 */

export interface NetworkStatus {
  online: boolean
  effectiveType?: string
  downlink?: number
  rtt?: number
  saveData?: boolean
}

export class NetworkMonitor {
  private listeners: Set<(status: NetworkStatus) => void> = new Set()
  private currentStatus: NetworkStatus = { online: true }

  constructor() {
    if (typeof window !== 'undefined') {
      this.init()
    }
  }

  private init(): void {
    // Listen for online/offline events
    window.addEventListener('online', () => this.handleOnline())
    window.addEventListener('offline', () => this.handleOffline())

    // Listen for network information changes
    if ('connection' in navigator) {
      const connection = (navigator as any).connection
      connection.addEventListener('change', () => this.handleConnectionChange())
    }

    // Get initial status
    this.updateStatus()
  }

  private handleOnline(): void {
    this.updateStatus()
    this.notifyListeners()
  }

  private handleOffline(): void {
    this.updateStatus()
    this.notifyListeners()
  }

  private handleConnectionChange(): void {
    this.updateStatus()
    this.notifyListeners()
  }

  private updateStatus(): void {
    const online = navigator.onLine
    const connection = (navigator as any).connection

    this.currentStatus = {
      online,
      effectiveType: connection?.effectiveType,
      downlink: connection?.downlink,
      rtt: connection?.rtt,
      saveData: connection?.saveData
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.currentStatus))
  }

  /**
   * Subscribe to network status changes
   */
  subscribe(listener: (status: NetworkStatus) => void): () => void {
    this.listeners.add(listener)
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Get current network status
   */
  getStatus(): NetworkStatus {
    return this.currentStatus
  }

  /**
   * Check if currently online
   */
  isOnline(): boolean {
    return this.currentStatus.online
  }

  /**
   * Check if connection is slow
   */
  isSlowConnection(): boolean {
    const { downlink, effectiveType } = this.currentStatus
    return (downlink !== undefined && downlink < 1) || 
           effectiveType === 'slow-2g' || 
           effectiveType === '2g'
  }

  /**
   * Check if data saver mode is enabled
   */
  isDataSaver(): boolean {
    return this.currentStatus.saveData === true
  }
}

// Export singleton instance
export const networkMonitor = new NetworkMonitor()