import {
    pipeline,
    type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'

let transcriber:
    | AutomaticSpeechRecognitionPipeline
    | null = null

let loadingPromise:
    | Promise<AutomaticSpeechRecognitionPipeline>
    | null = null

async function getTranscriber() {
    if (transcriber) {
        return transcriber
    }

    if (loadingPromise) {
        return loadingPromise
    }

    loadingPromise =
        pipeline(
            'automatic-speech-recognition',
            'Xenova/whisper-base',
            {
                dtype: 'q4',
            },
        )

    transcriber =
        await loadingPromise

    loadingPromise = null

    return transcriber
}

export async function transcribeAudio(
    audio: Float32Array,
): Promise<string> {
    const pipe =
        await getTranscriber()

    const result =
        await pipe(
            audio,
            {
                language: 'russian',
                task: 'transcribe',
                chunk_length_s: 30,
                stride_length_s: 5,
            },
        )

    return result.text.trim()
}