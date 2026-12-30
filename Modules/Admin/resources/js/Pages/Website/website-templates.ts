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

const section = (
    title: string,
    body: string,
    timelineDate?: string,
): WebsiteSection => ({
    title,
    body,
    ...(timelineDate ? { timeline_date: timelineDate } : {}),
});

const sectionGroup = (
    heading: string,
    sections: WebsiteSection[],
    layout: WebsiteSectionGroup['layout'] = 'cards',
    theme: WebsiteSectionGroup['theme'] = 'primary',
    options: Partial<
        Omit<WebsiteSectionGroup, 'heading' | 'layout' | 'sections' | 'theme'>
    > = {},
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
    ...options,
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
        tagline: 'Future-ready software. Human-centered engineering.',
        description:
            'A modern, product-led starting point for software teams building intelligent products, resilient platforms, and lasting customer experiences.',
        accentColor: '#4f46e5',
        pages: [
            page({
                slug: 'home',
                label: 'Home',
                eyebrow: 'Software for the world being built now',
                title: 'Make your next big idea work in the real world.',
                description:
                    'We help ambitious teams turn complex ideas into secure, intelligent digital products—from first prototype to resilient platform—with strategy, thoughtful design, and senior engineering in one team.',
                sections_heading: 'A software partner for your next horizon',
                sections_layout: 'carousel',
                sections_theme: 'ocean',
                sections_animation: 'fade',
                sections_hover_effect: 'glow',
                sections_transition: 'slow',
                sections_component_library: 'material-ui',
                sections: [
                    section(
                        'Digital product engineering',
                        'Shape a clear product vision, then bring it to life with intuitive interfaces and dependable web and mobile applications.',
                    ),
                    section(
                        'Applied AI and automation',
                        'Find practical uses for AI, intelligent assistants, and workflow automation—with human oversight, measurable goals, and responsible data practices.',
                    ),
                    section(
                        'Cloud-native platforms',
                        'Design resilient cloud architecture, deployment pipelines, and platform foundations that can grow with real demand.',
                    ),
                    section(
                        'Data and connected systems',
                        'Connect APIs and business systems, make trusted data easier to use, and turn operational signals into useful decisions.',
                    ),
                    section(
                        'Security and software quality',
                        'Build privacy, accessibility, testing, and observability into the product lifecycle instead of leaving them until launch.',
                    ),
                    section(
                        'Modernization and architecture',
                        'Evolve legacy platforms in manageable steps, reduce technical friction, and protect the business capabilities that already work.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'Built for the details that earn trust',
                        [
                            section(
                                'Security from day one',
                                'Make threat awareness, access controls, and safe defaults part of product decisions from the start.',
                            ),
                            section(
                                'Accessible by design',
                                'Create inclusive experiences that work across devices, input methods, and a range of user needs.',
                            ),
                            section(
                                'Operational clarity',
                                'Give teams practical visibility into performance, reliability, and what to improve next.',
                            ),
                        ],
                        'cards',
                        'forest',
                        {
                            animation: 'zoom',
                            hover_effect: 'scale',
                            transition: 'slow',
                        },
                    ),
                ],
                cta_label: 'Plan a project',
            }),
            page({
                slug: 'services',
                label: 'Services',
                eyebrow: 'Capabilities across the product lifecycle',
                title: 'One team for the hard, high-value work.',
                description:
                    'Bring product strategy, experience design, software engineering, and modern operations together around the outcomes your organization needs.',
                sections_heading: 'Engineering services that move the roadmap',
                sections_layout: 'cards',
                sections_theme: 'violet',
                sections_animation: 'rise',
                sections_hover_effect: 'glow',
                sections_transition: 'slow',
                sections_component_library: 'material-ui',
                sections: [
                    section(
                        'Product strategy and experience',
                        'Turn customer insight and business goals into a focused roadmap, clear architecture, and accessible product experience.',
                    ),
                    section(
                        'Custom software engineering',
                        'Build maintainable web applications, mobile products, internal tools, and the services that power them.',
                    ),
                    section(
                        'AI and intelligent automation',
                        'Prototype and integrate AI capabilities, automate repeatable work, and keep people accountable for important decisions.',
                    ),
                    section(
                        'Cloud and platform engineering',
                        'Create cloud foundations, automated delivery workflows, and reliable services that are easier to operate.',
                    ),
                    section(
                        'Data, APIs, and integrations',
                        'Connect the tools you rely on and make information flow securely across products, teams, and customer journeys.',
                    ),
                    section(
                        'Modernization and reliability',
                        'Reduce technical debt, improve resilience, and evolve core systems without putting essential operations on hold.',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'Flexible ways to extend your team',
                        [
                            section(
                                'Launch a focused product squad',
                                'Bring product, design, and engineering together around a defined outcome and a reviewable delivery plan.',
                            ),
                            section(
                                'Strengthen an existing team',
                                'Add experienced specialists who collaborate with your people, tools, and delivery practices.',
                            ),
                            section(
                                'Get clarity before you commit',
                                'Use an architecture review or discovery sprint to understand options, risks, and the best next step.',
                            ),
                        ],
                        'list',
                        'ocean',
                    ),
                ],
                cta_label: 'Discuss your roadmap',
            }),
            page({
                slug: 'approach',
                label: 'Our approach',
                eyebrow: 'A practical partnership, without black boxes',
                title: 'Move with clarity. Build for the long term.',
                description:
                    'We make decisions visible, work closely with the people who know your business, and adapt the plan as evidence—not guesswork—guides the next step.',
                sections_heading: 'A delivery system designed for momentum',
                sections_layout: 'timeline',
                sections_theme: 'ocean',
                sections_animation: 'rise',
                sections_hover_effect: 'glow',
                sections_timeline_line_color: '#4f46e5',
                sections_timeline_dot_style: 'diamond',
                sections_timeline_appearance: 'alternating',
                sections: [
                    section(
                        'Align on the outcome',
                        'Bring stakeholders, user needs, and technical realities together to define the right problem and a useful first milestone.',
                        '01 / ALIGN',
                    ),
                    section(
                        'Prototype the experience',
                        'Make assumptions tangible with workflows and prototypes, then learn from users before investing in a larger build.',
                        '02 / EXPLORE',
                    ),
                    section(
                        'Engineer in the open',
                        'Deliver tested increments with clear demos, documented decisions, and a shared view of progress and risk.',
                        '03 / DELIVER',
                    ),
                    section(
                        'Improve with evidence',
                        'Use real usage, operational signals, and team feedback to decide what to strengthen or build next.',
                        '04 / EVOLVE',
                    ),
                ],
                additional_section_groups: [
                    sectionGroup(
                        'Principles that keep quality visible',
                        [
                            section(
                                'Secure and responsible by default',
                                'Treat privacy, threat awareness, and appropriate human oversight as first-class product requirements.',
                            ),
                            section(
                                'Quality at every handoff',
                                'Use pragmatic testing, code review, and observability to make software easier to trust and operate.',
                            ),
                            section(
                                'Your team stays in control',
                                'Share knowledge, decisions, and practical documentation so your organization can own what comes next.',
                            ),
                        ],
                        'cards',
                        'forest',
                    ),
                ],
                cta_label: 'Meet the team',
            }),
            page({
                slug: 'contact',
                label: 'Contact',
                eyebrow: 'Start with the opportunity',
                title: 'Tell us what you are building toward.',
                description:
                    'Share the opportunity, the constraint, or the idea your team is exploring. We will help you turn the conversation into a clear, practical next step.',
                sections_heading: 'A first conversation with momentum',
                sections_theme: 'violet',
                sections: [
                    section(
                        'A new product or AI opportunity',
                        'Explore the users, business outcome, and smallest valuable experiment before committing to a full build.',
                    ),
                    section(
                        'A platform ready to evolve',
                        'Talk through reliability, modernization, integrations, or the technical decisions slowing your roadmap.',
                    ),
                    section(
                        'A team that needs a partner',
                        'Discuss where additional product and engineering experience can help your people move forward with confidence.',
                    ),
                ],
                cta_label: 'Book a discovery call',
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
