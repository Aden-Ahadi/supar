import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function GET(request: NextRequest) {
  try {
    // Test different Briq endpoints to see which one works
    const testEndpoints = [
      'https://karibu.briq.tz/v1/otp/request',
      'https://karibu.briq.tz/otp/request',
      'https://karibu.briq.tz/v1/otp/request',
      'https://karibu.briq.tz/otp/request'
    ]

    const testPayload = {
      otp_length: 6,
      minutes_to_expire: 10,
      delivery_method: "sms",
      phone_number: "255757294146", // Test number from docs
      sender_id: process.env.BRIQ_SENDER_ID,
      app_key: process.env.BRIQ_APP_KEY,
      message_template: "Test code: {code}",
    }

    const headers = {
      "X-API-Key": process.env.BRIQ_API_KEY,
      "Content-Type": "application/json",
    }

    const results = []

    for (const endpoint of testEndpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint}`)
        
        // First try a GET request to see if the endpoint exists
        const getResponse = await axios.get(endpoint, { 
          headers,
          timeout: 5000,
          validateStatus: () => true // Don't throw on any status
        })
        
        results.push({
          endpoint,
          method: 'GET',
          status: getResponse.status,
          statusText: getResponse.statusText,
          data: getResponse.data
        })

        // Then try a POST request
        const postResponse = await axios.post(endpoint, testPayload, { 
          headers,
          timeout: 5000,
          validateStatus: () => true // Don't throw on any status
        })
        
        results.push({
          endpoint,
          method: 'POST',
          status: postResponse.status,
          statusText: postResponse.statusText,
          data: postResponse.data
        })

      } catch (error: any) {
        results.push({
          endpoint,
          method: 'POST',
          error: error.message,
          code: error.code,
          response: error.response?.data
        })
      }
    }

    return NextResponse.json({
      message: 'Briq API endpoint testing results',
      environment: {
        BRIQ_BASE_URL: process.env.BRIQ_BASE_URL,
        BRIQ_APP_KEY: process.env.BRIQ_APP_KEY ? '***' : 'NOT_SET',
        BRIQ_API_KEY: process.env.BRIQ_API_KEY ? '***' : 'NOT_SET',
        BRIQ_SENDER_ID: process.env.BRIQ_SENDER_ID,
        BRIQ_USERNAME: process.env.BRIQ_USERNAME,
        BRIQ_PASSWORD: process.env.BRIQ_PASSWORD ? '***' : 'NOT_SET'
      },
      results
    })

  } catch (error: any) {
    return NextResponse.json({
      error: 'Failed to test Briq endpoints',
      message: error.message
    }, { status: 500 })
  }
}
