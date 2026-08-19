export type TelegramMessageType =
    | 'text'
    | 'voice'
    | 'sticker'
    | 'photo'
    | 'album'
    | 'media'
    | 'service'

export interface TelegramVoice {
    duration: number

    audioUrl?: string

    localPath?: string

    transcription?: string

    transcriptionStatus:
        | 'pending'
        | 'processing'
        | 'completed'
        | 'error'
}

export interface TelegramSticker {
    id: string
}

export interface TelegramSender {
    id: string
    name: string
}

export interface TelegramMessage {
    id: string
    peerId: string

    timestamp: number

    date: string
    datetime: string
    time: string

    outgoing: boolean

    sender: TelegramSender

    type: TelegramMessageType

    text: string

    voice?: TelegramVoice

    sticker?: TelegramSticker
}

export interface TelegramChat {
    peerId: string
    title: string

    messages: TelegramMessage[]
}

export interface TelegramChatDump {
    chatPeerId: string
    chatTitle: string

    messages: TelegramMessage[]

    totalBubbles: number
    uniqueBubbles: number
    messageBubbles: number
    serviceBubbles: number

    allBubbleIds: string[]
    uniqueBubbleIds: string[]

    scrollHeight: number
    clientHeight: number
    scrollTop: number

    text: string
    html: string
}

export interface TelegramHistoryResult {
    messages: TelegramMessage[]

    target: number
    reached: boolean

    iterations: number
}