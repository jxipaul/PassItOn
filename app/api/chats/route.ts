import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

// GET /api/chats - Get all chats for the current user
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
    const userId = decoded.userId

    // Find all chats where the user is a participant
    // Handle both string and ObjectId formats
    const userIdObj = ObjectId.isValid(userId) ? new ObjectId(userId) : userId
    const chats = await db
      .collection("chats")
      .find({
        $or: [
          { participant1Id: userId },
          { participant2Id: userId },
          { participant1Id: userIdObj },
          { participant2Id: userIdObj },
        ],
      })
      .sort({ updatedAt: -1 })
      .toArray()

    // Get the other participant's info for each chat
    const chatsWithParticipants = await Promise.all(
      chats.map(async (chat) => {
        const otherUserId =
          String(chat.participant1Id) === String(userId) ? chat.participant2Id : chat.participant1Id
        const otherUser = await db.collection("users").findOne({
          $or: [{ _id: otherUserId }, { _id: new ObjectId(String(otherUserId)) }],
        })

        // Get the last message
        const lastMessage = await db
          .collection("messages")
          .findOne({ chatId: chat._id.toString() }, { sort: { createdAt: -1 } })

        return {
          _id: chat._id.toString(),
          otherUser: otherUser
            ? {
                _id: otherUser._id.toString(),
                name: otherUser.name,
                email: otherUser.email,
                userType: otherUser.userType,
              }
            : null,
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                senderId: lastMessage.senderId,
                createdAt: lastMessage.createdAt,
              }
            : null,
          updatedAt: chat.updatedAt,
          createdAt: chat.createdAt,
        }
      }),
    )

    return NextResponse.json(chatsWithParticipants, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

// POST /api/chats - Create a new chat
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
    const { otherUserId } = await request.json()

    if (!otherUserId) {
      return NextResponse.json({ error: "Missing otherUserId" }, { status: 400 })
    }

    if (decoded.userId === otherUserId) {
      return NextResponse.json({ error: "Cannot create chat with yourself" }, { status: 400 })
    }

    // Check if chat already exists
    const userId1 = ObjectId.isValid(decoded.userId) ? new ObjectId(decoded.userId) : decoded.userId
    const userId2 = ObjectId.isValid(otherUserId) ? new ObjectId(otherUserId) : otherUserId
    const existingChat = await db.collection("chats").findOne({
      $or: [
        { participant1Id: decoded.userId, participant2Id: otherUserId },
        { participant1Id: otherUserId, participant2Id: decoded.userId },
        { participant1Id: userId1, participant2Id: userId2 },
        { participant1Id: userId2, participant2Id: userId1 },
      ],
    })

    if (existingChat) {
      return NextResponse.json({ _id: existingChat._id.toString() }, { status: 200 })
    }

    // Create new chat
    const result = await db.collection("chats").insertOne({
      participant1Id: decoded.userId,
      participant2Id: otherUserId,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ _id: result.insertedId.toString() }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

