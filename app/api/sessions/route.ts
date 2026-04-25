import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Conversation } from '@/models/Conversation'

export async function GET() {
  await connectDB()
  const sessions = await Conversation.find({}, 'sessionId title updatedAt')
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean()
  return NextResponse.json(sessions)
}
