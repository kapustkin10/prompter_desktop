export interface Token {
    id: string
    token: string
    plan: 'free'
    requestsUsed: number
    requestsLimit: number
    createdAt: number
}

export interface TokenResponse {
    token: string
    plan: 'free'
    requestsLimit: number
    requestsUsed: number
    remainingRequests: number
}