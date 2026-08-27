import {
    app,
    BrowserWindow,
    ipcMain,
    shell,
    webContents,
} from 'electron'

import {
    fileURLToPath,
} from 'node:url'

import path from 'node:path'


console.log(
    '========== PROMPTER ELECTRON MAIN STARTED ==========',
)


/*
 * =========================================================
 * PATHS
 * =========================================================
 */

const __dirname =
    path.dirname(
        fileURLToPath(
            import.meta.url,
        ),
    )


process.env.APP_ROOT =
    path.join(
        __dirname,
        '..',
    )


export const VITE_DEV_SERVER_URL =
    process.env.VITE_DEV_SERVER_URL


export const RENDERER_DIST =
    path.join(
        process.env.APP_ROOT,
        'dist',
    )


process.env.VITE_PUBLIC =
    VITE_DEV_SERVER_URL
        ? path.join(
            process.env.APP_ROOT,
            'public',
        )
        : RENDERER_DIST


/*
 * =========================================================
 * WINDOW
 * =========================================================
 */

let win:
    BrowserWindow | null = null


/*
 * =========================================================
 * HELPERS
 * =========================================================
 */

function isHttpUrl(
    url: string,
): boolean {

    return /^https?:\/\//i.test(
        url,
    )
}


function openExternalUrl(
    url: string,
): void {

    if (
        !isHttpUrl(url)
    ) {
        return
    }


    console.log(
        '[EXTERNAL] opening:',
        url,
    )


    void shell.openExternal(
        url,
    )
}


/*
 * =========================================================
 * PROMPTER WINDOW FOCUS
 * =========================================================
 */

function focusPrompterWindow(): void {

    if (
        !win ||
        win.isDestroyed()
    ) {

        console.error(
            '[PROMPTER] window unavailable',
        )

        return
    }


    console.log(
        '[PROMPTER] bringing window to front',
    )


    if (
        win.isMinimized()
    ) {
        win.restore()
    }


    if (
        !win.isVisible()
    ) {
        win.show()
    }


    app.focus({
        steal: true,
    })


    win.setAlwaysOnTop(
        true,
    )


    win.show()

    win.focus()

    win.moveTop()


    setTimeout(
        () => {

            if (
                !win ||
                win.isDestroyed()
            ) {
                return
            }


            win.setAlwaysOnTop(
                false,
            )


            app.focus({
                steal: true,
            })


            win.show()

            win.focus()

            win.moveTop()

        },
        150,
    )
}


/*
 * =========================================================
 * TELEGRAM GUEST
 * =========================================================
 */

function setupTelegramGuest(
    guest: Electron.WebContents,
): void {

    console.log(
        '========== TELEGRAM GUEST SETUP ==========',
    )


    console.log(
        '[MAIN] Telegram guest ID:',
        guest.id,
    )


    console.log(
        '[MAIN] Telegram URL:',
        guest.getURL(),
    )


    /*
     * -----------------------------------------------------
     * EXTERNAL LINKS
     * -----------------------------------------------------
     */

    guest.setWindowOpenHandler(
        ({
             url,
         }) => {

            console.log(
                '[TELEGRAM] window-open:',
                url,
            )


            if (
                isHttpUrl(url)
            ) {

                openExternalUrl(
                    url,
                )
            }


            return {
                action:
                    'deny',
            }
        },
    )


    /*
     * -----------------------------------------------------
     * NAVIGATION
     * -----------------------------------------------------
     */

    guest.on(
        'will-navigate',
        (
            event,
            url,
        ) => {

            console.log(
                '[TELEGRAM] will-navigate:',
                url,
            )


            if (
                url.startsWith(
                    'https://web.telegram.org/',
                )
            ) {

                return
            }


            if (
                isHttpUrl(url)
            ) {

                event.preventDefault()

                openExternalUrl(
                    url,
                )
            }
        },
    )


    /*
     * -----------------------------------------------------
     * CONSOLE
     * -----------------------------------------------------
     */

    guest.on(
        'console-message',
        (
            _event,
            level,
            message,
            line,
            sourceId,
        ) => {

            console.log(
                '[TELEGRAM WEBVIEW CONSOLE]',
                {
                    level,
                    message,
                    line,
                    sourceId,
                },
            )
        },
    )


    /*
     * -----------------------------------------------------
     * LOADING
     * -----------------------------------------------------
 */

    guest.on(
        'did-start-loading',
        () => {

            console.log(
                '[TELEGRAM] guest did-start-loading',
            )
        },
    )


    guest.on(
        'dom-ready',
        () => {

            console.log(
                '[TELEGRAM] guest dom-ready',
            )
        },
    )


    guest.on(
        'did-stop-loading',
        () => {

            console.log(
                '[TELEGRAM] guest did-stop-loading',
            )
        },
    )


    /*
     * -----------------------------------------------------
     * NAVIGATION
     * -----------------------------------------------------
 */

    guest.on(
        'did-navigate',
        (
            _event,
            url,
        ) => {

            console.log(
                '[TELEGRAM] guest did-navigate:',
                url,
            )
        },
    )


    guest.on(
        'did-navigate-in-page',
        (
            _event,
            url,
            isMainFrame,
        ) => {

            console.log(
                '[TELEGRAM] guest did-navigate-in-page:',
                {
                    url,
                    isMainFrame,
                },
            )
        },
    )


    guest.on(
        'did-fail-load',
        (
            _event,
            errorCode,
            errorDescription,
            validatedURL,
            isMainFrame,
        ) => {

            console.error(
                '[TELEGRAM] guest did-fail-load:',
                {
                    errorCode,
                    errorDescription,
                    validatedURL,
                    isMainFrame,
                },
            )
        },
    )


    /*
     * -----------------------------------------------------
     * TELEGRAM NOTIFICATION CLICK
     * -----------------------------------------------------
     */

    guest.on(
        'ipc-message',
        (
            _event,
            channel,
            ...args
        ) => {

            if (
                channel !==
                'telegram-notification-click'
            ) {
                return
            }


            console.log(
                '========================================',
            )


            console.log(
                '[TELEGRAM] NOTIFICATION CLICK',
            )


            console.log(
                '[TELEGRAM] payload:',
                args[0],
            )


            console.log(
                '========================================',
            )


            focusPrompterWindow()
        },
    )
}


/*
 * =========================================================
 * TELEGRAM NOTIFICATION CREATED
 * =========================================================
 *
 * Это новое событие.
 *
 * preload Telegram WebView отправляет его,
 * когда создаётся Notification.
 *
 * =========================================================
 */

ipcMain.on(
    'telegram-notification-created',
    (
        _event,
        payload: unknown,
    ) => {

        console.log(
            '========================================',
        )


        console.log(
            '[TELEGRAM] NOTIFICATION CREATED',
        )


        console.log(
            '[TELEGRAM] payload:',
            payload,
        )


        console.log(
            '========================================',
        )


        /*
         * Сразу открываем Prompter.
         *
         * Здесь НЕ нужен клик.
         */

        focusPrompterWindow()
    },
)


/*
 * =========================================================
 * TELEGRAM WEBVIEW READY
 * =========================================================
 */

ipcMain.on(
    'telegram-webview-ready',
    (
        _event,
        webContentsId: number,
    ) => {

        console.log(
            '========== TELEGRAM WEBVIEW READY ==========',
        )


        console.log(
            '[MAIN] TELEGRAM WEBVIEW ID:',
            webContentsId,
        )


        const guest =
            webContents.fromId(
                webContentsId,
            )


        if (!guest) {

            console.error(
                '[MAIN] TELEGRAM GUEST NOT FOUND:',
                webContentsId,
            )

            return
        }


        console.log(
            '[MAIN] TELEGRAM GUEST FOUND:',
            guest.id,
        )


        console.log(
            '[MAIN] TELEGRAM URL:',
            guest.getURL(),
        )


        if (
            guest.isDestroyed()
        ) {
            return
        }


        setupTelegramGuest(
            guest,
        )
    },
)


/*
 * =========================================================
 * DIRECT NOTIFICATION CLICK
 * =========================================================
 */

ipcMain.on(
    'telegram-notification-click',
    (
        _event,
        payload: unknown,
    ) => {

        console.log(
            '========================================',
        )


        console.log(
            '[PROMPTER] TELEGRAM NOTIFICATION CLICK',
        )


        console.log(
            '[PROMPTER] payload:',
            payload,
        )


        console.log(
            '========================================',
        )


        focusPrompterWindow()


        if (
            win &&
            !win.isDestroyed()
        ) {

            win.webContents.send(
                'telegram-notification-click',
                payload,
            )
        }
    },
)


/*
 * =========================================================
 * CREATE WINDOW
 * =========================================================
 */

function createWindow(): void {

    win =
        new BrowserWindow({

            width:
                1440,

            height:
                900,

            minWidth:
                1100,

            minHeight:
                700,

            backgroundColor:
                '#0b0d11',

            webPreferences: {

                preload:
                    path.join(
                        __dirname,
                        'preload.mjs',
                    ),

                contextIsolation:
                    true,

                nodeIntegration:
                    false,

                webviewTag:
                    true,
            },
        })


    /*
     * -----------------------------------------------------
     * MENU
     * -----------------------------------------------------
 */

    win.setMenuBarVisibility(
        false,
    )


    /*
     * -----------------------------------------------------
     * MAIN WINDOW LINKS
     * -----------------------------------------------------
 */

    win.webContents.setWindowOpenHandler(
        ({
             url,
         }) => {

            console.log(
                '[MAIN] window-open:',
                url,
            )


            if (
                isHttpUrl(url)
            ) {

                openExternalUrl(
                    url,
                )
            }


            return {
                action:
                    'deny',
            }
        },
    )


    win.webContents.on(
        'will-navigate',
        (
            event,
            url,
        ) => {

            console.log(
                '[MAIN] will-navigate:',
                url,
            )


            if (
                VITE_DEV_SERVER_URL &&
                url.startsWith(
                    VITE_DEV_SERVER_URL,
                )
            ) {
                return
            }


            if (
                !VITE_DEV_SERVER_URL &&
                url.startsWith(
                    'file://',
                )
            ) {
                return
            }


            if (
                isHttpUrl(url)
            ) {

                event.preventDefault()

                openExternalUrl(
                    url,
                )
            }
        },
    )


    /*
     * -----------------------------------------------------
     * WEBVIEW ATTACH
     * -----------------------------------------------------
     */

    win.webContents.on(
        'did-attach-webview',
        (
            _event,
            guestContents,
        ) => {

            console.log(
                '========== DID ATTACH WEBVIEW ==========',
            )


            console.log(
                '[MAIN] WEBVIEW ID:',
                guestContents.id,
            )


            console.log(
                '[MAIN] WEBVIEW URL:',
                guestContents.getURL(),
            )
        },
    )


    /*
     * -----------------------------------------------------
     * RENDERER LOADED
     * -----------------------------------------------------
 */

    win.webContents.on(
        'did-finish-load',
        () => {

            console.log(
                '[MAIN] renderer loaded',
            )


            win?.webContents.send(
                'main-process-message',
                new Date()
                    .toLocaleString(),
            )
        },
    )


    /*
     * -----------------------------------------------------
     * CLOSED
     * -----------------------------------------------------
 */

    win.on(
        'closed',
        () => {

            win = null
        },
    )


    /*
     * -----------------------------------------------------
     * LOAD RENDERER
     * -----------------------------------------------------
 */

    if (
        VITE_DEV_SERVER_URL
    ) {

        void win.loadURL(
            VITE_DEV_SERVER_URL,
        )

    } else {

        void win.loadFile(
            path.join(
                RENDERER_DIST,
                'index.html',
            ),
        )
    }
}


/*
 * =========================================================
 * APP READY
 * =========================================================
 */

app.whenReady().then(
    () => {

        console.log(
            '========== ELECTRON APP READY ==========',
        )


        createWindow()


        app.on(
            'activate',
            () => {

                if (
                    BrowserWindow
                        .getAllWindows()
                        .length === 0
                ) {

                    createWindow()
                }
            },
        )
    },
)


/*
 * =========================================================
 * ALL WINDOWS CLOSED
 * =========================================================
 */

app.on(
    'window-all-closed',
    () => {

        if (
            process.platform !==
            'darwin'
        ) {

            app.quit()
        }
    },
)