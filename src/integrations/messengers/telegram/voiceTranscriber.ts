import {
    pipeline,
    type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'

let transcriberPromise:
    Promise<AutomaticSpeechRecognitionPipeline> | null =
    null

async function getTranscriber(): Promise<AutomaticSpeechRecognitionPipeline> {
    if (!transcriberPromise) {
        transcriberPromise =
            pipeline(
                'automatic-speech-recognition',
                'onnx-community/whisper-small',
                {
                    dtype: 'fp32',
                },
            ) as Promise<AutomaticSpeechRecognitionPipeline>
    }

    return transcriberPromise
}

export interface TelegramVoiceTranscription {
    id: string
    success: boolean
    text: string
    error?: string
}

export async function transcribeTelegramVoice(
    id: string,
    base64: string,
    mimeType = 'audio/ogg',
): Promise<TelegramVoiceTranscription> {
    try {
        /*
         * Base64 -> Uint8Array
         */

        const binary =
            atob(base64)

        const bytes =
            new Uint8Array(
                binary.length,
            )

        for (
            let i = 0;
            i < binary.length;
            i++
        ) {
            bytes[i] =
                binary.charCodeAt(i)
        }

        /*
         * Uint8Array -> Blob
         */

        const blob =
            new Blob(
                [bytes],
                {
                    type: mimeType,
                },
            )

        /*
         * Blob -> object URL
         */

        const url =
            URL.createObjectURL(
                blob,
            )

        try {
            /*
             * Получаем локальный Whisper
             */

            const transcriber =
                await getTranscriber()

            /*
             * Расшифровываем
             */

            const result =
                await transcriber(
                    url,
                    {
                        language: 'russian',
                        task: 'transcribe',
                        return_timestamps: false,
                    },
                )

            /*
             * Transformers.js возвращает
             * объект с text.
             */

            const text =
                typeof result ===
                'object' &&
                result !== null &&
                'text' in result
                    ? String(
                        result.text,
                    ).trim()
                    : ''

            return {
                id,
                success: true,
                text,
            }
        } finally {
            /*
             * URL больше не нужен
             */

            URL.revokeObjectURL(
                url,
            )
        }
    } catch (error) {
        return {
            id,
            success: false,
            text: '',
            error:
                error instanceof Error
                    ? error.message
                    : String(error),
        }
    }
}