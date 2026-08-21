import { useState } from 'react'

interface LoginScreenProps {
    onSuccess: () => void
    onRegister: () => void
}

interface AuthResponse {
    accessToken: string
    refreshToken: string
}

const API_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000'

export default function LoginScreen({
                                        onSuccess,
                                        onRegister,
                                    }: LoginScreenProps) {
    const [email, setEmail] =
        useState('')

    const [password, setPassword] =
        useState('')

    const [loading, setLoading] =
        useState(false)

    const [error, setError] =
        useState('')

    async function submit(
        event: React.FormEvent,
    ) {
        event.preventDefault()
        setError('')

        if (!email.trim()) {
            setError('Введите email')
            return
        }

        if (!password) {
            setError('Введите пароль')
            return
        }

        try {
            setLoading(true)

            const response = await fetch(
                `${API_URL}/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type':
                            'application/json',
                    },
                    body: JSON.stringify({
                        email: email
                            .trim()
                            .toLowerCase(),
                        password,
                    }),
                },
            )

            const data =
                (await response.json()) as
                    | AuthResponse
                    | { error?: string }

            if (!response.ok) {
                throw new Error(
                    'error' in data &&
                    data.error
                        ? data.error
                        : 'Ошибка входа',
                )
            }

            if (
                !(
                    'accessToken' in data &&
                    'refreshToken' in data
                )
            ) {
                throw new Error(
                    'Backend не вернул токены',
                )
            }

            localStorage.setItem(
                'prompter-access-token',
                data.accessToken,
            )

            localStorage.setItem(
                'prompter-refresh-token',
                data.refreshToken,
            )

            onSuccess()
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Неизвестная ошибка',
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <h1>Prompter</h1>

            <p>
                Войдите в аккаунт
            </p>

            <form onSubmit={submit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(event) =>
                        setEmail(
                            event.target.value,
                        )
                    }
                    disabled={loading}
                />

                <input
                    type="password"
                    placeholder="Пароль"
                    value={password}
                    onChange={(event) =>
                        setPassword(
                            event.target.value,
                        )
                    }
                    disabled={loading}
                />

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? 'Вход...'
                        : 'Войти'}
                </button>
            </form>

            <button
                type="button"
                className="auth-switch"
                onClick={onRegister}
                disabled={loading}
            >
                Нет аккаунта?
                {' '}
                Зарегистрироваться
            </button>
        </>
    )
}