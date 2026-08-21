import { useState } from 'react'

import './AgentPanel.css'

import {
    createToken,
    sendAgentMessage,
} from '../../../ai/providers/agentApi'

import type {
    AgentContext,
} from '../../../shared/types/agent.ts'

interface AgentPanelProps {
    context: AgentContext
}

function AgentPanel({
                        context,
                    }: AgentPanelProps) {
    const [prompt, setPrompt] =
        useState('')

    const [answer, setAnswer] =
        useState('')

    const [loading, setLoading] =
        useState(false)

    const [error, setError] =
        useState('')

    const handleGenerate = async () => {
        if (!prompt.trim() || loading) {
            return
        }

        setLoading(true)
        setError('')
        setAnswer('')

        try {
            let token =
                localStorage.getItem(
                    'prompter-token',
                )

            if (!token) {
                const tokenResponse =
                    await createToken()

                token = tokenResponse.token

                localStorage.setItem(
                    'prompter-token',
                    token,
                )
            }

            const result =
                await sendAgentMessage(
                    token,
                    prompt,
                    context,
                )

            setAnswer(result.suggestions.join('\n\n'))
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : 'Ошибка AI Agent',
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <aside className="agent-panel">
            <div className="agent-panel__header">
                <div>
                    <span className="agent-panel__eyebrow">
                        AI AGENT
                    </span>

                    <h2 className="agent-panel__title">
                        Помощник
                    </h2>
                </div>

                <span className="agent-panel__status">
                    AI
                </span>
            </div>

            <div className="agent-panel__context">
                <div className="agent-panel__context-header">
                    <span>
                        Контекст
                    </span>

                    <span>
                        {context.messenger}
                    </span>
                </div>

                <div className="agent-panel__chat">
                    {context.messages.length === 0 ? (
                        <span className="agent-panel__empty">
                            Нет сообщений
                        </span>
                    ) : (
                        context.messages.map(
                            (message, index) => (
                                <div
                                    className="agent-panel__message"
                                    key={index}
                                >
                                    <span className="agent-panel__message-role">
                                        {message.role ===
                                        'user'
                                            ? 'Пользователь'
                                            : 'AI'}
                                    </span>

                                    <span className="agent-panel__message-text">
                                        {message.text}
                                    </span>
                                </div>
                            ),
                        )
                    )}
                </div>
            </div>

            <div className="agent-panel__actions">
                <button
                    type="button"
                    className="agent-panel__quick-action"
                    onClick={() => {
                        setPrompt(
                            'Предложи лучший ответ на последнее сообщение.',
                        )
                    }}
                >
                    Предложить ответ
                </button>

                <button
                    type="button"
                    className="agent-panel__quick-action"
                    onClick={() => {
                        setPrompt(
                            'Кратко перескажи этот диалог.',
                        )
                    }}
                >
                    Кратко пересказать
                </button>
            </div>

            <div className="agent-panel__input">
                <textarea
                    value={prompt}
                    onChange={(event) =>
                        setPrompt(
                            event.target.value,
                        )
                    }
                    placeholder="Что сделать с этим диалогом?"
                    rows={4}
                    disabled={loading}
                />

                <button
                    type="button"
                    className="agent-panel__submit"
                    disabled={
                        loading ||
                        !prompt.trim()
                    }
                    onClick={
                        handleGenerate
                    }
                >
                    {loading
                        ? 'Генерация...'
                        : 'Сгенерировать'}
                </button>
            </div>

            {(answer || error) && (
                <div className="agent-panel__result">
                    <span className="agent-panel__result-title">
                        {error
                            ? 'Ошибка'
                            : 'Ответ агента'}
                    </span>

                    <div
                        className={
                            error
                                ? 'agent-panel__result-text agent-panel__result-text--error'
                                : 'agent-panel__result-text'
                        }
                    >
                        {error || answer}
                    </div>

                    {answer && !error && (
                        <button
                            type="button"
                            className="agent-panel__copy"
                            onClick={() =>
                                navigator.clipboard.writeText(
                                    answer,
                                )
                            }
                        >
                            Копировать
                        </button>
                    )}
                </div>
            )}
        </aside>
    )
}

export default AgentPanel