import type { AnchorHTMLAttributes, ReactNode } from 'react';

interface SocialAuthButtonProps extends Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'href'
> {
    href: string;
    icon: ReactNode;
    children: ReactNode;
}

export default function SocialAuthButton({
    href,
    icon,
    children,
    className = '',
    ...props
}: SocialAuthButtonProps) {
    return (
        <a
            {...props}
            href={href}
            className={`flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-[#414141] bg-[#252525] text-sm font-semibold text-white/90 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
        >
            {icon}
            {children}
        </a>
    );
}
