import {
    PrismaClient,
} from '../../src/generated/prisma/client'

import { PrismaPg } from '@prisma/adapter-pg'

import 'dotenv/config'

import pg from 'pg'

const { Pool } = pg

const pool = new Pool({
    connectionString:
    process.env.DATABASE_URL,
})

const adapter =
    new PrismaPg(pool)

export const prisma =
    new PrismaClient({
        adapter,
    })