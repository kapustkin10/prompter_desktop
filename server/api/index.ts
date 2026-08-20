import express from 'express'
import cors from 'cors'

import type { AgentRequest } from '../../src/shared/types/agent'

import { Agent } from '../agent/Agent'
import { ContextManager } from '../agent/ContextManager'
import { ModelRouter } from '../agent/ModelRouter'
import { PromptBuilder } from '../agent/PromptBuilder'

import { ProvodModelProvider } from '../models/ProvodModelProvider'

import { TokenService } from '../auth/TokenService'
import { QuotaService } from '../auth/QuotaService'

const app = express()

const PORT = 3000

app.use(cors())
app.use(express.json())

import 'dotenv/config'

const tokenService =
    new TokenService()

const quotaService =
    new QuotaService(tokenService)

const contextManager =
    new ContextManager()

const promptBuilder =
    new PromptBuilder()

const modelProvider =
    new ProvodModelProvider()

const modelRouter =
    new ModelRouter(modelProvider)

const agent =
    new Agent(
        contextManager,
        promptBuilder,
        modelRouter,
    )


app.get(
    '/health',
    (_request, response) => {
        response.json({
            status: 'ok',
            service: 'prompter-api',
        })
    },
)


app.post(
    '/auth/token',
    (_request, response) => {
        const token =
            tokenService.createToken()

        response.json(token)
    },
)


app.post(
    '/agent/chat',
    async (
        request,
        response,
    ) => {
        try {
            const authHeader =
                request.headers.authorization

            if (!authHeader) {
                response.status(401).json({
                    error: 'Token required',
                })

                return
            }

            const token =
                authHeader.startsWith('Bearer ')
                    ? authHeader.slice(7)
                    : authHeader

            const record =
                tokenService.getToken(token)

            if (!record) {
                response.status(401).json({
                    error: 'Invalid token',
                })

                return
            }

            if (
                !quotaService.check(token)
            ) {
                response.status(429).json({
                    error:
                        'Free request limit reached',
                })

                return
            }

            const body =
                request.body as AgentRequest

            if (
                !body.prompt ||
                typeof body.prompt !== 'string'
            ) {
                response.status(400).json({
                    error: 'Prompt is required',
                })

                return
            }

            if (!body.context) {
                response.status(400).json({
                    error: 'Context is required',
                })

                return
            }

            const quota =
                quotaService.consume(token)

            if (!quota) {
                response.status(401).json({
                    error: 'Invalid token',
                })

                return
            }

            const result =
                await agent.run(
                    body,
                    quota.remainingRequests +
                    1,
                )

            response.json(result)
        } catch (error) {
            console.error(
                '[Agent]',
                error,
            )

            response.status(500).json({
                error:
                    'Internal server error',
            })
        }
    },
)


app.listen(
    PORT,
    () => {
        console.log(
            `Prompter API: http://localhost:${PORT}`,
        )
    },
)