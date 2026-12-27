// app/portfolio/page.tsx
import { portfolioSections } from "@/lib/portfolio";
import { getIdeaForgeSnapshot } from "@/lib/ideaForge";
import { PortfolioVisual } from "@/components/idea-forge/PortfolioVisual";
import PortfolioClient from "./PortfolioClient";

export const metadata = {
  title: "Projects — Three Eagles Forge Studio",
  description:
    "A working portfolio of Three Eagles Forge Studio projects: VeilMark, Domain Discovery Engine, csvClean, and agentic experiments.",
};

export default function PortfolioPage() {
  // Server component: no hooks here.
  return (
    <PortfolioClient
      sections={portfolioSections}
      visuals={{ "idea-forge": <PortfolioVisual snapshot={getIdeaForgeSnapshot()} /> }}
    />
  );
}
