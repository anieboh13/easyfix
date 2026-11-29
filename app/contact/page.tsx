export const metadata = {
  title: 'Contact Us — Easy Fix Screens',
}

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 text-sm text-[#22304A] leading-relaxed">
      <h1 className="text-3xl font-bold mb-10">Contact Us</h1>

      <p className="mb-8">
        The fastest way to reach us is on WhatsApp — it&apos;s also how orders are placed and
        confirmed.
      </p>

      <div className="bg-[#F4F5F7] rounded-2xl p-6 mb-6">
        <p className="text-xs font-semibold text-[#8B93A1] uppercase tracking-wide mb-1">
          WhatsApp
        </p>
        <a
          href="https://wa.me/2349137971703"
          target="_blank"
          rel="noopener noreferrer"
          className="text-lg font-bold text-[#22304A] hover:text-[#3d5f9d] transition-colors"
        >
          +234 913 797 1703
        </a>
      </div>

      <div className="bg-[#F4F5F7] rounded-2xl p-6">
        <p className="text-xs font-semibold text-[#8B93A1] uppercase tracking-wide mb-1">
          Email
        </p>
        <a
          href="mailto:easyfixscreens@gmail.com"
          className="text-lg font-bold text-[#22304A] hover:text-[#3d5f9d] transition-colors"
        >
          easyfixscreens@gmail.com
        </a>
      </div>
    </div>
  )
}