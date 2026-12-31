export default function AuthDivider({ label }: { label: string }) {
    return (
        <div className="flex items-center gap-3 text-xs text-white/50">
            <span className="h-px flex-1 bg-white/15" />
            <span className="shrink-0">{label}</span>
            <span className="h-px flex-1 bg-white/15" />
        </div>
    );
}
