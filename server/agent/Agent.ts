import type {
    AgentRequest,
    AgentResponse,
} from '../../src/shared/types/agent'

import { ContextManager } from './ContextManager'
import { ModelRouter } from './ModelRouter'
import { PromptBuilder } from './PromptBuilder'

export class Agent {
    constructor(
        private readonly contextManager: ContextManager,
        private readonly promptBuilder: PromptBuilder,
        private readonly modelRouter: ModelRouter,
    ) {}

    async run(
        request: AgentRequest,
        remainingRequests: number,
    ): Promise<AgentResponse> {
        const context =
            this.contextManager.normalize(
                request.context,
            )

        const modelRequest =
            this.promptBuilder.build(
                context,
                request.prompt,
            )

        const response =
            await this.modelRouter.generate(
                modelRequest,
            )

        const suggestions =
            this.parseSuggestions(
                response.text,
            )

        return {
            suggestions,
            remainingRequests:
                remainingRequests - 1,
        }
    }

    private parseSuggestions(
        text: string,
    ): string[] {
        try {
            const parsed = JSON.parse(text) as {
                suggestions?: unknown
            }

            if (
                Array.isArray(
                    parsed.suggestions,
                )
            ) {
                const suggestions =
                    parsed.suggestions
                        .filter(
                            (
                                item,
                            ): item is string =>
                                typeof item ===
                                'string',
                        )
                        .map(
                            (item) =>
                                item.trim(),
                        )
                        .filter(Boolean)

                if (
                    suggestions.length > 0
                ) {
                    return suggestions
                }
            }
        } catch {
            // Если модель вернула не JSON,
            // используем весь ответ как один вариант.
        }

        return [text.trim()].filter(Boolean)
    }
}