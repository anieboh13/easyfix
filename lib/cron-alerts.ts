import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

type RefreshResult = { id: string; success: boolean; action?: string; error?: string }
type RefreshSummary = { totalProcessed: number; results: RefreshResult[] }

// Raw sender - never throws, so a broken email can never crash the
// cron job it is reporting on. Used for both failure and success emails.
export async function sendFailureAlert(subject: string, bodyLines: string[]) {
  try {
    await resend.emails.send({
      from: 'Easy Fix Screens <onboarding@resend.dev>',
      to: process.env.ALERT_EMAIL_TO!,
      subject,
      text: bodyLines.join('\n'),
    })
  } catch (err) {
    console.error('Failed to send alert email:', err)
  }
}

// Emails after every refresh run: a success summary if nothing failed,
// or a failure list if something did.
export async function reportRefreshResult(jobName: string, summary: RefreshSummary) {
  const failures = summary.results.filter((r) => !r.success)

  if (failures.length === 0) {
    const counts: Record<string, number> = {}
    for (const r of summary.results) {
      const key = r.action ?? 'done'
      counts[key] = (counts[key] ?? 0) + 1
    }
    const lines = [
      `${jobName} finished successfully. ${summary.totalProcessed} product(s) processed, 0 failures.`,
      '',
      ...Object.entries(counts).map(([action, n]) => `- ${action}: ${n}`),
    ]
    await sendFailureAlert(`[Easy Fix Screens] ${jobName}: completed successfully`, lines)
    return
  }

  const lines = [
    `${jobName} finished with ${failures.length} failure(s) out of ${summary.totalProcessed} product(s) processed.`,
    '',
    ...failures.slice(0, 20).map((f) => `- Product ${f.id}: ${f.error ?? 'unknown error'}`),
  ]
  if (failures.length > 20) {
    lines.push(`...and ${failures.length - 20} more.`)
  }

  await sendFailureAlert(`[Easy Fix Screens] ${jobName}: ${failures.length} failure(s)`, lines)
}