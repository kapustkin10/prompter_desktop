import { useEffect, useState } from 'react'

import { apiFetch } from '../../../../src/app/components/api/apiClient.ts'

interface Profile {
    id: string
    email: string
    name: string
    bio: string | null
    hobbies: string | null
    avatarUrl: string | null
}

interface ProfilePageProps {
    onLogout: () => void
}

function ProfilePage({
                         onLogout,
                     }: ProfilePageProps) {
    const [profile, setProfile] =
        useState<Profile | null>(null)

    const [loading, setLoading] =
        useState(true)

    const [error, setError] =
        useState<string | null>(null)

    useEffect(() => {
        const loadProfile = async () => {


            try {
                const response =
                    await apiFetch('/users/me')

                if (response.status === 401) {
                    onLogout()
                    return
                }

                if (!response.ok) {
                    throw new Error(
                        'Не удалось загрузить профиль',
                    )
                }

                const data =
                    (await response.json()) as Profile

                setProfile(data)
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Произошла ошибка',
                )
            } finally {
                setLoading(false)
            }
        }

        void loadProfile()
    }, [onLogout])

    if (loading) {
        return (
            <div className="profile-page">
                <div className="profile-loading">
                    Загрузка профиля...
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="profile-page">
                <div className="profile-header">
                    <h1>Профиль</h1>
                    <p>
                        Не удалось загрузить данные
                    </p>
                </div>

                <div className="profile-card">
                    <div className="profile-error">
                        {error}
                    </div>

                    <div className="profile-actions">
                        <button
                            type="button"
                            onClick={onLogout}
                        >
                            Выйти
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    if (!profile) {
        return null
    }

    const avatarLetter =
        profile.name
            .trim()
            .charAt(0)
            .toUpperCase() || '?'

    return (
        <div className="profile-page">
            <div className="profile-header">
                <h1>Профиль</h1>
            </div>

            <div className="profile-card">
                <div className="profile-avatar">
                    {profile.avatarUrl ? (
                        <img
                            src={profile.avatarUrl}
                            alt={profile.name}
                        />
                    ) : (
                        avatarLetter
                    )}
                </div>

                <div className="profile-fields">
                    <label>
                        <span>Имя</span>

                        <input
                            type="text"
                            value={profile.name}
                            disabled
                        />
                    </label>

                    <label>
                        <span>Email</span>

                        <input
                            type="email"
                            value={profile.email}
                            disabled
                        />
                    </label>

                    <label>
                        <span>О себе</span>

                        <textarea
                            value={
                                profile.bio ?? ''
                            }
                            placeholder="Расскажите немного о себе"
                            disabled
                            rows={4}
                        />
                    </label>

                    <label>
                        <span>Интересы</span>

                        <textarea
                            value={
                                profile.hobbies ??
                                ''
                            }
                            placeholder="Ваши интересы"
                            disabled
                            rows={3}
                        />
                    </label>
                </div>

                <div className="profile-actions">
                    <button
                        type="button"
                        onClick={onLogout}
                    >
                        Выйти
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ProfilePage