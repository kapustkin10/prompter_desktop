import { TokenService } from './TokenService'

export class QuotaService {
    constructor(
        private readonly tokenService: TokenService,
    ) {}

    check(token: string): boolean {
        const record =
            this.tokenService.getToken(token)

        if (!record) {
            return false
        }

        return (
            record.requestsUsed <
            record.requestsLimit
        )
    }

    consume(token: string) {
        return this.tokenService.consumeRequest(
            token,
        )
    }
}