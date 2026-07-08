import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

// GET /api/users - Get all users (for finding people to chat with)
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
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || ""

    // Get all users except the current user
    const query: any = { _id: { $ne: decoded.userId } }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ]
    }

    const users = await db
      .collection("users")
      .find(query, { projection: { password: 0 } })
      .limit(50)
      .toArray()

    const usersList = users.map((user) => ({
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      userType: user.userType,
      phone: user.phone || "",
      createdAt: user.createdAt,
    }))

    return NextResponse.json(usersList, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}


