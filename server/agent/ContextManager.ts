import type { AgentContext } from '../../src/shared/types/agent'

export class ContextManager {
    normalize(
        context: AgentContext,
    ): AgentContext {
        return {
            messenger: context.messenger,
            chat: {
                id: context.chat.id,
                title: context.chat.title,
            },
            messages: context.messages.map(
                (message) => ({
                    role: message.role,
                    text: message.text,
                    timestamp: message.timestamp,
                }),
            ),
        }
    }
}