"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LogOut, CheckCircle, Clock } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import { Separator } from "@/components/ui/separator"
import { HomeButton } from "@/components/home-button"

interface OrderItem {
  itemId: string
  name: string
  quantity: number
  price: number
}

interface Order {
  _id: string
  recipientId: string
  items: OrderItem[]
  totalPrice: number
  status: string
  createdAt: string
}

export default function RecipientOrders() {
  return (
    <AuthGuard requiredUserType="recipient">
      <RecipientOrdersContent />
    </AuthGuard>
  )
}

function RecipientOrdersContent() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setUser(JSON.parse(userStr))
    }
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setOrders(data)
    } catch (error) {
      console.error("Error fetching orders:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmOrder = async (orderId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/orders/${orderId}/confirm`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        fetchOrders()
      }
    } catch (error) {
      console.error("Error confirming order:", error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("user")
    router.push("/auth")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">My Orders</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 dark:text-gray-300">{user?.name}</span>
              <HomeButton />
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Your Claimed Items</h2>
          <p className="text-gray-600 mt-1">Track your orders and confirmations</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-gray-600 mb-4">You haven't claimed any items yet</p>
                <Button onClick={() => router.push("/recipient/dashboard")} className="bg-green-600 hover:bg-green-700">
                  Browse Available Items
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order._id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle>Order #{order._id.slice(-8)}</CardTitle>
                      <CardDescription>{new Date(order.createdAt).toLocaleDateString()}</CardDescription>
                    </div>
                    <Badge variant={order.status === "confirmed" ? "default" : "secondary"}>
                      {order.status === "confirmed" ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Confirmed
                        </>
                      ) : (
                        <>
                          <Clock className="h-4 w-4 mr-1" />
                          Pending
                        </>
                      )}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Claimed Items:</h4>
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            {item.price === 0 ? "Free" : `₹${(item.price * item.quantity).toFixed(2)}`}
                          </div>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    <div className="flex justify-between items-center font-bold">
                      <span>Total:</span>
                      <span className="text-lg text-green-600">
                        {order.totalPrice === 0 ? "Free" : `₹${order.totalPrice.toFixed(2)}`}
                      </span>
                    </div>

                    {order.status === "pending" && (
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
                          After contacting the donor via WhatsApp and confirming the pickup arrangement, click the
                          button below to confirm this order.
                        </p>
                        <Button
                          onClick={() => handleConfirmOrder(order._id)}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirm Order
                        </Button>
                      </div>
                    )}

                    {order.status === "confirmed" && (
                      <p className="text-sm text-green-600 bg-green-50 p-3 rounded">
                        ✓ Order confirmed! Proceed with pickup arrangements with the donor.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-8">
          <Button onClick={() => router.push("/recipient/dashboard")} variant="outline">
            Back to Browse Items
          </Button>
        </div>
      </main>
    </div>
  )
}
