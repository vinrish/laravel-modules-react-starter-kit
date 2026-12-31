import type { LabelHTMLAttributes, ReactNode } from 'react';

export default function InputLabel({
    value,
    className = '',
    children,
    ...props
}: LabelHTMLAttributes<HTMLLabelElement> & {
    value?: string;
    children?: ReactNode;
}) {
    return (
        <label
            {...props}
            className={`mb-1.5 block text-sm font-medium text-foreground ${className}`}
        >
            {value ? value : children}
        </label>
    );
}
