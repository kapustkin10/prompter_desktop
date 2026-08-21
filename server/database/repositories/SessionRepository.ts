import { prisma } from '../prisma'

export interface CreateSessionData {
    userId: string
    refreshTokenHash: string
    expiresAt: Date
}

export class SessionRepository {
    async create(
        data: CreateSessionData,
    ) {
        return prisma.session.create({
            data: {
                userId:
                data.userId,

                refreshTokenHash:
                data.refreshTokenHash,

                expiresAt:
                data.expiresAt,
            },
        })
    }

    async findById(
        id: string,
    ) {
        return prisma.session.findUnique({
            where: {
                id,
            },
        })
    }

    async updateRefreshTokenHash(
        id: string,
        refreshTokenHash: string,
    ) {
        return prisma.session.update({
            where: {
                id,
            },

            data: {
                refreshTokenHash,
            },
        })
    }

    async revoke(
        id: string,
    ) {
        return prisma.session.update({
            where: {
                id,
            },

            data: {
                revokedAt:
                    new Date(),
            },
        })
    }

    async revokeAllForUser(
        userId: string,
    ) {
        return prisma.session.updateMany({
            where: {
                userId,
                revokedAt: null,
            },

            data: {
                revokedAt:
                    new Date(),
            },
        })
    }

    async deleteExpired() {
        return prisma.session.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        })
    }
}