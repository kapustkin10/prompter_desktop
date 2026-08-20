export interface ModelRequest {
    system?: string
    prompt: string
}

export interface ModelResponse {
    text: string
}

export interface ModelProvider {
    generate(
        request: ModelRequest,
    ): Promise<ModelResponse>
}