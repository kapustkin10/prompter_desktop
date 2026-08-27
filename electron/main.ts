import {
    fileURLToPath,
} from 'node:url'

import path from 'node:path'

import {
    app,
    BrowserWindow,
    shell,
    ipcMain,
} from 'electron'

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

ipcMain.on(
    'open-external-url',
    (_event, url: string) => {
        if (
            typeof url !== 'string' ||
            !/^https?:\/\//i.test(url)
        ) {
            return
        }

        void shell.openExternal(url)
    },
)

/*
 * ==========================================
 * CREATE WINDOW
 * ==========================================
 */

function createWindow() {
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
     * HIDE MENU
     * ======================================
     */

    win.setMenuBarVisibility(false)

    /*
     * ======================================
     * MAIN WINDOW NEW WINDOWS
     * ======================================
     */

    win.webContents.setWindowOpenHandler(
        ({ url }) => {
            if (
                /^https?:\/\//i.test(url)
            ) {
                void shell.openExternal(url)
            }

            return {
                action: 'deny',
            }
        },
    )

    /*
     * ======================================
     * MAIN WINDOW NAVIGATION
     * ======================================
     */

    win.webContents.on(
        'will-navigate',
        (event, url) => {
            const currentUrl =
                win?.webContents.getURL()

            if (
                currentUrl &&
                new URL(url).origin ===
                new URL(currentUrl).origin
            ) {
                return
            }

            event.preventDefault()

            if (
                /^https?:\/\//i.test(url)
            ) {
                void shell.openExternal(url)
            }
        },
    )

    /*
     * ======================================
     * TELEGRAM WEBVIEW
     * ======================================
     */

    win.webContents.on(
        'did-attach-webview',
        (_event, webContents) => {
            console.log(
                '[WEBVIEW] Telegram attached',
            )

            webContents.on(
                'did-start-loading',
                () => {
                    console.log(
                        '[WEBVIEW] start loading',
                    )
                },
            )

            webContents.on(
                'did-finish-load',
                () => {
                    console.log(
                        '[WEBVIEW] finish loading',
                    )
                },
            )

            webContents.on(
                'will-navigate',
                (event, url) => {
                    console.log(
                        '[WEBVIEW] will-navigate:',
                        url,
                    )

                    if (
                        url.startsWith(
                            'https://web.telegram.org',
                        )
                    ) {
                        return
                    }

                    event.preventDefault()

                    if (
                        /^https?:\/\//i.test(url)
                    ) {
                        console.log(
                            '[WEBVIEW] external:',
                            url,
                        )

                        void shell.openExternal(
                            url,
                        )
                    }
                },
            )

            webContents.setWindowOpenHandler(
                ({ url }) => {
                    console.log(
                        '[WEBVIEW] window-open:',
                        url,
                    )

                    if (
                        /^https?:\/\//i.test(url)
                    ) {
                        void shell.openExternal(
                            url,
                        )
                    }

                    return {
                        action: 'deny',
                    }
                },
            )
        },
    )

    /*
     * ======================================
     * RENDERER LOAD
     * ======================================
     */

    win.webContents.on(
        'did-finish-load',
        () => {
            win?.webContents.send(
                'main-process-message',
                new Date().toLocaleString(),
            )
        },
    )

    /*
     * ======================================
     * LOAD APP
     * ======================================
     */

    if (VITE_DEV_SERVER_URL) {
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
 * CLOSE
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