// Key Management System for encryption
// Secure key storage and rotation for end-to-end encryption

import crypto from 'crypto'

interface KeyMetadata {
  keyId: string
  version: number
  createdAt: string
  expiresAt: string
  status: 'active' | 'deprecated' | 'expired'
  algorithm: string
}

class KeyManagementService {
  private keys: Map<string, { key: Buffer; metadata: KeyMetadata }> = new Map()
  private currentKeyId: string = 'default'

  constructor() {
    this.initializeKeys()
  }

  private initializeKeys(): void {
    // Initialize with default key from environment
    const defaultKey = process.env.ENCRYPTION_KEY || this.generateKey()
    const metadata: KeyMetadata = {
      keyId: 'default',
      version: 1,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
      status: 'active',
      algorithm: 'aes-256-gcm'
    }

    this.keys.set('default', {
      key: Buffer.from(defaultKey, 'hex'),
      metadata
    })
    this.currentKeyId = 'default'
  }

  private generateKey(): string {
    return crypto.randomBytes(32).toString('hex')
  }

  createKey(version: number, expiresIn: number = 365 * 24 * 60 * 60 * 1000): string {
    const keyId = `key-${version}-${Date.now()}`
    const key = this.generateKey()
    
    const metadata: KeyMetadata = {
      keyId,
      version,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + expiresIn).toISOString(),
      status: 'active',
      algorithm: 'aes-256-gcm'
    }

    this.keys.set(keyId, { key: Buffer.from(key, 'hex'), metadata })
    return keyId
  }

  rotateKey(): string {
    // Deprecate current key
    const currentKey = this.keys.get(this.currentKeyId)
    if (currentKey) {
      currentKey.metadata.status = 'deprecated'
    }

    // Create new key
    const newVersion = currentKey?.metadata.version ? currentKey.metadata.version + 1 : 1
    const newKeyId = this.createKey(newVersion)
    this.currentKeyId = newKeyId

    return newKeyId
  }

  getCurrentKey(): Buffer {
    const current = this.keys.get(this.currentKeyId)
    if (!current) {
      throw new Error('No active key found')
    }
    return current.key
  }

  getKey(keyId: string): Buffer | null {
    const keyData = this.keys.get(keyId)
    return keyData ? keyData.key : null
  }

  getKeyMetadata(keyId: string): KeyMetadata | null {
    const keyData = this.keys.get(keyId)
    return keyData ? keyData.metadata : null
  }

  getAllKeys(): KeyMetadata[] {
    return Array.from(this.keys.values()).map(k => k.metadata)
  }

  deactivateKey(keyId: string): void {
    const keyData = this.keys.get(keyId)
    if (keyData) {
      keyData.metadata.status = 'expired'
    }
  }

  checkKeyExpiry(): string[] {
    const now = new Date()
    const expiredKeys: string[] = []

    this.keys.forEach((keyData, keyId) => {
      if (new Date(keyData.metadata.expiresAt) < now && keyData.metadata.status === 'active') {
        keyData.metadata.status = 'expired'
        expiredKeys.push(keyId)
      }
    })

    return expiredKeys
  }

  getCurrentKeyId(): string {
    return this.currentKeyId
  }
}

export const keyManagementService = new KeyManagementService()
