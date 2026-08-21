import jwt from 'jsonwebtoken'

import { env } from '../config/env'
import crypto from 'node:crypto'

export interface AccessTokenPayload {
    userId: string
}

export interface RefreshTokenPayload {
    userId: string
    sessionId: string
}

export class TokenService {
    createAccessToken(
        userId: string,
    ): string {
        const payload: AccessTokenPayload = {
            userId,
        }

        return jwt.sign(
            payload,
            env.jwtSecret,
            {
                expiresIn: '15m',
            },
        )
    }

    createRefreshToken(
        userId: string,
        sessionId: string,
    ): string {
        const payload: RefreshTokenPayload = {
            userId,
            sessionId,
        }

        return jwt.sign(
            payload,
            env.jwtRefreshSecret,
            {
                expiresIn: '30d',
            },
        )
    }

    verifyAccessToken(
        token: string,
    ): AccessTokenPayload {
        return jwt.verify(
            token,
            env.jwtSecret,
        ) as AccessTokenPayload
    }

    verifyRefreshToken(
        token: string,
    ): RefreshTokenPayload {
        return jwt.verify(
            token,
            env.jwtRefreshSecret,
        ) as RefreshTokenPayload
    }

    hashToken(
        token: string,
    ): string {
        return crypto
            .createHash('sha256')
            .update(token)
            .digest('hex')
    }
}