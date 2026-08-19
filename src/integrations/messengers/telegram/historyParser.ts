import type {
    TelegramHistoryResult,
} from './types'

export async function parseTelegramHistory(
    webview: Electron.WebviewTag,
    target = 100,
): Promise<TelegramHistoryResult> {
    return webview.executeJavaScript(`
        (async () => {
            const TARGET = ${target}

            const sleep = (ms) =>
                new Promise((resolve) => {
                    setTimeout(resolve, ms)
                })

            const activeChat =
                document.querySelector(
                    '.chat.tabs-tab.active',
                )

            if (!activeChat) {
                throw new Error(
                    'Активный Telegram чат не найден',
                )
            }

            const container =
                activeChat.querySelector(
                    '.bubbles-scrollable',
                )

            if (!container) {
                throw new Error(
                    '.bubbles-scrollable не найден',
                )
            }

            const peerTitle =
                activeChat.querySelector(
                    '.peer-title[data-peer-id]',
                )

            const chatPeerId =
                peerTitle?.getAttribute(
                    'data-peer-id',
                ) || ''

            const messages = new Map()

            /*
             * =====================================================
             * HELPERS
             * =====================================================
             */

            const cleanText = (value) => {
                return (value || '')
                    .replace(/\\\\s+/g, ' ')
                    .trim()
            }

            const parseDuration = (value) => {
                if (!value) {
                    return 0
                }

                const match =
                    String(value).match(
                        /(?:^|\\\\s)(\\\\d+):(\\\\d{2})(?!\\\\d)/,
                    )

                if (!match) {
                    return 0
                }

                return (
                    Number(match[1]) * 60 +
                    Number(match[2])
                )
            }

            const getDuration = (bubble) => {
                /*
                 * Сначала ищем специальные элементы.
                 */

                const selectors = [
                    '[data-duration]',
                    '.voice-duration',
                    '.document-duration',
                    '.audio-duration',
                    '.time',
                ]

                for (
                    const selector
                    of selectors
                ) {
                    const elements =
                        Array.from(
                            bubble.querySelectorAll(
                                selector,
                            ),
                        )

                    for (
                        const element
                        of elements
                    ) {
                        const values = [
                            element.getAttribute(
                                'data-duration',
                            ),
                            element.textContent,
                        ]

                        for (
                            const value
                            of values
                        ) {
                            const duration =
                                parseDuration(
                                    value,
                                )

                            if (
                                duration > 0
                            ) {
                                return duration
                            }
                        }
                    }
                }

                /*
                 * Потом ищем M:SS среди
                 * всех текстовых узлов.
                 */

                const walker =
                    document.createTreeWalker(
                        bubble,
                        NodeFilter.SHOW_TEXT,
                    )

                while (
                    walker.nextNode()
                ) {
                    const text =
                        walker.currentNode
                            .textContent || ''

                    const duration =
                        parseDuration(
                            text,
                        )

                    if (
                        duration > 0
                    ) {
                        return duration
                    }
                }

                /*
                 * Последний fallback.
                 */

                return parseDuration(
                    bubble.textContent,
                )
            }

            const getStickerId = (
                bubble,
            ) => {
                const docElement =
                    bubble.querySelector(
                        '[data-doc-id]',
                    )

                if (docElement) {
                    return (
                        docElement.getAttribute(
                            'data-doc-id',
                        ) || ''
                    )
                }

                const stickerElement =
                    bubble.querySelector(
                        '[data-sticker-thumb]',
                    )

                if (stickerElement) {
                    const value =
                        stickerElement.getAttribute(
                            'data-sticker-thumb',
                        ) || ''

                    return value.split(
                        '--',
                    )[0]
                }

                return ''
            }

            const getType = (
                bubble,
            ) => {
                const classes =
                    bubble.classList

                if (
                    classes.contains(
                        'service',
                    )
                ) {
                    return 'service'
                }

                if (
                    classes.contains(
                        'voice',
                    ) ||
                    classes.contains(
                        'voice-message',
                    ) ||
                    bubble.querySelector(
                        '.voice-message',
                    ) ||
                    bubble.querySelector(
                        '.voice-duration',
                    ) ||
                    bubble.querySelector(
                        'audio',
                    )
                ) {
                    return 'voice'
                }

                if (
                    classes.contains(
                        'sticker',
                    ) ||
                    bubble.querySelector(
                        '.media-sticker',
                    ) ||
                    bubble.querySelector(
                        '[data-sticker-thumb]',
                    )
                ) {
                    return 'sticker'
                }

                if (
                    classes.contains(
                        'is-album',
                    )
                ) {
                    return 'album'
                }

                if (
                    classes.contains(
                        'photo',
                    )
                ) {
                    return 'photo'
                }

                if (
                    classes.contains(
                        'media',
                    ) ||
                    classes.contains(
                        'document',
                    ) ||
                    classes.contains(
                        'video',
                    )
                ) {
                    return 'media'
                }

                return 'text'
            }

            const getSender = (
                bubble,
                outgoing,
                peerId,
            ) => {
                if (outgoing) {
                    return {
                        id: 'me',
                        name: 'Я',
                    }
                }

                const sender =
                    bubble.querySelector(
                        '.peer-title',
                    )

                const name =
                    cleanText(
                        sender?.textContent,
                    )

                return {
                    id: peerId,
                    name:
                        name ||
                        peerId ||
                        'Неизвестный пользователь',
                }
            }

            const getMessageText = (
                bubble,
                type,
            ) => {
                if (
                    type === 'voice' ||
                    type === 'sticker' ||
                    type === 'service'
                ) {
                    return ''
                }

                const message =
                    bubble.querySelector(
                        '.message',
                    )

                if (!message) {
                    return ''
                }

                const clone =
                    message.cloneNode(
                        true,
                    )

                clone
                    .querySelectorAll(
                        '.time',
                    )
                    .forEach(
                        (element) => {
                            element.remove()
                        },
                    )

                return cleanText(
                    clone.textContent,
                )
            }

            const getTime = (
                bubble,
            ) => {
                const element =
                    bubble.querySelector(
                        '.time .i18n',
                    ) ||
                    bubble.querySelector(
                        '.time',
                    )

                return cleanText(
                    element?.textContent,
                )
            }

            /*
             * =====================================================
             * DATE
             * =====================================================
             */

            const getDateInfo = (
                timestamp,
            ) => {
                if (
                    !Number.isFinite(
                        timestamp,
                    ) ||
                    timestamp <= 0
                ) {
                    return {
                        date: '',
                        datetime: '',
                    }
                }

                const date =
                    new Date(
                        timestamp * 1000,
                    )

                const pad = (
                    value,
                ) =>
                    String(value).padStart(
                        2,
                        '0',
                    )

                const year =
                    date.getFullYear()

                const month =
                    pad(
                        date.getMonth() + 1,
                    )

                const day =
                    pad(
                        date.getDate(),
                    )

                const hours =
                    pad(
                        date.getHours(),
                    )

                const minutes =
                    pad(
                        date.getMinutes(),
                    )

                const seconds =
                    pad(
                        date.getSeconds(),
                    )

                const offset =
                    -date.getTimezoneOffset()

                const sign =
                    offset >= 0
                        ? '+'
                        : '-'

                const offsetHours =
                    pad(
                        Math.floor(
                            Math.abs(
                                offset,
                            ) / 60,
                        ),
                    )

                const offsetMinutes =
                    pad(
                        Math.abs(
                            offset,
                        ) % 60,
                    )

                const dateString =
                    year +
                    '-' +
                    month +
                    '-' +
                    day

                const datetime =
                    dateString +
                    'T' +
                    hours +
                    ':' +
                    minutes +
                    ':' +
                    seconds +
                    sign +
                    offsetHours +
                    ':' +
                    offsetMinutes

                return {
                    date:
                        dateString,

                    datetime,
                }
            }

            /*
             * =====================================================
             * PARSE ONE MESSAGE
             * =====================================================
             */

            const parseMessage = (
                bubble,
            ) => {
                const id =
                    bubble.getAttribute(
                        'data-mid',
                    )

                if (!id) {
                    return null
                }

                const peerId =
                    bubble.getAttribute(
                        'data-peer-id',
                    ) || ''

                const timestamp =
                    Number(
                        bubble.getAttribute(
                            'data-timestamp',
                        ) || '0',
                    )

                const type =
                    getType(
                        bubble,
                    )

                const outgoing =
                    bubble.classList.contains(
                        'is-out',
                    )

                const dateInfo =
                    getDateInfo(
                        timestamp,
                    )

                const message = {
                    id,

                    peerId,

                    timestamp,

                    date:
                        dateInfo.date,

                    datetime:
                        dateInfo.datetime,

                    text:
                        getMessageText(
                            bubble,
                            type,
                        ),

                    time:
                        getTime(
                            bubble,
                        ),

                    outgoing,

                    sender:
                        getSender(
                            bubble,
                            outgoing,
                            peerId,
                        ),

                    type,
                }

                /*
                 * VOICE
                 */

                if (
                    type === 'voice'
                ) {
                    const audio =
                        bubble.querySelector(
                            'audio',
                        )

                    const source =
                        bubble.querySelector(
                            'source',
                        )

                    const audioUrl =
                        audio?.getAttribute(
                            'src',
                        ) ||
                        audio?.getAttribute(
                            'currentSrc',
                        ) ||
                        source?.getAttribute(
                            'src',
                        ) ||
                        undefined

                    message.voice = {
                        duration:
                            getDuration(
                                bubble,
                            ),

                        audioUrl,

                        transcriptionStatus:
                            'pending',
                    }
                }

                /*
                 * STICKER
                 */

                if (
                    type ===
                    'sticker'
                ) {
                    message.sticker = {
                        id:
                            getStickerId(
                                bubble,
                            ),
                    }
                }

                return message
            }

            /*
             * =====================================================
             * COLLECT
             * =====================================================
             */

            const collectMessages =
                () => {
                    const bubbles =
                        Array.from(
                            activeChat.querySelectorAll(
                                '.bubble[data-mid]',
                            ),
                        )

                    let added = 0

                    for (
                        const bubble
                        of bubbles
                    ) {
                        const id =
                            bubble.getAttribute(
                                'data-mid',
                            )

                        if (!id) {
                            continue
                        }

                        if (
                            messages.has(
                                id,
                            )
                        ) {
                            continue
                        }

                        const peerId =
                            bubble.getAttribute(
                                'data-peer-id',
                            ) || ''

                        /*
                         * Оставляем сообщения
                         * только текущего чата.
                         */

                        if (
                            chatPeerId &&
                            peerId &&
                            peerId !==
                                chatPeerId
                        ) {
                            continue
                        }

                        const message =
                            parseMessage(
                                bubble,
                            )

                        if (!message) {
                            continue
                        }

                        messages.set(
                            message.id,
                            message,
                        )

                        added++
                    }

                    return added
                }

            /*
             * =====================================================
             * FIRST COLLECTION
             * =====================================================
             */

            collectMessages()

            let iterations = 0

            /*
             * =====================================================
             * LOAD HISTORY
             * =====================================================
             */

            while (
                messages.size <
                TARGET
            ) {
                iterations++

                const beforeCount =
                    messages.size

                const beforeHeight =
                    container.scrollHeight

                const beforeTop =
                    container.scrollTop

                /*
                 * Telegram Web загружает
                 * старые сообщения при
                 * прокрутке контейнера вверх.
                 */

                container.scrollTop =
                    0

                await sleep(
                    700,
                )

                const addedFirst =
                    collectMessages()

                await sleep(
                    700,
                )

                const addedSecond =
                    collectMessages()

                const afterCount =
                    messages.size

                const afterHeight =
                    container.scrollHeight

                const afterTop =
                    container.scrollTop

                console.log(
                    '[Telegram history]',
                    {
                        iteration:
                            iterations,

                        beforeCount,

                        afterCount,

                        added:
                            addedFirst +
                            addedSecond,

                        beforeTop,

                        afterTop,

                        beforeHeight,

                        afterHeight,
                    },
                )

                /*
                 * Ничего нового Telegram
                 * больше не загрузил.
                 */

                if (
                    afterCount ===
                        beforeCount &&
                    afterHeight ===
                        beforeHeight
                ) {
                    break
                }

                /*
                 * Защита от вечного цикла.
                 */

                if (
                    iterations >=
                    100
                ) {
                    break
                }
            }

            /*
             * =====================================================
             * RESULT
             * =====================================================
             */

            const result =
                Array.from(
                    messages.values(),
                )

            result.sort(
                (
                    a,
                    b,
                ) => {
                    if (
                        a.timestamp !==
                        b.timestamp
                    ) {
                        return (
                            a.timestamp -
                            b.timestamp
                        )
                    }

                    return (
                        Number(a.id) -
                        Number(b.id)
                    )
                },
            )

            return {
                messages:
                    result,

                target:
                    TARGET,

                reached:
                    result.length >=
                    TARGET,

                iterations,
            }
        })()
    `)
}