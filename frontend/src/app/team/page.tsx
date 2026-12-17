import PageHero from "@/components/layout/PageHero";
import TeamLeadership from "@/components/team/TeamLeadership";
import TeamPartners from "@/components/team/TeamPartners";
import { TEAM_HERO } from "@/data/team-page";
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
