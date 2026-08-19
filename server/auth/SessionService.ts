export class SessionService {
    createSession(token: string) {
        return {
            token,
            createdAt: Date.now(),
        }
    }
}