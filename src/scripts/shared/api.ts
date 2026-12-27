export async function apiWebSocket(path: string): Promise<WebSocket | undefined> {
    try {
        const socket = new WebSocket(`wss://tabify-api.elkhonizy6.workers.dev/${path}`)
        const isOpened = await new Promise((resolve) => {
            socket.onopen = () => resolve(true)
            socket.onerror = () => resolve(false)
            socket.onclose = () => resolve(false)
        })

        if (isOpened) {
            return socket
        }
    } catch (_error) {
        // ...
    }
}

export async function weatherFetch(query: string): Promise<Response | undefined> {
    try {
        return await fetch(`https://tabify-api.elkhonizy6.workers.dev/weather${query}`)
    } catch (_error) {
        // ...
    }
}

export async function apiFetch(path: string): Promise<Response | undefined> {
    try {
        return await fetch(`https://tabify-api.elkhonizy6.workers.dev${path}`)
    } catch (_error) {
        // ...
    }
}
