"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function TestPage() {
  const [phoneNumber, setPhoneNumber] = useState("255757294146")
  const [otpCode, setOtpCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")

  const sendOTP = async () => {
    setIsLoading(true)
    setMessage("")

    try {
      const response = await fetch('/api/briq/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          message_template: "Your SUPAR test code is {code}. Valid for 10 minutes."
        }),
      })

      const result = await response.json()
      setMessage(JSON.stringify(result, null, 2))
    } catch (error) {
      setMessage(`Error: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  const verifyOTP = async () => {
    setIsLoading(true)
    setMessage("")

    try {
      const response = await fetch('/api/briq/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          code: otpCode,
        }),
      })

      const result = await response.json()
      setMessage(JSON.stringify(result, null, 2))
    } catch (error) {
      setMessage(`Error: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  const testTembo = async () => {
    setIsLoading(true)
    setMessage("")

    try {
      const response = await fetch('/api/tembo/wallet/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          provider: 'tigo',
          user_id: 'test@example.com',
          amount: 1000,
        }),
      })

      const result = await response.json()
      setMessage(JSON.stringify(result, null, 2))
    } catch (error) {
      setMessage(`Error: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>API Integration Test</CardTitle>
            <CardDescription>Test Briq and TemboPlus integrations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <Input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="255757294146"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button onClick={sendOTP} disabled={isLoading}>
                {isLoading ? "Sending..." : "Send OTP"}
              </Button>
              <Button onClick={testTembo} disabled={isLoading} variant="outline">
                Test TemboPlus
              </Button>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">OTP Code</label>
              <div className="flex gap-2">
                <Input
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  maxLength={6}
                />
                <Button onClick={verifyOTP} disabled={isLoading}>
                  Verify
                </Button>
              </div>
            </div>

            {message && (
              <div className="bg-gray-100 p-4 rounded-md">
                <pre className="text-xs overflow-auto">{message}</pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
