import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import client from '@/lib/anthropic'
import { connectDB } from '@/lib/mongodb'
import { Conversation } from '@/models/Conversation'

export async function POST(req: NextRequest) {
  const { sessionId, messages } = await req.json()

  if (!sessionId || !messages) {
    return new Response(JSON.stringify({ error: 'sessionId와 messages가 필요합니다.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const encoder = new TextEncoder()
  let fullContent = ''

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const anthropicMessages: Anthropic.MessageParam[] = messages.map(
          (m: { role: 'user' | 'assistant'; content: string }) => ({
            role: m.role,
            content: m.content,
          })
        )

        const response = client.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 8096,
          system: [
            {
              type: 'text',
              text: '당신은 친절하고 유능한 개인 어시스턴트입니다. 사용자의 질문에 명확하고 도움이 되는 답변을 제공하세요.',
              cache_control: { type: 'ephemeral' },
            },
          ],
          messages: anthropicMessages,
        })

        for await (const event of response) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            const chunk = event.delta.text
            fullContent += chunk
            controller.enqueue(encoder.encode(chunk))
          }
        }

        await response.finalMessage()

        // MongoDB에 대화 저장
        await connectDB()
        await Conversation.findOneAndUpdate(
          { sessionId },
          {
            $push: {
              messages: [
                ...messages.slice(-1).map((m: { role: string; content: string }) => ({
                  role: m.role,
                  content: m.content,
                  createdAt: new Date(),
                })),
                {
                  role: 'assistant',
                  content: fullContent,
                  createdAt: new Date(),
                },
              ],
            },
            $setOnInsert: { sessionId, title: messages[0]?.content?.slice(0, 30) || '새 대화' },
          },
          { upsert: true, new: true }
        )

        controller.close()
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        controller.enqueue(encoder.encode(`\n\nError: ${message}`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
    },
  })
}
