import type { ReactNode } from 'react';
import InputError from './InputError';
import InputLabel from './InputLabel';
import TextInput, { type TextInputProps } from './TextInput';

interface AuthFieldProps extends Omit<TextInputProps, 'className' | 'id'> {
    id: string;
    label: string;
    error?: string;
    inputClassName?: string;
    labelAction?: ReactNode;
    leadingIcon?: ReactNode;
    endAdornment?: ReactNode;
}

export default function AuthField({
    id,
    label,
    error,
    inputClassName = '',
    labelAction,
    leadingIcon,
    endAdornment,
    ...inputProps
}: AuthFieldProps) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between">
                <InputLabel htmlFor={id} value={label} className="mb-0" />
                {labelAction}
            </div>

            <div className="relative">
                {leadingIcon && (
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2">
                        {leadingIcon}
                    </span>
                )}
                <TextInput
                    {...inputProps}
                    id={id}
                    className={`${leadingIcon ? 'pl-10 ' : ''}${endAdornment ? 'pr-10 ' : ''}${inputClassName}`}
                />
                {endAdornment && (
                    <span className="absolute top-1/2 right-3 -translate-y-1/2">
                        {endAdornment}
                    </span>
                )}
            </div>

            <InputError message={error} />
        </div>
    );
}
