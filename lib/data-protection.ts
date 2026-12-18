// Kenya Data Protection Act 2019 Compliance Implementation
// This handles consent management, data subject requests, and breach notifications

import { createClient } from '@supabase/supabase-js'

class DataProtectionService {
  private getSupabase() {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  // Consent Management
  async recordConsent(
    userId: string,
    consentType: 'data_processing' | 'marketing' | 'analytics' | 'third_party_sharing',
    consentGiven: boolean,
    ipAddress?: string,
    consentText?: string
  ): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('data_consents')
        .upsert({
          user_id: userId,
          consent_type: consentType,
          consent_given: consentGiven,
          consent_date: new Date().toISOString(),
          consent_version: '1.0',
          consent_text: consentText,
          ip_address: ipAddress,
          updated_at: new Date().toISOString()
        })

      if (error) {
        console.error('Failed to record consent:', error)
      }
    } catch (error) {
      console.error('Consent recording error:', error)
    }
  }

  async getUserConsents(userId: string): Promise<any[]> {
    try {
      const supabase = this.getSupabase()
      const { data, error } = await supabase
        .from('data_consents')
        .select('*')
        .eq('user_id', userId)

      if (error) {
        console.error('Failed to fetch user consents:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Consent fetch error:', error)
      return []
    }
  }

  async hasConsent(userId: string, consentType: string): Promise<boolean> {
    const consents = await this.getUserConsents(userId)
    const consent = consents.find(c => c.consent_type === consentType)
    return consent?.consent_given || false
  }

  // Data Breach Notification (72-hour requirement)
  async reportDataBreach(
    breachType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    affectedUsersCount: number,
    dataTypesAffected: string[],
    description: string,
    remediationSteps: string[],
    createdBy: string
  ): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('data_breach_notifications')
        .insert({
          breach_type: breachType,
          severity,
          affected_users_count: affectedUsersCount,
          data_types_affected: dataTypesAffected,
          breach_date: new Date().toISOString(),
          discovery_date: new Date().toISOString(),
          description,
          remediation_steps,
          created_by: createdBy,
          status: 'open'
        })

      if (error) {
        console.error('Failed to report data breach:', error)
      }
    } catch (error) {
      console.error('Data breach reporting error:', error)
    }
  }

  async notifyAuthority(breachId: string): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('data_breach_notifications')
        .update({
          reported_to_authority: true,
          authority_notification_date: new Date().toISOString(),
          status: 'investigating'
        })
        .eq('id', breachId)

      if (error) {
        console.error('Failed to notify authority:', error)
      }
    } catch (error) {
      console.error('Authority notification error:', error)
    }
  }

  async getPendingBreachNotifications(): Promise<any[]> {
    try {
      const supabase = this.getSupabase()
      const { data, error } = await supabase
        .from('data_breach_notifications')
        .select('*')
        .eq('reported_to_authority', false)
        .order('discovery_date', { ascending: true })

      if (error) {
        console.error('Failed to fetch pending breaches:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Pending breaches fetch error:', error)
      return []
    }
  }

  // Data Subject Rights
  async createDataSubjectRequest(
    userId: string,
    requestType: 'access' | 'correction' | 'deletion' | 'portability' | 'objection',
    description: string
  ): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('data_subject_requests')
        .insert({
          user_id: userId,
          request_type: requestType,
          request_description: description,
          status: 'pending',
          submitted_date: new Date().toISOString()
        })

      if (error) {
        console.error('Failed to create data subject request:', error)
      }
    } catch (error) {
      console.error('Data subject request creation error:', error)
    }
  }

  async processDataSubjectRequest(
    requestId: string,
    processedBy: string,
    response: string,
    status: 'completed' | 'rejected'
  ): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('data_subject_requests')
        .update({
          status,
          processed_date: new Date().toISOString(),
          processed_by,
          response,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)

      if (error) {
        console.error('Failed to process data subject request:', error)
      }
    } catch (error) {
      console.error('Data subject request processing error:', error)
    }
  }

  async getUserRequests(userId: string): Promise<any[]> {
    try {
      const supabase = this.getSupabase()
      const { data, error } = await supabase
        .from('data_subject_requests')
        .select('*')
        .eq('user_id', userId)
        .order('submitted_date', { ascending: false })

      if (error) {
        console.error('Failed to fetch user requests:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('User requests fetch error:', error)
      return []
    }
  }

  // Data Processing Transparency
  async getDataProcessingRecords(): Promise<any[]> {
    try {
      const supabase = this.getSupabase()
      const { data, error } = await supabase
        .from('data_processing_records')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Failed to fetch processing records:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Processing records fetch error:', error)
      return []
    }
  }
}

export const dataProtectionService = new DataProtectionService()
