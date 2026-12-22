'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Save, RefreshCw } from 'lucide-react'
import { useSmileAuth } from '@/contexts/SmileAuthContext'

export default function DonationSettingsPage() {
  const { supabase } = useSmileAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState({
    till_number: '',
    till_account_name: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_name: '',
    bank_branch: '',
    donation_message: '',
    show_till: true,
    show_bank: true
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('donation_settings')
        .select('*')
        .single()

      if (data) {
        setSettings({
          till_number: data.till_number || '',
          till_account_name: data.till_account_name || '',
          bank_name: data.bank_name || '',
          bank_account_number: data.bank_account_number || '',
          bank_account_name: data.bank_account_name || '',
          bank_branch: data.bank_branch || '',
          donation_message: data.donation_message || '',
          show_till: data.show_till !== false,
          show_bank: data.show_bank !== false
        })
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }
          till_account_name: '',
          bank_name: '',
          bank_account_number: '',
          bank_account_name: '',
          bank_branch: '',
          donation_message: '',
          show_till: true,
          show_bank: true
        })
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('donation_settings')
        .upsert({
          id: 'default',
          ...settings,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
      toast.success('Donation settings saved successfully')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Donation Settings</h2>
          <p className="text-smile-charcoal/60">Configure donation payment methods</p>
        </div>
        <Button onClick={fetchSettings} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>M-Pesa Till Number</CardTitle>
          <CardDescription>Configure M-Pesa Till number for donations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Switch
              checked={settings.show_till}
              onCheckedChange={(checked) => setSettings({ ...settings, show_till: checked })}
            />
            <Label>Show Till Number Option</Label>
          </div>
          <div>
            <Label>Till Number</Label>
            <Input
              value={settings.till_number}
              onChange={(e) => setSettings({ ...settings, till_number: e.target.value })}
              placeholder="e.g., 1234567"
            />
          </div>
          <div>
            <Label>Account Name</Label>
            <Input
              value={settings.till_account_name}
              onChange={(e) => setSettings({ ...settings, till_account_name: e.target.value })}
              placeholder="e.g., Smile & Shine Foundation"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bank Account</CardTitle>
          <CardDescription>Configure bank account details for donations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Switch
              checked={settings.show_bank}
              onCheckedChange={(checked) => setSettings({ ...settings, show_bank: checked })}
            />
            <Label>Show Bank Account Option</Label>
          </div>
          <div>
            <Label>Bank Name</Label>
            <Input
              value={settings.bank_name}
              onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
              placeholder="e.g., Equity Bank"
            />
          </div>
          <div>
            <Label>Account Number</Label>
            <Input
              value={settings.bank_account_number}
              onChange={(e) => setSettings({ ...settings, bank_account_number: e.target.value })}
              placeholder="e.g., 0123456789"
            />
          </div>
          <div>
            <Label>Account Name</Label>
            <Input
              value={settings.bank_account_name}
              onChange={(e) => setSettings({ ...settings, bank_account_name: e.target.value })}
              placeholder="e.g., Smile & Shine Foundation"
            />
          </div>
          <div>
            <Label>Branch</Label>
            <Input
              value={settings.bank_branch}
              onChange={(e) => setSettings({ ...settings, bank_branch: e.target.value })}
              placeholder="e.g., West Pokot Branch"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Donation Message</CardTitle>
          <CardDescription>Custom message shown on donation page</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={settings.donation_message}
            onChange={(e) => setSettings({ ...settings, donation_message: e.target.value })}
            rows={3}
            placeholder="Your generosity powers our programs and helps us advance dignity..."
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={saveSettings} disabled={saving}>
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  )
}
