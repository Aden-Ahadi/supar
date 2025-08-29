import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone_number, message_template } = body

    // Validate input
    if (!phone_number) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      )
    }

    // Format phone number (remove any non-numeric characters except +)
    const cleanPhoneNumber = phone_number.replace(/[^\d+]/g, '')
    
    // Remove leading + and ensure it starts with country code
    let formattedNumber = cleanPhoneNumber.replace(/^\+/, '')
    
    // If it doesn't start with a country code, assume Tanzania (255)
    if (!formattedNumber.startsWith('255') && !formattedNumber.startsWith('254')) {
      if (formattedNumber.startsWith('0')) {
        formattedNumber = '255' + formattedNumber.slice(1)
      } else {
        formattedNumber = '255' + formattedNumber
      }
    }

    const payload = {
      otp_length: 6,
      minutes_to_expire: 10,
      delivery_method: "sms",
      phone_number: formattedNumber,
      sender_id: process.env.BRIQ_SENDER_ID || "BRIQ",
      app_key: process.env.BRIQ_APP_KEY,
      message_template: message_template || "Your verification code is {code}. Valid for 10 minutes.",
    }

    const headers = {
      "X-API-Key": process.env.BRIQ_API_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
      "User-Agent": "SUPAR-App/1.0"
    }

    console.log('Sending OTP request to Briq:', {
      url: `${process.env.BRIQ_BASE_URL}/otp/request`,
      payload: { ...payload, app_key: '***', phone_number: formattedNumber },
      headers: { ...headers, "X-API-Key": '***' }
    })

    // Try both the original endpoint and alternative endpoints
    let response
    const baseUrl = process.env.BRIQ_BASE_URL || "http://karibu.briq.tz/v1"
    
    try {
      // First try the standard endpoint
      response = await axios.post(
        `${baseUrl}/otp/request`,
        payload,
        { 
          headers,
          timeout: 10000 // 10 second timeout
        }
      )
    } catch (firstError: any) {
      console.log('First attempt failed, trying alternative endpoint...')
      
      // If that fails, try without the /v1
      try {
        response = await axios.post(
          `http://karibu.briq.tz/otp/request`,
          payload,
          { 
            headers,
            timeout: 10000
          }
        )
      } catch (secondError: any) {
        console.log('Second attempt failed, trying with different structure...')
        
        // Try with different payload structure
        const altPayload = {
          ...payload,
          username: process.env.BRIQ_USERNAME || "Fintech",
          password: process.env.BRIQ_PASSWORD || "Fintech@123"
        }
        
        response = await axios.post(
          `${baseUrl}/otp/request`,
          altPayload,
          { 
            headers,
            timeout: 10000
          }
        )
      }
    }

    console.log('Briq response:', response.data)

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        phone_number: formattedNumber,
        expires_in: 10,
        ...response.data
      }
    })

  } catch (error: any) {
    console.error('Briq OTP request error:', error.response?.data || error.message)
    
    // More detailed error logging
    if (error.response) {
      console.error('Response status:', error.response.status)
      console.error('Response headers:', error.response.headers)
      console.error('Response data:', error.response.data)
    }
    
    return NextResponse.json(
      {
        error: 'Failed to send OTP',
        message: error.response?.data?.message || error.response?.data?.detail || error.message,
        details: error.response?.data,
        status: error.response?.status
      },
      { status: error.response?.status || 500 }
    )
  }
}
