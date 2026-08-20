import type {
    AgentContext,
    AgentResponse,
} from '../../shared/types/agent'

const API_URL =
    'http://localhost:3000'

export interface TokenResponse {
    token: string
    plan: 'free'
    requestsLimit: number
    requestsUsed: number
    remainingRequests: number
}

export async function createToken(): Promise<TokenResponse> {
    const response =
        await fetch(
            `${API_URL}/auth/token`,
            {
                method: 'POST',
            },
        )

    if (!response.ok) {
        throw new Error(
            'Не удалось получить Prompter Token',
        )
    }

    return response.json()
}

export async function sendAgentMessage(
    token: string,
    prompt: string,
    context: AgentContext,
): Promise<AgentResponse> {
    const response =
        await fetch(
            `${API_URL}/agent/chat`,
            {
                method: 'POST',

                headers: {
                    'Content-Type':
                        'application/json',

                    Authorization:
                        `Bearer ${token}`,
                },

                body: JSON.stringify({
                    prompt,
                    context,
                }),
            },
        )

    const data =
        await response.json()

    if (!response.ok) {
        throw new Error(
            data.error ||
            'Ошибка AI Agent',
        )
    }

    return data
}