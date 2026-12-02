import { NextRequest, NextResponse } from 'next/server'
import { refreshAllProducts } from '@/lib/refresh'
import { reportRefreshResult, sendFailureAlert } from '@/lib/cron-alerts'

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const summary = await refreshAllProducts()
    await reportRefreshResult('Price refresh', summary)
    return NextResponse.json(summary)
  } catch (err) {
    await sendFailureAlert('[Easy Fix Screens] Price refresh cron crashed', [
      'The price-refresh cron job crashed entirely before finishing:',
      String(err),
    ])
    return NextResponse.json(
      { error: 'Cron job failed', details: String(err) },
      { status: 500 }
    )
  }
}