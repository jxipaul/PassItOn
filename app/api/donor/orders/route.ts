import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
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

    // Get all items belonging to this donor
    const donorItems = await db.collection("items").find({ donorId: decoded.userId }).toArray()
    const itemIds = donorItems.map((item) => item._id.toString())

    // Get orders that contain these items
    const orders = await db
      .collection("orders")
      .find({
        "items.itemId": { $in: itemIds },
      })
      .toArray()

    return NextResponse.json(orders, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
