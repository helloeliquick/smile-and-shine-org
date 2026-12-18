// End-to-End Data Encryption for sensitive student data
// Uses AES-256-GCM for encryption with proper key management

import crypto from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const KEY_LENGTH = 32
const IV_LENGTH = 16
const SALT_LENGTH = 64
const TAG_LENGTH = 16
const TAG_POSITION = SALT_LENGTH + IV_LENGTH
const ENCRYPTED_POSITION = TAG_POSITION + TAG_LENGTH

class EncryptionService {
  private encryptionKey: Buffer

  constructor() {
    // In production, this should come from a secure key management system
    // For now, using environment variable with fallback
    const keyString = process.env.ENCRYPTION_KEY || this.generateKey()
    this.encryptionKey = Buffer.from(keyString, 'hex')
  }

  private generateKey(): string {
    return crypto.randomBytes(KEY_LENGTH).toString('hex')
  }

  private getKeyFromPassword(password: string, salt: Buffer): Buffer {
    return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256')
  }

  encrypt(text: string, customKey?: string): string {
    try {
      const salt = crypto.randomBytes(SALT_LENGTH)
      const iv = crypto.randomBytes(IV_LENGTH)
      const key = customKey 
        ? this.getKeyFromPassword(customKey, salt)
        : this.encryptionKey

      const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
      const encrypted = Buffer.concat([
        cipher.update(text, 'utf8'),
        cipher.final()
      ])
      const tag = cipher.getAuthTag()

      return Buffer.concat([salt, iv, tag, encrypted]).toString('base64')
    } catch (error) {
      console.error('Encryption error:', error)
      throw new Error('Failed to encrypt data')
    }
  }

  decrypt(encryptedText: string, customKey?: string): string {
    try {
      const buffer = Buffer.from(encryptedText, 'base64')
      const salt = buffer.slice(0, SALT_LENGTH)
      const iv = buffer.slice(SALT_LENGTH, TAG_POSITION)
      const tag = buffer.slice(TAG_POSITION, ENCRYPTED_POSITION)
      const encrypted = buffer.slice(ENCRYPTED_POSITION)

      const key = customKey
        ? this.getKeyFromPassword(customKey, salt)
        : this.encryptionKey

      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
      decipher.setAuthTag(tag)

      return decipher.update(encrypted) + decipher.final('utf8')
    } catch (error) {
      console.error('Decryption error:', error)
      throw new Error('Failed to decrypt data')
    }
  }

  encryptObject(obj: any, fieldsToEncrypt: string[]): any {
    const encrypted = { ...obj }
    fieldsToEncrypt.forEach(field => {
      if (encrypted[field]) {
        encrypted[field] = this.encrypt(JSON.stringify(encrypted[field]))
      }
    })
    return encrypted
  }

  decryptObject(obj: any, fieldsToDecrypt: string[]): any {
    const decrypted = { ...obj }
    fieldsToDecrypt.forEach(field => {
      if (decrypted[field]) {
        try {
          decrypted[field] = JSON.parse(this.decrypt(decrypted[field]))
        } catch (error) {
          // If decryption fails, keep original value
          console.warn(`Failed to decrypt field ${field}:`, error)
        }
      }
    })
    return decrypted
  }

  hashSensitiveData(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex')
  }

  generateSecureToken(): string {
    return crypto.randomBytes(32).toString('hex')
  }

  // For sensitive fields that need to be searchable but encrypted
  encryptSearchable(text: string): { encrypted: string; hash: string } {
    return {
      encrypted: this.encrypt(text),
      hash: this.hashSensitiveData(text)
    }
  }
}

export const encryptionService = new EncryptionService()

// Sensitive field definitions for automatic encryption
export const SENSITIVE_FIELDS = {
  users: ['phone', 'emergency_contact', 'address'],
  profiles: ['phone', 'address', 'emergency_contact'],
  grades: ['comments', 'feedback'],
  payments: ['card_number', 'bank_account'],
  medical_records: ['diagnosis', 'treatment', 'medications']
}

// Middleware for automatic encryption/decryption
export function encryptSensitiveData(data: any, tableName: string): any {
  const fields = SENSITIVE_FIELDS[tableName as keyof typeof SENSITIVE_FIELDS]
  if (!fields) return data
  return encryptionService.encryptObject(data, fields)
}

export function decryptSensitiveData(data: any, tableName: string): any {
  const fields = SENSITIVE_FIELDS[tableName as keyof typeof SENSITIVE_FIELDS]
  if (!fields) return data
  return encryptionService.decryptObject(data, fields)
}
