import { NextRequest, NextResponse } from 'next/server'

interface ScheduleData {
  type: string
  title: string
  provider: string
  accountNumber: string
  amount: number
  frequency: string
  threshold?: number
  notificationSettings: {
    beforePayment: boolean
    afterPayment: boolean
    lowBalance: boolean
  }
}

// In a real app, this would be stored in a database
const schedules: Array<ScheduleData & { id: string; createdAt: string; status: string }> = [
  {
    id: 'demo_electricity_001',
    type: 'electricity',
    title: 'Home Electricity',
    provider: 'TANESCO',
    accountNumber: '1234567890',
    amount: 50000,
    frequency: 'when_low',
    threshold: 10000,
    notificationSettings: {
      beforePayment: true,
      afterPayment: true,
      lowBalance: true
    },
    createdAt: '2025-08-20T10:30:00Z',
    status: 'active'
  },
  {
    id: 'demo_internet_002',
    type: 'internet',
    title: 'Vodacom Data Bundle',
    provider: 'Vodacom',
    accountNumber: '+255123456789',
    amount: 15000,
    frequency: 'monthly',
    notificationSettings: {
      beforePayment: true,
      afterPayment: true,
      lowBalance: false
    },
    createdAt: '2025-08-21T14:20:00Z',
    status: 'active'
  },
  {
    id: 'demo_water_003',
    type: 'water',
    title: 'Water Bill - Main House',
    provider: 'DAWASCO',
    accountNumber: 'DWS123456',
    amount: 25000,
    frequency: 'monthly',
    notificationSettings: {
      beforePayment: true,
      afterPayment: true,
      lowBalance: true
    },
    createdAt: '2025-08-22T09:15:00Z',
    status: 'active'
  }
]

export async function POST(request: NextRequest) {
  try {
    const data: ScheduleData = await request.json()

    // Validate required fields
    if (!data.title || !data.provider || !data.accountNumber || !data.amount) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate amount
    if (data.amount < 1000) {
      return NextResponse.json(
        { message: 'Minimum amount is 1,000 TZS' },
        { status: 400 }
      )
    }

    // For smart top-up, validate threshold
    if (data.frequency === 'when_low' && (!data.threshold || data.threshold <= 0)) {
      return NextResponse.json(
        { message: 'Threshold is required for smart top-up' },
        { status: 400 }
      )
    }

    // Create schedule
    const schedule = {
      ...data,
      id: `sched_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      status: 'active'
    }

    schedules.push(schedule)

    // For smart top-up schedules, we would set up monitoring here
    if (data.frequency === 'when_low') {
      console.log(`Setting up balance monitoring for ${data.provider} account ${data.accountNumber}`)
      // This would integrate with provider APIs to check balances
    }

    // Send confirmation notification
    if (data.notificationSettings.afterPayment) {
      await sendNotification({
        type: 'schedule_created',
        title: `Schedule Created: ${data.title}`,
        message: `Your ${data.type} payment schedule has been set up successfully.`,
        schedule: schedule
      })
    }

    return NextResponse.json({
      message: 'Schedule created successfully',
      schedule
    })

  } catch (error) {
    console.error('Schedule creation error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  // Return all schedules (in a real app, filter by user ID)
  return NextResponse.json({ schedules })
}

async function sendNotification(notification: {
  type: string
  title: string
  message: string
  schedule: any
}) {
  try {
    // This would integrate with Briq SMS API for notifications
    const response = await fetch('https://api.briq.dev/sms/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.BRIQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: '+255123456789', // This would come from user profile
        message: `${notification.title}\n\n${notification.message}`,
        sender_id: 'SUPAR'
      })
    })

    if (!response.ok) {
      console.error('Failed to send notification:', await response.text())
    }
  } catch (error) {
    console.error('Notification error:', error)
  }
}
