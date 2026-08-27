import {
    Router,
    type Request,
    type Response,
} from 'express'

import type {
    AgentRequest,
} from '../../../src/shared/types/agent'

import {
    Agent,
} from '../../agent/Agent'

import {
    requireAuth,
} from '../middleware/auth'

export function createAgentRouter(
    agent: Agent,
) {
    const router = Router()

    router.post(
        '/chat',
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

    return router
}