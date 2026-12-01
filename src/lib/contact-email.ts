import "server-only"

import { Resend } from "resend"
import z from "zod"
import { EmailTemplate } from "../components/page/contact-page/EmailTemplate"

const { MY_EMAIL, RESEND_API_KEY } = z
  .object({ MY_EMAIL: z.string().min(1), RESEND_API_KEY: z.string().min(1) })
  .parse(process.env)

export async function sendContactEmail(contact: {
  name: string
  recipientEmail: string
  message: string
}) {
  const resend = new Resend(RESEND_API_KEY)
  const { data, error } = await resend.emails.send({
    from: "Contact <onboarding@resend.dev>",
    to: MY_EMAIL,
    subject: `Contact form submission from ${contact.name}`,
    react: await EmailTemplate(contact),
    replyTo: contact.recipientEmail,
    text: `Contact form submission from ${contact.name}. Please view this email in an HTML-compatible email client.`,
  })

  if (error || !data?.id) {
    throw new Error("Email could not be sent. Please try again.", {
      cause: error,
    })
  }
}
