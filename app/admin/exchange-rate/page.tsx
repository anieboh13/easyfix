'use client'

import { useEffect, useState } from 'react'
import AdminNav from '../components/AdminNav'

interface RateInfo {
  rate: number
  bufferPct: number
  effectiveRate: number
  source: string
  fetchedAt: string | null
  rateLocked: boolean
  recalculated?: { productsUpdated?: number; variantsUpdated?: number }
}

function fmt(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

export default function ExchangeRatePage() {
  const [info, setInfo] = useState<RateInfo | null>(null)
  const [buffer, setBuffer] = useState('')
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [isError, setIsError] = useState(false)

  async function load() {
    const res = await fetch('/api/admin/exchange-rate')
    const data = await res.json()
    setInfo(data)
    setBuffer(String(data.bufferPct))
  }

  useEffect(() => {
    load()
  }, [])

  async function act(payload: Record<string, unknown>) {
    setBusy(true)
    setIsError(false)
    setMsg('Saving and recalculating prices... this can take a few seconds.')

    // Show the new numbers immediately, before the server answers.
    if (payload.action === 'setBuffer' && typeof payload.bufferPct === 'number') {
      const b = payload.bufferPct
      setInfo((prev) =>
        prev ? { ...prev, bufferPct: b, effectiveRate: prev.rate * (1 + b / 100) } : prev
      )
    } else if (payload.action === 'setManual' && typeof payload.rate === 'number') {
      const r = payload.rate
      setInfo((prev) =>
        prev
          ? {
              ...prev,
              rate: r,
              effectiveRate: r * (1 + prev.bufferPct / 100),
              source: 'manual',
              rateLocked: true,
              fetchedAt: new Date().toISOString(),
            }
          : prev
      )
    }

    try {
      const res = await fetch('/api/admin/exchange-rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        setInfo(data)
        setBuffer(String(data.bufferPct))
        setManual('')
        setMsg(
          `Saved. Recalculated ${data.recalculated?.productsUpdated ?? 0} product(s) and ${
            data.recalculated?.variantsUpdated ?? 0
          } variant(s).`
        )
      } else {
        setIsError(true)
        setMsg(data.error || 'Something went wrong')
        await load() // put the real values back
      }
    } catch {
      setIsError(true)
      setMsg('Network error, please try again')
      await load()
    }
    setBusy(false)
  }

  return (
    <div>
      <AdminNav />
      <div className="max-w-3xl mx-auto p-8">
        <h1 className="text-2xl font-bold mb-6">Exchange Rate</h1>

        <p className="text-sm text-gray-600 mb-6">
          Prices are converted from USD to naira using the official rate plus your buffer. The
          rate updates automatically every 3 days. A manual rate stays pinned until you click
          the unpin button, and the automatic update leaves it alone.
        </p>

        {info && (
          <div className="bg-white border rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Official rate</div>
                <div className="text-xl font-bold">NGN {fmt(info.rate)} / $</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Buffer</div>
                <div className="text-xl font-bold">{info.bufferPct}%</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Rate used for pricing</div>
                <div className="text-xl font-bold">NGN {fmt(info.effectiveRate)} / $</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Source</div>
                <div className="text-xl font-bold">
                  {info.source}
                  {info.rateLocked && (
                    <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded align-middle">
                      Pinned
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-4">
              Last updated:{' '}
              {info.fetchedAt
                ? new Date(info.fetchedAt).toLocaleString('en-NG', {
                    timeZone: 'Africa/Lagos',
                  }) + ' (WAT)'
                : 'never'}
            </div>
          </div>
        )}

        {msg && (
          <div className={`mb-4 text-sm ${isError ? 'text-red-700' : 'text-blue-800'}`}>
            {msg}
          </div>
        )}

        <div className="bg-white border rounded-lg p-6 mb-6">
          <div className="font-semibold mb-3">Buffer (%)</div>
          <div className="flex gap-3 items-end">
            <input
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={buffer}
              onChange={(e) => setBuffer(e.target.value)}
              className="border rounded px-3 py-2 w-40"
            />
            <button
              disabled={busy || buffer === ''}
              onClick={() => act({ action: 'setBuffer', bufferPct: parseFloat(buffer) })}
              className="bg-blue-800 text-white px-5 py-2 rounded disabled:opacity-50"
            >
              {busy ? 'Saving...' : 'Save buffer'}
            </button>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 mb-6">
          <div className="font-semibold mb-3">Set a manual rate (pins it)</div>
          <div className="flex gap-3 items-end">
            <input
              type="number"
              step="1"
              min="0"
              placeholder="e.g. 1500"
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              className="border rounded px-3 py-2 w-40"
            />
            <button
              disabled={busy || manual === ''}
              onClick={() => act({ action: 'setManual', rate: parseFloat(manual) })}
              className="bg-blue-800 text-white px-5 py-2 rounded disabled:opacity-50"
            >
              {busy ? 'Saving...' : 'Set and pin'}
            </button>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <div className="font-semibold mb-3">Live rate</div>
          <button
            disabled={busy}
            onClick={() => act({ action: 'refreshLive' })}
            className="bg-gray-900 text-white px-5 py-2 rounded disabled:opacity-50"
          >
            {busy
              ? 'Working...'
              : info?.rateLocked
                ? 'Unpin and fetch live rate'
                : 'Fetch live rate now'}
          </button>
        </div>
      </div>
    </div>
  )
}