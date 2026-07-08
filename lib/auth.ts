import bcryptjs from "bcryptjs"
import jwt from "jsonwebtoken"
import { connectToDatabase } from "./mongodb"

export interface User {
  _id?: string
  email: string
  password?: string
  name: string
  userType: "donor" | "recipient"
  phone?: string
  createdAt?: Date
}

export interface AuthToken {
  userId: string
  email: string
  userType: "donor" | "recipient"
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function hashPassword(password: string): Promise<string> {
  return bcryptjs.hash(password, 10)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(password, hash)
}

export function generateToken(user: User): string {
  const payload: AuthToken = {
    userId: user._id!.toString(),
    email: user.email,
    userType: user.userType,
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyToken(token: string): AuthToken | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthToken
  } catch {
    return null
  }
}

export async function registerUser(
  email: string,
  password: string,
  name: string,
  userType: "donor" | "recipient",
  phone?: string,
) {
  const { db } = await connectToDatabase()

  const existingUser = await db.collection("users").findOne({ email })
  if (existingUser) {
    throw new Error("User already exists")
  }

  const hashedPassword = await hashPassword(password)

  const result = await db.collection("users").insertOne({
    email,
    password: hashedPassword,
    name,
    userType,
    phone: phone || "",
    createdAt: new Date(),
  })

  return {
    _id: result.insertedId.toString(),
    email,
    name,
    userType,
    phone: phone || "",
  }
}

export async function loginUser(email: string, password: string) {
  const { db } = await connectToDatabase()

  const user = await db.collection("users").findOne({ email })
  if (!user) {
    throw new Error("Invalid email or password")
  }

  const isPasswordValid = await comparePassword(password, user.password)
  if (!isPasswordValid) {
    throw new Error("Invalid email or password")
  }

  return {
    _id: user._id.toString(),
    email: user.email,
    name: user.name,
    userType: user.userType,
    phone: user.phone || "",
  }
}
