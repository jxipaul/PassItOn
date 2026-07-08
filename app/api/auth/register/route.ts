import { registerUser, generateToken } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, userType, phone } = await request.json()

    if (!email || !password || !name || !userType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const user = await registerUser(email, password, name, userType, phone)
    const token = generateToken({
      ...user,
      _id: user._id,
      email: user.email,
      name: user.name,
      userType: user.userType as "donor" | "recipient",
    })

    const response = NextResponse.json({ user, token }, { status: 201 })
    response.cookies.set("authToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60,
    })

    return response
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 })
  }
}
