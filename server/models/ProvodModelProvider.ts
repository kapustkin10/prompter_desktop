import type {
    ModelProvider,
    ModelRequest,
    ModelResponse,
} from './ModelProvider'

interface ProvodChatCompletionResponse {
    choices?: Array<{
        message?: {
            content?: string
        }
    }>
}

export class ProvodModelProvider
    implements ModelProvider
{
    private readonly baseUrl =
        process.env.PROVOD_BASE_URL ||
        'https://api.provod.ai/v1'

    private readonly apiKey =
        process.env.PROVOD_API_KEY

    private readonly model =
        process.env.PROVOD_MODEL ||
        'deepseek/deepseek-v4-flash'

    async generate(
        request: ModelRequest,
    ): Promise<ModelResponse> {
        if (!this.apiKey) {
            throw new Error(
                'PROVOD_API_KEY is not configured',
            )
        }

        const response = await fetch(
            `${this.baseUrl}/chat/completions`,
            {
                method: 'POST',

                headers: {
                    'Content-Type':
                        'application/json',
                    Authorization:
                        `Bearer ${this.apiKey}`,
                },

                body: JSON.stringify({
                    model: this.model,

                    messages: [
                        {
                            role: 'system',
                            content:
                                request.system ||
                                'Ты — AI-помощник Prompter.',
                        },
                        {
                            role: 'user',
                            content:
                            request.prompt,
                        },
                    ],

                    temperature: 0.8,
                    stream: false,
                }),
            },
        )

        const raw =
            await response.text()

        if (!response.ok) {
            throw new Error(
                `Provod API ${response.status}: ${raw}`,
            )
        }

        let data:
            ProvodChatCompletionResponse

        try {
            data = JSON.parse(raw)
        } catch {
            throw new Error(
                'Provod API returned invalid JSON',
            )
        }

        const text =
            data.choices?.[0]?.message?.content

        if (!text) {
            throw new Error(
                'Provod API returned empty response',
            )
        }

        return {
            text,
        }
    }
}