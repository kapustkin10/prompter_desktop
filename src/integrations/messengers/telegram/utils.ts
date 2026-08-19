export function cleanTelegramText(
    value: string | null | undefined,
): string {
    return (value || '')
        .replace(/\s+/g, ' ')
        .trim()
}

export function timestampToDate(
    timestamp: number,
): string {
    if (
        !Number.isFinite(timestamp) ||
        timestamp <= 0
    ) {
        return ''
    }

    const date =
        new Date(timestamp * 1000)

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

export function timestampToDatetime(
    timestamp: number,
): string {
    if (
        !Number.isFinite(timestamp) ||
        timestamp <= 0
    ) {
        return ''
    }

    const date =
        new Date(timestamp * 1000)

    const pad = (
        value: number,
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
        pad(date.getDate())

    const hours =
        pad(date.getHours())

    const minutes =
        pad(date.getMinutes())

    const seconds =
        pad(date.getSeconds())

    const offset =
        -date.getTimezoneOffset()

    const sign =
        offset >= 0
            ? '+'
            : '-'

    const offsetHours =
        pad(
            Math.floor(
                Math.abs(offset) / 60,
            ),
        )

    const offsetMinutes =
        pad(
            Math.abs(offset) % 60,
        )

    return (
        `${year}-${month}-${day}` +
        `T${hours}:${minutes}:${seconds}` +
        `${sign}${offsetHours}:${offsetMinutes}`
    )
}

export function parseDuration(
    value: string | null | undefined,
): number {
    if (!value) {
        return 0
    }

    /*
     * Telegram может иметь:
     *
     * 0:06
     * 0:06
     * 1:25
     * 1:25какой-нибудь-иконкой
     *
     * Поэтому после секунд не требуем
     * пробел или конец строки.
     */

    const match =
        value.match(
            /(?:^|\s)(\d+):(\d{2})(?!\d)/,
        )

    if (!match) {
        return 0
    }

    return (
        Number(match[1]) * 60 +
        Number(match[2])
    )
}