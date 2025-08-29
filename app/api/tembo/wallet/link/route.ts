import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone_number, provider, channel, user_id, amount = 1000 } = body

    // Validate input
    if (!phone_number || !provider) {
      return NextResponse.json(
        { error: 'Phone number and provider are required' },
        { status: 400 }
      )
    }

    // Format phone number
    const cleanPhoneNumber = phone_number.replace(/[^\d+]/g, '')
    let formattedNumber = cleanPhoneNumber.replace(/^\+/, '')
    
    if (!formattedNumber.startsWith('255') && !formattedNumber.startsWith('254')) {
      if (formattedNumber.startsWith('0')) {
        formattedNumber = '255' + formattedNumber.slice(1)
      } else {
        formattedNumber = '255' + formattedNumber
      }
    }

    // Determine the correct channel based on provider
    let temboChannel = channel
    if (!temboChannel) {
      const channelMap: Record<string, string> = {
        'tigo': 'TZ-TIGO-C2B',
        'vodacom': 'TZ-VODACOM-C2B',
        'airtel': 'TZ-AIRTEL-C2B',
        'safaricom': 'KE-SAFARICOM-C2B',
        'mpesa': 'KE-SAFARICOM-C2B'
      }
      temboChannel = channelMap[provider.toLowerCase()] || 'TZ-TIGO-C2B'
    }

    const transactionRef = uuidv4()
    const requestId = uuidv4()

    const payload = {
      channel: temboChannel,
      msisdn: formattedNumber,
      amount: amount,
      transactionRef: transactionRef,
      narration: `Wallet verification for ${user_id}`,
      callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/tembo/callback`,
      transactionDate: new Date().toISOString().replace('T', ' ').slice(0, 19)
    }

    const headers = {
      "content-type": "application/json",
      "x-account-id": process.env.TEMBO_ACCOUNT_ID!,
      "x-secret-key": process.env.TEMBO_SECRET_KEY!,
      "x-request-id": requestId,
    }

    console.log('Linking wallet with TemboPlus:', {
      url: `${process.env.TEMBO_BASE_URL}/collection`,
      payload: { ...payload, transactionRef: transactionRef.slice(0, 8) + '***' },
      headers: { ...headers, "x-secret-key": '***' }
    })

    const response = await axios.post(
      `${process.env.TEMBO_BASE_URL}/collection`,
      payload,
      { headers }
    )

    console.log('TemboPlus response:', response.data)

    // Store the transaction for callback handling
    // In a real app, you'd store this in a database
    console.log('Transaction stored:', {
      transactionRef,
      phone_number: formattedNumber,
      provider,
      user_id,
      status: 'pending'
    })

    return NextResponse.json({
      success: true,
      message: 'Wallet link initiated. Please check your phone for payment prompt.',
      data: {
        transaction_ref: transactionRef,
        phone_number: formattedNumber,
        provider,
        amount,
        status: 'pending',
        ...response.data
      }
    })

  } catch (error: any) {
    console.error('TemboPlus wallet link error:', error.response?.data || error.message)
    
    return NextResponse.json(
      {
        error: 'Failed to link wallet',
        message: error.response?.data?.message || error.message,
        details: error.response?.data
      },
      { status: error.response?.status || 500 }
    )
  }
}
