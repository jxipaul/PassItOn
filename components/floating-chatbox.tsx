"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { MessageCircle, X, Minimize2, Send, Search, UserPlus } from "lucide-react"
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

interface Message {
  _id: string
  chatId: string
  senderId: string
  content: string
  createdAt: string
}

interface User {
  _id: string
  name: string
  email: string
  userType: string
  phone: string
}

type ViewMode = "minimized" | "list" | "chat"

export function FloatingChatbox() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>("minimized")
  const [chats, setChats] = useState<Chat[]>([])
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    const userStr = localStorage.getItem("user")
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        setCurrentUserId(user._id)
        setIsLoggedIn(true)
        fetchChats()
        const interval = setInterval(fetchChats, 5000)
        return () => clearInterval(interval)
      } catch {
        setIsLoggedIn(false)
      }
    } else {
      setIsLoggedIn(false)
    }
  }, [])

  useEffect(() => {
    if (viewMode === "chat" && selectedChat) {
      fetchMessages()
      const interval = setInterval(fetchMessages, 2000)
      return () => clearInterval(interval)
    }
  }, [viewMode, selectedChat])

  useEffect(() => {
    if (viewMode === "chat") {
      scrollToBottom()
    }
  }, [messages, viewMode])

  useEffect(() => {
    if (searchTerm) {
      fetchUsers()
    } else {
      setUsers([])
    }
  }, [searchTerm])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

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
    }
  }

  const fetchMessages = async () => {
    if (!selectedChat) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) return

      const response = await fetch(`/api/chats/${selectedChat._id}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setMessages(data)
      }
    } catch (error) {
      console.error("Error fetching messages:", error)
    }
  }

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) return

      const url = `/api/users?search=${encodeURIComponent(searchTerm)}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartChat = async (otherUserId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) return

      const response = await fetch("/api/chats", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ otherUserId }),
      })

      if (response.ok) {
        const data = await response.json()
        // Fetch chats to get the full chat object
        await fetchChats()
        // Create chat object from the user we clicked
        const otherUser = users.find((u) => u._id === otherUserId)
        const newChat: Chat = {
          _id: data._id,
          otherUser: otherUser
            ? {
                _id: otherUser._id,
                name: otherUser.name,
                email: otherUser.email,
                userType: otherUser.userType,
              }
            : null,
          lastMessage: null,
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        }
        setSelectedChat(newChat)
        setViewMode("chat")
        setSearchTerm("")
        setUsers([])
        // Refresh chats in background
        fetchChats()
      }
    } catch (error) {
      console.error("Error creating chat:", error)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedChat) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) return

      const response = await fetch(`/api/chats/${selectedChat._id}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newMessage }),
      })

      if (response.ok) {
        setNewMessage("")
        fetchMessages()
        fetchChats()
      }
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const handleChatClick = (chat: Chat) => {
    setSelectedChat(chat)
    setViewMode("chat")
  }

  const handleBack = () => {
    setViewMode("list")
    setSelectedChat(null)
    setMessages([])
  }

  const handleMinimize = () => {
    setIsOpen(false)
    setViewMode("minimized")
  }

  const handleOpen = () => {
    setIsOpen(true)
    setViewMode("list")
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

  // Only show chatbox if user is logged in
  if (!isLoggedIn) {
    return null
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleOpen}
          className="rounded-full h-14 w-14 bg-green-600 hover:bg-green-700 shadow-lg"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)]">
      <Card className="shadow-2xl flex flex-col h-[600px] max-h-[calc(100vh-6rem)]">
        <CardHeader className="pb-3 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              {viewMode === "chat" && selectedChat ? (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleBack}>
                    ←
                  </Button>
                  <span className="truncate">{selectedChat.otherUser?.name || "Chat"}</span>
                </div>
              ) : (
                "Messages"
              )}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={handleMinimize} className="h-8 w-8">
              <Minimize2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-hidden p-0 flex flex-col">
          {viewMode === "list" && (
            <div className="flex flex-col h-full">
              {/* Search for users */}
              <div className="p-3 border-b flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 h-9"
                  />
                </div>
                {searchTerm && (
                  <ScrollArea className="max-h-48 mt-2 border rounded-md">
                    <div className="p-2 space-y-1">
                      {isLoading ? (
                        <div className="text-sm text-gray-500 p-2">Searching...</div>
                      ) : users.length === 0 ? (
                        <div className="text-sm text-gray-500 p-2">No users found</div>
                      ) : (
                        users.map((user) => (
                          <div
                            key={user._id}
                            onClick={() => handleStartChat(user._id)}
                            className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{user.name}</p>
                              <p className="text-xs text-gray-500 truncate">{user.email}</p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {user.userType}
                            </Badge>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                )}
              </div>

              {/* Chat list */}
              <ScrollArea className="flex-1">
                {chats.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No chats yet</p>
                    <p className="text-xs mt-1">Search for users to start chatting</p>
                  </div>
                ) : (
                  <div className="p-2 space-y-1">
                    {chats.map((chat) => (
                      <div
                        key={chat._id}
                        onClick={() => handleChatClick(chat)}
                        className="p-3 rounded-lg border cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="text-xs">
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
                            {chat.lastMessage && (
                              <p className="text-xs text-gray-600 dark:text-gray-400 truncate mt-1">
                                {chat.lastMessage.content}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          )}

          {viewMode === "chat" && selectedChat && (
            <div className="flex flex-col h-full">
              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((message) => {
                      const isOwnMessage = message.senderId === currentUserId
                      return (
                        <div
                          key={message._id}
                          className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-lg p-2 text-sm ${
                              isOwnMessage
                                ? "bg-green-600 text-white"
                                : "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                            }`}
                          >
                            <p>{message.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isOwnMessage ? "text-green-100" : "text-gray-500 dark:text-gray-400"
                              }`}
                            >
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </ScrollArea>

              {/* Message input */}
              <div className="border-t p-3 flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 h-9"
                  />
                  <Button
                    type="submit"
                    disabled={!newMessage.trim()}
                    size="icon"
                    className="h-9 w-9 bg-green-600 hover:bg-green-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

