import type { AgentContext } from '../../src/shared/types/agent'

export class PromptBuilder {
    build(
        context: AgentContext,
        userPrompt: string,
    ) {
        const system = `
Ты — AI Agent приложения Prompter.

Твоя задача — помогать пользователю
работать с мессенджерами.

Правила:
- отвечай на русском языке;
- учитывай контекст разговора;
- не отправляй сообщения самостоятельно;
- если требуется сообщение пользователю,
  создавай только черновик;
- не придумывай отсутствующий контекст.
`.trim()

        const contextText =
            context.messages.length > 0
                ? context.messages
                    .map(
                        (message) =>
                            `${message.role}: ${message.text}`,
                    )
                    .join('\n')
                : 'Контекст сообщений отсутствует.'

        const prompt = `
Контекст мессенджера:

Мессенджер: ${context.messenger}

Чат: ${context.chat.title}

Сообщения:
${contextText}

Запрос пользователя:
${userPrompt}
`.trim()

        return {
            system,
            prompt,
        }
    }
}