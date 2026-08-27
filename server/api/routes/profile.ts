import {
    Router,
    type Request,
    type Response,
} from 'express'

import {
    UserService,
} from '../../users/UserService'

import {
    requireAuth,
    type AuthenticatedRequest,
} from '../middleware/auth'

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

export function createProfileRouter(
    userService: UserService,
) {
    const router = Router()

    router.get(
        '/me',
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

    router.patch(
        '/me',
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

    router.post(
        '/me/password',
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

    return router
}