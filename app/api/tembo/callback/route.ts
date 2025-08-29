import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('TemboPlus callback received:', body)
    
    // Extract relevant information from the callback
    const {
      transactionRef,
      status,
      amount,
      msisdn,
      channel,
      message,
      transactionId
    } = body

    // In a real application, you would:
    // 1. Update the transaction status in your database
    // 2. Notify the user via WebSocket/SSE
    // 3. Trigger any business logic (refund, account activation, etc.)
    
    // For now, we'll just log and acknowledge
    console.log('Transaction update:', {
      ref: transactionRef,
      status,
      amount,
      phone: msisdn,
      success: status === 'success' || status === 'SUCCESSFUL'
    })

    // Acknowledge the callback
    return NextResponse.json({
      success: true,
      message: 'Callback processed successfully',
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('TemboPlus callback error:', error)
    
    return NextResponse.json(
      {
        error: 'Failed to process callback',
        message: error.message
      },
      { status: 500 }
    )
  }
}

// Handle GET requests for webhook verification
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'TemboPlus callback endpoint is active',
    timestamp: new Date().toISOString()
  })
}
