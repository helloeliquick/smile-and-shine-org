// Audit Logger for comprehensive system change tracking
// This enables security, compliance, and accountability for Eliquick

import { createClient } from '@supabase/supabase-js'

interface AuditLogData {
  userId?: string
  action: string
  entityType: string
  entityId?: string
  oldValues?: any
  newValues?: any
  ipAddress?: string
  userAgent?: string
  metadata?: any
}

class AuditLogger {
  private getSupabase() {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  async log(data: AuditLogData): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('audit_logs')
        .insert({
          user_id: data.userId || null,
          action: data.action,
          entity_type: data.entityType,
          entity_id: data.entityId || null,
          old_values: data.oldValues || null,
          new_values: data.newValues || null,
          ip_address: data.ipAddress || null,
          user_agent: data.userAgent || null,
          metadata: data.metadata || null,
          created_at: new Date().toISOString()
        })

      if (error) {
        console.error('Failed to log audit action:', error)
      }
    } catch (error) {
      console.error('Audit logging error:', error)
    }
  }

  async logUserAction(
    userId: string,
    action: string,
    entityType: string,
    entityId?: string,
    oldValues?: any,
    newValues?: any
  ): Promise<void> {
    await this.log({
      userId,
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      metadata: { source: 'user_action' }
    })
  }

  async logSystemAction(
    action: string,
    entityType: string,
    entityId?: string,
    oldValues?: any,
    newValues?: any
  ): Promise<void> {
    await this.log({
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      metadata: { source: 'system' }
    })
  }

  async logLogin(userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      userId,
      action: 'LOGIN',
      entityType: 'user',
      entityId: userId,
      ipAddress,
      userAgent,
      metadata: { source: 'authentication' }
    })
  }

  async logLogout(userId: string): Promise<void> {
    await this.log({
      userId,
      action: 'LOGOUT',
      entityType: 'user',
      entityId: userId,
      metadata: { source: 'authentication' }
    })
  }

  async logDataChange(
    userId: string,
    entityType: string,
    entityId: string,
    action: 'CREATE' | 'UPDATE' | 'DELETE',
    oldValues?: any,
    newValues?: any
  ): Promise<void> {
    await this.log({
      userId,
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      metadata: { source: 'data_change' }
    })
  }

  async logPermissionChange(
    userId: string,
    targetUserId: string,
    oldRole: string,
    newRole: string
  ): Promise<void> {
    await this.log({
      userId,
      action: 'PERMISSION_CHANGE',
      entityType: 'user',
      entityId: targetUserId,
      oldValues: { role: oldRole },
      newValues: { role: newRole },
      metadata: { source: 'permission_management' }
    })
  }

  async logSecurityEvent(
    action: string,
    entityType: string,
    entityId?: string,
    metadata?: any
  ): Promise<void> {
    await this.log({
      action,
      entityType,
      entityId,
      metadata: { ...metadata, source: 'security' }
    })
  }
}

export const auditLogger = new AuditLogger()
