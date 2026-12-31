// components/DarkSurface.tsx
//
// The site's original dark theme, kept for pages designed against it (Idea Forge and
// the parked domain newsletter). Everything inside gets the `.dark` tokens.

export default function DarkSurface({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`dark bg-background text-foreground ${className}`}>
      <div className="mx-auto max-w-6xl px-4">{children}</div>
    </div>
  );
}
