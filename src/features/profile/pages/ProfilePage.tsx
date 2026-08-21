import { useEffect, useState } from 'react'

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
            const token =
                localStorage.getItem(
                    'prompter-access-token',
                )

            if (!token) {
                onLogout()
                return
            }

            try {
                const response = await fetch(
                    'http://localhost:3000/users/me',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    },
                )

                if (
                    response.status === 401
                ) {
                    onLogout()
                    return
                }

                if (!response.ok) {
                    throw new Error(
                        'Не удалось загрузить профиль',
                    )
                }

                const data =
                    await response.json()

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
                Загрузка профиля...
            </div>
        )
    }

    if (error) {
        return (
            <div className="profile-page">
                <p>{error}</p>

                <button
                    type="button"
                    onClick={onLogout}
                >
                    Выйти
                </button>
            </div>
        )
    }

    if (!profile) {
        return null
    }

    return (
        <div className="profile-page">
            <h1>Профиль</h1>

            <div>
                <strong>
                    {profile.name}
                </strong>

                <p>{profile.email}</p>

                {profile.bio && (
                    <p>{profile.bio}</p>
                )}

                {profile.hobbies && (
                    <p>
                        {profile.hobbies}
                    </p>
                )}
            </div>

            <button
                type="button"
                onClick={onLogout}
            >
                Выйти
            </button>
        </div>
    )
}

export default ProfilePage