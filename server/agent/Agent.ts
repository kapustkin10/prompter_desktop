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

        return {
            text: response.text,
            remainingRequests:
                remainingRequests - 1,
        }
    }
}