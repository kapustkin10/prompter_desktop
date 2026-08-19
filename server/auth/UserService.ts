export class UserService {
    getUserByToken(token: string) {
        return {
            id: token,
            plan: 'free' as const,
        }
    }
}