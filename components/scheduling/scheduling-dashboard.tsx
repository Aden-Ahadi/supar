"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Zap, Droplets, Wifi, Car, Calendar, Plus, Settings, Clock, CheckCircle, AlertCircle } from "lucide-react"

export type ScheduleType = "electricity" | "water" | "internet" | "fuel" | "transport" | "custom"

export interface ScheduledPayment {
  id: string
  type: ScheduleType
  title: string
  amount: number
  currency: string
  frequency: "daily" | "weekly" | "monthly" | "when_low"
  nextPayment: Date
  isActive: boolean
  provider: string
  accountNumber?: string
  threshold?: number // For "when_low" payments
  currentBalance?: number
}

const paymentTypes = [
  {
    type: "electricity" as ScheduleType,
    title: "Electricity Bills",
    icon: <Zap className="w-6 h-6 text-yellow-600" />,
    description: "Auto-topup LUKU tokens",
    providers: ["TANESCO", "REA", "DAWASCO Electric"],
    supportsThreshold: true
  },
  {
    type: "water" as ScheduleType,
    title: "Water Bills",
    icon: <Droplets className="w-6 h-6 text-blue-600" />,
    description: "Water utility payments",
    providers: ["DAWASCO", "DUWASA", "MWAUWASA"],
    supportsThreshold: true
  },
  {
    type: "internet" as ScheduleType,
    title: "Internet & Data",
    icon: <Wifi className="w-6 h-6 text-green-600" />,
    description: "Mobile data and WiFi",
    providers: ["Vodacom", "Airtel", "Tigo", "Halotel"],
    supportsThreshold: false
  },
  {
    type: "fuel" as ScheduleType,
    title: "Fuel Payments",
    icon: <Car className="w-6 h-6 text-red-600" />,
    description: "Petrol station payments",
    providers: ["Shell", "Total", "Oryx", "Engen"],
    supportsThreshold: false
  },
  {
    type: "transport" as ScheduleType,
    title: "Transport",
    icon: <Calendar className="w-6 h-6 text-purple-600" />,
    description: "Bus, daladala, boda fares",
    providers: ["City Bus", "Daladala", "Boda Boda"],
    supportsThreshold: false
  }
]

export function SchedulingDashboard() {
  const [scheduledPayments, setScheduledPayments] = useState<ScheduledPayment[]>([
    {
      id: "1",
      type: "electricity",
      title: "Home Electricity",
      amount: 20000,
      currency: "TZS",
      frequency: "when_low",
      nextPayment: new Date(),
      isActive: true,
      provider: "TANESCO",
      accountNumber: "12345678",
      threshold: 5000,
      currentBalance: 3200
    },
    {
      id: "2",
      type: "internet",
      title: "Mobile Data",
      amount: 15000,
      currency: "TZS",
      frequency: "monthly",
      nextPayment: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      isActive: true,
      provider: "Vodacom",
      accountNumber: "255714530292"
    }
  ])

  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedType, setSelectedType] = useState<ScheduleType | null>(null)

  const getStatusColor = (payment: ScheduledPayment) => {
    if (!payment.isActive) return "text-gray-500"
    
    if (payment.frequency === "when_low" && payment.currentBalance && payment.threshold) {
      return payment.currentBalance <= payment.threshold ? "text-red-600" : "text-green-600"
    }
    
    const daysUntilNext = Math.ceil((payment.nextPayment.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysUntilNext <= 3 ? "text-orange-600" : "text-green-600"
  }

  const getStatusIcon = (payment: ScheduledPayment) => {
    if (!payment.isActive) return <AlertCircle className="w-4 h-4 text-gray-500" />
    
    if (payment.frequency === "when_low" && payment.currentBalance && payment.threshold) {
      return payment.currentBalance <= payment.threshold 
        ? <AlertCircle className="w-4 h-4 text-red-600" />
        : <CheckCircle className="w-4 h-4 text-green-600" />
    }
    
    return <CheckCircle className="w-4 h-4 text-green-600" />
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-TZ', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatNextPayment = (payment: ScheduledPayment) => {
    if (payment.frequency === "when_low") {
      return `When balance < ${formatCurrency(payment.threshold || 0, payment.currency)}`
    }
    return payment.nextPayment.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Payment Scheduling</h1>
          <p className="text-gray-600">Set up automatic payments for your regular expenses</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="text-xl font-bold">{scheduledPayments.filter(p => p.isActive).length}</p>
                  <p className="text-sm text-gray-600">Active Schedules</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="text-xl font-bold">
                    {scheduledPayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">Monthly Budget (TZS)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-6 h-6 text-orange-600" />
                <div>
                  <p className="text-xl font-bold">
                    {scheduledPayments.filter(p => 
                      p.frequency === "when_low" && 
                      p.currentBalance && 
                      p.threshold && 
                      p.currentBalance <= p.threshold
                    ).length}
                  </p>
                  <p className="text-sm text-gray-600">Low Balance Alerts</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-6 h-6 text-purple-600" />
                <div>
                  <p className="text-xl font-bold">
                    {scheduledPayments.filter(p => {
                      const daysUntil = Math.ceil((p.nextPayment.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                      return daysUntil <= 7
                    }).length}
                  </p>
                  <p className="text-sm text-gray-600">Due This Week</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Schedules */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Scheduled Payments</CardTitle>
                    <CardDescription>Your automatic payment schedules</CardDescription>
                  </div>
                  <Button onClick={() => setShowAddForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Schedule
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scheduledPayments.map((payment) => (
                    <Card key={payment.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              {paymentTypes.find(t => t.type === payment.type)?.icon}
                              <h3 className="font-semibold">{payment.title}</h3>
                              {getStatusIcon(payment)}
                            </div>
                            
                            <div className="text-sm text-gray-600 space-y-1">
                              <p><strong>Provider:</strong> {payment.provider}</p>
                              {payment.accountNumber && (
                                <p><strong>Account:</strong> {payment.accountNumber}</p>
                              )}
                              <p><strong>Amount:</strong> {formatCurrency(payment.amount, payment.currency)}</p>
                              <p><strong>Frequency:</strong> {payment.frequency.replace('_', ' ')}</p>
                              <p><strong>Next Payment:</strong> {formatNextPayment(payment)}</p>
                              
                              {payment.frequency === "when_low" && payment.currentBalance !== undefined && (
                                <div className="mt-2">
                                  <div className="flex justify-between text-xs mb-1">
                                    <span>Current Balance</span>
                                    <span>{formatCurrency(payment.currentBalance, payment.currency)}</span>
                                  </div>
                                  <Progress 
                                    value={(payment.currentBalance / (payment.threshold || 1)) * 100} 
                                    className="h-2"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Settings className="w-4 h-4" />
                            </Button>
                            <div className={`px-2 py-1 rounded text-xs font-medium ${
                              payment.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {payment.isActive ? 'Active' : 'Paused'}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Add New Schedule Form */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Quick Add</CardTitle>
                <CardDescription>Set up a new payment schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentTypes.map((type) => (
                    <Card 
                      key={type.type}
                      className={`cursor-pointer transition-all ${
                        selectedType === type.type 
                          ? "ring-2 ring-blue-500 bg-blue-50" 
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedType(type.type)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-3">
                          {type.icon}
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{type.title}</h4>
                            <p className="text-xs text-gray-600">{type.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {selectedType && (
                    <Button 
                      className="w-full mt-4"
                      onClick={() => {
                        // Navigate to detailed setup form
                        window.location.href = `/schedule/setup?type=${selectedType}`
                      }}
                    >
                      Set Up {paymentTypes.find(t => t.type === selectedType)?.title}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
