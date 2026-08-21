import {
    SessionRepository,
} from '../database/repositories/SessionRepository'

import {
    TokenService,
} from './TokenService'

export class SessionService {
    constructor(
        private readonly sessionRepository:
        SessionRepository,

        private readonly tokenService:
        TokenService,
    ) {}

    async createSession(
        userId: string,
    ) {
        const session =
            await this.sessionRepository.create({
                userId,

                refreshTokenHash: '',

                expiresAt:
                    new Date(
                        Date.now() +
                        30 *
                        24 *
                        60 *
                        60 *
                        1000,
                    ),
            })

        const refreshToken =
            this.tokenService.createRefreshToken(
                userId,
                session.id,
            )

        const refreshTokenHash =
            this.tokenService.hashToken(
                refreshToken,
            )

        await this.sessionRepository
            .updateRefreshTokenHash(
                session.id,
                refreshTokenHash,
            )

        const accessToken =
            this.tokenService.createAccessToken(
                userId,
            )

        return {
            accessToken,
            refreshToken,
            expiresAt:
                session.expiresAt.getTime(),
        }
    }

    async refresh(
        refreshToken: string,
    ) {
        const payload =
            this.tokenService.verifyRefreshToken(
                refreshToken,
            )

        const session =
            await this.sessionRepository.findById(
                payload.sessionId,
            )

        if (!session) {
            throw new Error(
                'Session not found',
            )
        }

        if (session.revokedAt) {
            throw new Error(
                'Session revoked',
            )
        }

        if (
            session.expiresAt.getTime() <
            Date.now()
        ) {
            throw new Error(
                'Session expired',
            )
        }

        const refreshTokenHash =
            this.tokenService.hashToken(
                refreshToken,
            )

        if (
            refreshTokenHash !==
            session.refreshTokenHash
        ) {
            throw new Error(
                'Invalid refresh token',
            )
        }

        const accessToken =
            this.tokenService.createAccessToken(
                session.userId,
            )

        return {
            accessToken,
        }
    }

    async logout(
        refreshToken: string,
    ) {
        const payload =
            this.tokenService.verifyRefreshToken(
                refreshToken,
            )

        await this.sessionRepository.revoke(
            payload.sessionId,
        )
    }

    async logoutAll(
        userId: string,
    ) {
        await this.sessionRepository
            .revokeAllForUser(userId)
    }
}