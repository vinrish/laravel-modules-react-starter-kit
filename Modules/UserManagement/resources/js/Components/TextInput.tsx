import {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useRef,
    type InputHTMLAttributes,
} from 'react';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
    isFocused?: boolean;
}

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
    function TextInput(
        { type = 'text', className = '', isFocused = false, ...props },
        ref,
    ) {
        const localRef = useRef<HTMLInputElement>(null);

        useImperativeHandle(ref, () => localRef.current!);

        useEffect(() => {
            if (isFocused) {
                localRef.current?.focus();
            }
        }, [isFocused]);

        return (
            <input
                {...props}
                type={type}
                ref={localRef}
                className={
                    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors duration-150 placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-none disabled:opacity-50 ' +
                    className
                }
            />
        );
    },
);

export default TextInput;
