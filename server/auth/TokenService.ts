import crypto from 'node:crypto'
import type {
    Token,
    TokenResponse,
} from '../../src/shared/types/auth'

const FREE_REQUEST_LIMIT = 100

export class TokenService {
    private readonly tokens =
        new Map<string, Token>()

    createToken(): TokenResponse {
        const token =
            `PROMPTER-${crypto
                .randomBytes(24)
                .toString('hex')
                .toUpperCase()}`

        const record: Token = {
            id: crypto.randomUUID(),
            token,
            plan: 'free',
            requestsUsed: 0,
            requestsLimit: FREE_REQUEST_LIMIT,
            createdAt: Date.now(),
        }

        this.tokens.set(token, record)

        return this.toResponse(record)
    }

    getToken(
        token: string,
    ): Token | null {
        return this.tokens.get(token) ?? null
    }

    consumeRequest(
        token: string,
    ): TokenResponse | null {
        const record =
            this.tokens.get(token)

        if (!record) {
            return null
        }

        if (
            record.requestsUsed >=
            record.requestsLimit
        ) {
            return this.toResponse(record)
        }

        record.requestsUsed += 1

        return this.toResponse(record)
    }

    private toResponse(
        record: Token,
    ): TokenResponse {
        return {
            token: record.token,
            plan: record.plan,
            requestsLimit:
            record.requestsLimit,
            requestsUsed:
            record.requestsUsed,
            remainingRequests:
                Math.max(
                    0,
                    record.requestsLimit -
                    record.requestsUsed,
                ),
        }
    }
}