import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Conversation } from '@/models/Conversation'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await connectDB()
  const session = await Conversation.findOne({ sessionId: id }).lean()
  if (!session) return NextResponse.json({ error: '세션을 찾을 수 없습니다.' }, { status: 404 })
  return NextResponse.json(session)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { title } = await req.json()
  if (!title || typeof title !== 'string') {
    return NextResponse.json({ error: 'title이 필요합니다.' }, { status: 400 })
  }
  await connectDB()
  await Conversation.updateOne({ sessionId: id }, { title: title.trim() })
  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await connectDB()
  await Conversation.deleteOne({ sessionId: id })
  return NextResponse.json({ ok: true })
}
