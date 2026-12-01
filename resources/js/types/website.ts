export interface WebsiteSection {
    title: string;
    body: string;
    image_url?: string | null;
    image_alt?: string | null;
}

export type WebsiteSectionTheme =
    | 'default'
    | 'primary'
    | 'ocean'
    | 'forest'
    | 'violet'
    | 'sunset';

export interface WebsiteSectionGroup {
    heading: string;
    theme?: WebsiteSectionTheme | null;
    sections: WebsiteSection[];
}

export interface WebsitePageContent {
    slug: string;
    label: string;
    eyebrow: string;
    title: string;
    description: string;
    body: string | null;
    body_heading?: string | null;
    sections_heading?: string | null;
    sections_theme?: WebsiteSectionTheme | null;
    image_url?: string | null;
    image_alt?: string | null;
    sections: WebsiteSection[];
    additional_section_groups?: WebsiteSectionGroup[];
    cta_label: string;
    cta_url: string;
    show_in_navigation: boolean;
}

export interface WebsiteSettingsData {
    site_name: string;
    site_tagline: string;
    contact_email: string;
    contact_phone: string;
    pages: WebsitePageContent[];
}

export interface PublicWebsitePage extends WebsitePageContent {
    url: string;
}

export interface PublicWebsiteData extends WebsiteSettingsData {
    navigation: PublicWebsitePage[];
    page: PublicWebsitePage;
    pages: PublicWebsitePage[];
}
