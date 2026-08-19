import {
    parseDuration,
} from './utils'

export function isTelegramVoice(
    bubble: Element,
): boolean {
    const classes =
        bubble.classList

    if (
        classes.contains('voice') ||
        classes.contains(
            'voice-message',
        )
    ) {
        return true
    }

    if (
        bubble.querySelector(
            '.voice-message',
        )
    ) {
        return true
    }

    if (
        bubble.querySelector(
            '.voice-duration',
        )
    ) {
        return true
    }

    if (
        bubble.querySelector(
            'audio',
        )
    ) {
        return true
    }

    return false
}

export function getTelegramVoiceDuration(
    bubble: Element,
): number {
    const selectors = [
        '[data-duration]',
        '.voice-duration',
        '.document-duration',
        '.audio-duration',
        '.time',
    ]

    for (
        const selector of selectors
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
     * Самый важный fallback:
     * ищем M:SS непосредственно
     * среди ВСЕХ текстовых узлов bubble.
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
     * Последний fallback —
     * полный текст bubble.
     */

    return parseDuration(
        bubble.textContent,
    )
}

export function getTelegramStickerId(
    bubble: Element,
): string {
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

        return value.split('--')[0]
    }

    return ''
}

export function getTelegramMediaUrl(
    bubble: Element,
): string | undefined {
    const audio =
        bubble.querySelector(
            'audio',
        )

    if (audio) {
        return (
            audio.getAttribute(
                'src',
            ) ||
            audio.getAttribute(
                'currentSrc',
            ) ||
            undefined
        )
    }

    const source =
        bubble.querySelector(
            'source',
        )

    if (source) {
        return (
            source.getAttribute(
                'src',
            ) || undefined
        )
    }

    return undefined
}