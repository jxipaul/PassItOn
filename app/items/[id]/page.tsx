"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AuthGuard } from "@/components/auth-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import Image from "next/image"
import { formatTimeAgo, getStatusColor } from "@/lib/image-upload"
import { HomeButton } from "@/components/home-button"
import { ChevronLeft, ChevronRight, Play, User, ShoppingCart, MessageCircle } from "lucide-react"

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

export default function ItemDetailPage() {
  return (
    <AuthGuard>
      <ItemDetailContent />
    </AuthGuard>
  )
}

function ItemDetailContent() {
  const router = useRouter()
  const params = useParams()
  const itemId = params?.id as string

  const [item, setItem] = useState<Item | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0)
  const [mediaType, setMediaType] = useState<"photo" | "video">("photo")
  const [user, setUser] = useState<any>(null)
  const [addedToCart, setAddedToCart] = useState(false)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setUser(JSON.parse(userStr))
    }
    fetchItem()
  }, [itemId])

  const fetchItem = async () => {
    try {
      const response = await fetch(`/api/items/${itemId}`)
      if (response.ok) {
        const data = await response.json()
        setItem(data)
        // Determine initial media type
        const photos = data.photos && data.photos.length > 0 ? data.photos : data.image ? [data.image] : []
        if (photos.length > 0) {
          setMediaType("photo")
        } else if (data.video) {
          setMediaType("video")
        }
      } else {
        setItem(null)
      }
    } catch (error) {
      console.error("Error fetching item:", error)
      setItem(null)
    } finally {
      setIsLoading(false)
    }
  }

  const getMediaArray = () => {
    if (!item) return []
    const photos = item.photos && item.photos.length > 0 ? item.photos : item.image ? [item.image] : []
    return photos
  }

  const getCurrentMedia = () => {
    const photos = getMediaArray()
    if (mediaType === "photo" && photos.length > 0) {
      return photos[currentMediaIndex]
    }
    if (mediaType === "video" && item?.video) {
      return item.video
    }
    return null
  }

  const nextMedia = () => {
    const photos = getMediaArray()
    if (mediaType === "photo" && photos.length > 0) {
      setCurrentMediaIndex((prev) => (prev + 1) % photos.length)
    }
  }

  const prevMedia = () => {
    const photos = getMediaArray()
    if (mediaType === "photo" && photos.length > 0) {
      setCurrentMediaIndex((prev) => (prev - 1 + photos.length) % photos.length)
    }
  }

  const switchToPhoto = (index: number) => {
    setMediaType("photo")
    setCurrentMediaIndex(index)
  }

  const switchToVideo = () => {
    if (item?.video) {
      setMediaType("video")
    }
  }

  const addToCart = () => {
    if (!item) return
    
    // Get existing cart from localStorage
    const existingCart = localStorage.getItem("cart")
    const cart: any[] = existingCart ? JSON.parse(existingCart) : []
    
    // Check if item already exists in cart
    const existingItem = cart.find((cartItem) => cartItem._id === item._id)
    
    if (existingItem) {
      // Increment quantity
      const updatedCart = cart.map((cartItem) =>
        cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
      )
      localStorage.setItem("cart", JSON.stringify(updatedCart))
    } else {
      // Add new item
      const updatedCart = [...cart, { ...item, quantity: 1 }]
      localStorage.setItem("cart", JSON.stringify(updatedCart))
    }
    
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const contactDonor = () => {
    if (!item) return
    
    const message = encodeURIComponent(
      `Hello! I'm interested in your item: *${item.name}*\n\nCould you please provide more details?`
    )
    
    if (item.donorPhone) {
      const phoneNumber = item.donorPhone.replace(/\D/g, "")
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`
      window.open(whatsappUrl, "_blank")
    } else if (item.donorEmail) {
      const subject = encodeURIComponent(`Inquiry about: ${item.name}`)
      const mailtoUrl = `mailto:${item.donorEmail}?subject=${subject}&body=${decodeURIComponent(message)}`
      window.location.href = mailtoUrl
    } else {
      alert("Contact information for the donor is not available")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading item...</p>
        </div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-gray-600 mb-4">Item not found</p>
              <Button onClick={() => router.back()}>Go Back</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const photos = getMediaArray()
  const hasMultiplePhotos = photos.length > 1
  const hasVideo = !!item.video
  const currentMedia = getCurrentMedia()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">Item Details</h1>
            </div>
            <div className="flex items-center space-x-4">
              <HomeButton />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Media Section */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <div className="relative aspect-square bg-gray-200 dark:bg-gray-800 rounded-t-lg overflow-hidden">
                  {currentMedia ? (
                    mediaType === "video" ? (
                      <video
                        src={currentMedia}
                        controls
                        className="w-full h-full object-contain"
                        autoPlay
                      />
                    ) : (
                      <Image
                        src={currentMedia}
                        alt={item.name}
                        fill
                        className="object-contain"
                        priority
                      />
                    )
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      No media available
                    </div>
                  )}

                  {/* Navigation buttons for photos */}
                  {mediaType === "photo" && hasMultiplePhotos && (
                    <>
                      <Button
                        variant="outline"
                        size="icon"
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
                        onClick={prevMedia}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
                        onClick={nextMedia}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded text-sm">
                        {currentMediaIndex + 1} / {photos.length}
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Thumbnail navigation */}
            {(photos.length > 0 || hasVideo) && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {photos.map((photo, index) => (
                  <button
                    key={index}
                    onClick={() => switchToPhoto(index)}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                      mediaType === "photo" && currentMediaIndex === index
                        ? "border-green-600"
                        : "border-gray-300"
                    }`}
                  >
                    <Image src={photo} alt={`Thumbnail ${index + 1}`} fill className="object-cover" />
                  </button>
                ))}
                {hasVideo && (
                  <button
                    onClick={switchToVideo}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                      mediaType === "video" ? "border-green-600" : "border-gray-300"
                    } flex items-center justify-center bg-gray-100`}
                  >
                    <Play className="h-6 w-6 text-gray-600" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-3xl">{item.name}</CardTitle>
                    <CardDescription className="mt-2 text-base">{item.description}</CardDescription>
                  </div>
                  <Badge>{item.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-3xl font-bold text-green-600">
                    {item.price === 0 ? "Free" : `₹${item.price.toFixed(2)}`}
                  </span>
                  <Badge className={getStatusColor(item.status)}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </Badge>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">
                    Posted {formatTimeAgo(new Date(item.createdAt))}
                  </p>
                </div>

                {user?.userType === "recipient" && item.status === "available" && (
                  <div className="pt-4 border-t space-y-2">
                    <Button
                      onClick={addToCart}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={addedToCart}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {addedToCart ? "Added to Cart!" : "Add to Cart"}
                    </Button>
                    {(item.donorPhone || item.donorEmail) && (
                      <Button
                        variant="outline"
                        onClick={contactDonor}
                        className="w-full"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Contact Donor
                      </Button>
                    )}
                  </div>
                )}

                {item.donorId && (
                  <div className="pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={() => router.push(`/profile/${item.donorId}`)}
                      className="w-full"
                    >
                      <User className="h-4 w-4 mr-2" />
                      View Donor Profile
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

