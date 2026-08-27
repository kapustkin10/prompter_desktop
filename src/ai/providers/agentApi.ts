import {
    apiFetch,
} from '../../app/components/api/apiClient'

import type {
    AgentContext,
    AgentResponse,
} from '../../shared/types/agent'

export async function sendAgentMessage(
    prompt: string,
    context: AgentContext,
): Promise<AgentResponse> {
    const response = await apiFetch(
        '/agent/chat',
        {
            method: 'POST',

            headers: {
                'Content-Type':
                    'application/json',
            },

            body: JSON.stringify({
                prompt,
                context,
            }),
        },
    )

    const data = await response.json()

    if (!response.ok) {
        throw new Error(
            data.error ||
            'Ошибка AI Agent',
        )
    }

    return data
}