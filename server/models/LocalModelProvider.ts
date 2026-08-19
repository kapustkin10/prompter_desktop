import type {
    ModelProvider,
    ModelRequest,
    ModelResponse,
} from './ModelProvider'

export class LocalModelProvider implements ModelProvider {
    async generate(
        request: ModelRequest,
    ): Promise<ModelResponse> {
        const prompt = request.prompt.trim()

        if (!prompt) {
            return {
                text: 'Пустой запрос.',
            }
        }

        return {
            text:
                `AI Agent получил запрос:\n\n` +
                `${prompt}\n\n` +
                `Сейчас используется бесплатный ` +
                `локальный development provider. ` +
                `На следующем этапе сюда подключим ` +
                `реальную локальную LLM.`,
        }
    }
}