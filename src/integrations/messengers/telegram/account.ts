export interface TelegramAccount {
    id: string
    firstName: string
    lastName: string
    username: string
    displayName: string
}

export async function getTelegramAccount(
    webview: Electron.WebviewTag,
): Promise<TelegramAccount | null> {
    const script = `
        (() => {
            try {
                /*
                 * Telegram Web K хранит текущего
                 * авторизованного пользователя во
                 * внутреннем состоянии приложения.
                 *
                 * Ищем его через глобальные менеджеры.
                 */

                const result = {
                    id: '',
                    firstName: '',
                    lastName: '',
                    username: '',
                    displayName: '',
                }

                /*
                 * Вариант 1:
                 * appUsersManager.getUser(...)
                 */

                try {
                    const managers =
                        window.managers

                    if (managers) {
                        const usersManager =
                            managers.appUsersManager

                        if (
                            usersManager &&
                            typeof usersManager.getUser ===
                                'function'
                        ) {
                            const self =
                                usersManager.getUser(
                                    usersManager.getSelfId?.(),
                                )

                            if (self) {
                                result.id =
                                    String(
                                        self.id ?? '',
                                    )

                                result.firstName =
                                    String(
                                        self.firstName ?? '',
                                    )

                                result.lastName =
                                    String(
                                        self.lastName ?? '',
                                    )

                                result.username =
                                    String(
                                        self.username ?? '',
                                    )
                            }
                        }
                    }
                } catch {
                    // продолжаем поиск
                }

                /*
                 * Вариант 2:
                 * ищем объект пользователя
                 * среди доступных глобальных данных.
                 */

                if (!result.id) {
                    try {
                        const globalObject =
                            window

                        const possibleManagers = [
                            globalObject.managers,
                            globalObject.appManagers,
                        ]

                        for (
                            const managerGroup of
                            possibleManagers
                        ) {
                            if (!managerGroup) {
                                continue
                            }

                            for (
                                const key of
                                Object.keys(
                                    managerGroup,
                                )
                            ) {
                                const manager =
                                    managerGroup[key]

                                if (
                                    !manager ||
                                    typeof manager !==
                                        'object'
                                ) {
                                    continue
                                }

                                const selfId =
                                    typeof manager.getSelfId ===
                                    'function'
                                        ? manager.getSelfId()
                                        : undefined

                                if (!selfId) {
                                    continue
                                }

                                if (
                                    typeof manager.getUser !==
                                    'function'
                                ) {
                                    continue
                                }

                                const self =
                                    manager.getUser(
                                        selfId,
                                    )

                                if (!self) {
                                    continue
                                }

                                result.id =
                                    String(
                                        self.id ?? '',
                                    )

                                result.firstName =
                                    String(
                                        self.firstName ?? '',
                                    )

                                result.lastName =
                                    String(
                                        self.lastName ?? '',
                                    )

                                result.username =
                                    String(
                                        self.username ?? '',
                                    )

                                break
                            }

                            if (result.id) {
                                break
                            }
                        }
                    } catch {
                        // ignore
                    }
                }

                if (!result.id) {
                    return null
                }

                result.displayName =
                    [
                        result.firstName,
                        result.lastName,
                    ]
                        .filter(Boolean)
                        .join(' ')
                        .trim()

                if (!result.displayName) {
                    result.displayName =
                        result.username
                            ? '@' +
                              result.username
                            : result.id
                }

                return result
            } catch {
                return null
            }
        })()
    `

    try {
        return (await webview.executeJavaScript(
            script,
        )) as TelegramAccount | null
    } catch (error) {
        console.error(
            '[TELEGRAM ACCOUNT]',
            error,
        )

        return null
    }
}