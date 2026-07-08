"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageCircle, Users } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Chat {
  _id: string
  otherUser: {
    _id: string
    name: string
    email: string
    userType: string
  } | null
  lastMessage: {
    content: string
    senderId: string
    createdAt: string
  } | null
  updatedAt: string
  createdAt: string
}

interface ChatBoxProps {
  currentUserId?: string
  onChatSelect?: (chatId: string) => void
}

export function ChatBox({ currentUserId, onChatSelect }: ChatBoxProps) {
  const router = useRouter()
  const [chats, setChats] = useState<Chat[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchChats()
    // Refresh chats every 5 seconds
    const interval = setInterval(fetchChats, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchChats = async () => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) return

      const response = await fetch("/api/chats", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setChats(data)
      }
    } catch (error) {
      console.error("Error fetching chats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChatClick = (chatId: string) => {
    if (onChatSelect) {
      onChatSelect(chatId)
    } else {
      router.push(`/chats/${chatId}`)
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch {
      return ""
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Chats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-gray-500">Loading chats...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Chats
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {chats.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No chats yet</p>
            <p className="text-sm mt-2">Start a conversation with someone!</p>
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="space-y-2">
              {chats.map((chat) => (
                <div
                  key={chat._id}
                  onClick={() => handleChatClick(chat._id)}
                  className="p-3 rounded-lg border cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {chat.otherUser ? getInitials(chat.otherUser.name) : "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-sm truncate">
                          {chat.otherUser?.name || "Unknown User"}
                        </h4>
                        {chat.lastMessage && (
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {formatTime(chat.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {chat.otherUser && (
                          <Badge variant="outline" className="text-xs">
                            {chat.otherUser.userType}
                          </Badge>
                        )}
                        {chat.lastMessage && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                            {chat.lastMessage.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}


