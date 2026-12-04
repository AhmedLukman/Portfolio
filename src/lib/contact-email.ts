import "server-only"

import { createHash } from "node:crypto"
import { createElement } from "react"
import { render, toPlainText } from "react-email"
import { Resend } from "resend"
import z from "zod"
import { EmailTemplate } from "../components/page/contact-page/EmailTemplate"

const { MY_EMAIL, RESEND_API_KEY } = z
  .object({ MY_EMAIL: z.string().min(1), RESEND_API_KEY: z.string().min(1) })
  .parse(process.env)

export type ContactEmail = {
  name: string
  recipientEmail: string
  message: string
}

export async function sendContactEmail(
  contact: ContactEmail,
  submissionId: string,
) {
  const idempotencyKey = createHash("sha256")
    .update(
      JSON.stringify([
        submissionId,
        MY_EMAIL,
        contact.name,
        contact.recipientEmail,
        contact.message,
      ]),
    )
    .digest("hex")
  const resend = new Resend(RESEND_API_KEY)
  const html = await render(createElement(EmailTemplate, contact))
  const { data, error } = await resend.emails.send(
    {
      from: "Contact <onboarding@resend.dev>",
      to: MY_EMAIL,
      subject: `Contact form submission from ${contact.name}`,
      html,
      replyTo: contact.recipientEmail,
      text: toPlainText(html),
    },
    { idempotencyKey },
  )

  if (error || !data?.id) {
    throw new Error("Email could not be sent. Please try again.", {
      cause: error,
    })
  }
}
