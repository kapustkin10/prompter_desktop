import { useState } from 'react'

import './TokenScreen.css'

interface TokenScreenProps {
    onSuccess: () => void
}

const VALID_TOKEN = '123'

function TokenScreen({
                         onSuccess,
                     }: TokenScreenProps) {
    const [token, setToken] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = () => {
        const value = token.trim()

        if (!value) {
            setError('Введите токен')
            return
        }

        if (value !== VALID_TOKEN) {
            setError('Неверный токен')
            return
        }

        localStorage.setItem(
            'prompter-access-token',
            value,
        )

        setError('')
        onSuccess()
    }

    return (
        <div className="token-screen">
            <div className="token-screen__card">
                <h1>Prompter</h1>

                <p>
                    Введите токен для продолжения
                </p>

                <input
                    type="text"
                    value={token}
                    onChange={(event) => {
                        setToken(event.target.value)
                        setError('')
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            handleSubmit()
                        }
                    }}
                    placeholder="Введите токен"
                    autoFocus
                />

                {error && (
                    <div className="token-screen__error">
                        {error}
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleSubmit}
                >
                    Продолжить
                </button>
            </div>
        </div>
    )
}

export default TokenScreen