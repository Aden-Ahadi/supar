"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Building } from "lucide-react"
import { OnboardingData, UserType } from "./onboarding-wizard"

interface ProfileStepProps {
  data: OnboardingData
  updateData: (updates: Partial<OnboardingData>) => void
  onNext: () => void
}

export function ProfileStep({ data, updateData, onNext }: ProfileStepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleUserTypeChange = (userType: UserType) => {
    updateData({ userType })
    setErrors({})
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!data.firstName.trim()) newErrors.firstName = "First name is required"
    if (!data.lastName.trim()) newErrors.lastName = "Last name is required"
    if (!data.email.trim()) newErrors.email = "Email is required"
    if (!data.phoneNumber.trim()) newErrors.phoneNumber = "Phone number is required"
    
    if (data.userType === "business") {
      if (!data.businessName?.trim()) newErrors.businessName = "Business name is required"
      if (!data.businessType?.trim()) newErrors.businessType = "Business type is required"
    }

    // Email validation
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    // Phone validation (basic)
    if (data.phoneNumber && !/^(\+)?[0-9\s\-()]{10,}$/.test(data.phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid phone number"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (validateForm()) {
      onNext()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-4">Choose Account Type</h3>
        <div className="grid grid-cols-2 gap-4">
          <Card 
            className={`cursor-pointer transition-all ${
              data.userType === "individual" 
                ? "ring-2 ring-blue-500 bg-blue-50" 
                : "hover:bg-gray-50"
            }`}
            onClick={() => handleUserTypeChange("individual")}
          >
            <CardContent className="p-4 text-center">
              <User className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <CardTitle className="text-sm">Individual</CardTitle>
              <CardDescription className="text-xs">
                Personal account for individual use
              </CardDescription>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer transition-all ${
              data.userType === "business" 
                ? "ring-2 ring-blue-500 bg-blue-50" 
                : "hover:bg-gray-50"
            }`}
            onClick={() => handleUserTypeChange("business")}
          >
            <CardContent className="p-4 text-center">
              <Building className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <CardTitle className="text-sm">Business</CardTitle>
              <CardDescription className="text-xs">
                Business account for organizations
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Personal Information</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">First Name</label>
            <Input
              placeholder="Enter first name"
              value={data.firstName}
              onChange={(e) => updateData({ firstName: e.target.value })}
              className={errors.firstName ? "border-red-500" : ""}
            />
            {errors.firstName && (
              <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Last Name</label>
            <Input
              placeholder="Enter last name"
              value={data.lastName}
              onChange={(e) => updateData({ lastName: e.target.value })}
              className={errors.lastName ? "border-red-500" : ""}
            />
            {errors.lastName && (
              <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email Address</label>
          <Input
            type="email"
            placeholder="Enter email address"
            value={data.email}
            onChange={(e) => updateData({ email: e.target.value })}
            className={errors.email ? "border-red-500" : ""}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone Number</label>
          <Input
            placeholder="+255 XXX XXX XXX"
            value={data.phoneNumber}
            onChange={(e) => updateData({ phoneNumber: e.target.value })}
            className={errors.phoneNumber ? "border-red-500" : ""}
          />
          {errors.phoneNumber && (
            <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>
          )}
        </div>

        {data.userType === "business" && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">Business Name</label>
              <Input
                placeholder="Enter business name"
                value={data.businessName || ""}
                onChange={(e) => updateData({ businessName: e.target.value })}
                className={errors.businessName ? "border-red-500" : ""}
              />
              {errors.businessName && (
                <p className="text-red-500 text-xs mt-1">{errors.businessName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Business Type</label>
              <Input
                placeholder="e.g., Retail, Restaurant, Transport"
                value={data.businessType || ""}
                onChange={(e) => updateData({ businessType: e.target.value })}
                className={errors.businessType ? "border-red-500" : ""}
              />
              {errors.businessType && (
                <p className="text-red-500 text-xs mt-1">{errors.businessType}</p>
              )}
            </div>
          </>
        )}
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={handleSubmit} className="px-8">
          Continue
        </Button>
      </div>
    </div>
  )
}
