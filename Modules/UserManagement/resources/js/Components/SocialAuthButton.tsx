import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface SocialAuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon: ReactNode;
    children: ReactNode;
}

export default function SocialAuthButton({
    icon,
    children,
    className = '',
    type = 'button',
    ...props
}: SocialAuthButtonProps) {
    return (
        <button
            {...props}
            type={type}
            className={`flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-[#414141] bg-[#252525] text-sm font-semibold text-white/90 transition-colors disabled:cursor-not-allowed ${className}`}
        >
            {icon}
            {children}
        </button>
    );
}
