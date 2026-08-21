import { prisma } from '../prisma'

interface CreateUserInput {
    email: string
    password: string
    name: string
}

interface UpdateUserProfileInput {
    email?: string
    name?: string
}

export class UserRepository {
    async findByEmail(
        email: string,
    ) {
        return prisma.user.findUnique({
            where: {
                email,
            },
        })
    }

    async findById(
        id: string,
    ) {
        return prisma.user.findUnique({
            where: {
                id,
            },
            include: {
                profile: true,
            },
        })
    }

    async create(
        data: CreateUserInput,
    ) {
        return prisma.user.create({
            data: {
                email: data.email,
                password: data.password,
                name: data.name,

                profile: {
                    create: {},
                },
            },

            include: {
                profile: true,
            },
        })
    }

    async updateProfile(
        userId: string,
        data: UpdateUserProfileInput,
    ) {
        return prisma.user.update({
            where: {
                id: userId,
            },

            data: {
                ...(data.email !== undefined
                    ? {
                        email: data.email,
                    }
                    : {}),

                ...(data.name !== undefined
                    ? {
                        name: data.name,
                    }
                    : {}),
            },

            include: {
                profile: true,
            },
        })
    }

    async updatePassword(
        userId: string,
        passwordHash: string,
    ) {
        return prisma.user.update({
            where: {
                id: userId,
            },

            data: {
                password: passwordHash,
            },

            include: {
                profile: true,
            },
        })
    }
}