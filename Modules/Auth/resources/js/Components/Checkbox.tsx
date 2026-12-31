import type { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'h-4 w-4 rounded border-input bg-background text-primary accent-primary focus:ring-primary focus:ring-offset-0 ' +
                className
            }
        />
    );
}
