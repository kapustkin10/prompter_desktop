import {
    randomBytes,
    scrypt as scryptCallback,
    timingSafeEqual,
} from 'node:crypto'

import { promisify } from 'node:util'

const scrypt =
    promisify(scryptCallback)

export class PasswordService {
    async hash(
        password: string,
    ): Promise<string> {
        const salt =
            randomBytes(16).toString('hex')

        const derivedKey =
            (await scrypt(
                password,
                salt,
                64,
            )) as Buffer

        return `${salt}:${derivedKey.toString('hex')}`
    }

    async compare(
        password: string,
        passwordHash: string,
    ): Promise<boolean> {
        const [
            salt,
            storedHash,
        ] = passwordHash.split(':')

        if (
            !salt ||
            !storedHash
        ) {
            return false
        }

        const derivedKey =
            (await scrypt(
                password,
                salt,
                64,
            )) as Buffer

        const storedKey =
            Buffer.from(
                storedHash,
                'hex',
            )

        if (
            derivedKey.length !==
            storedKey.length
        ) {
            return false
        }

        return timingSafeEqual(
            derivedKey,
            storedKey,
        )
    }
}