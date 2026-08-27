import type {
    Request,
    Response,
    NextFunction,
} from 'express'

import {
    TokenService,
} from '../../auth/TokenService'

const tokenService =
    new TokenService()

declare global {
    namespace Express {
        interface Request {
            userId?: string
        }
    }
}

export function requireAuth(
    request: Request,
    response: Response,
    next: NextFunction,
) {
    const authHeader =
        request.headers.authorization

    if (!authHeader) {
        response.status(401).json({
            error: 'Authentication required',
        })

        return
    }

    const token =
        authHeader.startsWith('Bearer ')
            ? authHeader.slice(7)
            : authHeader

    if (!token) {
        response.status(401).json({
            error: 'Authentication required',
        })

        return
    }

    try {
        const payload =
            tokenService.verifyAccessToken(
                token,
            )

        request.userId =
            payload.userId

        next()
    } catch (error) {
        console.error(
            '[AUTH] JWT verification failed:',
            error,
        )

        response.status(401).json({
            error:
                'Invalid or expired token',
        })
    }
}