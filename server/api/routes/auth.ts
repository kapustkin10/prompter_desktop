import {
    Router,
    type Request,
    type Response,
} from 'express'

import {
    AuthService,
} from '../../auth/AuthService'

export function createAuthRouter(
    authService: AuthService,
) {
    const router = Router()

    router.post(
        '/register',
        async (
            request: Request,
            response: Response,
        ) => {
            try {
                const {
                    email,
                    password,
                    name,
                } = request.body as {
                    email?: unknown
                    password?: unknown
                    name?: unknown
                }

                if (
                    typeof email !== 'string' ||
                    typeof password !== 'string' ||
                    typeof name !== 'string'
                ) {
                    response.status(400).json({
                        error:
                            'Email, password and name are required',
                    })

                    return
                }

                const result =
                    await authService.register(
                        email,
                        password,
                        name,
                    )

                response
                    .status(201)
                    .json(result)
            } catch (error) {
                console.error(
                    '[POST /auth/register]',
                    error,
                )

                const message =
                    error instanceof Error
                        ? error.message
                        : 'Registration failed'

                response.status(400).json({
                    error: message,
                })
            }
        },
    )

    router.post(
        '/login',
        async (
            request: Request,
            response: Response,
        ) => {
            try {
                const {
                    email,
                    password,
                } = request.body as {
                    email?: unknown
                    password?: unknown
                }

                if (
                    typeof email !== 'string' ||
                    typeof password !== 'string'
                ) {
                    response.status(400).json({
                        error:
                            'Email and password are required',
                    })

                    return
                }

                const result =
                    await authService.login(
                        email,
                        password,
                    )

                response.json(result)
            } catch (error) {
                console.error(
                    '[POST /auth/login]',
                    error,
                )

                response.status(401).json({
                    error:
                        'Invalid email or password',
                })
            }
        },
    )

    router.post(
        '/refresh',
        async (
            request: Request,
            response: Response,
        ) => {
            try {
                const {
                    refreshToken,
                } = request.body as {
                    refreshToken?: unknown
                }

                if (
                    typeof refreshToken !== 'string' ||
                    refreshToken.length === 0
                ) {
                    response.status(400).json({
                        error:
                            'Refresh token is required',
                    })

                    return
                }

                const result =
                    await authService.refresh(
                        refreshToken,
                    )

                response.json(result)
            } catch (error) {
                console.error(
                    '[POST /auth/refresh]',
                    error,
                )

                response.status(401).json({
                    error:
                        'Invalid refresh token',
                })
            }
        },
    )

    router.post(
        '/logout',
        async (
            request: Request,
            response: Response,
        ) => {
            try {
                const {
                    refreshToken,
                } = request.body as {
                    refreshToken?: unknown
                }

                if (
                    typeof refreshToken !== 'string' ||
                    refreshToken.length === 0
                ) {
                    response.status(400).json({
                        error:
                            'Refresh token is required',
                    })

                    return
                }

                const result =
                    await authService.logout(
                        refreshToken,
                    )

                response.json(result)
            } catch (error) {
                console.error(
                    '[POST /auth/logout]',
                    error,
                )

                response.status(401).json({
                    error:
                        'Invalid refresh token',
                })
            }
        },
    )

    return router
}