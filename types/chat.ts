export interface Message {
  role: 'user' | 'assistant'
  content: string
  createdAt?: Date
}

export interface Session {
  sessionId: string
  title: string
  messages: Message[]
  updatedAt?: Date
}
