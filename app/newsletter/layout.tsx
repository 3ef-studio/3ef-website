import DarkSurface from "@/components/DarkSurface";

export default function NewsletterLayout({ children }: { children: React.ReactNode }) {
  return <DarkSurface className="font-system">{children}</DarkSurface>;
}
