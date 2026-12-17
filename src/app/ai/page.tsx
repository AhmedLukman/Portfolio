import Chat from "@/components/page/ai-chat-page/Chat"
import ChatIntroduction from "@/components/page/ai-chat-page/ChatIntroduction"
import PageHeader from "@/components/wrappers/PageHeader"
import PageWrapper from "@/components/wrappers/PageWrapper"
import { PAGE_LINKS } from "@/lib/constants"
import { CERTIFICATIONS } from "@/lib/data"
import { getAllExternalLinks } from "@/lib/utils"

const AIChatPage = () => {
  return (
    <PageWrapper>
      <PageHeader>AI Chat</PageHeader>
      <Chat
        routes={PAGE_LINKS.map((link) => link.path)}
        externalLinks={getAllExternalLinks()}
        certificateFiles={CERTIFICATIONS.map((cert) => cert.file)}
      >
        <ChatIntroduction />
      </Chat>
    </PageWrapper>
  )
}

export default AIChatPage
