"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Brain, AlertTriangle, CheckCircle, Info, Zap, Settings } from "lucide-react"
import { OnboardingData } from "./onboarding-wizard"
import { detectProvider } from "@/lib/utils"

interface AIAssistPanelProps {
  data: OnboardingData
  currentStep: number
}

export function AIAssistPanel({ data, currentStep }: AIAssistPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Generate risk insights
  const generateRiskInsights = () => {
    const insights = []
    
    // Phone number analysis
    if (data.phoneNumber) {
      const provider = detectProvider(data.phoneNumber)
      if (provider === "unknown") {
        insights.push({
          type: "warning",
          message: "Phone number format not recognized",
          suggestion: "Verify phone number format"
        })
      } else {
        insights.push({
          type: "success",
          message: `${provider.toUpperCase()} number detected`,
          suggestion: "Provider auto-selected"
        })
      }
    }

    // Email domain analysis
    if (data.email) {
      const domain = data.email.split("@")[1]
      if (domain && ["gmail.com", "yahoo.com", "hotmail.com"].includes(domain)) {
        insights.push({
          type: "info",
          message: "Personal email domain",
          suggestion: "Standard verification applies"
        })
      }
    }

    // Business account insights
    if (data.userType === "business") {
      insights.push({
        type: "info",
        message: "Business account detected",
        suggestion: "Enhanced KYC may be required"
      })
    }

    return insights
  }

  const insights = generateRiskInsights()

  const getStepGuidance = () => {
    switch (currentStep) {
      case 1:
        return {
          title: "Profile Setup",
          tips: [
            "Use your real name for verification",
            "Phone number must match mobile money account",
            "Business accounts get higher transaction limits"
          ]
        }
      case 2:
        return {
          title: "Phone Verification",
          tips: [
            "Check your SMS messages",
            "Code expires in 10 minutes",
            "Ensure good network coverage"
          ]
        }
      case 3:
        return {
          title: "Wallet Linking",
          tips: [
            "Use the same number for mobile money",
            "Test transaction amount: TZS 100",
            "Refund happens automatically"
          ]
        }
      case 4:
        return {
          title: "Ready to Go!",
          tips: [
            "Look for invisible payment locations",
            "First transaction might need confirmation",
            "Check transaction history in dashboard"
          ]
        }
      default:
        return { title: "Getting Started", tips: [] }
    }
  }

  const guidance = getStepGuidance()

  const testWebhook = async (type: 'tembo' | 'ghala') => {
    try {
      const endpoint = type === 'tembo' ? '/api/tembo/callback' : '/api/ghala/webhook'
      const testData = type === 'tembo' 
        ? { 
            status: 'success', 
            transactionRef: 'TEST123', 
            amount: 1000,
            msisdn: data.phoneNumber,
            channel: 'TZ-TIGO-C2B',
            message: 'Test transaction successful',
            transactionId: 'TEST_' + Date.now()
          }
        : { 
            event: 'payment.success', 
            data: { 
              amount: 1000, 
              customer: { 
                name: `${data.firstName} ${data.lastName}`,
                phone: data.phoneNumber,
                email: data.email
              },
              payment_number: data.phoneNumber,
              transaction_id: 'GHALA_TEST_' + Date.now(),
              order_id: Math.floor(Math.random() * 10000),
              products: [
                { id: 1, name: 'Test Product', quantity: 1, price: 1000 }
              ]
            } 
          }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData),
      })

      const result = await response.json()

      if (response.ok) {
        alert(`✅ ${type.toUpperCase()} webhook test successful!\n\nResponse: ${JSON.stringify(result, null, 2)}`)
      } else {
        alert(`❌ ${type.toUpperCase()} webhook test failed\n\nError: ${result.message || 'Unknown error'}`)
      }
    } catch (error) {
      alert(`❌ ${type.toUpperCase()} webhook test error\n\nError: ${error}`)
      console.error(`${type} webhook test error:`, error)
    }
  }

  return (
    <div className="space-y-4">
      {/* Main AI Panel */}
      <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Brain className="w-5 h-5 text-purple-600" />
            <span>AI Risk Assistant</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {insights.length > 0 ? (
            <div className="space-y-2">
              {insights.slice(0, isExpanded ? insights.length : 2).map((insight, index) => (
                <div key={index} className="flex items-start space-x-2 text-sm">
                  {insight.type === "warning" && <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />}
                  {insight.type === "success" && <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />}
                  {insight.type === "info" && <Info className="w-4 h-4 text-blue-500 mt-0.5" />}
                  <div className="flex-1">
                    <p className="font-medium">{insight.message}</p>
                    <p className="text-gray-600 text-xs">{insight.suggestion}</p>
                  </div>
                </div>
              ))}
              
              {insights.length > 2 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="text-xs h-6 px-2"
                >
                  {isExpanded ? "Show Less" : `Show ${insights.length - 2} More`}
                </Button>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-600">No insights available yet</p>
          )}
        </CardContent>
      </Card>

      {/* Step Guidance */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Zap className="w-5 h-5 text-yellow-600" />
            <span>{guidance.title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {guidance.tips.map((tip, index) => (
              <li key={index} className="flex items-start space-x-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Dev Console */}
      <Card className="bg-gray-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Settings className="w-5 h-5 text-gray-600" />
            <span>Dev Console</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => testWebhook('tembo')}
            className="w-full text-xs"
          >
            Test Tembo Webhook
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => testWebhook('ghala')}
            className="w-full text-xs"
          >
            Test Ghala Webhook
          </Button>
          <div className="pt-2 border-t">
            <p className="text-xs text-gray-500">
              Risk Score: {data.riskScore || "Not calculated"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
