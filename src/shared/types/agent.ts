export type MessageRole =
    | 'user'
    | 'assistant'
    | 'system'

export interface ChatMessage {
    role: MessageRole
    text: string
    timestamp?: number
}

export interface AgentChat {
    id: string
    title: string
}

export interface AgentContext {
    messenger: string
    chat: AgentChat
    messages: ChatMessage[]
}

export interface AgentRequest {
    prompt: string
    context: AgentContext
}

export interface AgentResponse {
    suggestions: string[]
    remainingRequests: number
}