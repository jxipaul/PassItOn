import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const items = await db.collection("items").find({ status: "available" }).toArray()

    // Ensure donorId is included in the response
    const itemsWithDonorId = items.map((item) => ({
      ...item,
      donorId: item.donorId ? item.donorId.toString() : null,
    }))

    return NextResponse.json(itemsWithDonorId, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const decoded = verifyToken(token)

    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { db } = await connectToDatabase()
    const { name, description, category, price, image, photos, video, donorPhone } = await request.json()

    if (!name || !description || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!donorPhone || String(donorPhone).trim() === "") {
      return NextResponse.json(
        { error: "A WhatsApp phone number is required so recipients can contact you." },
        { status: 400 },
      )
    }

    // Support both old format (single image) and new format (multiple photos + video)
    // If photos array is provided, use it; otherwise, convert single image to array for backward compatibility
    const photosArray = photos && Array.isArray(photos) ? photos : image ? [image] : []

    const result = await db.collection("items").insertOne({
      donorId: decoded.userId,
      donorEmail: decoded.email,
      donorPhone: donorPhone || "",
      name,
      description,
      category,
      price: price || 0,
      image: photosArray[0] || image || "", // Keep image for backward compatibility
      photos: photosArray, // New field for multiple photos
      video: video || "", // New field for video
      status: "available",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ id: result.insertedId }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
