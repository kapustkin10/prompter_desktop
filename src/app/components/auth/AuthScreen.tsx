import { useState } from 'react'

import LoginScreen from './LoginScreen'
import RegisterScreen from './RegisterScreen'

type AuthMode = 'login' | 'register'

interface AuthScreenProps {
    onSuccess: () => void
}

export default function AuthScreen({
                                       onSuccess,
                                   }: AuthScreenProps) {
    const [mode, setMode] =
        useState<AuthMode>('login')

    return (
        <div className="auth-screen">
            <div className="auth-card">
                {mode === 'login' ? (
                    <LoginScreen
                        onSuccess={onSuccess}
                        onRegister={() =>
                            setMode('register')
                        }
                    />
                ) : (
                    <RegisterScreen
                        onSuccess={onSuccess}
                        onLogin={() =>
                            setMode('login')
                        }
                    />
                )}
            </div>
        </div>
    )
}