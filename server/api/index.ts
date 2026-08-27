import 'dotenv/config'

import express, {
    type Request,
    type Response,
} from 'express'

import cors from 'cors'

import {
    Agent,
} from '../agent/Agent'

import {
    ContextManager,
} from '../agent/ContextManager'

import {
    ModelRouter,
} from '../agent/ModelRouter'

import {
    PromptBuilder,
} from '../agent/PromptBuilder'

import {
    ProvodModelProvider,
} from '../models/ProvodModelProvider'

import {
    PasswordService,
} from '../auth/PasswordService'

import {
    TokenService,
} from '../auth/TokenService'

import {
    SessionService,
} from '../auth/SessionService'

import {
    AuthService,
} from '../auth/AuthService'

import {
    UserService,
} from '../users/UserService'

import {
    UserRepository,
} from '../database/repositories/UserRepository'

import {
    SessionRepository,
} from '../database/repositories/SessionRepository'

import healthRouter from './routes/health'

import {
    createAuthRouter,
} from './routes/auth'

import {
    createProfileRouter,
} from './routes/profile'

import {
    createAgentRouter,
} from './routes/agent'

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
 * Routes
 */

app.use(
    healthRouter,
)

app.use(
    '/auth',
    createAuthRouter(
        authService,
    ),
)

app.use(
    '/users',
    createProfileRouter(
        userService,
    ),
)

app.use(
    '/agent',
    createAgentRouter(
        agent,
    ),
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