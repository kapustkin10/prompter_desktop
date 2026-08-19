import type {
    ModelProvider,
    ModelRequest,
    ModelResponse,
} from '../models/ModelProvider'

export class ModelRouter {
    constructor(
        private readonly provider: ModelProvider,
    ) {}

    async generate(
        request: ModelRequest,
    ): Promise<ModelResponse> {
        return this.provider.generate(request)
    }
}