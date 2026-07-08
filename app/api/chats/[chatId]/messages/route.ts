import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

// GET /api/chats/[chatId]/messages - Get all messages for a chat
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chatId: string }> },
) {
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
    const { chatId } = await params

    // Verify user is a participant in this chat
    const userIdObj = ObjectId.isValid(decoded.userId) ? new ObjectId(decoded.userId) : decoded.userId
    const chat = await db.collection("chats").findOne({
      _id: new ObjectId(chatId),
      $or: [
        { participant1Id: decoded.userId },
        { participant2Id: decoded.userId },
        { participant1Id: userIdObj },
        { participant2Id: userIdObj },
      ],
    })

    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 })
    }

    // Get all messages for this chat
    const messages = await db
      .collection("messages")
      .find({ chatId })
      .sort({ createdAt: 1 })
      .toArray()

    return NextResponse.json(messages, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

// POST /api/chats/[chatId]/messages - Send a message
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ chatId: string }> },
) {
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
    const { chatId } = await params
    const { content } = await request.json()

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 })
    }

    // Verify user is a participant in this chat
    const userIdObj = ObjectId.isValid(decoded.userId) ? new ObjectId(decoded.userId) : decoded.userId
    const chat = await db.collection("chats").findOne({
      _id: new ObjectId(chatId),
      $or: [
        { participant1Id: decoded.userId },
        { participant2Id: decoded.userId },
        { participant1Id: userIdObj },
        { participant2Id: userIdObj },
      ],
    })

    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 })
    }

    // Create message
    const result = await db.collection("messages").insertOne({
      chatId,
      senderId: decoded.userId,
      content: content.trim(),
      createdAt: new Date(),
    })

    // Update chat's updatedAt
    await db.collection("chats").updateOne(
      { _id: new ObjectId(chatId) },
      { $set: { updatedAt: new Date() } },
    )

    const message = await db.collection("messages").findOne({ _id: result.insertedId })

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

