"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { AuthGuard } from "@/components/auth-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { formatTimeAgo, getStatusColor } from "@/lib/image-upload"
import { MessageCircle, User } from "lucide-react"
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
  donorId?: string
  donorEmail: string
  donorPhone?: string
  createdAt: string
}

interface CartItem extends Item {
  quantity: number
}

export default function RecipientDashboard() {
  return (
    <AuthGuard requiredUserType="recipient">
      <RecipientDashboardContent />
    </AuthGuard>
  )
}

function RecipientDashboardContent() {
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [filteredItems, setFilteredItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState("")

  const categories = ["Electronics", "Furniture", "Clothing", "Books", "Toys", "Kitchen", "Other"]

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setUser(JSON.parse(userStr))
    }
    // Load cart from localStorage
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch (error) {
        console.error("Error loading cart from localStorage:", error)
      }
    }
    fetchItems()
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem("cart", JSON.stringify(cart))
    } else {
      localStorage.removeItem("cart")
    }
  }, [cart])

  useEffect(() => {
    let filtered = items

    if (selectedCategory) {
      filtered = filtered.filter((item) => item.category === selectedCategory)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredItems(filtered)
  }, [items, selectedCategory, searchTerm])

  const fetchItems = async () => {
    try {
      const response = await fetch("/api/items")
      const data = await response.json()
      setItems(data)
      setFilteredItems(data)
    } catch (error) {
      console.error("Error fetching items:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const addToCart = (item: Item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem._id === item._id)
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
        )
      }
      return [...prevCart, { ...item, quantity: 1 }]
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item._id === itemId)
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map((item) => (item._id === itemId ? { ...item, quantity: item.quantity - 1 } : item))
      }
      return prevCart.filter((item) => item._id !== itemId)
    })
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const generateOrderMessage = () => {
    if (cart.length === 0) return ""

    let message = "📦 *I would like to claim the following items:*\n\n"

    cart.forEach((item, index) => {
      message += `${index + 1}. *${item.name}*\n`
      message += `   Quantity: ${item.quantity}\n`
      if (item.price > 0) {
        message += `   Unit Price: ₹${item.price.toFixed(2)}\n`
        message += `   Subtotal: ₹${(item.price * item.quantity).toFixed(2)}\n`
      } else {
        message += `   Price: Free\n`
      }
      message += `\n`
    })

    if (getTotalPrice() > 0) {
      message += `💰 *Total: ₹${getTotalPrice().toFixed(2)}*\n\n`
    } else {
      message += `✨ *All items are free!*\n\n`
    }

    message += "Thank you for the opportunity to claim these items!"

    return encodeURIComponent(message)
  }

  const sendOrder = (donorPhone: string, donorEmail?: string) => {
    const message = generateOrderMessage()
    if (donorPhone) {
      const phoneNumber = donorPhone.replace(/\D/g, "")
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`
      window.open(whatsappUrl, "_blank")
      return
    }
    if (donorEmail) {
      const subject = encodeURIComponent("Request to claim items")
      const mailtoUrl = `mailto:${donorEmail}?subject=${subject}&body=${message}`
      window.location.href = mailtoUrl
      return
    }
    alert("Contact information for the donor is not available")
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
            <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">Available Items</h1>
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
              <ThemeToggle />
              <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="relative bg-transparent">
                    🛒 Cart
                    {getTotalItems() > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                        {getTotalItems()}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Claimed Items</SheetTitle>
                    <SheetDescription>
                      {cart.length === 0 ? "Your cart is empty" : `${getTotalItems()} item(s) in cart`}
                    </SheetDescription>
                  </SheetHeader>

                  <div className="mt-6 space-y-4">
                    {cart.map((item) => (
                      <div key={item._id} className="flex items-center space-x-4 p-4 border rounded-lg">
                        {item.image && (
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            width={60}
                            height={60}
                            className="rounded-md object-cover"
                          />
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{item.name}</h4>
                          <p className="text-sm text-gray-600">
                            {item.price === 0 ? "Free" : `₹${item.price.toFixed(2)}`}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => removeFromCart(item._id)}
                          >
                            −
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => addToCart(item)}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    ))}

                    {cart.length > 0 && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          {getTotalPrice() > 0 && (
                            <div className="flex justify-between items-center font-bold text-lg">
                              <span>Total:</span>
                              <span>₹{getTotalPrice().toFixed(2)}</span>
                            </div>
                          )}
                          <Button
                            onClick={() => sendOrder(cart[0]?.donorPhone || "", cart[0]?.donorEmail)}
                            className="w-full bg-green-600 hover:bg-green-700"
                            size="lg"
                          >
                            💬 Send Order via WhatsApp
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              <span className="text-sm text-gray-600">{user?.name}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />

          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedCategory === "" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("")}
            >
              All Items
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">Loading items...</div>
        ) : filteredItems.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-gray-600">No items available at the moment</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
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
                      <Button 
                        onClick={(e) => {
                          e.stopPropagation()
                          addToCart(item)
                        }} 
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        🛒 Add to Cart
                      </Button>
                      {item.donorId && (
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/profile/${item.donorId}`)
                          }}
                          className="bg-transparent"
                          title="View donor profile"
                        >
                          <User className="h-4 w-4" />
                        </Button>
                      )}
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
