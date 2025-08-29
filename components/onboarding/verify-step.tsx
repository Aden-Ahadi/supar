"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Shield, Phone, Clock } from "lucide-react"
import { OnboardingData } from "./onboarding-wizard"

interface VerifyStepProps {
  data: OnboardingData
  updateData: (updates: Partial<OnboardingData>) => void
  onNext: () => void
  onPrev: () => void
}

export function VerifyStep({ data, updateData, onNext, onPrev }: VerifyStepProps) {
  const [otpCode, setOtpCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [countdown])

  const sendOTP = async () => {
    setIsSending(true)
    setError("")
    setSuccess("")

    try {
      // Call our local API route
      const response = await fetch('/api/briq/otp/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone_number: data.phoneNumber,
          message_template: "Your SUPAR verification code is {code}. Valid for 10 minutes."
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setSuccess("Verification code sent successfully!")
        setCountdown(60) // 1 minute cooldown
      } else {
        setError(result.message || result.error || "Failed to send verification code")
      }
    } catch (err) {
      setError("Network error. Please try again.")
      console.error("OTP send error:", err)
    } finally {
      setIsSending(false)
    }
  }

  const verifyOTP = async () => {
    if (otpCode.length !== 6) {
      setError("Please enter a 6-digit verification code")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      // Call our local API route
      const response = await fetch('/api/briq/otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone_number: data.phoneNumber,
          code: otpCode,
        }),
      })

      const result = await response.json()

      if (response.ok && result.success && result.verified) {
        updateData({ isVerified: true })
        setSuccess("Phone number verified successfully!")
        setTimeout(() => onNext(), 1500)
      } else {
        setError(result.message || result.error || "Invalid verification code")
      }
    } catch (err) {
      setError("Network error. Please try again.")
      console.error("OTP verify error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-send OTP when component mounts
  useEffect(() => {
    if (data.phoneNumber && !data.isVerified) {
      sendOTP()
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Verify Your Phone Number</h3>
        <p className="text-gray-600">
          We've sent a 6-digit verification code to
        </p>
        <p className="font-medium text-gray-900">{data.phoneNumber}</p>
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <Phone className="w-5 h-5 text-blue-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900">SMS Verification</p>
              <p className="text-xs text-blue-700">
                Check your messages for the verification code
              </p>
            </div>
            {countdown > 0 && (
              <div className="flex items-center text-blue-600">
                <Clock className="w-4 h-4 mr-1" />
                <span className="text-sm">{countdown}s</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Enter Verification Code
          </label>
          <Input
            placeholder="000000"
            value={otpCode}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').slice(0, 6)
              setOtpCode(value)
              setError("")
            }}
            className="text-center text-lg tracking-widest"
            maxLength={6}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
          <Button
            variant="outline"
            onClick={sendOTP}
            disabled={isSending || countdown > 0}
            className="text-sm"
          >
            {isSending ? "Sending..." : countdown > 0 ? `Resend in ${countdown}s` : "Resend Code"}
          </Button>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button 
          onClick={verifyOTP} 
          disabled={isLoading || otpCode.length !== 6}
          className="px-8"
        >
          {isLoading ? "Verifying..." : "Verify"}
        </Button>
      </div>
    </div>
  )
}
