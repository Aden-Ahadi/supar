import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone_number, code } = body

    // Validate input
    if (!phone_number || !code) {
      return NextResponse.json(
        { error: 'Phone number and verification code are required' },
        { status: 400 }
      )
    }

    // Format phone number (same logic as request)
    const cleanPhoneNumber = phone_number.replace(/[^\d+]/g, '')
    let formattedNumber = cleanPhoneNumber.replace(/^\+/, '')
    
    if (!formattedNumber.startsWith('255') && !formattedNumber.startsWith('254')) {
      if (formattedNumber.startsWith('0')) {
        formattedNumber = '255' + formattedNumber.slice(1)
      } else {
        formattedNumber = '255' + formattedNumber
      }
    }

    const payload = {
      phone_number: formattedNumber,
      code: code.toString(),
      app_key: process.env.BRIQ_APP_KEY,
    }

    const headers = {
      "X-API-Key": process.env.BRIQ_API_KEY,
      "Content-Type": "application/json",
    }

    console.log('Verifying OTP with Briq:', {
      url: `${process.env.BRIQ_BASE_URL}/otp/verify`,
      payload: { ...payload, app_key: '***' },
      headers: { ...headers, "X-API-Key": '***' }
    })

    const response = await axios.post(
      `${process.env.BRIQ_BASE_URL}/otp/verify`,
      payload,
      { headers }
    )

    console.log('Briq verify response:', response.data)

    // Check if verification was successful
    const isVerified = response.data.status === 'success' || 
                      response.data.verified === true ||
                      response.status === 200

    if (isVerified) {
      return NextResponse.json({
        success: true,
        verified: true,
        message: 'Phone number verified successfully',
        data: response.data
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          message: 'Invalid verification code',
          data: response.data
        },
        { status: 400 }
      )
    }

  } catch (error: any) {
    console.error('Briq OTP verification error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          message: 'Invalid or expired verification code',
          details: error.response?.data
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      {
        error: 'Failed to verify OTP',
        message: error.response?.data?.message || error.message,
        details: error.response?.data
      },
      { status: error.response?.status || 500 }
    )
  }
}
