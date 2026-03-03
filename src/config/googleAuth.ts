const GOOGLE_CLIENT_ID_PLACEHOLDER_PREFIX = 'CHANGE_ME';
const GOOGLE_CLIENT_ID_REQUIRED_SUFFIX = '.apps.googleusercontent.com';
const DEFAULT_GOOGLE_USERNAME = 'google_user';

export interface GoogleTokenPayload {
    sub?: string;
    email?: string;
    name?: string;
    picture?: string;
}

export const getGoogleClientId = (): string => {
    return (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
};

export const isGoogleClientIdConfigured = (): boolean => {
    const clientId = getGoogleClientId();
    return (
        clientId.length > 0 &&
        !clientId.toUpperCase().startsWith(GOOGLE_CLIENT_ID_PLACEHOLDER_PREFIX) &&
        clientId.endsWith(GOOGLE_CLIENT_ID_REQUIRED_SUFFIX)
    );
};

const decodeBase64Url = (value: string): string => {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const escaped = Array.from(binary)
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('');
    return decodeURIComponent(escaped);
};

export const parseGoogleIdToken = (idToken: string): GoogleTokenPayload | null => {
    try {
        const parts = idToken.split('.');
        if (parts.length < 2) {
            return null;
        }
        const payloadJson = decodeBase64Url(parts[1]);
        return JSON.parse(payloadJson) as GoogleTokenPayload;
    } catch {
        return null;
    }
};

const sanitizeUsername = (raw: string): string => {
    return raw
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '')
        .replace(/^[._-]+|[._-]+$/g, '')
        .slice(0, 32);
};

export const suggestUsernameFromGoogle = (payload: GoogleTokenPayload | null): string => {
    if (!payload) {
        return DEFAULT_GOOGLE_USERNAME;
    }

    const emailPrefix = payload.email?.split('@')[0] ?? '';
    const nameNoSpaces = (payload.name ?? '').replace(/\s+/g, '');
    const byEmail = sanitizeUsername(emailPrefix);
    const byName = sanitizeUsername(nameNoSpaces);

    return byEmail || byName || DEFAULT_GOOGLE_USERNAME;
};
