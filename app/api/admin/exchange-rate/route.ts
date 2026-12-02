import { NextRequest, NextResponse } from 'next/server'
import {
  getRateInfo,
  setBufferPct,
  setManualRate,
  updateExchangeRate,
} from '@/lib/exchange-rate'
import { recalculateAllPrices } from '@/lib/recalculate-prices'

export async function GET() {
  return NextResponse.json(await getRateInfo())
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  try {
    if (body.action === 'setBuffer') {
      if (
        typeof body.bufferPct !== 'number' ||
        !Number.isFinite(body.bufferPct) ||
        body.bufferPct < 0 ||
        body.bufferPct > 100
      ) {
        return NextResponse.json(
          { error: 'Buffer must be a number from 0 to 100' },
          { status: 400 }
        )
      }
      await setBufferPct(body.bufferPct)
    } else if (body.action === 'setManual') {
      if (typeof body.rate !== 'number' || !Number.isFinite(body.rate)) {
        return NextResponse.json({ error: 'Rate must be a number' }, { status: 400 })
      }
      await setManualRate(body.rate)
    } else if (body.action === 'refreshLive') {
      await updateExchangeRate({ force: true })
    } else {
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 400 }
    )
  }

  const recalculated = await recalculateAllPrices()
  const info = await getRateInfo()
  return NextResponse.json({ ...info, recalculated })
}