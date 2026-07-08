import { loginUser, generateToken } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Missing email or password" }, { status: 400 })
    }

    const user = await loginUser(email, password)

    const token = generateToken({
      ...(user as any),
      _id: (user as any)._id,
      userType: (user as any).userType as "donor" | "recipient",
    })

    const response = NextResponse.json({ user, token }, { status: 200 })
    response.cookies.set("authToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60,
    })

    return response
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: (error as Error).message }, { status: 401 })
  }
}
