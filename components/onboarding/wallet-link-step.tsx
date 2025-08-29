"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Wallet, Smartphone, CreditCard, AlertCircle } from "lucide-react"
import { OnboardingData } from "./onboarding-wizard"
import { detectProvider, getProviderChannel } from "@/lib/utils"

interface WalletLinkStepProps {
  data: OnboardingData
  updateData: (updates: Partial<OnboardingData>) => void
  onNext: () => void
  onPrev: () => void
}

const walletProviders = [
  { id: "mpesa", name: "M-Pesa", icon: "🇰🇪", description: "Safaricom M-Pesa" },
  { id: "tigo", name: "Tigo Pesa", icon: "🇹🇿", description: "Tigo Tanzania" },
  { id: "airtel", name: "Airtel Money", icon: "📱", description: "Airtel Tanzania" },
  { id: "vodacom", name: "M-Pesa", icon: "🇹🇿", description: "Vodacom Tanzania" },
]

export function WalletLinkStep({ data, updateData, onNext, onPrev }: WalletLinkStepProps) {
  const [selectedProvider, setSelectedProvider] = useState("")
  const [walletNumber, setWalletNumber] = useState(data.phoneNumber)
  const [isLinking, setIsLinking] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Auto-detect provider based on phone number
  useEffect(() => {
    if (data.phoneNumber) {
      const provider = detectProvider(data.phoneNumber)
      if (provider !== "unknown") {
        setSelectedProvider(provider)
      }
    }
  }, [data.phoneNumber])

  const linkWallet = async () => {
    if (!selectedProvider) {
      setError("Please select a mobile money provider")
      return
    }

    if (!walletNumber) {
      setError("Please enter your mobile money number")
      return
    }

    setIsLinking(true)
    setError("")

    try {
      const channel = getProviderChannel(selectedProvider)
      
      // Call our local API route
      const response = await fetch('/api/tembo/wallet/link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone_number: walletNumber,
          provider: selectedProvider,
          channel: channel,
          user_id: data.email, // Using email as user identifier
          amount: 1000, // Test amount (TZS 1000) - minimum required by TemboPlus
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        updateData({ 
          isWalletLinked: true, 
          walletProvider: selectedProvider 
        })
        setSuccess("Wallet linked successfully! Check your phone for the test transaction.")
        setTimeout(() => onNext(), 2000)
      } else {
        setError(result.message || result.error || "Failed to link wallet")
      }
    } catch (err) {
      setError("Network error. Please try again.")
      console.error("Wallet link error:", err)
    } finally {
      setIsLinking(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Wallet className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Link Your Mobile Wallet</h3>
        <p className="text-gray-600">
          Connect your mobile money account to enable invisible payments
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-3">
            Select Mobile Money Provider
          </label>
          <div className="grid grid-cols-2 gap-3">
            {walletProviders.map((provider) => (
              <Card
                key={provider.id}
                className={`cursor-pointer transition-all ${
                  selectedProvider === provider.id
                    ? "ring-2 ring-green-500 bg-green-50"
                    : "hover:bg-gray-50"
                }`}
                onClick={() => {
                  setSelectedProvider(provider.id)
                  setError("")
                }}
              >
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-2">{provider.icon}</div>
                  <div className="font-medium text-sm">{provider.name}</div>
                  <div className="text-xs text-gray-500">{provider.description}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Mobile Money Number
          </label>
          <Input
            placeholder="+255 XXX XXX XXX"
            value={walletNumber}
            onChange={(e) => {
              setWalletNumber(e.target.value)
              setError("")
            }}
            className="text-center"
          />
          <p className="text-xs text-gray-500 mt-1">
            This should be the number registered with your mobile money account
          </p>
        </div>

        {selectedProvider && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <CreditCard className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900">
                    Test Connection
                  </p>
                  <p className="text-xs text-blue-700">
                    We'll send a small test transaction (TZS 1,000) to verify your wallet. 
                    This amount will be immediately refunded.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button 
          onClick={linkWallet} 
          disabled={isLinking || !selectedProvider || !walletNumber}
          className="px-8"
        >
          {isLinking ? "Linking..." : "Link Wallet"}
        </Button>
      </div>
    </div>
  )
}
