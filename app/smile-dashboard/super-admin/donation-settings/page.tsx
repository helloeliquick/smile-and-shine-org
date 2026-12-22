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

// SQL to create donation_settings table:
/*
CREATE TABLE IF NOT EXISTS donation_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  paybill_number TEXT,
  account_number TEXT,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_account_name TEXT,
  bank_branch TEXT,
  donation_message TEXT,
  show_mpesa BOOLEAN DEFAULT true,
  show_bank BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE donation_settings DISABLE ROW LEVEL SECURITY;
*/

export default function DonationSettingsPage() {
  const { supabase } = useSmileAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState({
    paybill_number: '',
    till_number: '',
    account_number: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_name: '',
    bank_branch: '',
    donation_message: '',
    show_mpesa: true,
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
          paybill_number: data.paybill_number || data.till_number || '',
          till_number: data.till_number || '',
          account_number: data.account_number || data.till_account_name || '',
          bank_name: data.bank_name || '',
          bank_account_number: data.bank_account_number || '',
          bank_account_name: data.bank_account_name || '',
          bank_branch: data.bank_branch || '',
          donation_message: data.donation_message || '',
          show_mpesa: data.show_mpesa !== false || data.show_till !== false,
          show_bank: data.show_bank !== false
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
          paybill_number: settings.paybill_number,
          till_number: settings.till_number,
          account_number: settings.account_number,
          till_account_name: settings.account_number,
          bank_name: settings.bank_name,
          bank_account_number: settings.bank_account_number,
          bank_account_name: settings.bank_account_name,
          bank_branch: settings.bank_branch,
          donation_message: settings.donation_message,
          show_mpesa: settings.show_mpesa,
          show_till: settings.show_mpesa,
          show_bank: settings.show_bank,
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
          <CardTitle>M-Pesa Paybill & Account</CardTitle>
          <CardDescription>Configure M-Pesa Paybill number and account for donations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Switch
              checked={settings.show_mpesa}
              onCheckedChange={(checked) => setSettings({ ...settings, show_mpesa: checked })}
            />
            <Label>Show M-Pesa Option</Label>
          </div>
          <div>
            <Label>Paybill Number</Label>
            <Input
              value={settings.paybill_number}
              onChange={(e) => setSettings({ ...settings, paybill_number: e.target.value })}
              placeholder="e.g., 400200"
            />
          </div>
          <div>
            <Label>Till Number (Optional)</Label>
            <Input
              value={settings.till_number}
              onChange={(e) => setSettings({ ...settings, till_number: e.target.value })}
              placeholder="e.g., 123456"
            />
          </div>
          <div>
            <Label>Account Number / Name</Label>
            <Input
              value={settings.account_number}
              onChange={(e) => setSettings({ ...settings, account_number: e.target.value })}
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
