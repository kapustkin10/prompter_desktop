
export const env = {
    port: Number(
        process.env.PORT || 3000,
    ),

    jwtSecret:
        process.env.JWT_SECRET ||
        'prompter-development-secret',

    jwtRefreshSecret:
        process.env.JWT_REFRESH_SECRET ||
        'prompter-development-refresh-secret',

    provodApiKey:
        process.env.PROVOD_API_KEY || '',

    provodBaseUrl:
        process.env.PROVOD_BASE_URL ||
        'https://api.provod.ai/v1',

    provodModel:
        process.env.PROVOD_MODEL ||
        'deepseek/deepseek-v4-flash',
}