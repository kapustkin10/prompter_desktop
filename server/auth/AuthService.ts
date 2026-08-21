import { UserService } from '../users/UserService'
import { SessionService } from './SessionService'

export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly sessionService: SessionService,
    ) {}

    async register(
        email: string,
        password: string,
        name: string,
    ) {
        const user =
            await this.userService.register(
                email,
                password,
                name,
            )

        const session =
            await this.sessionService.createSession(
                user.id,
            )

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
            accessToken:
            session.accessToken,
            refreshToken:
            session.refreshToken,
            expiresAt:
            session.expiresAt,
        }
    }

    async login(
        email: string,
        password: string,
    ) {
        const user =
            await this.userService.authenticate(
                email,
                password,
            )

        const session =
            await this.sessionService.createSession(
                user.id,
            )

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
            accessToken:
            session.accessToken,
            refreshToken:
            session.refreshToken,
            expiresAt:
            session.expiresAt,
        }
    }

    async refresh(
        refreshToken: string,
    ) {
        return this.sessionService.refresh(
            refreshToken,
        )
    }

    async logout(
        refreshToken: string,
    ) {
        await this.sessionService.logout(
            refreshToken,
        )

        return {
            success: true,
        }
    }
}