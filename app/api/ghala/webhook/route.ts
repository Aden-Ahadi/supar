import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('Ghala webhook received:', body)
    
    // Parse the Ghala webhook payload
    const { event, data } = body
    
    if (event === 'payment.success') {
      const {
        customer,
        amount,
        payment_number,
        transaction_id,
        order_id,
        products
      } = data

      console.log('Payment success event:', {
        customer: customer.name,
        phone: customer.phone,
        amount,
        transaction_id,
        order_id,
        products: products?.length || 0
      })

      // In a real application, you would:
      // 1. Update order status in database
      // 2. Send confirmation to customer
      // 3. Notify merchant
      // 4. Update inventory
      // 5. Generate receipt
      
      return NextResponse.json({
        success: true,
        message: 'Payment processed successfully',
        order_id,
        transaction_id
      })
    }

    // Handle other webhook events
    console.log('Other Ghala event:', event, data)
    
    return NextResponse.json({
      success: true,
      message: 'Webhook processed',
      event
    })

  } catch (error: any) {
    console.error('Ghala webhook error:', error)
    
    return NextResponse.json(
      {
        error: 'Failed to process webhook',
        message: error.message
      },
      { status: 500 }
    )
  }
}

// Handle GET requests for webhook verification
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Ghala webhook endpoint is active',
    timestamp: new Date().toISOString()
  })
}
