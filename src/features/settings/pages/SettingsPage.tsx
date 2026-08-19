interface SettingProps {
    title: string
    description: string
    defaultChecked?: boolean
}

function Setting({
                     title,
                     description,
                     defaultChecked = false,
                 }: SettingProps) {
    return (
        <div className="settings__item">
            <div className="settings__info">
                <h3 className="settings__title">
                    {title}
                </h3>

                <p className="settings__description">
                    {description}
                </p>
            </div>

            <label className="switch">
                <input
                    className="switch__input"
                    type="checkbox"
                    defaultChecked={defaultChecked}
                />

                <span className="switch__track" />
            </label>
        </div>
    )
}

function SettingsPage() {
    return (
        <section className="page">
            <header className="page__header">
                <h1 className="page__title">Настройки</h1>

                <p className="page__description">
                    Настройте Prompter под себя
                </p>
            </header>

            <div className="settings">
                <div className="settings__list">
                    <Setting
                        title="Запускать вместе с Windows"
                        description="Автоматически запускать Prompter при входе в систему"
                    />

                    <Setting
                        title="Уведомления"
                        description="Показывать уведомления Prompter"
                        defaultChecked
                    />

                    <Setting
                        title="Автоматические подсказки"
                        description="Показывать Sufler при появлении новых сообщений"
                        defaultChecked
                    />
                </div>
            </div>
        </section>
    )
}

export default SettingsPage