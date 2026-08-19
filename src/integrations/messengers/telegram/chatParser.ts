import type {
    TelegramChat,
    TelegramChatDump,
    TelegramMessage,
} from './types'

import {
    parseTelegramMessage,
} from './messageParser'

export function getActiveTelegramChat():
    | Element
    | null {
    return document.querySelector(
        '.chat.tabs-tab.active',
    )
}

export function getTelegramChatInfo(
    chat: Element,
) {
    const peerTitle =
        chat.querySelector(
            '.peer-title[data-peer-id]',
        )

    const peerId =
        peerTitle?.getAttribute(
            'data-peer-id',
        ) || ''

    const titleElement =
        peerTitle?.querySelector(
            '.peer-title-inner',
        ) || peerTitle

    const title =
        titleElement?.textContent
            ?.replace(/\s+/g, ' ')
            ?.trim() || ''

    return {
        peerId,
        title,
    }
}

export function parseTelegramChatMessages(
    chat: Element,
): TelegramMessage[] {
    const bubbles =
        Array.from(
            chat.querySelectorAll(
                '.bubble[data-mid]',
            ),
        )

    const info =
        getTelegramChatInfo(
            chat,
        )

    const seen =
        new Set<string>()

    const messages: TelegramMessage[] =
        []

    for (
        const bubble
        of bubbles
        ) {
        const message =
            parseTelegramMessage(
                bubble,
            )

        if (!message) {
            continue
        }

        if (
            seen.has(
                message.id,
            )
        ) {
            continue
        }

        if (
            info.peerId &&
            message.peerId &&
            message.peerId !==
            info.peerId
        ) {
            continue
        }

        seen.add(
            message.id,
        )

        messages.push(
            message,
        )
    }

    messages.sort(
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

    return messages
}

export function createTelegramChatDump(
    chat: Element,
): TelegramChatDump {
    const info =
        getTelegramChatInfo(
            chat,
        )

    const bubblesContainer =
        chat.querySelector(
            '.bubbles',
        )

    if (!bubblesContainer) {
        throw new Error(
            'Контейнер .bubbles не найден',
        )
    }

    const allBubbles =
        Array.from(
            bubblesContainer.querySelectorAll(
                '.bubble[data-mid]',
            ),
        )

    const messages =
        parseTelegramChatMessages(
            chat,
        )

    const scrollable =
        bubblesContainer.querySelector(
            '.bubbles-scrollable',
        ) as HTMLElement | null

    const allBubbleIds =
        allBubbles
            .map(
                bubble =>
                    bubble.getAttribute(
                        'data-mid',
                    ) || '',
            )
            .filter(Boolean)

    const uniqueBubbleIds =
        messages.map(
            message =>
                message.id,
        )

    const serviceBubbles =
        messages.filter(
            message =>
                message.type ===
                'service',
        ).length

    const messageBubbles =
        messages.filter(
            message =>
                message.type !==
                'service',
        ).length

    return {
        chatPeerId:
        info.peerId,

        chatTitle:
        info.title,

        messages,

        totalBubbles:
        allBubbles.length,

        uniqueBubbles:
        messages.length,

        messageBubbles,

        serviceBubbles,

        allBubbleIds,

        uniqueBubbleIds,

        scrollHeight:
            scrollable?.scrollHeight ??
            0,

        clientHeight:
            scrollable?.clientHeight ??
            0,

        scrollTop:
            scrollable?.scrollTop ??
            0,

        text:
        bubblesContainer.innerHTML,

        html:
        chat.outerHTML,
    }
}

export function createTelegramChat(
    chat: Element,
): TelegramChat {
    const info =
        getTelegramChatInfo(
            chat,
        )

    return {
        peerId:
        info.peerId,

        title:
        info.title,

        messages:
            parseTelegramChatMessages(
                chat,
            ),
    }
}

export async function dumpTelegramChat(
    webview: Electron.WebviewTag,
): Promise<TelegramChatDump> {
    const result =
        await webview.executeJavaScript(`
            (() => {
                const chat =
                    document.querySelector(
                        '.chat.tabs-tab.active',
                    )

                if (!chat) {
                    throw new Error(
                        'Активный Telegram чат не найден',
                    )
                }

                const peerTitle =
                    chat.querySelector(
                        '.peer-title[data-peer-id]',
                    )

                const chatPeerId =
                    peerTitle?.getAttribute(
                        'data-peer-id',
                    ) || ''

                const titleElement =
                    peerTitle?.querySelector(
                        '.peer-title-inner',
                    ) || peerTitle

                const chatTitle =
                    (
                        titleElement?.textContent ||
                        ''
                    )
                        .replace(/\\\\s+/g, ' ')
                        .trim()

                const bubblesContainer =
                    chat.querySelector(
                        '.bubbles',
                    )

                const scrollable =
                    chat.querySelector(
                        '.bubbles-scrollable',
                    )

                const bubbles =
                    bubblesContainer
                        ? Array.from(
                              bubblesContainer.querySelectorAll(
                                  '.bubble[data-mid]',
                              ),
                          )
                        : []

                const bubbleIds =
                    bubbles
                        .map(
                            bubble =>
                                bubble.getAttribute(
                                    'data-mid',
                                ) || '',
                        )
                        .filter(Boolean)

                const uniqueBubbleIds =
                    Array.from(
                        new Set(
                            bubbleIds,
                        ),
                    )

                return {
                    chatPeerId,

                    chatTitle,

                    totalBubbles:
                        bubbles.length,

                    uniqueBubbles:
                        uniqueBubbleIds.length,

                    messageBubbles:
                        bubbles.filter(
                            bubble =>
                                !bubble.classList.contains(
                                    'service',
                                ),
                        ).length,

                    serviceBubbles:
                        bubbles.filter(
                            bubble =>
                                bubble.classList.contains(
                                    'service',
                                ),
                        ).length,

                    allBubbleIds:
                        bubbleIds,

                    uniqueBubbleIds,

                    scrollHeight:
                        scrollable?.scrollHeight ||
                        0,

                    clientHeight:
                        scrollable?.clientHeight ||
                        0,

                    scrollTop:
                        scrollable?.scrollTop ||
                        0,

                    text:
                        bubblesContainer?.innerHTML ||
                        '',

                    html:
                        chat.outerHTML,

                    messages: [],
                }
            })()
        `)

    return result as TelegramChatDump
}