'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Heart, CreditCard, Building2 } from 'lucide-react'

export default function DonatePage() {
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState<any>(null)
  const [formData, setFormData] = useState({
    paymentMethod: 'till',
    fullName: '',
    email: '',
    phone: '',
    amount: '',
    message: ''
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const { data } = await supabase
        .from('donation_settings')
        .select('*')
        .single()
      if (data) setSettings(data)
    } catch (error) {
      console.error('Error fetching settings:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )

      const { error } = await supabase
        .from('donations')
        .insert({
          donor_name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          amount: parseFloat(formData.amount),
          payment_method: formData.paymentMethod === 'till' ? 'M-Pesa' : 'Bank Transfer',
          message: formData.message,
          status: 'Pending',
          donation_date: new Date().toISOString()
        })

      if (error) throw error

      toast.success('Thank you for your donation! We will contact you shortly.')
      setFormData({
        paymentMethod: 'till',
        fullName: '',
        email: '',
        phone: '',
        amount: '',
        message: ''
      })
    } catch (error) {
      toast.error('Failed to submit donation. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-smile-lavender to-smile-mint py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-smile-purple rounded-full mb-6">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-smile-charcoal mb-4">
              Make a Donation
            </h1>
            <p className="text-lg text-smile-charcoal/70">
              {settings?.donation_message || 'Your support helps us empower communities and build a brighter future'}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Donation Details</CardTitle>
              <CardDescription>
                Choose your preferred payment method and fill in your details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Payment Method */}
                <div>
                  <Label>Payment Method</Label>
                  <RadioGroup
                    value={formData.paymentMethod}
                    onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}
                    className="grid grid-cols-2 gap-4 mt-2"
                  >
                    {settings?.show_mpesa !== false && (
                      <div className="flex items-center space-x-2 border p-4 rounded-lg hover:border-smile-purple cursor-pointer">
                        <RadioGroupItem value="till" id="till" />
                        <label htmlFor="till" className="flex items-center space-x-2 cursor-pointer flex-1">
                          <CreditCard className="w-5 h-5" />
                          <span>M-Pesa</span>
                        </label>
                      </div>
                    )}
                    {settings?.show_bank !== false && (
                      <div className="flex items-center space-x-2 border p-4 rounded-lg hover:border-smile-purple cursor-pointer">
                        <RadioGroupItem value="bank" id="bank" />
                        <label htmlFor="bank" className="flex items-center space-x-2 cursor-pointer flex-1">
                          <Building2 className="w-5 h-5" />
                          <span>Bank Transfer</span>
                        </label>
                      </div>
                    )}
                  </RadioGroup>
                </div>

                {/* Payment Details */}
                <div className="bg-smile-lavender/50 p-6 rounded-lg">
                  {formData.paymentMethod === 'till' ? (
                    <div>
                      <Label className="text-smile-purple font-semibold mb-2">Paybill Number</Label>
                      <p className="text-2xl font-bold text-smile-charcoal">{settings?.paybill_number || settings?.till_number || 'Contact us for details'}</p>
                      <p className="text-sm text-smile-charcoal/60 mt-1">{settings?.account_number || settings?.till_account_name || 'Smile & Shine Foundation'}</p>
                    </div>
                  ) : (
                    <div>
                      <Label className="text-smile-purple font-semibold mb-2">Bank Account Details</Label>
                      <div className="space-y-1 text-smile-charcoal">
                        <p><span className="font-semibold">Bank:</span> {settings?.bank_name || 'Contact us for details'}</p>
                        <p><span className="font-semibold">Account Name:</span> {settings?.bank_account_name || 'Smile & Shine Foundation'}</p>
                        <p><span className="font-semibold">Account Number:</span> {settings?.bank_account_number || 'Contact us for details'}</p>
                        {settings?.bank_branch && <p><span className="font-semibold">Branch:</span> {settings.bank_branch}</p>}
                      </div>
                    </div>
                  )}
                </div>

                {/* Personal Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      required
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    placeholder="+254 700 000 000"
                  />
                </div>

                <div>
                  <Label htmlFor="amount">Amount (KES) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    placeholder="1000"
                    min="100"
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message (Optional)</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Any message you'd like to share with us..."
                    rows={3}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-smile-purple hover:bg-smile-green text-white py-6 text-lg"
                >
                  {loading ? 'Submitting...' : 'Submit Donation'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
