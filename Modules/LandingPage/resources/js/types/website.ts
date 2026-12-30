export interface WebsiteSection {
    title: string;
    body: string;
    timeline_date?: string | null;
    image_url?: string | null;
    image_alt?: string | null;
}

export type WebsiteSectionLayout = 'cards' | 'carousel' | 'list' | 'timeline';

export type WebsiteSectionTimelineDotStyle = 'solid' | 'ring' | 'diamond';

export type WebsiteSectionTimelineAppearance =
    | 'cards'
    | 'minimal'
    | 'list'
    | 'alternating';

export type WebsiteSectionAnimation =
    | 'none'
    | 'fade'
    | 'rise'
    | 'zoom'
    | 'slide'
    | 'blur';

export type WebsiteSectionExitAnimation =
    | 'none'
    | 'fade'
    | 'slide'
    | 'shrink'
    | 'blur';

export type WebsiteSectionHoverEffect = 'none' | 'lift' | 'scale' | 'glow';

export type WebsiteSectionTransition = 'fast' | 'normal' | 'slow';

export type WebsiteSectionComponentLibrary = 'built-in' | 'material-ui';

export type WebsiteSectionListScrollEffect = 'none' | 'stack-zoom';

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
    layout?: WebsiteSectionLayout | null;
    animation?: WebsiteSectionAnimation | null;
    exit_animation?: WebsiteSectionExitAnimation | null;
    hover_effect?: WebsiteSectionHoverEffect | null;
    transition?: WebsiteSectionTransition | null;
    component_library?: WebsiteSectionComponentLibrary | null;
    list_scroll_effect?: WebsiteSectionListScrollEffect | null;
    timeline_line_color?: string | null;
    timeline_dot_style?: WebsiteSectionTimelineDotStyle | null;
    timeline_appearance?: WebsiteSectionTimelineAppearance | null;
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
    sections_layout?: WebsiteSectionLayout | null;
    sections_animation?: WebsiteSectionAnimation | null;
    sections_exit_animation?: WebsiteSectionExitAnimation | null;
    sections_hover_effect?: WebsiteSectionHoverEffect | null;
    sections_transition?: WebsiteSectionTransition | null;
    sections_component_library?: WebsiteSectionComponentLibrary | null;
    sections_list_scroll_effect?: WebsiteSectionListScrollEffect | null;
    sections_timeline_line_color?: string | null;
    sections_timeline_dot_style?: WebsiteSectionTimelineDotStyle | null;
    sections_timeline_appearance?: WebsiteSectionTimelineAppearance | null;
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
