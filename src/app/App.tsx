import { useState } from 'react'

import '../App.css'

import Sidebar from './components/Sidebar'

import MessengersPage from '../features/messaging/pages/MessengersPage'
import TelegramPage from '../features/messaging/pages/TelegramPage'
import StorePage from '../features/subscriptions/pages/StorePage'
import SettingsPage from '../features/settings/pages/SettingsPage'

import type { Page } from '../shared/types'
import type { TelegramAccount } from '../integrations/messengers/telegram/account'

function App() {
    const [page, setPage] =
        useState<Page>('messengers')

    const [telegramAccount, setTelegramAccount] =
        useState<TelegramAccount | null>(null)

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