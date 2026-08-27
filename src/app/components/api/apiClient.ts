const API_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000'

export async function apiFetch(
    path: string,
    options: RequestInit = {},
) {
    const token =
        localStorage.getItem(
            'prompter-access-token',
        )

    const headers = new Headers(
        options.headers,
    )

    headers.set(
        'Content-Type',
        'application/json',
    )

    if (token) {
        headers.set(
            'Authorization',
            `Bearer ${token}`,
        )
    }

    console.log(
        '[API] token:',
        token
            ? `${token.slice(0, 20)}...`
            : 'NO TOKEN',
    )

    console.log(
        '[API] headers:',
        Object.fromEntries(headers.entries()),
    )

    const response = await fetch(
        `${API_URL}${path}`,
        {
            ...options,
            headers,
        },
    )


    return response
}