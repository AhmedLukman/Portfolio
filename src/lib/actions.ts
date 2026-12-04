"use server"

import "server-only"

import { refresh } from "next/cache"
import { randomUUID } from "node:crypto"
import z from "zod"
import { sendContactEmail } from "./contact-email"

const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  recipientEmail: z.string().trim().pipe(z.email("Invalid email address")),
  message: z.string().trim().min(1, "Message is required"),
})

type ContactDraft = z.infer<typeof contactFormSchema>
type ContactFormResult = {
  status: "success" | "error" | "invalid"
  submissionId: string
  draft?: ContactDraft
  fieldErrors?: Partial<Record<keyof ContactDraft, string[]>>
}

export const sendEmail = async (
  _: unknown,
  formData: FormData,
): Promise<ContactFormResult> => {
  const submissionId =
    z.uuid().safeParse(formData.get("submissionId")).data ?? randomUUID()
  const readField = (name: keyof ContactDraft) => {
    const value = formData.get(name)
    return typeof value === "string" ? value : ""
  }
  const draft = {
    name: readField("name"),
    recipientEmail: readField("recipientEmail"),
    message: readField("message"),
  }
  const result = contactFormSchema.safeParse(draft)
  if (!result.success) {
    return {
      status: "invalid",
      submissionId,
      draft,
      fieldErrors: z.flattenError(result.error).fieldErrors,
    }
  }

  try {
    await sendContactEmail(result.data, `form/${submissionId}`)
  } catch (error) {
    console.error(error)
    return { status: "error", draft, submissionId }
  }
  // Back navigation must not restore the consumed ID for a fresh form.
  refresh()
  return { status: "success", submissionId: randomUUID() }
}
