"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { AuthGuard } from "@/components/auth-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import { MessageCircle, Search, UserPlus } from "lucide-react"
import { ChatBox } from "@/components/chat-box"
import { HomeButton } from "@/components/home-button"

interface User {
  _id: string
  name: string
  email: string
  userType: string
  phone: string
}

export default function ChatsPage() {
  return (
    <AuthGuard>
      <ChatsPageContent />
    </AuthGuard>
  )
}

function ChatsPageContent() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setUser(JSON.parse(userStr))
    }
    fetchUsers()
  }, [searchTerm])

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) return

      const url = searchTerm ? `/api/users?search=${encodeURIComponent(searchTerm)}` : "/api/users"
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
        router.push(`/chats/${data._id}`)
      }
    } catch (error) {
      console.error("Error creating chat:", error)
      alert("Failed to start chat. Please try again.")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("user")
    router.push("/auth")
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
              <MessageCircle className="h-6 w-6" />
              Messages
            </h1>
            <div className="flex items-center space-x-4">
              <HomeButton />
              <span className="text-sm text-gray-600 dark:text-gray-300">{user?.name}</span>
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat List */}
          <div className="lg:col-span-1">
            <ChatBox />
          </div>

          {/* User Search */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Find Users to Chat With
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {isLoading ? (
                    <div className="text-center py-8 text-gray-500">Searching...</div>
                  ) : users.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      {searchTerm ? "No users found" : "Start typing to search for users"}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[600px] overflow-y-auto">
                      {users.map((otherUser) => (
                        <div
                          key={otherUser._id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>{getInitials(otherUser.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-semibold">{otherUser.name}</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{otherUser.email}</p>
                              <Badge variant="outline" className="mt-1">
                                {otherUser.userType}
                              </Badge>
                            </div>
                          </div>
                          <Button
                            onClick={() => handleStartChat(otherUser._id)}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Chat
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

