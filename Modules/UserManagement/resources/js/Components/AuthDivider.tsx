export default function AuthDivider({
    label,
    isDark = false,
}: {
    label: string;
    isDark?: boolean;
}) {
    return (
        <div
            className={`flex items-center gap-3 text-xs ${isDark ? 'text-white/50' : 'text-muted-foreground'}`}
        >
            <span
                className={`h-px flex-1 ${isDark ? 'bg-white/15' : 'bg-border'}`}
            />
            <span className="shrink-0">{label}</span>
            <span
                className={`h-px flex-1 ${isDark ? 'bg-white/15' : 'bg-border'}`}
            />
        </div>
    );
}
