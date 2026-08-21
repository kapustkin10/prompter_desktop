import { useState } from 'react'

interface RegisterScreenProps {
    onSuccess: () => void
    onLogin: () => void
}

interface AuthResponse {
    accessToken: string
    refreshToken: string
}

const API_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000'

export default function RegisterScreen({
                                           onSuccess,
                                           onLogin,
                                       }: RegisterScreenProps) {
    const [name, setName] =
        useState('')

    const [email, setEmail] =
        useState('')

    const [password, setPassword] =
        useState('')

    const [passwordRepeat, setPasswordRepeat] =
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

        if (!name.trim()) {
            setError('Введите имя')
            return
        }

        if (!email.trim()) {
            setError('Введите email')
            return
        }

        if (!password) {
            setError('Введите пароль')
            return
        }

        if (password.length < 6) {
            setError(
                'Пароль должен содержать минимум 6 символов',
            )
            return
        }

        if (password !== passwordRepeat) {
            setError(
                'Пароли не совпадают',
            )
            return
        }

        try {
            setLoading(true)

            const response = await fetch(
                `${API_URL}/auth/register`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type':
                            'application/json',
                    },
                    body: JSON.stringify({
                        name: name.trim(),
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
                        : 'Ошибка регистрации',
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
                Создайте аккаунт
            </p>

            <form onSubmit={submit}>
                <input
                    type="text"
                    placeholder="Имя"
                    value={name}
                    onChange={(event) =>
                        setName(
                            event.target.value,
                        )
                    }
                    disabled={loading}
                />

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

                <input
                    type="password"
                    placeholder="Повторите пароль"
                    value={passwordRepeat}
                    onChange={(event) =>
                        setPasswordRepeat(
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
                        ? 'Регистрация...'
                        : 'Зарегистрироваться'}
                </button>
            </form>

            <button
                type="button"
                className="auth-switch"
                onClick={onLogin}
                disabled={loading}
            >
                Уже есть аккаунт?
                {' '}
                Войти
            </button>
        </>
    )
}