import type { ReactNode } from 'react'
import type { Page } from '../../shared/types'

interface TelegramAccount {
    username?: string
    displayName: string
}

interface SidebarProps {
    page: Page
    onPageChange: (page: Page) => void
    telegramAccount?: TelegramAccount | null
}

interface SidebarItemProps {
    icon: ReactNode
    label: string
    active: boolean
    onClick: () => void
}

function MessengerIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M20.5 3.5 3.7 10.1c-1.15.45-1.14 1.1-.2 1.38l4.3 1.34 1.65 5.18c.2.55.1.77.67.77.45 0 .65-.2.9-.44l2.1-2.04 4.37 3.23c.8.44 1.38.21 1.58-.74l2.8-13.2c.3-1.15-.44-1.67-1.37-1.2ZM8.46 12.48l9.88-6.23c.47-.29.9-.13.55.18l-7.99 7.2-.31 3.38-2.13-4.53Z"
                fill="currentColor"
            />
        </svg>
    )
}

function StoreIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M4 9.5V20h16V9.5M3 9.5h18l-1.5-5h-15L3 9.5Zm6 0v2a3 3 0 0 0 6 0v-2M8 20v-5h8v5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

function SettingsIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
            />

            <path
                d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.55 2.55l-.1-.1a1.8 1.8 0 0 0-3.07 1.27v.18a1.8 1.8 0 0 1-3.6 0v-.18a1.8 1.8 0 0 0-3.07-1.27l-.1.1a1.8 1.8 0 1 1-2.55-2.55l.1-.1A1.8 1.8 0 0 0 3.3 11.9h-.18a1.8 1.8 0 0 1 0-3.6h.18a1.8 1.8 0 0 0 1.27-3.07l-.1-.1a1.8 1.8 0 1 1 2.55-2.55l.1.1a1.8 1.8 0 0 0 3.07-1.27v-.18a1.8 1.8 0 0 1 3.6 0v.18a1.8 1.8 0 0 0 3.07 1.27l.1-.1a1.8 1.8 0 0 1 2.55 2.55l-.1.1a1.8 1.8 0 0 0 1.27 3.07h.18a1.8 1.8 0 0 1 0 3.6h-.18A1.8 1.8 0 0 0 19.4 15Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

function ProfileIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle
                cx="12"
                cy="8"
                r="3.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
            />

            <path
                d="M5.5 20c.7-3.2 3-5 6.5-5s5.8 1.8 6.5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
            />
        </svg>
    )
}

function SidebarItem({
                         icon,
                         label,
                         active,
                         onClick,
                     }: SidebarItemProps) {
    return (
        <button
            type="button"
            className={`sidebar__item${
                active
                    ? ' sidebar__item--active'
                    : ''
            }`}
            onClick={onClick}
        >
            <span className="sidebar__item-icon">
                {icon}
            </span>

            <span className="sidebar__item-label">
                {label}
            </span>
        </button>
    )
}

function Sidebar({
                     page,
                     onPageChange,
                     telegramAccount,
                 }: SidebarProps) {
    console.log(
        '[SIDEBAR] telegramAccount:',
        telegramAccount,
    )

    const telegramName =
        telegramAccount?.username
            ? `@${telegramAccount.username}`
            : telegramAccount?.displayName

    return (
        <aside className="sidebar">
            <div className="sidebar__brand">
                <div className="sidebar__brand-mark">
                    P
                </div>

                <span className="sidebar__brand-name">
                    Prompter
                </span>
            </div>

            <nav className="sidebar__nav">
                <div className="sidebar__section">
                    <span className="sidebar__section-title">
                        Workspace
                    </span>

                    <SidebarItem
                        icon={<MessengerIcon />}
                        label="Мессенджеры"
                        active={
                            page === 'messengers' ||
                            page === 'telegram'
                        }
                        onClick={() =>
                            onPageChange(
                                'messengers',
                            )
                        }
                    />

                    {telegramName && (
                        <button
                            type="button"
                            className="sidebar__telegram-account"
                            onClick={() =>
                                onPageChange(
                                    'telegram',
                                )
                            }
                        >
                            <span className="sidebar__telegram-icon">
                                <MessengerIcon />
                            </span>

                            <span className="sidebar__telegram-info">
                                <span className="sidebar__telegram-title">
                                    Telegram
                                </span>

                                <span className="sidebar__telegram-name">
                                    {telegramName}
                                </span>
                            </span>
                        </button>
                    )}

                    <SidebarItem
                        icon={<StoreIcon />}
                        label="Магазин"
                        active={
                            page === 'store'
                        }
                        onClick={() =>
                            onPageChange('store')
                        }
                    />
                </div>

                <div className="sidebar__section">
                    <span className="sidebar__section-title">
                        Система
                    </span>

                    <SidebarItem
                        icon={<ProfileIcon />}
                        label="Профиль"
                        active={
                            page === 'profile'
                        }
                        onClick={() =>
                            onPageChange('profile')
                        }
                    />

                    <SidebarItem
                        icon={<SettingsIcon />}
                        label="Настройки"
                        active={
                            page === 'settings'
                        }
                        onClick={() =>
                            onPageChange('settings')
                        }
                    />
                </div>
            </nav>

            <div className="sidebar__footer">
                <div className="sidebar__status">
                    <span className="sidebar__status-dot" />

                    <div className="sidebar__status-content">
                        <span className="sidebar__status-title">
                            Prompter активен
                        </span>

                        <span className="sidebar__status-description">
                            Все системы работают
                        </span>
                    </div>
                </div>

                <span className="sidebar__version">
                    v0.1.0
                </span>
            </div>
        </aside>
    )
}

export default Sidebar