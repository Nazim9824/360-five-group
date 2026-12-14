import PageHero from "@/components/sections/PageHero";
import TeamLeadership from "@/components/sections/team/TeamLeadership";
import TeamPartners from "@/components/sections/team/TeamPartners";
import { TEAM_HERO } from "@/content/team-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("team");

export default function TeamPage() {
  return (
    <main id="main" tabIndex={-1} data-page="team">
      <PageHero banner="team" introBelow title={TEAM_HERO.title} paragraphs={TEAM_HERO.paragraphs} />
      <TeamLeadership />
      <TeamPartners />
    </main>
  );
}
