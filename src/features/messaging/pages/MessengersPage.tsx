interface MessengersPageProps {
    onTelegramConnect: () => void
}

function MessengersPage({
                            onTelegramConnect,
                        }: MessengersPageProps) {
    return (
        <section className="page messengers">
            <header className="page__header">
                <h1 className="page__title">
                    Мессенджеры
                </h1>

                <p className="page__description">
                    Подключите свои мессенджеры к Prompter
                </p>
            </header>

            <div className="messengers__grid">
                <article className="messenger-card">
                    <div className="messenger-card__icon messenger-card__icon--telegram">
                        T
                    </div>

                    <div className="messenger-card__info">
                        <h3 className="messenger-card__title">
                            Telegram
                        </h3>

                        <p className="messenger-card__status">
                            Доступен
                        </p>
                    </div>

                    <button
                        type="button"
                        className="button button--primary"
                        onClick={onTelegramConnect}
                    >
                        Войти
                    </button>
                </article>

                <article className="messenger-card">
                    <div className="messenger-card__icon messenger-card__icon--discord">
                        D
                    </div>

                    <div className="messenger-card__info">
                        <h3 className="messenger-card__title">
                            Discord
                        </h3>

                        <p className="messenger-card__status">
                            Скоро
                        </p>
                    </div>

                    <button
                        type="button"
                        className="button button--secondary"
                        disabled
                    >
                        Скоро
                    </button>
                </article>

                <article className="messenger-card">
                    <div className="messenger-card__icon messenger-card__icon--whatsapp">
                        W
                    </div>

                    <div className="messenger-card__info">
                        <h3 className="messenger-card__title">
                            WhatsApp
                        </h3>

                        <p className="messenger-card__status">
                            Скоро
                        </p>
                    </div>

                    <button
                        type="button"
                        className="button button--secondary"
                        disabled
                    >
                        Скоро
                    </button>
                </article>
            </div>
        </section>
    )
}

export default MessengersPage