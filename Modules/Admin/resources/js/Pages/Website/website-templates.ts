import type {
    WebsitePageContent,
    WebsiteSection,
    WebsiteSectionGroup,
    WebsiteSettingsData,
} from '@landingpage/types/website';

export interface WebsiteTemplate {
    id: string;
    name: string;
    category: string;
    organization: string;
    tagline: string;
    description: string;
    accentColor: string;
    pages: WebsitePageContent[];
}

type WebsiteTemplatePage = Pick<
    WebsitePageContent,
    'slug' | 'label' | 'eyebrow' | 'title' | 'description' | 'sections'
> &
    Partial<
        Omit<
            WebsitePageContent,
            'slug' | 'label' | 'eyebrow' | 'title' | 'description' | 'sections'
        >
    >;

const section = (title: string, body: string): WebsiteSection => ({
    title,
    body,
});

const sectionGroup = (
    heading: string,
    sections: WebsiteSection[],
    layout: WebsiteSectionGroup['layout'] = 'cards',
    theme: WebsiteSectionGroup['theme'] = 'primary',
): WebsiteSectionGroup => ({
    heading,
    theme,
    layout,
    animation: 'rise',
    exit_animation: 'none',
    hover_effect: 'lift',
    transition: 'normal',
    component_library: 'built-in',
    list_scroll_effect: 'none',
    sections,
});

const page = (content: WebsiteTemplatePage): WebsitePageContent => ({
    body: null,
    sections_heading: 'Explore what we offer',
    sections_theme: 'primary',
    sections_layout: 'cards',
    sections_animation: 'rise',
    sections_exit_animation: 'none',
    sections_hover_effect: 'lift',
    sections_transition: 'normal',
    sections_component_library: 'built-in',
    sections_list_scroll_effect: 'none',
    sections_timeline_line_color: '#2563eb',
    sections_timeline_dot_style: 'solid',
    sections_timeline_appearance: 'cards',
    image_url: null,
    image_alt: null,
    additional_section_groups: [],
    cta_label: 'Talk with our team',
    cta_url: '/contact',
    show_in_navigation: true,
    ...content,
});

export const WEBSITE_TEMPLATES: WebsiteTemplate[] = [
    {
        id: 'software-development',
        name: 'Software development company',
        category: 'Technology',
        organization: 'Northstar Digital',
        tagline: 'Thoughtful software. Measurable progress.',
        description:
            'A confident, product-led starting point for engineering studios and software consultancies.',
        accentColor: '#2563eb',
        pages: [
            page({
                slug: 'home',
                label: 'Home',
                eyebrow: 'Digital products, built to move you forward',
                title: 'Make your next big idea work in the real world.',
                description:
                    'We partner with ambitious teams to design, build, and improve software that solves meaningful business problems.',
                sections_heading: 'Engineering for what comes next',
                sections_theme: 'ocean',
                sections: [
                    section(
                        'Product engineering',
                        'Turn an early idea into a dependable product with discovery, design, and full-stack development working as one team.',
                    ),
                    section(
                        'Cloud platforms',
                        'Build secure, scalable foundations that keep your services responsive as your customers and ambitions grow.',
                    ),
                    section(
                        'Modernization',
                        'Improve existing systems in practical steps, preserving the value you have already built while reducing friction.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'A clear path from idea to impact',
                        [
                            section(
                                'Discover',
                                'Align on user needs, business goals, and a focused first release.',
                            ),
                            section(
                                'Deliver',
                                'Ship in small, reviewable increments with transparent progress.',
                            ),
                            section(
                                'Improve',
                                'Use real feedback and performance data to guide what comes next.',
                            ),
                        ],
                        'timeline',
                        'violet',
                    ),
                ],
                cta_label: 'Plan a project',
            }),
            page({
                slug: 'services',
                label: 'Services',
                eyebrow: 'Expertise that meets your roadmap',
                title: 'The right skills for your next release.',
                description:
                    'Bring product strategy, design, engineering, and delivery together around the outcomes your organization needs.',
                sections_heading: 'Ways we can work together',
                sections_layout: 'list',
                sections_theme: 'violet',
                sections: [
                    section(
                        'Web and mobile products',
                        'Create accessible customer and team experiences across the devices people already use.',
                    ),
                    section(
                        'Cloud and platform engineering',
                        'Improve reliability, deployment confidence, and the foundations behind your product.',
                    ),
                    section(
                        'Quality and delivery',
                        'Make releases safer with pragmatic testing, automation, and clear engineering practices.',
                    ),
                ],
                cta_label: 'Discuss your roadmap',
            }),
            page({
                slug: 'approach',
                label: 'Our approach',
                eyebrow: 'Practical partnership, no black boxes',
                title: 'A team that works in the open.',
                description:
                    'We keep decisions visible, invite the right people into the process, and shape the work around what we learn together.',
                sections_heading: 'What you can expect',
                sections_theme: 'forest',
                sections: [
                    section(
                        'Small, useful milestones',
                        'Frequent reviews keep the work understandable and make it easier to adapt as priorities change.',
                    ),
                    section(
                        'Security by design',
                        'Treat privacy, access, and operational needs as part of product quality from the start.',
                    ),
                ],
                cta_label: 'Meet the team',
            }),
            page({
                slug: 'contact',
                label: 'Contact',
                eyebrow: 'Start a conversation',
                title: 'Tell us what you are working toward.',
                description:
                    'Share a little about your product, your team, or the challenge you want to solve. We will help you find a practical next step.',
                sections_heading: 'A useful first conversation',
                sections: [
                    section(
                        'Bring your questions',
                        'No polished brief required. A goal, a rough idea, or a tricky constraint is a good place to begin.',
                    ),
                    section(
                        'Leave with direction',
                        'We will talk through your context and suggest a clear way to explore the opportunity.',
                    ),
                ],
                cta_label: 'Send an inquiry',
            }),
        ],
    },
    {
        id: 'school',
        name: 'School',
        category: 'Education',
        organization: 'Evergreen Academy',
        tagline: 'A place to belong, learn, and grow.',
        description:
            'A welcoming school website structure for introducing learning programs, admissions, and campus life to families.',
        accentColor: '#0f766e',
        pages: [
            page({
                slug: 'home',
                label: 'Home',
                eyebrow: 'Curiosity has a place here',
                title: 'Every learner deserves room to flourish.',
                description:
                    'Discover a caring school community where students are known, challenged, and supported at every step.',
                sections_heading: 'A strong foundation for every student',
                sections_theme: 'forest',
                sections: [
                    section(
                        'Learning with purpose',
                        'Thoughtful teaching helps students build knowledge, confidence, and a lasting love of learning.',
                    ),
                    section(
                        'A community that cares',
                        'Students, families, and educators work together to create a safe and encouraging school culture.',
                    ),
                    section(
                        'Possibilities beyond the classroom',
                        'Arts, athletics, clubs, and service give every student new ways to discover their strengths.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'A connected school day',
                        [
                            section(
                                'Arrive and connect',
                                'Start the day with a warm welcome and the information students need.',
                            ),
                            section(
                                'Learn and explore',
                                'Move between focused lessons, collaboration, and hands-on discovery.',
                            ),
                            section(
                                'Share progress',
                                'Keep families informed about learning, events, and the moments worth celebrating.',
                            ),
                        ],
                        'cards',
                        'ocean',
                    ),
                ],
                cta_label: 'Plan a visit',
            }),
            page({
                slug: 'academics',
                label: 'Academics',
                eyebrow: 'Learning designed around growth',
                title: 'Strong foundations. Wider horizons.',
                description:
                    'Explore a balanced academic experience that pairs high expectations with guidance tailored to each learner.',
                sections_heading: 'Programs for every stage',
                sections_theme: 'ocean',
                sections: [
                    section(
                        'Early learning',
                        'Build confidence through play, discovery, language, and meaningful relationships.',
                    ),
                    section(
                        'Elementary years',
                        'Connect core skills with creative projects and a growing sense of independence.',
                    ),
                    section(
                        'Secondary pathways',
                        'Prepare for further study and life beyond school with rich subject choices and individual guidance.',
                    ),
                ],
                cta_label: 'Ask about programs',
            }),
            page({
                slug: 'admissions',
                label: 'Admissions',
                eyebrow: 'Your family is welcome here',
                title: 'Find out if Evergreen feels like home.',
                description:
                    'Our admissions team will help you understand the school, the application process, and the next step for your family.',
                sections_heading: 'Getting started is simple',
                sections_layout: 'list',
                sections_theme: 'sunset',
                sections: [
                    section(
                        'Get to know us',
                        'Explore the campus, meet our educators, and bring your questions to a conversation or visit.',
                    ),
                    section(
                        'Share your application',
                        'Our team will explain the documents and information needed for your student’s application.',
                    ),
                    section(
                        'Plan the next step',
                        'We will stay in touch about timelines, decisions, and preparing for the school year.',
                    ),
                ],
                cta_label: 'Contact admissions',
            }),
            page({
                slug: 'campus-life',
                label: 'Campus life',
                eyebrow: 'Belonging beyond the classroom',
                title: 'A school community full of possibility.',
                description:
                    'See how friendships, shared traditions, creative interests, and team experiences make school days memorable.',
                sections_heading: 'Make space for what you love',
                sections: [
                    section(
                        'Arts and expression',
                        'Make, perform, and share ideas through music, visual arts, theater, and more.',
                    ),
                    section(
                        'Clubs and community',
                        'Find a place to contribute, try something new, and connect with others.',
                    ),
                ],
                cta_label: 'Visit our campus',
            }),
            page({
                slug: 'contact',
                label: 'Contact',
                eyebrow: 'We are here to help',
                title: 'Let’s talk about your student’s next chapter.',
                description:
                    'Connect with our school team for questions about learning, admissions, campus visits, or everyday school life.',
                sections_heading: 'Choose the right conversation',
                sections: [
                    section(
                        'Admissions questions',
                        'Ask about grade levels, application steps, and arranging a visit.',
                    ),
                    section(
                        'School community',
                        'Reach out about programs, events, or ways to connect with the school.',
                    ),
                ],
                cta_label: 'Get in touch',
            }),
        ],
    },
    {
        id: 'accounting-software',
        name: 'Accounting software',
        category: 'Finance technology',
        organization: 'Ledgerly',
        tagline: 'Clear books. Confident decisions.',
        description:
            'A product-focused template for accounting platforms that need to explain features, security, and plans clearly.',
        accentColor: '#7c3aed',
        pages: [
            page({
                slug: 'home',
                label: 'Home',
                eyebrow: 'Accounting that keeps up with you',
                title: 'Know where your business stands.',
                description:
                    'Bring everyday bookkeeping, useful reports, and a clearer view of cash flow into one straightforward workspace.',
                sections_heading: 'A calmer way to manage the numbers',
                sections_theme: 'violet',
                sections: [
                    section(
                        'Books that stay current',
                        'Organize income and expenses in one place so your records are easier to review and share.',
                    ),
                    section(
                        'Reports with context',
                        'See the trends behind your activity and make day-to-day decisions with better information.',
                    ),
                    section(
                        'Less repetitive work',
                        'Create a consistent routine for invoices, recurring entries, and important reminders.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'From daily activity to a clearer picture',
                        [
                            section(
                                'Bring it together',
                                'Collect transactions and documents in an organized workspace.',
                            ),
                            section(
                                'Review with confidence',
                                'Check balances, outstanding invoices, and recent activity.',
                            ),
                            section(
                                'Plan the next move',
                                'Use current reports to prepare for conversations and decisions.',
                            ),
                        ],
                        'list',
                        'ocean',
                    ),
                ],
                cta_label: 'Explore Ledgerly',
            }),
            page({
                slug: 'features',
                label: 'Features',
                eyebrow: 'The essentials, without the clutter',
                title: 'A practical toolkit for your finances.',
                description:
                    'Show customers how your product supports everyday accounting work, from records and invoices to reporting.',
                sections_heading: 'Tools for the work you do every day',
                sections_theme: 'ocean',
                sections: [
                    section(
                        'Income and expenses',
                        'Keep transactions categorized and records easy to find when it is time to review them.',
                    ),
                    section(
                        'Invoices and payments',
                        'Prepare professional invoices and track what has been sent, paid, or needs attention.',
                    ),
                    section(
                        'Business reporting',
                        'Bring key activity into reports that help owners and advisors understand the bigger picture.',
                    ),
                ],
                cta_label: 'See the platform',
            }),
            page({
                slug: 'security',
                label: 'Security',
                eyebrow: 'Built for responsible financial work',
                title: 'Make trust part of the product story.',
                description:
                    'Use this page to explain your real privacy, access, backup, and support practices in clear language.',
                sections_heading: 'Security information customers look for',
                sections_theme: 'forest',
                sections: [
                    section(
                        'Account access',
                        'Describe how customers control sign-in, permissions, and access to their financial information.',
                    ),
                    section(
                        'Data handling',
                        'Explain your data protection, retention, and backup practices using your verified policies.',
                    ),
                ],
                cta_label: 'Ask about security',
            }),
            page({
                slug: 'plans',
                label: 'Plans',
                eyebrow: 'Find the right fit',
                title: 'Simple plans for different ways of working.',
                description:
                    'Introduce your packages and help prospective customers compare the capabilities that matter to them.',
                sections_heading: 'Choose a plan that can grow with you',
                sections_layout: 'cards',
                sections_theme: 'sunset',
                sections: [
                    section(
                        'Essentials',
                        'For small teams building a reliable routine for everyday bookkeeping.',
                    ),
                    section(
                        'Growth',
                        'For growing businesses that need more reporting and room for collaboration.',
                    ),
                    section(
                        'Advisor',
                        'For firms supporting multiple clients with organized workflows and shared visibility.',
                    ),
                ],
                cta_label: 'Compare plans',
            }),
            page({
                slug: 'contact',
                label: 'Contact',
                eyebrow: 'A better view starts here',
                title: 'Let’s find the right tools for your work.',
                description:
                    'Talk with our team about your business, your current process, or what you need from an accounting platform.',
                sections_heading: 'We can help you get oriented',
                sections: [
                    section(
                        'Product questions',
                        'Ask about workflows, features, and how to get started with Ledgerly.',
                    ),
                    section(
                        'Support and partnerships',
                        'Find the right contact for account questions or advisor relationships.',
                    ),
                ],
                cta_label: 'Contact Ledgerly',
            }),
        ],
    },
    {
        id: 'microfinance',
        name: 'Microfinance',
        category: 'Community finance',
        organization: 'Haven Community Finance',
        tagline: 'Local relationships. More possibilities.',
        description:
            'A people-first structure for community finance organizations to explain services, eligibility, and how to connect.',
        accentColor: '#b45309',
        pages: [
            page({
                slug: 'home',
                label: 'Home',
                eyebrow: 'Financial services rooted in community',
                title: 'Make room for your next step.',
                description:
                    'We work alongside individuals and small businesses to make financial guidance and responsible services more approachable.',
                sections_heading: 'A partner for your plans',
                sections_theme: 'sunset',
                sections: [
                    section(
                        'Designed for local needs',
                        'Start with a conversation about the goals, constraints, and opportunities in your community.',
                    ),
                    section(
                        'Guidance with respect',
                        'Get clear information about available services, requirements, and the questions to ask.',
                    ),
                    section(
                        'Support for small businesses',
                        'Explore resources for building a business, managing working capital, and planning ahead.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'A transparent way to get started',
                        [
                            section(
                                'Share your goals',
                                'Tell us what you are working toward and what kind of support you are seeking.',
                            ),
                            section(
                                'Review your options',
                                'Discuss eligibility, terms, responsibilities, and available alternatives.',
                            ),
                            section(
                                'Choose your next step',
                                'Move forward with clear information and a plan that fits your situation.',
                            ),
                        ],
                        'timeline',
                        'forest',
                    ),
                ],
                cta_label: 'Talk with an advisor',
            }),
            page({
                slug: 'services',
                label: 'Services',
                eyebrow: 'Options for people and enterprises',
                title: 'Services shaped around your goals.',
                description:
                    'Use this page to explain the services your organization actually offers, who may qualify, and how applications work.',
                sections_heading: 'Explore available support',
                sections_layout: 'list',
                sections_theme: 'forest',
                sections: [
                    section(
                        'Small business financing',
                        'Describe the financing options available to local entrepreneurs and the criteria used to assess applications.',
                    ),
                    section(
                        'Group and community programs',
                        'Explain any group-based or community-led programs, including participation expectations.',
                    ),
                    section(
                        'Financial capability resources',
                        'Share workshops, planning tools, and referrals that help people make informed decisions.',
                    ),
                ],
                cta_label: 'Ask about services',
            }),
            page({
                slug: 'how-it-works',
                label: 'How it works',
                eyebrow: 'Clear information at every step',
                title: 'Know what to expect before you apply.',
                description:
                    'Outline your real process so people can prepare, understand their commitments, and make a considered choice.',
                sections_heading: 'A thoughtful application process',
                sections_layout: 'timeline',
                sections_timeline_line_color: '#b45309',
                sections_timeline_dot_style: 'diamond',
                sections_timeline_appearance: 'alternating',
                sections_theme: 'sunset',
                sections: [
                    section(
                        'Start with a conversation',
                        'Discuss your plans, questions, and the services that may fit your needs.',
                    ),
                    section(
                        'Review the details',
                        'Go over requirements, costs, repayment terms, and other responsibilities before deciding.',
                    ),
                    section(
                        'Make an informed choice',
                        'Take the time you need to understand your options and ask for clarification.',
                    ),
                ],
                cta_label: 'Speak with our team',
            }),
            page({
                slug: 'community',
                label: 'Our community',
                eyebrow: 'Progress happens together',
                title: 'Local knowledge makes a difference.',
                description:
                    'Share community partnerships, financial education, and verified stories that reflect your organization’s work.',
                sections_heading: 'Growing opportunity close to home',
                sections_theme: 'ocean',
                sections: [
                    section(
                        'Community partnerships',
                        'Introduce the local organizations and networks that help people find trusted support.',
                    ),
                    section(
                        'Learning and connection',
                        'Highlight practical workshops and resources available to people in your community.',
                    ),
                ],
                cta_label: 'Connect with us',
            }),
            page({
                slug: 'contact',
                label: 'Contact',
                eyebrow: 'Start with a question',
                title: 'We will help you understand your options.',
                description:
                    'Contact our team to learn about services, requirements, or local resources. There is no need to have everything figured out first.',
                sections_heading: 'A respectful first step',
                sections: [
                    section(
                        'Ask about eligibility',
                        'We can explain general requirements and what information may be useful to bring.',
                    ),
                    section(
                        'Find local support',
                        'If another resource is a better fit, we can help point you toward the right place.',
                    ),
                ],
                cta_label: 'Contact an advisor',
            }),
        ],
    },
    {
        id: 'hospital',
        name: 'Hospital',
        category: 'Healthcare',
        organization: 'Harborview Health',
        tagline: 'Care that sees the whole person.',
        description:
            'A calm, patient-centered starting point for hospitals to present services, specialties, and practical visitor information.',
        accentColor: '#0891b2',
        pages: [
            page({
                slug: 'home',
                label: 'Home',
                eyebrow: 'Here for your health and wellbeing',
                title: 'Care begins with listening.',
                description:
                    'Find compassionate care, trusted information, and a team ready to help you understand the next step.',
                sections_heading: 'Care designed around people',
                sections_theme: 'ocean',
                sections: [
                    section(
                        'Coordinated care',
                        'Connect with the right services and care professionals as your needs change.',
                    ),
                    section(
                        'Clear patient information',
                        'Prepare for appointments and understand what to expect before, during, and after a visit.',
                    ),
                    section(
                        'A welcoming community hospital',
                        'Meet a team committed to respectful care for patients, families, and caregivers.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'Support through your visit',
                        [
                            section(
                                'Before you arrive',
                                'Review appointment details, directions, and the information you may need.',
                            ),
                            section(
                                'During your visit',
                                'Our team can help you navigate services and find answers to your questions.',
                            ),
                            section(
                                'After care',
                                'Understand follow-up instructions and who to contact with non-urgent questions.',
                            ),
                        ],
                        'list',
                        'forest',
                    ),
                ],
                cta_label: 'Find a service',
            }),
            page({
                slug: 'services',
                label: 'Services',
                eyebrow: 'Find care close to home',
                title: 'Explore services for every stage of care.',
                description:
                    'Use this page to help patients find the clinical services and support programs available at your hospital.',
                sections_heading: 'Services and support',
                sections_theme: 'ocean',
                sections: [
                    section(
                        'Primary and family care',
                        'Share how patients can connect with general health services and ongoing care teams.',
                    ),
                    section(
                        'Specialty services',
                        'Introduce your hospital’s specialties, referral pathways, and appointment information.',
                    ),
                    section(
                        'Diagnostic and outpatient care',
                        'Explain available appointments, preparation guidance, and where patients can find results information.',
                    ),
                ],
                cta_label: 'Ask about services',
            }),
            page({
                slug: 'patient-guide',
                label: 'Patient guide',
                eyebrow: 'Helpful details before your visit',
                title: 'Feel more prepared for care.',
                description:
                    'Give patients and families a clear place to find appointment, accessibility, visitor, and follow-up information.',
                sections_heading: 'Plan your visit',
                sections_layout: 'list',
                sections_theme: 'forest',
                sections: [
                    section(
                        'Appointments and preparation',
                        'Explain how to book, reschedule, and prepare for the services your hospital provides.',
                    ),
                    section(
                        'Getting here and getting around',
                        'Add verified directions, parking guidance, accessibility details, and entrance information.',
                    ),
                    section(
                        'Visitors and caregivers',
                        'Share current visitor guidelines and practical support for caregivers and families.',
                    ),
                ],
                cta_label: 'Contact patient services',
            }),
            page({
                slug: 'about',
                label: 'About us',
                eyebrow: 'A team rooted in care',
                title: 'Committed to healthier communities.',
                description:
                    'Introduce your people, your mission, and the values that guide the way you care for your community.',
                sections_heading: 'What guides our work',
                sections: [
                    section(
                        'Respect and partnership',
                        'Listen to patients and families, communicate clearly, and involve people in decisions about their care.',
                    ),
                    section(
                        'Care close to home',
                        'Build connections with community organizations and local care providers.',
                    ),
                ],
                cta_label: 'Meet Harborview',
            }),
            page({
                slug: 'contact',
                label: 'Contact',
                eyebrow: 'We are ready to help',
                title: 'Find the right team for your question.',
                description:
                    'Contact Harborview for general information, appointments, patient services, or help finding the right department.',
                sections_heading: 'Choose a starting point',
                sections: [
                    section(
                        'Appointments and services',
                        'Reach out for non-urgent questions about available services and scheduling.',
                    ),
                    section(
                        'Patient and visitor support',
                        'Get help with directions, accessibility, visiting information, and patient resources.',
                    ),
                ],
                cta_label: 'Contact Harborview',
            }),
        ],
    },
];

export const buildWebsiteFromTemplate = (
    template: WebsiteTemplate,
    currentWebsite: WebsiteSettingsData,
): WebsiteSettingsData => ({
    ...currentWebsite,
    site_name: template.organization,
    site_tagline: template.tagline,
    pages: template.pages.map((templatePage) => ({
        ...templatePage,
        sections: templatePage.sections.map((templateSection) => ({
            ...templateSection,
        })),
        additional_section_groups: templatePage.additional_section_groups?.map(
            (group) => ({
                ...group,
                sections: group.sections.map((groupSection) => ({
                    ...groupSection,
                })),
            }),
        ),
    })),
});
