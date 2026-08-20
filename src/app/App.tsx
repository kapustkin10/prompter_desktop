import { useState } from 'react'
import TokenScreen from './components/auth/TokenScreen'

import '../App.css'

import Sidebar from './components/Sidebar'

import MessengersPage from '../features/messaging/pages/MessengersPage'
import TelegramPage from '../features/messaging/pages/TelegramPage'
import StorePage from '../features/subscriptions/pages/StorePage'
import SettingsPage from '../features/settings/pages/SettingsPage'

import type { Page } from '../shared/types'
import type { TelegramAccount } from '../integrations/messengers/telegram/account'

const VALID_TOKEN = '123'

function App() {
    const [authenticated, setAuthenticated] =
        useState(
            () =>
                localStorage.getItem(
                    'prompter-token',
                ) === VALID_TOKEN,
        )

    const [page, setPage] =
        useState<Page>('messengers')

    const [telegramAccount, setTelegramAccount] =
        useState<TelegramAccount | null>(null)

    if (!authenticated) {
        return (
            <TokenScreen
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
            </main>
        </div>
    )
}

export default App