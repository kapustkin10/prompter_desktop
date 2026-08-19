import type { TelegramMessage } from './types'

export interface TelegramVoiceDom {
    id: string
    found: boolean
    duration: number
    timeText: string

    audioUrl?: string
    audioSrc?: string
    audioCurrentSrc?: string
    sourceSrc?: string

    tagName?: string
    constructorName?: string

    attributes: Record<string, string>
    dataset: Record<string, string>

    properties: string[]
    prototypeProperties: string[]
    interestingProperties: string[]

    interestingValues: Record<
        string,
        {
            type: string
            value: unknown
        }
    >

    shadowRoot: boolean

    childElements: Array<{
        tag: string
        className: string
        text: string
        dataMid: string | null
        dataPeerId: string | null
    }>

    html: string

    error?: string
}

export async function inspectTelegramVoices(
    webview: Electron.WebviewTag,
    messages: TelegramMessage[],
): Promise<TelegramVoiceDom[]> {
    const voiceIds = messages
        .filter(
            message =>
                message.type === 'voice',
        )
        .map(
            message =>
                message.id,
        )

    if (voiceIds.length === 0) {
        console.log(
            '[VOICE] Голосовых сообщений нет',
        )

        return []
    }

    console.log(
        '[VOICE] Ищем voice:',
        voiceIds,
    )

    const idsJson =
        JSON.stringify(voiceIds)

    const script = `
        (() => {
            const ids = ${idsJson};

            const results = [];

            const parseDuration = (value) => {
                if (!value) {
                    return 0;
                }

                const text = String(value)
                    .replace(/\\s+/g, ' ')
                    .trim();

                const match =
                    text.match(/(\\d+):(\\d{2})/);

                if (!match) {
                    return 0;
                }

                return (
                    Number(match[1]) * 60 +
                    Number(match[2])
                );
            };

            const safeType = (value) => {
                try {
                    return typeof value;
                } catch {
                    return 'unknown';
                }
            };

            const safeObjectType = (value) => {
                try {
                    return Object.prototype.toString.call(
                        value
                    );
                } catch {
                    return 'unknown';
                }
            };

            for (const id of ids) {
                try {
                    const bubble =
                        document.querySelector(
                            '.bubble[data-mid="' +
                                id +
                                '"]'
                        );

                    if (!bubble) {
                        results.push({
                            id,
                            found: false,
                            duration: 0,
                            timeText: '',
                            attributes: {},
                            dataset: {},
                            properties: [],
                            prototypeProperties: [],
                            interestingProperties: [],
                            interestingValues: {},
                            shadowRoot: false,
                            childElements: [],
                            html: '',
                        });

                        continue;
                    }

                    const audioElement =
                        bubble.querySelector(
                            'audio-element'
                        );

                    if (!audioElement) {
                        results.push({
                            id,
                            found: false,
                            duration: 0,
                            timeText: '',
                            attributes: {},
                            dataset: {},
                            properties: [],
                            prototypeProperties: [],
                            interestingProperties: [],
                            interestingValues: {},
                            shadowRoot: false,
                            childElements: [],
                            html: bubble.outerHTML,
                        });

                        continue;
                    }

                    /*
                     * DURATION
                     */

                    let duration = 0;
                    let timeText = '';

                    const timeElements =
                        Array.from(
                            bubble.querySelectorAll(
                                '.audio-time'
                            )
                        );

                    for (
                        const element of timeElements
                    ) {
                        const text =
                            (
                                element.textContent ||
                                ''
                            ).trim();

                        const parsed =
                            parseDuration(text);

                        if (parsed > 0) {
                            duration = parsed;
                            timeText = text;
                            break;
                        }
                    }

                    /*
                     * ATTRIBUTES
                     */

                    const attributes = {};

                    try {
                        for (
                            const attribute of Array.from(
                                audioElement.attributes
                            )
                        ) {
                            attributes[
                                attribute.name
                            ] = attribute.value;
                        }
                    } catch {
                        // ignore
                    }

                    /*
                     * DATASET
                     */

                    let dataset = {};

                    try {
                        dataset = {
                            ...audioElement.dataset,
                        };
                    } catch {
                        dataset = {};
                    }

                    /*
                     * OWN PROPERTIES
                     */

                    let properties = [];

                    try {
                        properties =
                            Object.getOwnPropertyNames(
                                audioElement
                            );
                    } catch {
                        properties = [];
                    }

                    /*
                     * PROTOTYPE
                     */

                    const prototypeProperties = [];

                    try {
                        let prototype =
                            Object.getPrototypeOf(
                                audioElement
                            );

                        let level = 0;

                        while (
                            prototype &&
                            level < 10
                        ) {
                            const names =
                                Object.getOwnPropertyNames(
                                    prototype
                                );

                            for (
                                const name of names
                            ) {
                                if (
                                    !prototypeProperties.includes(
                                        name
                                    )
                                ) {
                                    prototypeProperties.push(
                                        name
                                    );
                                }
                            }

                            prototype =
                                Object.getPrototypeOf(
                                    prototype
                                );

                            level++;
                        }
                    } catch {
                        // ignore
                    }

                    /*
                     * INTERESTING PROPERTIES
                     */

                    const pattern =
                        /audio|media|document|voice|file|download|load|play|source|blob|url|transcrib|waveform|player/i;

                    const interestingProperties =
                        prototypeProperties.filter(
                            name =>
                                pattern.test(name)
                        );

                    /*
                     * INTERESTING VALUES
                     */

                    const interestingValues = {};

                    for (
                        const key of interestingProperties
                    ) {
                        try {
                            const value =
                                audioElement[key];

                            if (
                                value === undefined
                            ) {
                                continue;
                            }

                            const type =
                                safeType(value);

                            if (
                                value === null ||
                                type === 'string' ||
                                type === 'number' ||
                                type === 'boolean'
                            ) {
                                interestingValues[
                                    key
                                ] = {
                                    type,
                                    value,
                                };
                            } else {
                                interestingValues[
                                    key
                                ] = {
                                    type,
                                    value:
                                        safeObjectType(
                                            value
                                        ),
                                };
                            }
                        } catch {
                            // getter Telegram может падать
                        }
                    }

                    /*
                     * CHILDREN
                     */

                    const childElements = [];

                    try {
                        const children =
                            audioElement.querySelectorAll(
                                '*'
                            );

                        for (
                            const element of Array.from(
                                children
                            )
                        ) {
                            let className = '';

                            try {
                                className =
                                    typeof element.className ===
                                    'string'
                                        ? element.className
                                        : '';
                            } catch {
                                className = '';
                            }

                            childElements.push({
                                tag:
                                    element.tagName,

                                className,

                                text:
                                    (
                                        element.textContent ||
                                        ''
                                    )
                                        .replace(
                                            /\\s+/g,
                                            ' '
                                        )
                                        .trim(),

                                dataMid:
                                    element.getAttribute(
                                        'data-mid'
                                    ),

                                dataPeerId:
                                    element.getAttribute(
                                        'data-peer-id'
                                    ),
                            });
                        }
                    } catch {
                        // ignore
                    }

                    /*
                     * DIRECT VALUES
                     */

                    let audioUrl;
                    let audioSrc;
                    let audioCurrentSrc;
                    let sourceSrc;

                    try {
                        if (
                            typeof audioElement.src ===
                            'string'
                        ) {
                            audioSrc =
                                audioElement.src;
                        }
                    } catch {
                        // ignore
                    }

                    try {
                        if (
                            typeof audioElement.currentSrc ===
                            'string'
                        ) {
                            audioCurrentSrc =
                                audioElement.currentSrc;
                        }
                    } catch {
                        // ignore
                    }

                    try {
                        if (
                            typeof audioElement.audioUrl ===
                            'string'
                        ) {
                            audioUrl =
                                audioElement.audioUrl;
                        }
                    } catch {
                        // ignore
                    }

                    try {
                        const source =
                            audioElement.querySelector(
                                'source'
                            );

                        if (source) {
                            sourceSrc =
                                source.getAttribute(
                                    'src'
                                ) || undefined;
                        }
                    } catch {
                        // ignore
                    }

                    /*
                     * SHADOW ROOT
                     */

                    let shadowRoot = false;

                    try {
                        shadowRoot =
                            Boolean(
                                audioElement.shadowRoot
                            );
                    } catch {
                        shadowRoot = false;
                    }

                    /*
                     * RESULT
                     */

                    results.push({
                        id,
                        found: true,

                        duration,
                        timeText,

                        audioUrl,
                        audioSrc,
                        audioCurrentSrc,
                        sourceSrc,

                        tagName:
                            audioElement.tagName,

                        constructorName:
                            audioElement
                                .constructor
                                ?.name,

                        attributes,
                        dataset,

                        properties,
                        prototypeProperties,
                        interestingProperties,
                        interestingValues,

                        shadowRoot,

                        childElements,

                        html:
                            bubble.outerHTML,
                    });
                } catch (error) {
                    results.push({
                        id,
                        found: false,

                        duration: 0,
                        timeText: '',

                        attributes: {},
                        dataset: {},

                        properties: [],
                        prototypeProperties: [],
                        interestingProperties: [],
                        interestingValues: {},

                        shadowRoot: false,

                        childElements: [],

                        html: '',

                        error:
                            error instanceof Error
                                ? error.message
                                : String(error),
                    });
                }
            }

            return results;
        })()
    `

    try {
        const result =
            await webview.executeJavaScript(
                script,
            )

        return result as TelegramVoiceDom[]
    } catch (error) {
        console.error(
            '[VOICE] Ошибка executeJavaScript:',
            error,
        )

        return voiceIds.map(
            id => ({
                id,
                found: false,
                duration: 0,
                timeText: '',
                attributes: {},
                dataset: {},
                properties: [],
                prototypeProperties: [],
                interestingProperties: [],
                interestingValues: {},
                shadowRoot: false,
                childElements: [],
                html: '',
                error:
                    error instanceof Error
                        ? error.message
                        : String(error),
            }),
        )
    }
}