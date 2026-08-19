export interface TelegramDownloadedVoice {
    id: string
    success: boolean
    duration: number
    mimeType?: string
    base64?: string
    size?: number
    error?: string
}

export async function downloadTelegramVoice(
    webview: Electron.WebviewTag,
    messageId: string,
): Promise<TelegramDownloadedVoice> {
    const script = `
        (async () => {
            const id = ${JSON.stringify(messageId)}

            const fail = (error) => ({
                id,
                success: false,
                duration: 0,
                error: String(error),
            })

            try {
                const bubble =
                    document.querySelector(
                        '.bubble[data-mid="' + id + '"]',
                    )

                if (!bubble) {
                    return fail(
                        'Voice bubble not found',
                    )
                }

                const audioElement =
                    bubble.querySelector(
                        'audio-element.audio.is-voice',
                    )

                if (!audioElement) {
                    return fail(
                        'Voice audio-element not found',
                    )
                }

                console.log(
                    '[VOICE DOWNLOAD] Found:',
                    id,
                )

                /*
                 * ======================================
                 * Telegram internal audio
                 * ======================================
                 */

                let internalAudio = null

                try {
                    internalAudio =
                        audioElement.audio || null
                } catch {
                    internalAudio = null
                }

                /*
                 * ======================================
                 * Проверяем уже загруженный URL
                 * ======================================
                 */

                const getUrl = () => {
                    try {
                        if (
                            internalAudio &&
                            typeof internalAudio.src ===
                                'string' &&
                            internalAudio.src
                        ) {
                            return internalAudio.src
                        }
                    } catch {
                        // ignore
                    }

                    try {
                        if (
                            typeof audioElement.src ===
                                'string' &&
                            audioElement.src
                        ) {
                            return audioElement.src
                        }
                    } catch {
                        // ignore
                    }

                    try {
                        if (
                            typeof audioElement.currentSrc ===
                                'string' &&
                            audioElement.currentSrc
                        ) {
                            return audioElement.currentSrc
                        }
                    } catch {
                        // ignore
                    }

                    return undefined
                }

                /*
                 * ======================================
                 * Запускаем штатный Telegram loader
                 * ======================================
                 */

                let url = getUrl()

                if (!url) {
                    try {
                        if (
                            typeof audioElement.load ===
                            'function'
                        ) {
                            console.log(
                                '[VOICE DOWNLOAD] Telegram load(false)',
                            )

                            audioElement.load(false)
                        }
                    } catch (error) {
                        console.log(
                            '[VOICE DOWNLOAD] load error:',
                            error,
                        )
                    }
                }

                /*
                 * ======================================
                 * Ждём появления blob URL
                 * ======================================
                 */

                const startedAt =
                    Date.now()

                while (
                    Date.now() -
                        startedAt <
                    15000
                ) {
                    url = getUrl()

                    if (url) {
                        break
                    }

                    await new Promise(
                        resolve =>
                            setTimeout(
                                resolve,
                                100,
                            ),
                    )
                }

                if (!url) {
                    return fail(
                        'Telegram finished without audio URL',
                    )
                }

                console.log(
                    '[VOICE DOWNLOAD] URL:',
                    url,
                )

                /*
                 * ======================================
                 * Получаем Blob
                 * ======================================
                 */

                const response =
                    await fetch(url)

                if (!response.ok) {
                    return fail(
                        'Blob fetch failed: ' +
                            response.status,
                    )
                }

                const blob =
                    await response.blob()

                /*
                 * ======================================
                 * Blob -> ArrayBuffer -> Base64
                 * ======================================
                 */

                const buffer =
                    await blob.arrayBuffer()

                const bytes =
                    new Uint8Array(buffer)

                let binary = ''

                const chunkSize =
                    0x8000

                for (
                    let i = 0;
                    i < bytes.length;
                    i += chunkSize
                ) {
                    const chunk =
                        bytes.subarray(
                            i,
                            Math.min(
                                i +
                                    chunkSize,
                                bytes.length,
                            ),
                        )

                    binary += String.fromCharCode(
                        ...chunk,
                    )
                }

                const base64 =
                    btoa(binary)

                /*
                 * ======================================
                 * Duration
                 * ======================================
                 */

                let duration = 0

                try {
                    duration =
                        Number(
                            internalAudio?.duration,
                        )
                } catch {
                    duration = 0
                }

                if (
                    !Number.isFinite(
                        duration,
                    ) ||
                    duration <= 0
                ) {
                    try {
                        duration =
                            Number(
                                audioElement.duration,
                            )
                    } catch {
                        duration = 0
                    }
                }

                /*
                 * ======================================
                 * RESULT
                 * ======================================
                 */

                return {
                    id,
                    success: true,

                    duration,

                    mimeType:
                        blob.type ||
                        'audio/ogg',

                    base64,

                    size:
                        blob.size,
                }
            } catch (error) {
                return fail(error)
            }
        })()
    `

    try {
        return (await webview.executeJavaScript(
            script,
        )) as TelegramDownloadedVoice
    } catch (error) {
        return {
            id: messageId,
            success: false,
            duration: 0,
            error:
                error instanceof Error
                    ? error.message
                    : String(error),
        }
    }
}