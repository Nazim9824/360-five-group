import Section from "@/components/layout/Section";
import Button from "@/components/ui/Button";
import CtaPanel from "@/components/ui/CtaPanel";
import { SERVICES_CLOSE } from "@/content/services-page";

/** Closing call to action of the Services page (static: <section class="section service-close">). */
export default function ServicesClose() {
  const { lead, action } = SERVICES_CLOSE;
  return (
    <Section tone="bg">
      <div className="wrap">
        <CtaPanel
          lead={lead.text}
          leadSource={lead.source}
          action={
            <Button variant="accent" href={action.href}>
              {action.label}
            </Button>
          }
        />
      </div>
    </Section>
  );
}
