"use client"

import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useState } from "react"

const ChatToasts = dynamic(
  () => import("@heroui/react/toast").then((mod) => mod.ToastProvider),
  { ssr: false },
)

export function ToastProvider() {
  const pathname = usePathname()
  const [visitedChat, setVisitedChat] = useState(false)
  // Keep notifications mounted when a chat action navigates to another page.
  if (!visitedChat && pathname === "/ai") setVisitedChat(true)

  return visitedChat ? <ChatToasts placement="bottom end" /> : null
}
