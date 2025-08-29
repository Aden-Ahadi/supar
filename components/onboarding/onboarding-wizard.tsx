"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ProfileStep } from "./profile-step"
import { VerifyStep } from "./verify-step"
import { WalletLinkStep } from "./wallet-link-step"
import { CompletionStep } from "./completion-step"
import { AIAssistPanel } from "./ai-assist-panel"

export type UserType = "individual" | "business"

export interface OnboardingData {
  userType: UserType
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  businessName?: string
  businessType?: string
  isVerified: boolean
  isWalletLinked: boolean
  walletProvider?: string
  riskScore?: number
}

const steps = [
  { id: 1, title: "Profile", description: "Basic information" },
  { id: 2, title: "Verify", description: "Phone verification" },
  { id: 3, title: "Link Wallet", description: "Connect mobile money" },
  { id: 4, title: "Complete", description: "Ready for payments" },
]

export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(1)
  const [data, setData] = useState<OnboardingData>({
    userType: "individual",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    isVerified: false,
    isWalletLinked: false,
  })

  const progress = (currentStep / steps.length) * 100

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <ProfileStep 
            data={data} 
            updateData={updateData} 
            onNext={nextStep}
          />
        )
      case 2:
        return (
          <VerifyStep 
            data={data} 
            updateData={updateData} 
            onNext={nextStep}
            onPrev={prevStep}
          />
        )
      case 3:
        return (
          <WalletLinkStep 
            data={data} 
            updateData={updateData} 
            onNext={nextStep}
            onPrev={prevStep}
          />
        )
      case 4:
        return (
          <CompletionStep 
            data={data}
            onPrev={prevStep}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="w-full max-w-2xl mx-auto">
              <CardHeader>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      Invisible Payments Onboarding
                    </CardTitle>
                    <CardDescription>
                      Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.title}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 mb-1">Progress</div>
                    <div className="text-lg font-semibold">{Math.round(progress)}%</div>
                  </div>
                </div>
                <Progress value={progress} className="h-2" />
              </CardHeader>
              
              <CardContent>
                {renderStep()}
              </CardContent>
            </Card>
          </div>

          {/* AI Assist Panel */}
          <div className="lg:col-span-1">
            <AIAssistPanel data={data} currentStep={currentStep} />
          </div>
        </div>
      </div>
    </div>
  )
}
