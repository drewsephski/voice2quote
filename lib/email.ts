import "server-only"

import { Resend } from "resend"
import { formatMoney } from "@/lib/format"

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!)

type Message = { to: string; subject: string; heading: string; lines: string[]; action?: { label: string; url: string } }

async function send({ to, subject, heading, lines, action }: Message) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_EMAIL
  if (!apiKey || !from) {
    console.warn(`Email skipped (${subject}): set RESEND_API_KEY and RESEND_FROM_EMAIL`)
    return
  }
  const html = `<!doctype html><html><body style="margin:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#171717">
<div style="max-width:480px;margin:0 auto;padding:32px 24px;background:#ffffff">
<h1 style="font-size:20px;margin:0 0 16px">${escape(heading)}</h1>
${lines.map((line) => `<p style="font-size:15px;line-height:1.5;margin:0 0 12px">${escape(line)}</p>`).join("")}
${action ? `<p style="margin:24px 0 0"><a href="${escape(action.url)}" style="display:inline-block;background:#171717;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">${escape(action.label)}</a></p>` : ""}
</div></body></html>`
  const text = [heading, ...lines, action ? `${action.label}: ${action.url}` : ""].filter(Boolean).join("\n\n")
  try {
    const { error } = await new Resend(apiKey).emails.send({ from, to, subject, html, text })
    if (error) console.error(`Email failed (${subject})`, error)
  } catch (err) {
    console.error(`Email failed (${subject})`, err)
  }
}

type QuoteRef = { client_name: string; job_title: string; quoteUrl: string }
const client = (q: QuoteRef) => q.client_name.trim() || "Your client"

export const notifyQuoteViewed = (to: string, q: QuoteRef) => send({
  to,
  subject: `${client(q)} viewed your quote`,
  heading: `${client(q)} opened your quote`,
  lines: [`They’re looking at “${q.job_title}” now.`],
  action: { label: "View quote", url: q.quoteUrl },
})

export const notifyQuoteApproved = (to: string, q: QuoteRef & { total: number }) => send({
  to,
  subject: `${client(q)} approved your quote`,
  heading: `${client(q)} approved your quote`,
  lines: [`“${q.job_title}” for ${formatMoney(q.total)} was signed and approved.`],
  action: { label: "View quote", url: q.quoteUrl },
})

export const notifyDepositPaid = (to: string, q: QuoteRef & { amount: number }) => send({
  to,
  subject: `${client(q)} paid a ${formatMoney(q.amount)} deposit`,
  heading: `Deposit received: ${formatMoney(q.amount)}`,
  lines: [`${client(q)} approved “${q.job_title}” and paid the deposit. Stripe will transfer it to your bank account.`],
  action: { label: "View quote", url: q.quoteUrl },
})

export const sendDepositReceipt = (to: string, r: { businessName: string; businessPhone: string; job_title: string; amount: number; publicUrl: string }) => send({
  to,
  subject: `Your deposit to ${r.businessName} is confirmed`,
  heading: "Thanks — your deposit is confirmed",
  lines: [
    `We received your ${formatMoney(r.amount)} deposit for “${r.job_title}” with ${r.businessName}.`,
    `${r.businessName} will be in touch to schedule the work. Questions? Call or text ${r.businessPhone}.`,
  ],
  action: { label: "View your estimate", url: r.publicUrl },
})
