"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Smartphone, Shield, Wallet, ArrowRight, Calendar, Zap } from "lucide-react"
import { OnboardingData } from "./onboarding-wizard"

interface CompletionStepProps {
  data: OnboardingData
  onPrev: () => void
}

export function CompletionStep({ data, onPrev }: CompletionStepProps) {
  const [showSchedulingOption, setShowSchedulingOption] = useState(true)

  const features = [
    {
      icon: <Smartphone className="w-5 h-5 text-blue-600" />,
      title: "Automatic Transit Payments",
      description: "No more cash for buses, daladalas, or bodas"
    },
    {
      icon: <Shield className="w-5 h-5 text-green-600" />,
      title: "Secure Transactions",
      description: "All payments are encrypted and monitored"
    },
    {
      icon: <Wallet className="w-5 h-5 text-purple-600" />,
      title: "Smart Utility Top-ups",
      description: "Electricity and water credits auto-reload"
    }
  ]

  const goToDashboard = () => {
    // Navigate to main dashboard
    window.location.href = "/schedule"
  }

  const setupScheduling = () => {
    // Navigate to payment scheduling setup
    window.location.href = "/schedule/setup?type=electricity"
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold mb-2 text-gray-900">
          Welcome to Invisible Payments!
        </h3>
        <p className="text-gray-600 text-lg">
          Your account is ready for seamless transactions
        </p>
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-none">
        <CardContent className="p-6">
          <div className="text-center mb-4">
            <h4 className="font-semibold text-gray-900 mb-2">Account Summary</h4>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Account Type</span>
              <span className="font-medium capitalize">{data.userType}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Name</span>
              <span className="font-medium">
                {data.firstName} {data.lastName}
              </span>
            </div>

            {data.businessName && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Business</span>
                <span className="font-medium">{data.businessName}</span>
              </div>
            )}
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Phone</span>
              <span className="font-medium">{data.phoneNumber}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Wallet Provider</span>
              <span className="font-medium capitalize">{data.walletProvider}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Status</span>
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="font-medium text-green-600">Active</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Scheduling Recommendation */}
      {showSchedulingOption && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">🎉 Ready for Payment Automation?</h4>
                <p className="text-gray-700 mb-4">
                  Since your wallet is now linked, you can set up automatic payments for your electricity, 
                  water, internet, and other bills. Never worry about running out of credits again!
                </p>
                <div className="flex space-x-3">
                  <Button onClick={setupScheduling} className="flex items-center">
                    <Zap className="w-4 h-4 mr-2" />
                    Setup Auto-Payments
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowSchedulingOption(false)}
                    className="text-gray-600"
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h4 className="font-semibold text-gray-900">What's Next?</h4>
        {features.map((feature, index) => (
          <Card key={index} className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                {feature.icon}
                <div className="flex-1">
                  <h5 className="font-medium text-gray-900">{feature.title}</h5>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
        <div className="flex items-start space-x-2">
          <div className="text-yellow-600 mt-0.5">⚡</div>
          <div>
            <h5 className="font-medium text-yellow-800">Getting Started</h5>
            <p className="text-sm text-yellow-700">
              Visit supported locations (marked with our logo) to experience invisible payments. 
              Your first transaction will happen automatically!
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button onClick={goToDashboard} className="px-8">
          View Dashboard
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}
