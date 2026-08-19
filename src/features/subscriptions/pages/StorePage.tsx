function StorePage() {
    return (
        <section className="page">
            <header className="page__header">
                <h1 className="page__title">Магазин</h1>

                <p className="page__description">
                    Управление подпиской и активация лицензии
                </p>
            </header>

            <div className="store">
                <article className="store__card">
          <span className="store__badge">
            PRO
          </span>

                    <h2 className="store__title">
                        Prompter Pro
                    </h2>

                    <p className="store__description">
                        AI-подсказки для общения в мессенджерах.
                    </p>

                    <div className="store__price">
                        <strong className="store__price-value">
                            999 ₽
                        </strong>

                        <span className="store__price-period">
              / месяц
            </span>
                    </div>

                    <button
                        type="button"
                        className="button button--primary"
                    >
                        Купить подписку
                    </button>

                    <div className="store__token">
                        <h3 className="store__token-title">
                            Уже есть токен?
                        </h3>

                        <p className="store__token-description">
                            Вставьте токен, полученный после покупки.
                        </p>

                        <div className="store__token-form">
                            <input
                                className="input"
                                type="text"
                                placeholder="XXXX-XXXX-XXXX-XXXX"
                            />

                            <button
                                type="button"
                                className="button button--secondary"
                            >
                                Активировать
                            </button>
                        </div>
                    </div>
                </article>
            </div>
        </section>
    )
}

export default StorePage