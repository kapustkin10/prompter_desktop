import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react'

import type {
    TelegramHistoryResult,
} from '../../../integrations/messengers/telegram/types'

import {
    parseTelegramHistory,
} from '../../../integrations/messengers/telegram'

import {
    inspectTelegramVoices,
} from '../../../integrations/messengers/telegram/voiceParser'

import {
    downloadTelegramVoice,
} from '../../../integrations/messengers/telegram/voiceDownloader'

import {
    getTelegramAccount,
} from '../../../integrations/messengers/telegram/account'

import type {
    TelegramAccount,
} from '../../../integrations/messengers/telegram/account'

import AgentPanel from '../../../app/components/agent/AgentPanel'

import type {
    AgentContext,
    ChatMessage,
} from '../../../shared/types/agent'

import '../../../styles/css/telegram.css'

interface TelegramPageProps {
    onAccountChange: (
        account: TelegramAccount | null,
    ) => void
}

interface VoiceResult {
    id: string
    duration: number
    success: boolean
    error?: string
}

export default function TelegramPage({
                                         onAccountChange,
                                     }: TelegramPageProps) {
    const webviewRef =
        useRef<Electron.WebviewTag | null>(
            null,
        )

    const [history, setHistory] =
        useState<TelegramHistoryResult | null>(
            null,
        )

    const [voices, setVoices] =
        useState<
            Awaited<
                ReturnType<
                    typeof inspectTelegramVoices
                >
            >
        >([])

    const [voiceResults, setVoiceResults] =
        useState<VoiceResult[]>([])

    const [telegramAccount, setTelegramAccount] =
        useState<TelegramAccount | null>(
            null,
        )

    const [dumping, setDumping] =
        useState(false)

    const [error, setError] =
        useState<string | null>(null)

    /*
     * ==========================================
     * TELEGRAM WEBVIEW
     * ==========================================
     *
     * ВАЖНО:
     * Не вызываем getURL(), executeJavaScript()
     * или другие методы webview до dom-ready.
     */

    useEffect(() => {
        const webview =
            webviewRef.current

        if (!webview) {
            return
        }

        const handleDomReady = () => {
            console.log(
                '[TELEGRAM] dom-ready',
            )

            void webview.executeJavaScript(`
                (() => {
                    if (
                        window.__prompterExternalLinksInstalled
                    ) {
                        return
                    }

                    window.__prompterExternalLinksInstalled =
                        true

                    document.addEventListener(
                        'click',
                        (event) => {
                            const target =
                                event.target

                            if (
                                !(target instanceof Element)
                            ) {
                                return
                            }

                            const link =
                                target.closest('a')

                            if (!link) {
                                return
                            }

                            const url =
                                link.href

                            console.log(
                                '[PROMPTER] LINK:',
                                url,
                            )

                            if (
                                !url ||
                                !/^https?:\\\\/\\\\//i.test(
                                    url,
                                )
                            ) {
                                return
                            }

                            if (
                                url.startsWith(
                                    'https://web.telegram.org',
                                )
                            ) {
                                return
                            }

                            event.preventDefault()
                            event.stopPropagation()
                            event.stopImmediatePropagation()

                            console.log(
                                '[PROMPTER] EXTERNAL LINK:',
                                url,
                            )
                        },
                        true,
                    )
                })()
            `)
        }

        webview.addEventListener(
            'dom-ready',
            handleDomReady,
        )

        return () => {
            webview.removeEventListener(
                'dom-ready',
                handleDomReady,
            )
        }
    }, [])

    /*
     * ==========================================
     * TELEGRAM ACCOUNT
     * ==========================================
     */

    const loadTelegramAccount =
        useCallback(async () => {
            const webview =
                webviewRef.current

            if (!webview) {
                return
            }

            try {
                const account =
                    await getTelegramAccount(
                        webview,
                    )

                setTelegramAccount(
                    account,
                )

                onAccountChange(
                    account,
                )

                console.log(
                    '========== TELEGRAM ACCOUNT ==========',
                )

                console.log(
                    'Account:',
                    account,
                )

                console.log(
                    '======================================',
                )
            } catch (accountError) {
                console.error(
                    '[TELEGRAM ACCOUNT]',
                    accountError,
                )
            }
        }, [
            onAccountChange,
        ])


    /*
     * ==========================================
     * CLEAR
     * ==========================================
     */

    const clearMessages =
        useCallback(() => {
            setHistory(null)
            setVoices([])
            setVoiceResults([])
            setError(null)
        }, [])

    /*
     * ==========================================
     * PARSE TELEGRAM
     * ==========================================
     */

    const handleParse =
        useCallback(async () => {
            const webview =
                webviewRef.current

            if (!webview) {
                setError(
                    'Telegram WebView не найден',
                )

                return
            }

            setHistory(null)
            setVoices([])
            setVoiceResults([])
            setError(null)
            setDumping(true)

            try {
                /*
                 * ACCOUNT
                 */

                await loadTelegramAccount()

                /*
                 * HISTORY
                 */

                const result =
                    await parseTelegramHistory(
                        webview,
                        20,
                    )

                console.log(
                    '========== TELEGRAM CHAT ==========',
                )

                console.log(
                    'Messages:',
                    result.messages.length,
                )

                console.log(
                    '===================================',
                )

                /*
                 * VOICES
                 */

                const parsedVoices =
                    await inspectTelegramVoices(
                        webview,
                        result.messages,
                    )

                console.log(
                    '========== TELEGRAM VOICES ==========',
                )

                console.log(
                    'Найдено voice:',
                    parsedVoices.length,
                )

                console.log(
                    '======================================',
                )

                setVoices(
                    parsedVoices,
                )

                /*
                 * DOWNLOAD VOICES
                 */

                const results: VoiceResult[] =
                    []

                for (
                    const voice of parsedVoices
                    ) {
                    console.log(
                        '========== VOICE DOWNLOAD ==========',
                    )

                    console.log(
                        'ID:',
                        voice.id,
                    )

                    try {
                        const downloaded =
                            await downloadTelegramVoice(
                                webview,
                                voice.id,
                            )

                        console.log(
                            'Success:',
                            downloaded.success,
                        )

                        console.log(
                            'Duration:',
                            downloaded.duration,
                        )

                        console.log(
                            'Mime:',
                            downloaded.mimeType,
                        )

                        console.log(
                            'Size:',
                            downloaded.size,
                        )

                        console.log(
                            '====================================',
                        )

                        results.push({
                            id: voice.id,

                            duration:
                                downloaded.duration ||
                                voice.duration ||
                                0,

                            success:
                            downloaded.success,

                            error:
                            downloaded.error,
                        })
                    } catch (
                        voiceError
                        ) {
                        const message =
                            voiceError instanceof
                            Error
                                ? voiceError.message
                                : String(
                                    voiceError,
                                )

                        console.error(
                            '[VOICE DOWNLOAD]',
                            voice.id,
                            message,
                        )

                        results.push({
                            id: voice.id,

                            duration:
                                voice.duration ||
                                0,

                            success: false,

                            error: message,
                        })
                    }
                }

                setVoiceResults(
                    results,
                )

                /*
                 * SAVE HISTORY
                 */

                setHistory(
                    result,
                )
            } catch (
                caughtError
                ) {
                console.error(
                    'Не удалось распарсить Telegram:',
                    caughtError,
                )

                setError(
                    caughtError instanceof
                    Error
                        ? caughtError.message
                        : String(
                            caughtError,
                        ),
                )
            } finally {
                setDumping(false)
            }
        }, [
            loadTelegramAccount,
        ])

    /*
     * ==========================================
     * JSON
     * ==========================================
     */

    const json =
        history
            ? JSON.stringify(
                history,
                null,
                2,
            )
            : ''

    /*
     * ==========================================
     * ACCOUNT NAME
     * ==========================================
     */

    const accountName =
        telegramAccount
            ? telegramAccount.username
                ? `@${telegramAccount.username}`
                : telegramAccount.displayName
            : null

    /*
     * ==========================================
     * AGENT CONTEXT
     * ==========================================
     */

    const agentContext: AgentContext = {
        messenger: 'telegram',

        chat: {
            id:
                telegramAccount?.id?.toString() ??
                'telegram-chat',

            title: 'Telegram',
        },

        messages:
            history?.messages
                .slice(-20)
                .map(
                    (
                        message,
                    ): ChatMessage => ({
                        role: message.outgoing
                            ? 'user'
                            : 'assistant',

                        text:
                            message.text || '',

                        timestamp:
                        message.timestamp,
                    }),
                )
                .filter(
                    (message) =>
                        message.text.trim().length > 0,
                ) ?? [],
    }

    /*
     * ==========================================
     * RENDER
     * ==========================================
     */

    return (
        <div className="telegram-page">
            <div className="telegram-page__content">
                <div className="telegram-page__web">
                    <webview
                        ref={webviewRef}
                        className="telegram-page__browser"
                        src="https://web.telegram.org/k/"
                        partition="persist:telegram"
                    />
                </div>

                <div className="telegram-page__right">
                    <aside className="telegram-page__panel">
                        <div className="telegram-page__panel-header">
                            <div>
                                <div className="telegram-page__panel-title">
                                    Telegram
                                </div>

                                {accountName && (
                                    <div className="telegram-page__account">
                                        {accountName}
                                    </div>
                                )}
                            </div>

                            <div className="telegram-page__panel-actions">
                                <button
                                    type="button"
                                    className="telegram-page__button telegram-page__button--secondary"
                                    onClick={
                                        clearMessages
                                    }
                                    disabled={
                                        dumping ||
                                        (
                                            !history &&
                                            voiceResults.length === 0
                                        )
                                    }
                                >
                                    Очистить
                                </button>

                                <button
                                    type="button"
                                    className="telegram-page__button"
                                    onClick={
                                        handleParse
                                    }
                                    disabled={
                                        dumping
                                    }
                                >
                                    {dumping
                                        ? 'Парсинг...'
                                        : 'Получить 20 сообщений'}
                                </button>
                            </div>
                        </div>

                        <div className="telegram-page__panel-body">
                            {error && (
                                <div className="telegram-page__error">
                                    {error}
                                </div>
                            )}

                            {voiceResults.length > 0 && (
                                <div className="telegram-page__voices">
                                    <div className="telegram-page__voices-title">
                                        Голосовые
                                    </div>

                                    {voiceResults.map(
                                        (
                                            voice,
                                        ) => (
                                            <div
                                                key={
                                                    voice.id
                                                }
                                                className="telegram-page__voice"
                                            >
                                                <div className="telegram-page__voice-meta">
                                                    <span>
                                                        🎙
                                                    </span>

                                                    <span>
                                                        {
                                                            voice.id
                                                        }
                                                    </span>

                                                    {voice.duration >
                                                        0 && (
                                                            <span>
                                                            {voice.duration.toFixed(
                                                                2,
                                                            )}
                                                                с
                                                        </span>
                                                        )}
                                                </div>

                                                {voice.success ? (
                                                    <div className="telegram-page__voice-status">
                                                        Загружено в память
                                                    </div>
                                                ) : (
                                                    <div className="telegram-page__voice-error">
                                                        {
                                                            voice.error
                                                        }
                                                    </div>
                                                )}
                                            </div>
                                        ),
                                    )}
                                </div>
                            )}

                            {!history &&
                                !error && (
                                    <div className="telegram-page__empty">
                                        <div className="telegram-page__empty-title">
                                            Сообщения не распарсены
                                        </div>

                                        <div className="telegram-page__empty-text">
                                            Нажми «Получить 20 сообщений»
                                        </div>
                                    </div>
                                )}

                            {history && (
                                <div className="telegram-page__result">
                                    <div className="telegram-page__result-header">
                                        <div>
                                            <div className="telegram-page__chat-name">
                                                Telegram
                                            </div>

                                            <div className="telegram-page__chat-info">
                                                Сообщений:{' '}
                                                {
                                                    history
                                                        .messages
                                                        .length
                                                }
                                            </div>
                                        </div>

                                        <div className="telegram-page__voice-count">
                                            Voice:{' '}
                                            {
                                                voices.length
                                            }
                                        </div>
                                    </div>

                                    <pre className="telegram-page__json">
                                        {json}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </aside>

                    <AgentPanel
                        context={
                            agentContext
                        }
                    />
                </div>
            </div>
        </div>
    )
}