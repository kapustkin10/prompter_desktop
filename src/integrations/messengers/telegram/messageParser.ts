import type {
    TelegramMessage,
} from './types'

/*
 * ==========================================
 * HELPERS
 * ==========================================
 */

function getAttribute(
    element: Element,
    name: string,
): string {
    return (
        element.getAttribute(name) ?? ''
    )
}

function parseTimestamp(
    bubble: Element,
): number {
    const value =
        getAttribute(
            bubble,
            'data-timestamp',
        )

    const timestamp =
        Number(value)

    return Number.isFinite(timestamp)
        ? timestamp
        : 0
}

/*
 * Telegram timestamp -> YYYY-MM-DD
 *
 * timestamp приходит в Unix seconds.
 */

function timestampToDate(
    timestamp: number,
): string {
    if (!timestamp) {
        return ''
    }

    const date =
        new Date(
            timestamp * 1000,
        )

    const year =
        date.getFullYear()

    const month =
        String(
            date.getMonth() + 1,
        ).padStart(2, '0')

    const day =
        String(
            date.getDate(),
        ).padStart(2, '0')

    return `${year}-${month}-${day}`
}

/*
 * Telegram timestamp -> YYYY-MM-DDTHH:mm:ss+03:00
 *
 * Используем локальное время компьютера,
 * чтобы дата соответствовала Telegram.
 */

function timestampToDateTime(
    timestamp: number,
): string {
    if (!timestamp) {
        return ''
    }

    const date =
        new Date(
            timestamp * 1000,
        )

    const year =
        date.getFullYear()

    const month =
        String(
            date.getMonth() + 1,
        ).padStart(2, '0')

    const day =
        String(
            date.getDate(),
        ).padStart(2, '0')

    const hours =
        String(
            date.getHours(),
        ).padStart(2, '0')

    const minutes =
        String(
            date.getMinutes(),
        ).padStart(2, '0')

    const seconds =
        String(
            date.getSeconds(),
        ).padStart(2, '0')

    const offset =
        -date.getTimezoneOffset()

    const sign =
        offset >= 0
            ? '+'
            : '-'

    const offsetHours =
        String(
            Math.floor(
                Math.abs(offset) / 60,
            ),
        ).padStart(2, '0')

    const offsetMinutes =
        String(
            Math.abs(offset) % 60,
        ).padStart(2, '0')

    return (
        `${year}-${month}-${day}` +
        `T${hours}:${minutes}:${seconds}` +
        `${sign}${offsetHours}:${offsetMinutes}`
    )
}

/*
 * timestamp -> HH:mm
 */

function timestampToTime(
    timestamp: number,
): string {
    if (!timestamp) {
        return ''
    }

    const date =
        new Date(
            timestamp * 1000,
        )

    const hours =
        String(
            date.getHours(),
        ).padStart(2, '0')

    const minutes =
        String(
            date.getMinutes(),
        ).padStart(2, '0')

    return `${hours}:${minutes}`
}

/*
 * ==========================================
 * TEXT
 * ==========================================
 */

function cleanTelegramText(
    text: string,
): string {
    return text
        .replace(/\u200B/g, '')
        .replace(/\u200C/g, '')
        .replace(/\u200D/g, '')
        .replace(/\uFEFF/g, '')
        .replace(/\s+/g, ' ')
        .trim()
}

/*
 * Берём именно текст сообщения,
 * не время и не служебные элементы.
 */

function parseMessageText(
    bubble: Element,
): string {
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
        ) as HTMLElement

    /*
     * Удаляем время.
     */

    clone
        .querySelectorAll(
            '.time, .message-time, .time-inner',
        )
        .forEach(
            element =>
                element.remove(),
        )

    /*
     * Удаляем авторов,
     * реакции и служебные элементы.
     */

    clone
        .querySelectorAll(
            '.sender, .reactions, .reply, .reactions-container, .message-meta',
        )
        .forEach(
            element =>
                element.remove(),
        )

    return cleanTelegramText(
        clone.textContent ?? '',
    )
}

/*
 * ==========================================
 * SENDER
 * ==========================================
 */

function parseSender(
    bubble: Element,
): {
    id: string
    name: string
} {
    const peerId =
        getAttribute(
            bubble,
            'data-peer-id',
        )

    /*
     * Telegram часто хранит имя
     * в .peer-title / .sender-title.
     */

    const senderElement =
        bubble.querySelector(
            '.sender-title, .peer-title, .sender-name',
        )

    let name =
        cleanTelegramText(
            senderElement
                ?.textContent ?? '',
        )

    /*
     * Убираем имя, если туда попали
     * служебные элементы.
     */

    if (!name) {
        name =
            peerId
                ? peerId
                : 'Неизвестно'
    }

    return {
        id: peerId || 'unknown',
        name,
    }
}

/*
 * ==========================================
 * OUTGOING
 * ==========================================
 */

function parseOutgoing(
    bubble: Element,
): boolean {
    return bubble.classList.contains(
        'is-out',
    )
}

/*
 * ==========================================
 * VOICE
 * ==========================================
 */

function parseVoiceDuration(
    bubble: Element,
): number {
    const audio =
        bubble.querySelector(
            'audio-element',
        )

    if (!audio) {
        return 0
    }

    /*
     * Сначала ищем отображаемую
     * длительность Telegram.
     */

    const timeElements =
        bubble.querySelectorAll(
            '.audio-time, .voice-duration',
        )

    for (
        const element of Array.from(
        timeElements,
    )
        ) {
        const text =
            cleanTelegramText(
                element.textContent ?? '',
            )

        const match =
            text.match(
                /^(\d+):(\d{2})$/,
            )

        if (match) {
            return (
                Number(match[1]) * 60 +
                Number(match[2])
            )
        }
    }

    /*
     * Иногда время находится
     * непосредственно в audio-element.
     */

    const audioText =
        cleanTelegramText(
            audio.textContent ?? '',
        )

    const matches =
        audioText.match(
            /(\d+):(\d{2})/,
        )

    if (matches) {
        return (
            Number(matches[1]) * 60 +
            Number(matches[2])
        )
    }

    /*
     * Если Telegram уже загрузил
     * HTMLAudioElement внутри компонента.
     */

    try {
        const internalAudio =
            (
                audio as HTMLElement & {
                    audio?: HTMLAudioElement
                }
            ).audio

        if (
            internalAudio &&
            Number.isFinite(
                internalAudio.duration,
            ) &&
            internalAudio.duration > 0
        ) {
            return internalAudio.duration
        }
    } catch {
        // Telegram может скрывать getter
    }

    /*
     * Иногда duration доступен
     * непосредственно на компоненте.
     */

    try {
        const duration =
            Number(
                (
                    audio as HTMLElement & {
                        duration?: number
                    }
                ).duration,
            )

        if (
            Number.isFinite(duration) &&
            duration > 0
        ) {
            return duration
        }
    } catch {
        // ignore
    }

    return 0
}

/*
 * ==========================================
 * VOICE TYPE
 * ==========================================
 */

function isVoiceMessage(
    bubble: Element,
): boolean {
    if (
        bubble.classList.contains(
            'voice-message',
        )
    ) {
        return true
    }

    if (
        bubble.querySelector(
            'audio-element.audio.is-voice',
        )
    ) {
        return true
    }

    if (
        bubble.querySelector(
            'audio-element.can-transcribe',
        )
    ) {
        return true
    }

    return false
}

/*
 * ==========================================
 * STICKER
 * ==========================================
 */

function parseSticker(
    bubble: Element,
): TelegramMessage['sticker'] | undefined {
    const sticker =
        bubble.querySelector(
            '[data-doc-id]',
        )

    if (!sticker) {
        return undefined
    }

    const documentId =
        getAttribute(
            sticker,
            'data-doc-id',
        )

    if (!documentId) {
        return undefined
    }

    return {
        id: documentId,
    }
}

/*
 * ==========================================
 * MESSAGE
 * ==========================================
 */

export function parseTelegramMessage(
    bubble: Element,
): TelegramMessage {
    const id =
        getAttribute(
            bubble,
            'data-mid',
        )

    const peerId =
        getAttribute(
            bubble,
            'data-peer-id',
        )

    const timestamp =
        parseTimestamp(
            bubble,
        )

    const date =
        timestampToDate(
            timestamp,
        )

    const datetime =
        timestampToDateTime(
            timestamp,
        )

    const time =
        timestampToTime(
            timestamp,
        )

    const outgoing =
        parseOutgoing(
            bubble,
        )

    const sender =
        parseSender(
            bubble,
        )

    /*
     * ======================================
     * VOICE
     * ======================================
     */

    if (
        isVoiceMessage(
            bubble,
        )
    ) {
        const duration =
            parseVoiceDuration(
                bubble,
            )

        return {
            id,
            peerId,
            timestamp,
            date,
            datetime,
            text: '',
            time,
            outgoing,
            sender,
            type: 'voice',

            voice: {
                duration,
                transcriptionStatus:
                    'pending',
            },
        }
    }

    /*
     * ======================================
     * STICKER
     * ======================================
     */

    const sticker =
        parseSticker(
            bubble,
        )

    if (sticker) {
        return {
            id,
            peerId,
            timestamp,
            date,
            datetime,
            text: '',
            time,
            outgoing,
            sender,
            type: 'sticker',
            sticker,
        }
    }

    /*
     * ======================================
     * TEXT
     * ======================================
     */

    const text =
        parseMessageText(
            bubble,
        )

    return {
        id,
        peerId,
        timestamp,
        date,
        datetime,
        text,
        time,
        outgoing,
        sender,
        type: 'text',
    }
}