import {
    UserRepository,
} from '../database/repositories/UserRepository'

import {
    PasswordService,
} from '../auth/PasswordService'

export interface UpdateUserProfileInput {
    email?: string
    name?: string
}

export class UserService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordService: PasswordService,
    ) {}

    async register(
        email: string,
        password: string,
        name: string,
    ) {
        const normalizedEmail =
            email.trim().toLowerCase()

        const normalizedName =
            name.trim()

        if (!normalizedEmail) {
            throw new Error(
                'Email не может быть пустым',
            )
        }

        if (!normalizedName) {
            throw new Error(
                'Имя не может быть пустым',
            )
        }

        const existing =
            await this.userRepository.findByEmail(
                normalizedEmail,
            )

        if (existing) {
            throw new Error(
                'Пользователь с таким email уже существует',
            )
        }

        const passwordHash =
            await this.passwordService.hash(
                password,
            )

        return this.userRepository.create({
            email: normalizedEmail,
            password: passwordHash,
            name: normalizedName,
        })
    }

    async authenticate(
        email: string,
        password: string,
    ) {
        const normalizedEmail =
            email.trim().toLowerCase()

        console.log(
            '[AUTH] email:',
            normalizedEmail,
        )

        const user =
            await this.userRepository.findByEmail(
                normalizedEmail,
            )

        console.log(
            '[AUTH] user:',
            user
                ? {
                    id: user.id,
                    email: user.email,
                    hasPassword: Boolean(
                        user.password,
                    ),
                    passwordLength:
                    user.password?.length,
                }
                : null,
        )

        if (!user) {
            throw new Error(
                'Неверный email или пароль',
            )
        }

        if (!user.password) {
            throw new Error(
                'Для этого аккаунта не установлен пароль',
            )
        }

        const valid =
            await this.passwordService.compare(
                password,
                user.password,
            )

        console.log(
            '[AUTH] password valid:',
            valid,
        )

        if (!valid) {
            throw new Error(
                'Неверный email или пароль',
            )
        }

        return user
    }

    async findByEmail(
        email: string,
    ) {
        return this.userRepository.findByEmail(
            email.trim().toLowerCase(),
        )
    }

    async getById(
        userId: string,
    ) {
        return this.userRepository.findById(
            userId,
        )
    }

    async getProfile(
        userId: string,
    ) {
        return this.userRepository.findById(
            userId,
        )
    }

    async updateProfile(
        userId: string,
        data: UpdateUserProfileInput,
    ) {
        const updateData: {
            email?: string
            name?: string
        } = {}

        if (data.email !== undefined) {
            const email =
                data.email.trim().toLowerCase()

            if (!email) {
                throw new Error(
                    'Email не может быть пустым',
                )
            }

            const existing =
                await this.userRepository.findByEmail(
                    email,
                )

            if (
                existing &&
                existing.id !== userId
            ) {
                throw new Error(
                    'Пользователь с таким email уже существует',
                )
            }

            updateData.email = email
        }

        if (data.name !== undefined) {
            const name =
                data.name.trim()

            if (!name) {
                throw new Error(
                    'Имя не может быть пустым',
                )
            }

            updateData.name = name
        }

        return this.userRepository.updateProfile(
            userId,
            updateData,
        )
    }

    async changePassword(
        userId: string,
        currentPassword: string,
        newPassword: string,
    ) {
        const user =
            await this.userRepository.findById(
                userId,
            )

        if (!user) {
            throw new Error(
                'Пользователь не найден',
            )
        }

        if (!user.password) {
            throw new Error(
                'Для этого аккаунта не установлен пароль',
            )
        }

        const valid =
            await this.passwordService.compare(
                currentPassword,
                user.password,
            )

        if (!valid) {
            throw new Error(
                'Текущий пароль указан неверно',
            )
        }

        if (newPassword.length < 6) {
            throw new Error(
                'Новый пароль должен содержать минимум 6 символов',
            )
        }

        if (
            currentPassword ===
            newPassword
        ) {
            throw new Error(
                'Новый пароль должен отличаться от текущего',
            )
        }

        const passwordHash =
            await this.passwordService.hash(
                newPassword,
            )

        return this.userRepository.updatePassword(
            userId,
            passwordHash,
        )
    }
}