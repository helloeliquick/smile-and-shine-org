// Resource Utilization Tracking for Content Optimization
// Tracks how educational resources are used to provide insights for optimization

import { createClient } from '@supabase/supabase-js'

class ResourceTrackingService {
  private getSupabase() {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  async trackResourceUsage(
    resourceId: string,
    userId: string,
    schoolId: string,
    action: 'view' | 'download' | 'complete' | 'share' | 'bookmark',
    durationSeconds?: number,
    completionPercentage?: number,
    accessDevice?: string,
    accessLocation?: string
  ): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const { error } = await supabase
        .from('resource_usage')
        .insert({
          resource_id: resourceId,
          user_id: userId,
          school_id: schoolId,
          action,
          duration_seconds: durationSeconds,
          completion_percentage: completionPercentage,
          access_device: accessDevice,
          access_location: accessLocation,
          created_at: new Date().toISOString()
        })

      if (error) {
        console.error('Failed to track resource usage:', error)
      }

      // Update resource counters
      await this.updateResourceCounters(resourceId, action)
    } catch (error) {
      console.error('Resource tracking error:', error)
    }
  }

  private async updateResourceCounters(resourceId: string, action: string): Promise<void> {
    try {
      const supabase = this.getSupabase()
      const updateData: any = { updated_at: new Date().toISOString() }
      
      if (action === 'view') {
        updateData.view_count = supabase.raw('view_count + 1')
      } else if (action === 'download') {
        updateData.download_count = supabase.raw('download_count + 1')
      }

      const { error } = await supabase
        .from('resources')
        .update(updateData)
        .eq('id', resourceId)

      if (error) {
        console.error('Failed to update resource counters:', error)
      }
    } catch (error) {
      console.error('Counter update error:', error)
    }
  }

  async getResourceAnalytics(resourceId: string): Promise<any> {
    try {
      const supabase = this.getSupabase()
      const { data: usage, error: usageError } = await supabase
        .from('resource_usage')
        .select('*')
        .eq('resource_id', resourceId)

      if (usageError) {
        console.error('Failed to fetch resource analytics:', usageError)
        return null
      }

      const totalViews = usage?.filter(u => u.action === 'view').length || 0
      const totalDownloads = usage?.filter(u => u.action === 'download').length || 0
      const totalCompletions = usage?.filter(u => u.action === 'complete').length || 0
      const avgDuration = usage?.filter(u => u.duration_seconds).length > 0
        ? usage
            .filter(u => u.duration_seconds)
            .reduce((sum, u) => sum + u.duration_seconds, 0) / 
            usage.filter(u => u.duration_seconds).length
        : 0

      const avgCompletion = usage?.filter(u => u.completion_percentage).length > 0
        ? usage
            .filter(u => u.completion_percentage)
            .reduce((sum, u) => sum + u.completion_percentage, 0) / 
            usage.filter(u => u.completion_percentage).length
        : 0

      return {
        totalViews,
        totalDownloads,
        totalCompletions,
        avgDuration,
        avgCompletion,
        totalInteractions: usage?.length || 0
      }
    } catch (error) {
      console.error('Resource analytics error:', error)
      return null
    }
  }

  async getSchoolResourceAnalytics(schoolId: string, timeRange: string = 'month'): Promise<any> {
    try {
      let dateFilter = ''
      const now = new Date()
      
      switch (timeRange) {
        case 'week':
          dateFilter = `created_at >= '${new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()}'`
          break
        case 'month':
          dateFilter = `created_at >= '${new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()}'`
          break
        case 'term':
          dateFilter = `created_at >= '${new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString()}'`
          break
      }

      const supabase = this.getSupabase()
      let query = supabase
        .from('resource_usage')
        .select('*, resources(*)')
        .eq('school_id', schoolId)

      if (dateFilter) {
        query = query.filter(dateFilter)
      }

      const { data, error } = await query

      if (error) {
        console.error('Failed to fetch school resource analytics:', error)
        return null
      }

      // Calculate analytics
      const resourceTypeUsage = data?.reduce((acc: any, u) => {
        const type = u.resources?.type || 'unknown'
        acc[type] = (acc[type] || 0) + 1
        return acc
      }, {}) || {}

      const mostViewed = data?.reduce((acc: any, u) => {
        const resourceId = u.resource_id
        acc[resourceId] = (acc[resourceId] || 0) + 1
        return acc
      }, {}) || {}

      return {
        totalInteractions: data?.length || 0,
        resourceTypeUsage,
        mostViewed,
        timeRange
      }
    } catch (error) {
      console.error('School resource analytics error:', error)
      return null
    }
  }

  async getTopResources(limit: number = 10): Promise<any[]> {
    try {
      const supabase = this.getSupabase()
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('view_count', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Failed to fetch top resources:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Top resources error:', error)
      return []
    }
  }

  async getUnderutilizedResources(threshold: number = 10): Promise<any[]> {
    try {
      const supabase = this.getSupabase()
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .lt('view_count', threshold)
        .order('view_count', { ascending: true })

      if (error) {
        console.error('Failed to fetch underutilized resources:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Underutilized resources error:', error)
      return []
    }
  }
}

export const resourceTrackingService = new ResourceTrackingService()
