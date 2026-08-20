import type {
    AgentContext,
} from '../../src/shared/types/agent'

export class PromptBuilder {
    build(
        context: AgentContext,
        userPrompt: string,
    ) {
        const system = `
Ты — AI-помощник приложения Prompter.

Твоя задача — помогать пользователю
отвечать на сообщения в мессенджерах.

Правила:
- анализируй контекст всей переписки;
- отвечай на русском языке;
- не выдумывай факты;
- не приписывай участникам разговора то,
  чего нет в контексте;
- сохраняй естественный стиль общения;
- не объясняй свои решения;
- не пиши никаких вступлений;
- верни ровно 3 варианта ответа.

Формат ответа — строго JSON:

{
  "suggestions": [
    "вариант 1",
    "вариант 2",
    "вариант 3"
  ]
}
`.trim()

        const messages =
            context.messages
                .slice(-20)
                .map((message) => {
                    return `${message.role}: ${message.text}`
                })
                .join('\n')

        const prompt = `
Мессенджер:
${context.messenger}

Чат:
${context.chat.title}

Последние сообщения:

${messages || 'Сообщений нет.'}

Запрос пользователя:
${userPrompt}

Сгенерируй 3 естественных варианта
ответа на последнее сообщение.
`.trim()

        return {
            system,
            prompt,
        }
    }
}