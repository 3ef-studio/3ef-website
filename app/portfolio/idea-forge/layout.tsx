import localFont from "next/font/local";
import DarkSurface from "@/components/DarkSurface";

const geist = localFont({ src: "../../fonts/geist.woff2", variable: "--font-geist-sans", weight: "100 900" });

export default function IdeaForgeLayout({ children }: { children: React.ReactNode }) {
  return <DarkSurface className={`${geist.variable} font-system`}>{children}</DarkSurface>;
}
