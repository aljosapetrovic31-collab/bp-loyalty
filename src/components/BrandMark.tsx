// Custom decorative mark — thin line antler + hook silhouette.
// NOT the store logo. Used as a small accent in headers.
export default function BrandMark({ size = 28, color = 'var(--gold-500)' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* antler */}
        <path d="M22 50 L22 28 M22 28 L14 22 M22 28 L12 30 M22 28 L22 18 M22 18 L16 12 M22 18 L26 14" />
        {/* fish hook */}
        <path d="M42 14 L42 38 Q42 48 32 48 Q24 48 24 40" />
        <circle cx="42" cy="12" r="1.6" fill={color} stroke="none" />
      </g>
    </svg>
  );
}
