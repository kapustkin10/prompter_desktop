import 'dotenv/config'

import express, {
    type Request,
    type Response,
} from 'express'

import cors from 'cors'

import type { AgentRequest } from '../../src/shared/types/agent'

import { Agent } from '../agent/Agent'
import { ContextManager } from '../agent/ContextManager'
import { ModelRouter } from '../agent/ModelRouter'
import { PromptBuilder } from '../agent/PromptBuilder'
import { ProvodModelProvider } from '../models/ProvodModelProvider'

import { PasswordService } from '../auth/PasswordService'
import { TokenService } from '../auth/TokenService'
import { SessionService } from '../auth/SessionService'
import { AuthService } from '../auth/AuthService'

import { UserService } from '../users/UserService'

import { UserRepository } from '../database/repositories/UserRepository'
import { SessionRepository } from '../database/repositories/SessionRepository'

import {
    requireAuth,
    type AuthenticatedRequest,
} from './middleware/auth'

const app = express()

const PORT =
    Number(process.env.PORT) || 3000

app.use(cors())
app.use(express.json())

/*
 * Repositories
 */

const userRepository =
    new UserRepository()

const sessionRepository =
    new SessionRepository()

/*
 * Auth
 */

const passwordService =
    new PasswordService()

const tokenService =
    new TokenService()

const userService =
    new UserService(
        userRepository,
        passwordService,
    )

const sessionService =
    new SessionService(
        sessionRepository,
        tokenService,
    )

const authService =
    new AuthService(
        userService,
        sessionService,
    )

/*
 * AI
 */

const contextManager =
    new ContextManager()

const promptBuilder =
    new PromptBuilder()

const modelProvider =
    new ProvodModelProvider()

const modelRouter =
    new ModelRouter(
        modelProvider,
    )

const agent =
    new Agent(
        contextManager,
        promptBuilder,
        modelRouter,
    )

/*
 * Helpers
 */

function getUserId(
    request: Request,
): string {
    const authenticatedRequest =
        request as AuthenticatedRequest

    const userId =
        authenticatedRequest.userId

    if (
        typeof userId !== 'string' ||
        userId.length === 0
    ) {
        throw new Error(
            'Authenticated user ID is missing',
        )
    }

    return userId
}

/*
 * HEALTH
 */

app.get(
    '/health',
    (
        _request: Request,
        response: Response,
    ) => {
        response.json({
            status: 'ok',
            service: 'prompter-api',
        })
    },
)

/*
 * REGISTER
 */

app.post(
    '/auth/register',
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

/*
 * LOGIN
 */

app.post(
    '/auth/login',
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

/*
 * REFRESH
 */

app.post(
    '/auth/refresh',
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

/*
 * LOGOUT
 */

app.post(
    '/auth/logout',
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

/*
 * GET CURRENT USER
 */

app.get(
    '/users/me',
    requireAuth,
    async (
        request: Request,
        response: Response,
    ) => {
        try {
            const userId =
                getUserId(request)

            const user =
                await userService.getById(
                    userId,
                )

            if (!user) {
                response.status(404).json({
                    error:
                        'User not found',
                })

                return
            }

            response.json({
                id: user.id,
                email: user.email,
                name: user.name,
                createdAt:
                user.createdAt,
                updatedAt:
                user.updatedAt,
            })
        } catch (error) {
            console.error(
                '[GET /users/me]',
                error,
            )

            response.status(401).json({
                error:
                    'Authentication failed',
            })
        }
    },
)

/*
 * UPDATE CURRENT USER
 */

app.patch(
    '/users/me',
    requireAuth,
    async (
        request: Request,
        response: Response,
    ) => {
        try {
            const userId =
                getUserId(request)

            const {
                email,
                name,
            } = request.body as {
                email?: unknown
                name?: unknown
            }

            if (
                email !== undefined &&
                typeof email !== 'string'
            ) {
                response.status(400).json({
                    error:
                        'Email must be a string',
                })

                return
            }

            if (
                name !== undefined &&
                typeof name !== 'string'
            ) {
                response.status(400).json({
                    error:
                        'Name must be a string',
                })

                return
            }

            const data: {
                email?: string
                name?: string
            } = {}

            if (
                typeof email === 'string'
            ) {
                data.email = email
            }

            if (
                typeof name === 'string'
            ) {
                data.name = name
            }

            const user =
                await userService.updateProfile(
                    userId,
                    data,
                )

            response.json({
                id: user.id,
                email: user.email,
                name: user.name,
                createdAt:
                user.createdAt,
                updatedAt:
                user.updatedAt,
            })
        } catch (error) {
            console.error(
                '[PATCH /users/me]',
                error,
            )

            const message =
                error instanceof Error
                    ? error.message
                    : 'Failed to update profile'

            response.status(400).json({
                error: message,
            })
        }
    },
)

/*
 * CHANGE PASSWORD
 */

app.post(
    '/users/me/password',
    requireAuth,
    async (
        request: Request,
        response: Response,
    ) => {
        try {
            const userId =
                getUserId(request)

            const {
                currentPassword,
                newPassword,
            } = request.body as {
                currentPassword?: unknown
                newPassword?: unknown
            }

            if (
                typeof currentPassword !== 'string' ||
                typeof newPassword !== 'string'
            ) {
                response.status(400).json({
                    error:
                        'Current password and new password are required',
                })

                return
            }

            await userService.changePassword(
                userId,
                currentPassword,
                newPassword,
            )

            response.json({
                success: true,
            })
        } catch (error) {
            console.error(
                '[POST /users/me/password]',
                error,
            )

            const message =
                error instanceof Error
                    ? error.message
                    : 'Failed to change password'

            response.status(400).json({
                error: message,
            })
        }
    },
)

/*
 * AGENT
 */

app.post(
    '/agent/chat',
    requireAuth,
    async (
        request: Request,
        response: Response,
    ) => {
        try {
            const body =
                request.body as AgentRequest

            if (
                typeof body.prompt !== 'string' ||
                body.prompt.trim().length === 0
            ) {
                response.status(400).json({
                    error:
                        'Prompt is required',
                })

                return
            }

            if (!body.context) {
                response.status(400).json({
                    error:
                        'Context is required',
                })

                return
            }

            const result =
                await agent.run(
                    body,
                    0,
                )

            response.json(result)
        } catch (error) {
            console.error(
                '[POST /agent/chat]',
                error,
            )

            response.status(500).json({
                error:
                    'Internal server error',
            })
        }
    },
)

/*
 * 404
 */

app.use(
    (
        _request: Request,
        response: Response,
    ) => {
        response.status(404).json({
            error:
                'Route not found',
        })
    },
)

/*
 * START SERVER
 */

app.listen(
    PORT,
    () => {
        console.log(
            `Prompter API running on http://localhost:${PORT}`,
        )
    },
)