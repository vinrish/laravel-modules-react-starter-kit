export type User = {
    id: number | string;
    name: string;
    email: string;
    avatar?: string | null;
    avatar_url?: string | null;
    email_verified_at: string | null;
    roles?: string[];
    permissions?: string[];
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
    [key: string]: unknown; // This allows for additional properties...
};

export type BrowserSession = {
    id: string;
    agent: {
        is_desktop: boolean;
        is_mobile: boolean;
        is_tablet: boolean;
        platform: string;
        browser: string;
    };
    ip_address: string | null;
    is_current_device: boolean;
    last_active: string;
    last_active_timestamp: number;
};

export type Auth = {
    user: User | null;
};
