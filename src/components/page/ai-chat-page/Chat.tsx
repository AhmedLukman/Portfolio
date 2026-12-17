"use client"

import { PlaceholdersAndVanishInput } from "@/components/ui/PlaceholderAndVanishInput"
import { RippleButton } from "@/components/ui/Ripple"
import {
  loadChatMessages,
  loadPromptSession,
  PROMPT_LIMIT,
  saveChatMessages,
  savePromptSession,
} from "@/lib/chat-session"
import { useChat } from "@ai-sdk/react"
import { Spinner, toast } from "@heroui/react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { type ReactNode, useEffect, useState } from "react"
import { z } from "zod"

const ChatLoading = () => (
  <div className="flex h-full w-full items-center justify-center">
    <Spinner size="lg" />
  </div>
)

const ChatMessages = dynamic(() => import("./ChatMessages"), {
  loading: ChatLoading,
})

const Chat = ({
  children,
  routes,
  externalLinks,
  certificateFiles,
}: {
  children: ReactNode
  routes: string[]
  externalLinks: string[]
  certificateFiles: string[]
}) => {
  const router = useRouter()
  const [promptsRemaining, setPromptsRemaining] = useState<number | undefined>(
    undefined,
  )

  const isPromptSessionLoaded = promptsRemaining !== undefined

  const { messages, sendMessage, status, error, setMessages } = useChat({
    onToolCall: async ({ toolCall: { toolName, input } }) => {
      if (toolName === "navigator") {
        const result = z.object({ route: z.enum(routes) }).safeParse(input)
        if (!result.success) {
          console.error(`Invalid navigator input:`, result.error)
          toast.danger("Navigation failed: Invalid route", { indicator: null })
          return
        }

        const { route } = result.data
        router.push(route)
        toast.info(`Navigated to ${route}`, { indicator: null })
      } else if (toolName === "externalLinkOpener") {
        const result = z
          .object({ link: z.enum(externalLinks) })
          .safeParse(input)
        if (!result.success) {
          console.error(`Invalid external link input:`, result.error)
          toast.danger("Failed to open link: Invalid URL", { indicator: null })
          return
        }

        const { link } = result.data
        window.open(link, "_blank", "noopener,noreferrer")
        toast.info(`Opened ${link}`, { indicator: null })
      } else if (toolName === "certificateDownloader") {
        const result = z
          .object({ fileName: z.enum(certificateFiles) })
          .safeParse(input)
        if (!result.success) {
          console.error(`Invalid certificate downloader input:`, result.error)
          toast.danger("Download failed: Invalid filename", { indicator: null })
          return
        }

        const { fileName } = result.data
        const link = document.createElement("a")
        link.href = `/assets/files/${fileName}.pdf`
        link.download = fileName
        link.click()
        toast.info(`Downloaded ${fileName}`, { indicator: null })
      }
    },
    onFinish: ({ message }) => {
      message.parts.forEach((part) => {
        if (part.type === "tool-emailSender") {
          if (part.state === "output-error") {
            toast.danger("Email could not be sent. Please try again.", {
              indicator: null,
            })
          } else if (part.state === "output-available" && !part.preliminary) {
            toast.success("Email sent successfully", { indicator: null })
          }
        }
      })
    },
  })

  // Load messages from localStorage on component mount
  useEffect(() => {
    const savedMessages = loadChatMessages()
    if (savedMessages.length > 0) {
      setMessages(savedMessages)
    }
    queueMicrotask(() => setPromptsRemaining(loadPromptSession()))
  }, [setMessages])

  // Save messages to localStorage whenever response has been received
  useEffect(() => {
    if (isPromptSessionLoaded && status === "ready") {
      saveChatMessages(messages)
    }
  }, [messages, status, isPromptSessionLoaded])

  useEffect(() => {
    if (error) console.error(error)
  }, [error])

  const handleClearChat = () => {
    setMessages([])
    toast("Chat history cleared", { indicator: null })
  }

  const placeholders = [
    "Tell me about your experience.",
    "What technologies have you worked with?",
    "How can I contact you?",
    "Can I see some of your projects?",
    "Can I have a look at your certificates?",
  ]

  return (
    <div className="flex h-full w-full flex-col justify-between py-10 text-white xl:py-12">
      {messages.length > 0 ? (
        <ChatMessages messages={messages} status={status} />
      ) : isPromptSessionLoaded ? (
        children
      ) : (
        <ChatLoading />
      )}
      <div className="space-y-4">
        {messages.length > 0 && status === "ready" && (
          <div className="flex justify-center">
            <RippleButton
              onPress={handleClearChat}
              className="h-10! min-w-20! overflow-hidden rounded-[12px]! border border-gray-600/50 bg-gray-800/70 px-4! text-sm! leading-5! font-normal! text-gray-300 transition-colors! duration-150! hover:bg-gray-700/70 hover:text-white"
            >
              Clear chat
            </RippleButton>
          </div>
        )}
        <PlaceholdersAndVanishInput
          placeholders={placeholders}
          status={status}
          onSubmitAction={(input) => {
            if (!isPromptSessionLoaded) return

            if (promptsRemaining <= 0) {
              toast.danger("Prompt limit reached. Try again later.", {
                indicator: null,
              })
              return
            }

            const newCount = promptsRemaining - 1
            setPromptsRemaining(newCount)
            savePromptSession(newCount)

            sendMessage({ text: input })
          }}
        />
        <p className="text-center text-xs text-gray-500">
          {isPromptSessionLoaded
            ? `${promptsRemaining} / ${PROMPT_LIMIT}`
            : `- / ${PROMPT_LIMIT}`}{" "}
          prompts remaining
        </p>
      </div>
    </div>
  )
}

export default Chat
