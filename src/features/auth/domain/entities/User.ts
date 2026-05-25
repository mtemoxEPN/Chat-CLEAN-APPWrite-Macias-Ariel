export type UserRole = 'seller' | 'client';

export interface User {
    id:         string;
    email:      string;
    username:   string;
    avatarUrl?: string;
    role:       UserRole;
}