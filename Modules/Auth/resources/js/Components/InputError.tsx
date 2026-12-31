import type { HTMLAttributes } from 'react';

export default function InputError({
    message,
    className = '',
    ...props
}: HTMLAttributes<HTMLParagraphElement> & { message?: string }) {
    return message ? (
        <p
            {...props}
            className={`mt-1.5 text-sm text-destructive ${className}`}
        >
            {message}
        </p>
    ) : null;
}
