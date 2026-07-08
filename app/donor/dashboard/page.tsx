"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AuthGuard } from "@/components/auth-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import Image from "next/image"
import { formatTimeAgo, getStatusColor } from "@/lib/image-upload"
import { MessageCircle } from "lucide-react"
import { HomeButton } from "@/components/home-button"

interface Item {
  _id: string
  name: string
  description: string
  category: string
  price: number
  image?: string
  photos?: string[]
  video?: string
  status: string
  createdAt: string
}

export default function DonorDashboard() {
  return (
    <AuthGuard requiredUserType="donor">
      <DonorDashboardContent />
    </AuthGuard>
  )
}

function DonorDashboardContent() {
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setUser(JSON.parse(userStr))
    }
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/donor/items", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setItems(data)
    } catch (error) {
      console.error("Error fetching items:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getItemStats = () => {
    return {
      available: items.filter((item) => item.status === "available").length,
      claimed: items.filter((item) => item.status === "claimed").length,
      closed: items.filter((item) => item.status === "closed").length,
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm("Are you sure you want to delete this item? This action cannot be undone.")) {
      return
    }

    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/items/${itemId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        fetchItems()
      } else {
        const data = await response.json()
        alert(data.error || "Failed to delete item")
      }
    } catch (error) {
      console.error("Error deleting item:", error)
      alert("An error occurred while deleting the item. Please try again.")
    }
  }

  const handleMarkClaimed = async (itemId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/items/${itemId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "claimed" }),
      })

      if (response.ok) {
        fetchItems()
      } else {
        const data = await response.json()
        alert(data.error || "Failed to update item")
      }
    } catch (error) {
      console.error("Error updating item:", error)
      alert("An error occurred while updating the item. Please try again.")
    }
  }

  const handleCloseItem = async (itemId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/items/${itemId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "closed" }),
      })

      if (response.ok) {
        fetchItems()
      } else {
        const data = await response.json()
        alert(data.error || "Failed to close item")
      }
    } catch (error) {
      console.error("Error closing item:", error)
      alert("An error occurred while closing the item. Please try again.")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("user")
    router.push("/auth")
  }

  const stats = getItemStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">Donor Dashboard</h1>
            <div className="flex items-center space-x-4">
              <HomeButton />
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/chats")}
                className="bg-transparent"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Messages
              </Button>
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Your Items</h2>
            <p className="text-gray-600 mt-1">Manage items you want to give away</p>
          </div>
          <Button onClick={() => router.push("/donor/add-item")} className="bg-green-600 hover:bg-green-700">
            + Add New Item
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{stats.available}</div>
                <p className="text-sm text-gray-600 mt-1">Active Items</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">{stats.claimed}</div>
                <p className="text-sm text-gray-600 mt-1">Claimed Items</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-600">{stats.closed}</div>
                <p className="text-sm text-gray-600 mt-1">Closed Items</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="text-center py-12">Loading your items...</div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-gray-600 mb-4">You haven't added any items yet</p>
                <Button onClick={() => router.push("/donor/add-item")} className="bg-green-600 hover:bg-green-700">
                  + Add Your First Item
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              // Get first photo from photos array or fallback to image
              const displayImage = (item.photos && item.photos.length > 0) ? item.photos[0] : item.image
              
              return (
              <Card 
                key={item._id} 
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/items/${item._id}`)}
              >
                {displayImage && (
                  <div className="relative h-48 bg-gray-200">
                    <Image src={displayImage || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                  </div>
                )}

                <CardHeader>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <CardTitle>{item.name}</CardTitle>
                      <CardDescription className="line-clamp-2">{item.description}</CardDescription>
                      <p className="text-xs text-gray-500 mt-2">Posted {formatTimeAgo(new Date(item.createdAt))}</p>
                    </div>
                    <Badge>{item.category}</Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-green-600">
                        {item.price === 0 ? "Free" : `₹${item.price.toFixed(2)}`}
                      </span>
                      <Badge className={getStatusColor(item.status)}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </Badge>
                    </div>

                    <div className="flex gap-2">
                      {item.status === "available" && (
                        <Button
                          variant="outline"
                          className="flex-1 text-sm bg-transparent"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMarkClaimed(item._id)
                          }}
                        >
                          ✓ Mark Claimed
                        </Button>
                      )}
                      {item.status !== "closed" && (
                        <Button
                          variant="outline"
                          className="flex-1 text-sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCloseItem(item._id)
                          }}
                        >
                          🔒 Close
                        </Button>
                      )}
                      <Button 
                        variant="destructive" 
                        className="flex-1" 
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteItem(item._id)
                        }}
                      >
                        🗑 Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
