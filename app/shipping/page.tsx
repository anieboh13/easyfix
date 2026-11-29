export const metadata = {
  title: 'Shipping — Easy Fix Screens',
}

export default function ShippingPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 text-sm text-[#22304A] leading-relaxed">
      <h1 className="text-3xl font-bold mb-2">Shipping</h1>
      <p className="text-[#8B93A1] mb-10">Last updated: September 28, 2026</p>

      <h2 className="text-lg font-semibold mt-8 mb-2">How delivery works</h2>
      <p className="mb-6">
        Parts are sourced from international suppliers and shipped to us first. Once we
        receive and check your item, we send it on to you. This two-step process is why
        delivery takes longer than a typical local order.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">Delivery time</h2>
      <p className="mb-6">
        Most orders arrive within 2–3 weeks of being confirmed, covering both the international
        leg to us and the local delivery to you. Delivery times can vary depending on the
        specific part and customs processing, and we&apos;ll keep you updated on WhatsApp if
        anything changes.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">Delivery cost</h2>
      <p className="mb-6">
        Delivery cost is confirmed with you directly on WhatsApp before your order is placed,
        alongside the final price and delivery address — not shown as a separate charge on this
        website.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">Tracking your order</h2>
      <p>
        Since orders are coordinated individually over WhatsApp, we&apos;ll update you there as
        your item moves through each stage. If you haven&apos;t heard from us in a while, feel
        free to reach out and ask.
      </p>
    </div>
  )
}