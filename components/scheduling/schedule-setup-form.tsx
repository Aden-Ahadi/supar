"use client"

import { useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Calendar, CreditCard, Zap, Droplets, Wifi, Car, AlertTriangle, CheckCircle } from "lucide-react"

const paymentTypeIcons = {
  electricity: <Zap className="w-6 h-6 text-yellow-600" />,
  water: <Droplets className="w-6 h-6 text-blue-600" />,
  internet: <Wifi className="w-6 h-6 text-green-600" />,
  fuel: <Car className="w-6 h-6 text-red-600" />,
  transport: <Calendar className="w-6 h-6 text-purple-600" />
}

const providers = {
  electricity: ["TANESCO", "REA", "DAWASCO Electric"],
  water: ["DAWASCO", "DUWASA", "MWAUWASA"],
  internet: ["Vodacom", "Airtel", "Tigo", "Halotel"],
  fuel: ["Shell", "Total", "Oryx", "Engen"],
  transport: ["City Bus", "Daladala", "Boda Boda"]
}

export function ScheduleSetupForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const paymentType = searchParams.get('type') as keyof typeof paymentTypeIcons
  
  const [formData, setFormData] = useState({
    title: '',
    provider: '',
    accountNumber: '',
    amount: '',
    frequency: 'monthly',
    threshold: '',
    enableSmartTopup: false,
    notificationSettings: {
      beforePayment: true,
      afterPayment: true,
      lowBalance: true
    }
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = "Title is required"
    if (!formData.provider) newErrors.provider = "Provider is required"
    if (!formData.accountNumber.trim()) newErrors.accountNumber = "Account number is required"
    if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = "Valid amount is required"
    
    if (formData.frequency === 'when_low' && (!formData.threshold || parseFloat(formData.threshold) <= 0)) {
      newErrors.threshold = "Threshold amount is required for smart top-up"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      // Call API to create schedule
      const response = await fetch('/api/schedule/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: paymentType,
          ...formData,
          amount: parseFloat(formData.amount),
          threshold: formData.threshold ? parseFloat(formData.threshold) : undefined
        })
      })

      if (response.ok) {
        router.push('/schedule?success=true')
      } else {
        const error = await response.json()
        setErrors({ submit: error.message || 'Failed to create schedule' })
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getPaymentTypeTitle = () => {
    const titles = {
      electricity: 'Electricity Bill',
      water: 'Water Bill',
      internet: 'Internet & Data',
      fuel: 'Fuel Payment',
      transport: 'Transport Payment'
    }
    return titles[paymentType] || 'Payment'
  }

  const supportsThreshold = ['electricity', 'water'].includes(paymentType)

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="flex items-center space-x-3 mb-2">
            {paymentTypeIcons[paymentType]}
            <h1 className="text-3xl font-bold text-gray-900">Setup {getPaymentTypeTitle()}</h1>
          </div>
          <p className="text-gray-600">Configure automatic payments for your {getPaymentTypeTitle().toLowerCase()}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
            <CardDescription>Enter your payment information and preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Basic Information</h3>
              
              <div>
                <label className="block text-sm font-medium mb-1">Schedule Name</label>
                <Input
                  placeholder={`My ${getPaymentTypeTitle()}`}
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Provider</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={formData.provider}
                  onChange={(e) => setFormData({...formData, provider: e.target.value})}
                >
                  <option value="">Select provider</option>
                  {providers[paymentType]?.map(provider => (
                    <option key={provider} value={provider}>{provider}</option>
                  ))}
                </select>
                {errors.provider && <p className="text-red-500 text-xs mt-1">{errors.provider}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Account Number {paymentType === 'electricity' && '(Meter Number)'}
                </label>
                <Input
                  placeholder="Enter your account/meter number"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                  className={errors.accountNumber ? "border-red-500" : ""}
                />
                {errors.accountNumber && <p className="text-red-500 text-xs mt-1">{errors.accountNumber}</p>}
              </div>
            </div>

            {/* Payment Settings */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Payment Settings</h3>
              
              <div>
                <label className="block text-sm font-medium mb-1">Payment Amount (TZS)</label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className={errors.amount ? "border-red-500" : ""}
                />
                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Payment Frequency</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={formData.frequency}
                  onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  {supportsThreshold && <option value="when_low">When Balance is Low (Smart Top-up)</option>}
                </select>
              </div>

              {formData.frequency === 'when_low' && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-blue-900">Smart Top-up</h4>
                      <p className="text-sm text-blue-700 mb-3">
                        Automatically top-up when your balance falls below the threshold
                      </p>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1 text-blue-900">
                          Low Balance Threshold (TZS)
                        </label>
                        <Input
                          type="number"
                          placeholder="e.g., 5000"
                          value={formData.threshold}
                          onChange={(e) => setFormData({...formData, threshold: e.target.value})}
                          className={errors.threshold ? "border-red-500" : ""}
                        />
                        {errors.threshold && <p className="text-red-500 text-xs mt-1">{errors.threshold}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Notification Settings */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Notification Preferences</h3>
              
              <div className="space-y-3">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.notificationSettings.beforePayment}
                    onChange={(e) => setFormData({
                      ...formData,
                      notificationSettings: {
                        ...formData.notificationSettings,
                        beforePayment: e.target.checked
                      }
                    })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm">Notify me before automatic payments</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.notificationSettings.afterPayment}
                    onChange={(e) => setFormData({
                      ...formData,
                      notificationSettings: {
                        ...formData.notificationSettings,
                        afterPayment: e.target.checked
                      }
                    })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm">Notify me after payments are completed</span>
                </label>

                {supportsThreshold && (
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.notificationSettings.lowBalance}
                      onChange={(e) => setFormData({
                        ...formData,
                        notificationSettings: {
                          ...formData.notificationSettings,
                          lowBalance: e.target.checked
                        }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm">Notify me when balance is low</span>
                  </label>
                )}
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-900">Secure Payments</h4>
                  <p className="text-sm text-green-700">
                    All payments are processed through your verified mobile money account. 
                    You can pause or cancel this schedule at any time.
                  </p>
                </div>
              </div>
            </div>

            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <p className="text-red-600 text-sm">{errors.submit}</p>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="px-8">
                {isSubmitting ? "Creating..." : "Create Schedule"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
