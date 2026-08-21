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

export interface AuthenticatedRequest
    extends Request {
    userId?: string
}

export function requireAuth(
    request: AuthenticatedRequest,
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

    try {
        const payload =
            tokenService.verifyAccessToken(
                token,
            )

        request.userId =
            payload.userId

        next()
    } catch {
        response.status(401).json({
            error: 'Invalid or expired token',
        })
    }
}