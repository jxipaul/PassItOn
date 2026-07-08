"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AuthGuard } from "@/components/auth-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { convertFileToBase64 } from "@/lib/image-upload"
import { HomeButton } from "@/components/home-button"

const CATEGORIES = ["Electronics", "Furniture", "Clothing", "Books", "Toys", "Kitchen", "Other"]

export default function AddItemPage() {
  return (
    <AuthGuard requiredUserType="donor">
      <AddItemContent />
    </AuthGuard>
  )
}

function AddItemContent() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [videoPreview, setVideoPreview] = useState<string>("")
  const [currentUser, setCurrentUser] = useState<any>(null)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Electronics",
    price: "0",
    photos: [] as string[],
    video: "",
    donorPhone: "",
  })

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setCurrentUser(JSON.parse(userStr))
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      try {
        const newPhotos: string[] = []
        const newPreviews: string[] = []
        const maxSize = 5 * 1024 * 1024 // 5MB per image

        for (let i = 0; i < files.length; i++) {
          const file = files[i]
          if (!file.type.startsWith("image/")) {
            continue
          }
          
          // Check file size
          if (file.size > maxSize) {
            setError(`Image "${file.name}" is too large. Maximum size is 5MB per image.`)
            continue
          }
          
          try {
            const base64 = await convertFileToBase64(file)
            newPhotos.push(base64)
            newPreviews.push(base64)
          } catch (err) {
            console.error(`Error processing image ${file.name}:`, err)
            setError(`Failed to process image "${file.name}". Please try a different file.`)
          }
        }

        if (newPhotos.length > 0) {
          setFormData((prev) => ({ ...prev, photos: [...prev.photos, ...newPhotos] }))
          setPhotoPreviews((prev) => [...prev, ...newPreviews])
          setError("") // Clear error if at least one image was processed
        }
      } catch (err) {
        setError("Failed to process images")
      }
    }
  }

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("video/")) {
        setError("Please select a video file")
        e.target.value = "" // Reset input
        return
      }
      
      // Check file size (limit to 10MB for videos)
      const maxSize = 10 * 1024 * 1024 // 10MB in bytes
      if (file.size > maxSize) {
        setError(`Video file is too large. Maximum size is 10MB. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.`)
        e.target.value = "" // Reset input
        return
      }
      
      try {
        setError("") // Clear any previous errors
        const base64 = await convertFileToBase64(file)
        setFormData((prev) => ({ ...prev, video: base64 }))
        setVideoPreview(base64)
      } catch (err) {
        console.error("Video conversion error:", err)
        setError("Failed to process video. The file may be too large or corrupted. Please try a smaller video file (under 10MB).")
        e.target.value = "" // Reset input on error
        setVideoPreview("")
        setFormData((prev) => ({ ...prev, video: "" }))
      }
    }
  }

  const removePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }))
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const removeVideo = () => {
    setFormData((prev) => ({ ...prev, video: "" }))
    setVideoPreview("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess(false)

    try {
      const token = localStorage.getItem("authToken")
      const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null
      const effectivePhone = (user?.phone || formData.donorPhone || "").trim()
      if (!effectivePhone) {
        setIsLoading(false)
        setError("Please provide a WhatsApp phone number so recipients can contact you.")
        return
      }

      const response = await fetch("/api/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          price: Number.parseFloat(formData.price) || 0,
          donorPhone: effectivePhone,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to add item")
      }

      setSuccess(true)
      setTimeout(() => router.push("/donor/dashboard"), 1500)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            ← Back
          </Button>
          <HomeButton />
          <ThemeToggle />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl text-green-600 dark:text-green-400">Add New Item</CardTitle>
            <CardDescription>Share an item you want to give away</CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-4 border-green-200 bg-green-50">
                <AlertDescription className="text-green-800">Item added successfully! Redirecting...</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g., Wireless Headphones"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe the item, its condition, features, etc."
                  rows={4}
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹) - Leave 0 for free</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    placeholder="0"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {!currentUser?.phone && (
                <div className="space-y-2">
                  <Label htmlFor="donorPhone">WhatsApp Phone Number *</Label>
                  <Input
                    id="donorPhone"
                    name="donorPhone"
                    type="tel"
                    placeholder="Enter your phone number for WhatsApp"
                    value={formData.donorPhone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="photoUpload">Upload Photos (Multiple allowed, max 5MB per image)</Label>
                <Input
                  id="photoUpload"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="cursor-pointer"
                />
                {photoPreviews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Photo Previews ({photoPreviews.length}):</p>
                    <div className="grid grid-cols-4 gap-2">
                      {photoPreviews.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="h-24 w-full object-cover rounded-md"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute top-1 right-1 h-6 w-6"
                            onClick={() => removePhoto(index)}
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="videoUpload">Upload Video (Optional, max 10MB)</Label>
                <Input
                  id="videoUpload"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="cursor-pointer"
                />
                {videoPreview && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Video Preview:</p>
                    <div className="relative">
                      <video
                        src={videoPreview}
                        controls
                        className="w-full max-w-md rounded-md"
                        style={{ maxHeight: "300px" }}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={removeVideo}
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700" disabled={isLoading}>
                  {isLoading ? "Adding..." : "Add Item"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

