import { useEffect, useState } from 'react'

interface Profile {
    avatarUrl: string | null
    bio: string | null
    hobbies: string | null
}

interface User {
    id: string
    email: string
    name: string
    profile: Profile | null
}

const API_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000'

function ProfilePage() {
    const [user, setUser] =
        useState<User | null>(null)

    const [name, setName] =
        useState('')

    const [bio, setBio] =
        useState('')

    const [hobbies, setHobbies] =
        useState('')

    const [loading, setLoading] =
        useState(true)

    const [saving, setSaving] =
        useState(false)

    const [error, setError] =
        useState('')

    const [saved, setSaved] =
        useState(false)

    useEffect(() => {
        loadProfile()
    }, [])

    async function loadProfile() {
        try {
            setLoading(true)
            setError('')

            const token =
                localStorage.getItem(
                    'prompter-access-token',
                )

            if (!token) {
                throw new Error(
                    'Вы не авторизованы',
                )
            }

            const response =
                await fetch(
                    `${API_URL}/users/me`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    },
                )

            const text =
                await response.text()

            let data: User | { error?: string }

            try {
                data = JSON.parse(text)
            } catch {
                throw new Error(
                    `Backend вернул не JSON (${response.status})`,
                )
            }

            if (!response.ok) {
                throw new Error(
                    'error' in data &&
                    data.error
                        ? data.error
                        : 'Не удалось загрузить профиль',
                )
            }

            if ('id' in data) {
                setUser(data)

                setName(data.name)

                setBio(
                    data.profile?.bio ??
                    '',
                )

                setHobbies(
                    data.profile?.hobbies ??
                    '',
                )
            }
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Ошибка загрузки профиля',
            )
        } finally {
            setLoading(false)
        }
    }

    async function saveProfile() {
        try {
            setSaving(true)
            setSaved(false)
            setError('')

            const token =
                localStorage.getItem(
                    'prompter-access-token',
                )

            if (!token) {
                throw new Error(
                    'Вы не авторизованы',
                )
            }

            const response =
                await fetch(
                    `${API_URL}/users/me`,
                    {
                        method: 'PATCH',
                        headers: {
                            'Content-Type':
                                'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            name:
                                name.trim(),
                            bio:
                                bio.trim() ||
                                null,
                            hobbies:
                                hobbies.trim() ||
                                null,
                        }),
                    },
                )

            const text =
                await response.text()

            let data:
                | User
                | {
                error?: string
            }

            try {
                data = JSON.parse(text)
            } catch {
                throw new Error(
                    `Backend вернул не JSON (${response.status})`,
                )
            }

            if (!response.ok) {
                throw new Error(
                    'error' in data &&
                    data.error
                        ? data.error
                        : 'Не удалось сохранить профиль',
                )
            }

            if ('id' in data) {
                setUser(data)

                setName(data.name)

                setBio(
                    data.profile?.bio ??
                    '',
                )

                setHobbies(
                    data.profile?.hobbies ??
                    '',
                )
            }

            setSaved(true)
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Ошибка сохранения',
            )
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="profile-page">
                <div className="profile-card">
                    Загрузка профиля...
                </div>
            </div>
        )
    }

    if (error && !user) {
        return (
            <div className="profile-page">
                <div className="profile-card">
                    <div className="profile-error">
                        {error}
                    </div>

                    <button
                        type="button"
                        onClick={
                            loadProfile
                        }
                    >
                        Повторить
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="profile-page">
            <div className="profile-header">
                <div>
                    <h1>Профиль</h1>

                    <p>
                        Управляйте информацией
                        о себе
                    </p>
                </div>
            </div>

            <div className="profile-card">
                <div className="profile-avatar">
                    {name
                        .charAt(0)
                        .toUpperCase()}
                </div>

                <div className="profile-fields">
                    <label>
                        <span>Имя</span>

                        <input
                            type="text"
                            value={name}
                            onChange={(
                                event,
                            ) =>
                                setName(
                                    event
                                        .target
                                        .value,
                                )
                            }
                            placeholder="Ваше имя"
                        />
                    </label>

                    <label>
                        <span>Email</span>

                        <input
                            type="email"
                            value={
                                user?.email ??
                                ''
                            }
                            disabled
                        />
                    </label>

                    <label>
                        <span>
                            О себе
                        </span>

                        <textarea
                            value={bio}
                            onChange={(
                                event,
                            ) =>
                                setBio(
                                    event
                                        .target
                                        .value,
                                )
                            }
                            placeholder="Расскажите немного о себе"
                            rows={4}
                        />
                    </label>

                    <label>
                        <span>
                            Хобби
                        </span>

                        <input
                            type="text"
                            value={hobbies}
                            onChange={(
                                event,
                            ) =>
                                setHobbies(
                                    event
                                        .target
                                        .value,
                                )
                            }
                            placeholder="Например: спорт, музыка, программирование"
                        />
                    </label>
                </div>

                {error && (
                    <div className="profile-error">
                        {error}
                    </div>
                )}

                <div className="profile-actions">
                    <button
                        type="button"
                        onClick={
                            saveProfile
                        }
                        disabled={
                            saving
                        }
                    >
                        {saving
                            ? 'Сохранение...'
                            : 'Сохранить'}
                    </button>

                    {saved && (
                        <span className="profile-saved">
                            Сохранено
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ProfilePage