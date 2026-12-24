export default function Logo({ size = 32 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            role="img"
            aria-label="Stoqwise logo"
        >
            <rect width="64" height="64" rx="14" fill="#0F766E" />
            <rect x="14" y="36" width="10" height="14" rx="2.5" fill="#FFFFFF" />
            <rect x="27" y="26" width="10" height="24" rx="2.5" fill="#FFFFFF" />
            <rect x="40" y="14" width="10" height="36" rx="2.5" fill="#FFFFFF" />
        </svg>
    )
}