import {
    app,
    BrowserWindow,
    shell,
    ipcMain,
} from 'electron'

import {
    fileURLToPath,
} from 'node:url'

import path from 'node:path'


const __dirname =
    path.dirname(
        fileURLToPath(import.meta.url),
    )


process.env.APP_ROOT =
    path.join(
        __dirname,
        '..',
    )


export const VITE_DEV_SERVER_URL =
    process.env['VITE_DEV_SERVER_URL']


export const MAIN_DIST =
    path.join(
        process.env.APP_ROOT,
        'dist-electron',
    )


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


let win: BrowserWindow | null = null


/*
 * ==========================================
 * EXTERNAL URL
 * ==========================================
 */

function isExternalHttpUrl(
    url: string,
): boolean {
    return /^https?:\/\//i.test(url)
}


function openExternalUrl(
    url: string,
): void {
    if (
        !isExternalHttpUrl(url)
    ) {
        console.warn(
            '[EXTERNAL] blocked:',
            url,
        )

        return
    }


    console.log(
        '[EXTERNAL] opening:',
        url,
    )


    void shell.openExternal(url)
}


/*
 * ==========================================
 * IPC
 * ==========================================
 */

ipcMain.on(
    'open-external-url',
    (
        _event,
        url: string,
    ) => {
        if (
            typeof url !== 'string'
        ) {
            return
        }


        openExternalUrl(url)
    },
)


/*
 * ==========================================
 * CREATE WINDOW
 * ==========================================
 */

function createWindow(): void {
    win = new BrowserWindow({
        width: 1440,
        height: 900,

        minWidth: 1100,
        minHeight: 700,

        backgroundColor: '#0b0d11',

        webPreferences: {
            preload: path.join(
                __dirname,
                'preload.mjs',
            ),

            contextIsolation: true,
            nodeIntegration: false,

            webviewTag: true,
        },
    })


    /*
     * ======================================
     * MENU
     * ======================================
     */

    win.setMenuBarVisibility(
        false,
    )


    /*
     * ======================================
     * MAIN WINDOW
     *
     * Обработка window.open()
     * самого приложения.
     * ======================================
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
                isExternalHttpUrl(url)
            ) {
                openExternalUrl(url)
            }


            return {
                action: 'deny',
            }
        },
    )


    /*
     * ======================================
     * MAIN WINDOW NAVIGATION
     *
     * Это относится к самому Prompter,
     * НЕ к Telegram WebView.
     * ======================================
     */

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


            /*
             * Разрешаем навигацию внутри
             * текущего приложения.
             */

            if (
                VITE_DEV_SERVER_URL &&
                url.startsWith(
                    VITE_DEV_SERVER_URL,
                )
            ) {
                return
            }


            /*
             * Production renderer.
             */

            if (
                !VITE_DEV_SERVER_URL &&
                url.startsWith(
                    'file://',
                )
            ) {
                return
            }


            /*
             * Всё остальное —
             * внешний URL.
             */

            if (
                isExternalHttpUrl(url)
            ) {
                event.preventDefault()

                openExternalUrl(url)
            }
        },
    )


    /*
     * ======================================
     * TELEGRAM WEBVIEW
     *
     * Самая важная часть.
     * ======================================
     */

    win.webContents.on(
        'did-attach-webview',
        (
            _event,
            guestContents,
        ) => {
            console.log(
                '[WEBVIEW] Telegram attached',
            )


            /*
             * ==================================
             * POPUPS / TARGET=_BLANK
             * ==================================
             *
             * Telegram Web K может открывать
             * ссылки через window.open().
             *
             * Этот handler работает именно
             * для WebView, а не для основного
             * окна Electron.
             */

            guestContents.setWindowOpenHandler(
                ({
                     url,
                 }) => {
                    console.log(
                        '[WEBVIEW] window-open:',
                        url,
                    )


                    if (
                        isExternalHttpUrl(url)
                    ) {
                        openExternalUrl(url)
                    }


                    /*
                     * Не создаём окно внутри
                     * Prompter.
                     */

                    return {
                        action: 'deny',
                    }
                },
            )


            /*
             * ==================================
             * TELEGRAM NAVIGATION
             * ==================================
             */

            guestContents.on(
                'will-navigate',
                (
                    event,
                    url,
                ) => {
                    console.log(
                        '[WEBVIEW] will-navigate:',
                        url,
                    )


                    /*
                     * Telegram остаётся
                     * внутри WebView.
                     */

                    if (
                        url.startsWith(
                            'https://web.telegram.org/',
                        )
                    ) {
                        return
                    }


                    /*
                     * Внешние HTTP/HTTPS ссылки
                     * отправляем ОС.
                     */

                    if (
                        isExternalHttpUrl(url)
                    ) {
                        event.preventDefault()

                        openExternalUrl(url)
                    }
                },
            )


            /*
             * ==================================
             * TELEGRAM LOAD EVENTS
             * ==================================
             */

            guestContents.on(
                'did-start-loading',
                () => {
                    console.log(
                        '[WEBVIEW] did-start-loading',
                    )
                },
            )


            guestContents.on(
                'did-stop-loading',
                () => {
                    console.log(
                        '[WEBVIEW] did-stop-loading',
                    )
                },
            )


            guestContents.on(
                'did-finish-load',
                () => {
                    console.log(
                        '[WEBVIEW] did-finish-load',
                    )
                },
            )


            /*
             * ==================================
             * NAVIGATION START
             * ==================================
             */

            guestContents.on(
                'did-start-navigation',
                (
                    _event,
                    url,
                    isInPlace,
                    isMainFrame,
                ) => {
                    console.log(
                        '[WEBVIEW] did-start-navigation:',
                        {
                            url,
                            isInPlace,
                            isMainFrame,
                        },
                    )
                },
            )


            /*
             * ==================================
             * IN-PAGE NAVIGATION
             * ==================================
             *
             * Здесь ничего не отменяем.
             * Это просто изменение URL внутри
             * одной страницы.
             */

            guestContents.on(
                'did-navigate-in-page',
                (
                    _event,
                    url,
                    isMainFrame,
                ) => {
                    console.log(
                        '[WEBVIEW] did-navigate-in-page:',
                        {
                            url,
                            isMainFrame,
                        },
                    )
                },
            )


            /*
             * ==================================
             * LOAD ERRORS
             * ==================================
             */

            guestContents.on(
                'did-fail-load',
                (
                    _event,
                    errorCode,
                    errorDescription,
                    validatedURL,
                    isMainFrame,
                ) => {
                    console.error(
                        '[WEBVIEW] did-fail-load:',
                        {
                            errorCode,
                            errorDescription,
                            validatedURL,
                            isMainFrame,
                        },
                    )
                },
            )
        },
    )


    /*
     * ======================================
     * RENDERER LOADED
     * ======================================
     */

    win.webContents.on(
        'did-finish-load',
        () => {
            console.log(
                '[MAIN] renderer loaded',
            )


            win?.webContents.send(
                'main-process-message',
                new Date().toLocaleString(),
            )
        },
    )


    /*
     * ======================================
     * LOAD APPLICATION
     * ======================================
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
 * ==========================================
 * APP READY
 * ==========================================
 */

app.whenReady().then(() => {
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
})


/*
 * ==========================================
 * ALL WINDOWS CLOSED
 * ==========================================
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