import { useState } from 'react'

import AuthScreen from './components/auth/AuthScreen'

import '../App.css'

import Sidebar from './components/Sidebar'

import MessengersPage from '../features/messaging/pages/MessengersPage'
import TelegramPage from '../features/messaging/pages/TelegramPage'
import StorePage from '../features/subscriptions/pages/StorePage'
import SettingsPage from '../features/settings/pages/SettingsPage'
import ProfilePage from '../features/profile/pages/ProfilePage'

import type { Page } from '../shared/types'
import type { TelegramAccount } from '../integrations/messengers/telegram/account'

function App() {
    const [authenticated, setAuthenticated] =
        useState(() =>
            Boolean(
                localStorage.getItem(
                    'prompter-access-token',
                ),
            ),
        )

    const [page, setPage] =
        useState<Page>('messengers')

    const [
        telegramAccount,
        setTelegramAccount,
    ] = useState<TelegramAccount | null>(null)

    const handleLogout = () => {
        localStorage.removeItem(
            'prompter-access-token',
        )

        localStorage.removeItem(
            'prompter-refresh-token',
        )

        setAuthenticated(false)
        setPage('messengers')
    }

    if (!authenticated) {
        return (
            <AuthScreen
                onSuccess={() =>
                    setAuthenticated(true)
                }
            />
        )
    }

    return (
        <div className="app">
            <Sidebar
                page={page}
                onPageChange={setPage}
                telegramAccount={telegramAccount}
            />

            <main className="content">
                {page === 'messengers' && (
                    <MessengersPage
                        onTelegramConnect={() =>
                            setPage('telegram')
                        }
                    />
                )}

                {page === 'telegram' && (
                    <TelegramPage
                        onAccountChange={
                            setTelegramAccount
                        }
                    />
                )}

                {page === 'store' && (
                    <StorePage />
                )}

                {page === 'settings' && (
                    <SettingsPage />
                )}

                {page === 'profile' && (
                    <ProfilePage
                        onLogout={handleLogout}
                    />
                )}
            </main>
        </div>
    )
}

export default App