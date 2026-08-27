import {
    ipcRenderer,
    contextBridge,
} from 'electron'


/*
 * =========================================================
 * TELEGRAM WEBVIEW NOTIFICATIONS
 * =========================================================
 *
 * Перехватываем создание Web Notification внутри Telegram.
 *
 * Важно:
 * этот preload выполняется и в обычном renderer,
 * и внутри Telegram <webview>.
 */

try {
    if (
        typeof window !== 'undefined' &&
        typeof Notification !== 'undefined'
    ) {

        const OriginalNotification =
            Notification


        class PrompterNotification
            extends OriginalNotification {

            constructor(
                title: string,
                options?: NotificationOptions,
            ) {

                console.log(
                    '[TELEGRAM NOTIFICATION] CREATED:',
                    title,
                    options,
                )


                /*
                 * Сообщаем main process,
                 * что notification реально создаётся.
                 */

                try {
                    ipcRenderer.send(
                        'telegram-notification-created',
                        {
                            title,
                            options,
                        },
                    )
                } catch (
                    error
                    ) {

                    console.error(
                        '[PRELOAD] notification-created IPC error:',
                        error,
                    )
                }


                /*
                 * Создаём настоящее уведомление.
                 */

                super(
                    title,
                    options,
                )
            }


            static get permission() {
                return OriginalNotification.permission
            }


            static requestPermission(
                ...args: Parameters<
                    typeof Notification.requestPermission
                >
            ) {
                return OriginalNotification.requestPermission(
                    ...args,
                )
            }
        }


        Object.defineProperty(
            window,
            'Notification',
            {
                configurable: true,
                writable: true,
                value:
                PrompterNotification,
            },
        )


        console.log(
            '[PRELOAD] Notification hook installed',
        )
    }

} catch (
    error
    ) {

    console.error(
        '[PRELOAD] Notification hook failed:',
        error,
    )
}


/*
 * =========================================================
 * TELEGRAM NOTIFICATION CLICK
 * =========================================================
 */

try {

    if (
        'serviceWorker' in navigator
    ) {

        navigator.serviceWorker.addEventListener(
            'message',
            (
                event: MessageEvent,
            ) => {

                const data =
                    event.data


                if (
                    !data ||
                    data.type !==
                    'PROMPTER_TELEGRAM_NOTIFICATION_CLICK'
                ) {
                    return
                }


                console.log(
                    '[TELEGRAM NOTIFICATION] click received',
                    data.payload,
                )


                /*
                 * Main process.
                 */

                try {

                    ipcRenderer.send(
                        'telegram-notification-click',
                        data.payload,
                    )

                } catch (
                    error
                    ) {

                    console.error(
                        '[PRELOAD] click IPC error:',
                        error,
                    )
                }


                /*
                 * Telegram <webview> host.
                 */

                try {

                    ipcRenderer.sendToHost(
                        'telegram-notification-click',
                        data.payload,
                    )

                } catch {
                    // Обычный BrowserWindow:
                    // sendToHost недоступен.
                }
            },
        )
    }

} catch (
    error
    ) {

    console.error(
        '[PRELOAD] Service Worker listener failed:',
        error,
    )
}


/*
 * =========================================================
 * MAIN RENDERER IPC API
 * =========================================================
 */

contextBridge.exposeInMainWorld(
    'ipcRenderer',
    {

        on(
            ...args: Parameters<
                typeof ipcRenderer.on
            >
        ) {

            const [
                channel,
                listener,
            ] = args


            return ipcRenderer.on(
                channel,
                (
                    event,
                    ...args
                ) =>
                    listener(
                        event,
                        ...args,
                    ),
            )
        },


        off(
            ...args: Parameters<
                typeof ipcRenderer.off
            >
        ) {

            const [
                channel,
                ...omit
            ] = args


            return ipcRenderer.off(
                channel,
                ...omit,
            )
        },


        send(
            ...args: Parameters<
                typeof ipcRenderer.send
            >
        ) {

            const [
                channel,
                ...omit
            ] = args


            console.log(
                '[PRELOAD] SEND:',
                channel,
                ...omit,
            )


            return ipcRenderer.send(
                channel,
                ...omit,
            )
        },


        invoke(
            ...args: Parameters<
                typeof ipcRenderer.invoke
            >
        ) {

            const [
                channel,
                ...omit
            ] = args


            return ipcRenderer.invoke(
                channel,
                ...omit,
            )
        },
    },
)