import ContactForm from "@/components/page/contact-page/ContactForm"
import PageHeader from "@/components/wrappers/PageHeader"
import PageWrapper from "@/components/wrappers/PageWrapper"
import type { Metadata } from "next"
import Image from "next/image"
import { connection } from "next/server"
import { randomUUID } from "node:crypto"
import ShakingHandsImage from "public/assets/images/shakehands.png"

export const metadata: Metadata = {
  title: "Contact Ahmed Lukman | Full Stack Developer",
  description:
    "Get in touch with me for collaboration, job opportunities, or to discuss your project needs.",
}

const ContactPage = async () => {
  // Each new native form needs its own submission ID, including without JavaScript.
  await connection()
  return (
    <PageWrapper>
      <PageHeader>Contact me</PageHeader>
      <ContactForm initialSubmissionId={randomUUID()} />
      <Image
        src={ShakingHandsImage}
        className="absolute top-24 right-0 hidden w-80 object-contain 2xl:block"
        sizes="320px"
        alt="Shaking hands with contract illustration"
      />
    </PageWrapper>
  )
}

export default ContactPage
