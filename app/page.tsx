'use client'

import { useState, useCallback, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Message, Session } from '@/types/chat'
import Sidebar from '@/components/Sidebar'
import ChatWindow from '@/components/ChatWindow'
import MessageInput from '@/components/MessageInput'
import ThemeToggle from '@/components/ThemeToggle'

export default function Home() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(true)
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => uuidv4())
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    fetch('/api/sessions')
      .then((r) => r.json())
      .then((data: Session[]) => {
        if (Array.isArray(data)) setSessions(data)
      })
      .catch(() => {})
      .finally(() => setSessionsLoading(false))
  }, [])

  const handleSend = useCallback(async (content: string) => {
    setError(null)
    const userMessage: Message = { role: 'user', content }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setIsStreaming(true)
    setStreamingContent('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: currentSessionId, messages: updatedMessages }),
      })

      if (!res.ok) {
        const { error: msg } = await res.json()
        throw new Error(msg || `서버 오류 (${res.status})`)
      }
      if (!res.body) throw new Error('응답 스트림이 없습니다.')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let aiContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        aiContent += decoder.decode(value, { stream: true })
        setStreamingContent(aiContent)
      }

      const aiMessage: Message = { role: 'assistant', content: aiContent }
      const finalMessages = [...updatedMessages, aiMessage]
      setMessages(finalMessages)

      setSessions((prev) => {
        const exists = prev.find((s) => s.sessionId === currentSessionId)
        if (exists) {
          return prev.map((s) =>
            s.sessionId === currentSessionId
              ? { ...s, messages: finalMessages, updatedAt: new Date() }
              : s
          )
        }
        return [
          { sessionId: currentSessionId, title: content.slice(0, 30), messages: finalMessages, updatedAt: new Date() },
          ...prev,
        ]
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
      setMessages(messages)
    } finally {
      setIsStreaming(false)
      setStreamingContent('')
    }
  }, [messages, currentSessionId])

  const handleNewSession = useCallback(() => {
    setCurrentSessionId(uuidv4())
    setMessages([])
    setStreamingContent('')
    setError(null)
    setSidebarOpen(false)
  }, [])

  const handleSelectSession = useCallback(async (sessionId: string) => {
    setError(null)
    setSidebarOpen(false)
    const cached = sessions.find((s) => s.sessionId === sessionId)
    if (cached?.messages?.length) {
      setCurrentSessionId(sessionId)
      setMessages(cached.messages)
      return
    }
    try {
      const res = await fetch(`/api/sessions/${sessionId}`)
      if (!res.ok) throw new Error()
      const data: Session = await res.json()
      setCurrentSessionId(sessionId)
      setMessages(data.messages ?? [])
    } catch {
      setError('세션을 불러오지 못했습니다.')
    }
  }, [sessions])

  const handleDeleteSession = useCallback(async (sessionId: string) => {
    await fetch(`/api/sessions/${sessionId}`, { method: 'DELETE' })
    setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId))
    if (sessionId === currentSessionId) {
      setCurrentSessionId(uuidv4())
      setMessages([])
    }
  }, [currentSessionId])

  const handleRenameSession = useCallback(async (sessionId: string, title: string) => {
    await fetch(`/api/sessions/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
    setSessions((prev) =>
      prev.map((s) => s.sessionId === sessionId ? { ...s, title } : s)
    )
  }, [])

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900 overflow-hidden">
      {/* 모바일 오버레이 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 사이드바 */}
      <div className={`
        fixed md:relative z-30 md:z-auto h-full
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <Sidebar
          sessions={sessions}
          sessionsLoading={sessionsLoading}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onNewSession={handleNewSession}
          onDeleteSession={handleDeleteSession}
          onRenameSession={handleRenameSession}
        />
      </div>

      {/* 메인 영역 */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-700 shrink-0">
          {/* 모바일 햄버거 버튼 */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <h1 className="text-base font-semibold text-gray-900 dark:text-white flex-1">AI 어시스턴트</h1>
          <ThemeToggle />
        </header>

        <ChatWindow
          messages={messages}
          isStreaming={isStreaming}
          streamingContent={streamingContent}
        />

        {error && (
          <div className="mx-4 mb-2 px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        <MessageInput onSend={handleSend} disabled={isStreaming} />
      </div>
    </div>
  )
}
