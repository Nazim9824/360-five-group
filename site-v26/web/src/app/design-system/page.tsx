import type { Metadata } from "next";
import type { ReactNode } from "react";
import { COLOUR_GROUPS, LAYOUT_TOKENS, RADIUS_TOKENS, SPACE_TOKENS } from "@/components/design-system/token-list";
import PresenceDemo from "@/components/design-system/PresenceDemo";
import g from "@/components/design-system/Gallery.module.css";
import Container from "@/components/layout/Container";
import Grid, { GridItem } from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Button from "@/components/ui/Button";
import ButtonGroup from "@/components/ui/ButtonGroup";
import Card from "@/components/ui/Card";
import ChipList from "@/components/ui/ChipList";
import CtaPanel from "@/components/ui/CtaPanel";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import InlineLink from "@/components/ui/InlineLink";
import NumberedList from "@/components/ui/NumberedList";
import ServiceCard from "@/components/ui/ServiceCard";
import Text from "@/components/ui/Text";
import { SAMPLES as S } from "@/content/design-system-samples";
import { SERVICES } from "@/content/services";
import { SITE } from "@/content/site";
import { BREAKPOINTS } from "@/lib/breakpoints";
import { serviceHref } from "@/lib/routes";

/*
 * Design-system reference page. Not part of the website: it is not linked from the
 * navigation and is not indexed (like every page before launch). Remove it before launch
 * (docs/design-system.md lists what to delete).
 * All sample text is approved content copied from the static site (src/content/design-system-samples.ts).
 */
export const metadata: Metadata = { title: `${SITE.name}${SITE.titleSeparator}Design system` };

const GROUPS = [
  ["colour", "Colour"],
  ["typography", "Typography"],
  ["spacing", "Spacing, radii and breakpoints"],
  ["surfaces", "Borders, shadows and gradients"],
  ["layout", "Container and grids"],
  ["buttons", "Buttons and calls to action"],
  ["cards", "Cards and lists"],
  ["accessibility", "Keyboard and focus"],
] as const;

function Group({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section id={id} className={g.group} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={g.groupTitle}>
        {title}
      </h2>
      <p className={g.groupNote}>{note}</p>
      {children}
    </section>
  );
}

/** A labelled specimen. `sample` marks it for the component tests. */
/** `frame`: "box" (padded, outlined), "flush" (outlined, no padding) or "bare" (none, full container width). */
function Spec({ name, detail, sample, frame = "box", children }: { name: string; detail?: string; sample: string; frame?: "box" | "flush" | "bare"; children: ReactNode }) {
  return (
    <div className={g.spec}>
      <p className={g.label}>
        <code>{name}</code>
        {detail && <span>{detail}</span>}
      </p>
      <div className={frame === "box" ? g.frame : frame === "flush" ? g.frameFlush : undefined} data-sample={sample}>
        {children}
      </div>
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <main id="main" tabIndex={-1} data-page="design-system" className={g.page}>
      <Container>
        <Heading level={1} variant="page-title">
          Design system
        </Heading>
        <p className={g.intro}>
          Reference for the reusable tokens and components of the Next.js site. Every value comes from the approved static
          website; every sample text is approved content. This page is not part of the website.
        </p>
        <nav aria-label="Design system sections">
          <ul className={g.toc}>
            {GROUPS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>

        <Group id="colour" title="Colour" note="Colour tokens (CSS custom properties in src/styles/tokens.css). Red is used only in photos, banners, presence cards and the footer frame.">
          {COLOUR_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className={g.subTitle}>{group.title}</h3>
              <ul className={g.swatches}>
                {group.tokens.map(([name, value]) => (
                  <li key={name} className={g.swatch} data-token={name}>
                    <div className={g.chip} style={{ background: `var(${name})` }} />
                    <div className={g.swatchText}>
                      <code>{name}</code>
                      <span>{value}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Group>

        <Group id="typography" title="Typography" note="Inter Display, self-hosted (Regular 400, Medium 500, SemiBold 600, Bold 700, ExtraBold 800). Sizes scale smoothly with the screen width. Component: <Heading level variant tone> and <Text variant tone>.">
          <Spec name='Heading variant="display"' detail="32px → 56px · SemiBold · line height 1.08 · tracking −0.03em" sample="heading-display" frame="flush">
            <div className={g.photo}>
              <Eyebrow tone="on-image">{S.heroEyebrow}</Eyebrow>
              <Heading level={2} variant="display" tone="white" data-source={S.heroTitle.source}>
                {S.heroTitle.text}
                <span>{S.heroTitle.highlight}</span>
              </Heading>
              <Text variant="lede" tone="soft" data-source={S.heroLede.source}>
                {S.heroLede.text}
              </Text>
            </div>
          </Spec>
          <Spec name='Heading variant="page-title"' detail="38px → 72px · SemiBold · line height 1.04 · tracking −0.04em" sample="heading-page-title">
            <Heading level={2} variant="page-title" data-source={S.pageTitle.source}>
              {S.pageTitle.text}
            </Heading>
          </Spec>
          <Spec name='Heading variant="section"' detail="Home sections · 30px → 48px · SemiBold · line height 1.08" sample="heading-section">
            <Heading level={2} variant="section" tone="strong">
              {S.homeServicesTitle}
            </Heading>
          </Spec>
          <Spec name='Heading variant="section-inner"' detail="Services, Our Team, Contact Us · 28px → 44px · line height 1.1" sample="heading-section-inner">
            <Heading level={2} variant="section-inner" data-source={S.teamSectionTitle.source}>
              {S.teamSectionTitle.text}
            </Heading>
          </Spec>
          <Spec name='Heading variant="card" · "service" · "tile" · "person" · "item"' detail="Card, service, address, team member and value titles" sample="heading-small">
            <div className={g.stackSm}>
              <Heading level={3} variant="card">
                {S.mission.title}
              </Heading>
              <Heading level={3} variant="service" data-source={S.serviceTitle.source}>
                {S.serviceTitle.text}
              </Heading>
              <Heading level={3} variant="tile" data-source={S.contactTiles[0].title.source}>
                {S.contactTiles[0].title.text}
              </Heading>
              <Heading level={3} variant="person" data-source={S.person.name.source}>
                {S.person.name.text}
              </Heading>
              <Heading level={3} variant="item">
                {S.values[0].title}
              </Heading>
            </div>
          </Spec>
          <Spec name='Eyebrow tone="accent" · "grey"' detail="13px · SemiBold · uppercase · tracking 0.14em" sample="eyebrow">
            <Eyebrow>{S.heroEyebrow}</Eyebrow>
            <Eyebrow tone="grey">{S.roadmapEyebrow}</Eyebrow>
          </Spec>
          <Spec name='Text variant="lede-page" · "lead" · "intro" · "large" · "medium" · "contact" · "relaxed" · "regular" · "promise"' detail="19px → 17px · 19px · 18px · 18px → 17px · 17px → 16px · 17px · 17px → 16px · 16px · 22px → 30px" sample="text">
            <div className={g.stackMd}>
              <Text variant="lede-page" preserveLines data-source={S.pageLede.source}>
                {S.pageLede.text}
              </Text>
              <Text variant="lead" tone="ink" preserveLines data-source={S.serviceText.source}>
                {S.serviceText.text}
              </Text>
              <Text variant="intro" tone="grey" data-source={S.presenceText.source}>
                {S.presenceText.text}
              </Text>
              <Text variant="large" data-source={S.aboutText.source}>
                {S.aboutText.text}
              </Text>
              <Text variant="medium" preserveLines data-source={S.serviceListIntro.source}>
                {S.serviceListIntro.text}
              </Text>
              <Text variant="relaxed" preserveLines data-source={S.person.bio.source}>
                {S.person.bio.text}
              </Text>
              <Text variant="regular" tone="grey" data-source={S.roadmapText.source}>
                {S.roadmapText.text}
              </Text>
              <Text variant="promise" tone="ink" data-source={S.promise.source}>
                {S.promise.text}
              </Text>
            </div>
          </Spec>
        </Group>

        <Group id="spacing" title="Spacing, radii and breakpoints" note="Spacing steps, the larger fluid paddings, corner radii and the screen widths where layouts change.">
          <h3 className={g.subTitle}>Spacing scale</h3>
          <ul className={g.scale}>
            {SPACE_TOKENS.map(([name, value]) => (
              <li key={name}>
                <span>
                  <code>{name}</code> {value}
                </span>
                <span className={g.bar} style={{ width: `var(${name})` }} />
              </li>
            ))}
          </ul>
          <h3 className={g.subTitle}>Fluid spacing and widths</h3>
          <ul className={g.scale}>
            {LAYOUT_TOKENS.map(([name, value, use]) => (
              <li key={name}>
                <code>{name}</code>
                <span>
                  {value} · {use}
                </span>
              </li>
            ))}
          </ul>
          <h3 className={g.subTitle}>Corner radii</h3>
          <ul className={g.swatches}>
            {RADIUS_TOKENS.map(([name, value]) => (
              <li key={name} className={g.swatch}>
                <div className={g.chip} style={{ borderRadius: `var(${name})`, margin: "var(--space-2)", height: 56, background: "var(--hx-accent-soft)", border: 0 }} />
                <div className={g.swatchText}>
                  <code>{name}</code>
                  <span>{value}</span>
                </div>
              </li>
            ))}
          </ul>
          <h3 className={g.subTitle}>Breakpoints (src/lib/breakpoints.ts)</h3>
          <ul className={g.scale}>
            {Object.entries(BREAKPOINTS).map(([name, bp]) => (
              <li key={name}>
                <code>{name}</code>
                <span>{"min" in bp ? `${bp.min}px – ${bp.max}px` : `${bp.max}px and narrower`}</span>
              </li>
            ))}
          </ul>
        </Group>

        <Group id="surfaces" title="Borders, shadows and gradients" note="The approved design uses hairline borders and almost no shadows. Gradients appear only on photos, banners and the footer frame.">
          <Grid layout="cards-2">
            <Spec name="--border-line" detail="1px #e4e1db · tiles, lists" sample="border-line">
              <div className={g.light}>{S.contactCompany.text}</div>
            </Spec>
            <Spec name="--shadow-menu" detail="Services menu panel only" sample="shadow-menu">
              <div className={g.light} style={{ boxShadow: "var(--shadow-menu)" }}>
                {S.homeServicesTitle}
              </div>
            </Spec>
            <Spec name="--gradient-banner-shade" detail="Keeps white text readable on banner photos" sample="gradient-banner" frame="flush">
              <div className={g.banner}>
                <Heading level={3} variant="card" tone="white">
                  {S.homeServicesTitle}
                </Heading>
              </div>
            </Spec>
            <Spec name="--gradient-footer-mesh" detail="Footer frame (red to pink)" sample="gradient-footer" frame="flush">
              <div className={g.mesh} />
            </Spec>
            <Spec name="--gradient-photo-overlay" detail="Services menu photo cards" sample="gradient-overlay" frame="flush">
              <div className={g.overlay} />
            </Spec>
          </Grid>
        </Group>
      </Container>

      <Container>
        <Group id="layout" title="Container and grids" note="<Container> keeps content within 1240px and the page gutter. <Grid layout> provides the approved layouts; each changes column count at the same screen widths as the static site. <Section tone> sets the section padding and background.">
          <Spec name='Grid layout="cards-4" + ServiceCard' detail="4 → 2 (1023px) → 1 (760px) columns" sample="grid-cards-4" frame="bare">
            <Grid layout="cards-4" as="ul">
              {SERVICES.map((s) => (
                <GridItem key={s.key}>
                  <ServiceCard href={serviceHref(s.key)} name={s.name} image={{ src: `/assets/services-3d/${s.key}.webp`, width: 800, height: 600 }} />
                </GridItem>
              ))}
            </Grid>
          </Spec>
          <Spec name='Grid layout="split-about" + Card variant="feature"' detail="1.25 : 1 → stacked (900px)" sample="grid-split-about" frame="bare">
            <Grid layout="split-about">
              <div>
                <Heading level={3} variant="section" className={g.mb28}>
                  {S.aboutTitle}
                </Heading>
                <Text variant="large" data-source={S.aboutText.source}>
                  {S.aboutText.text}
                </Text>
              </div>
              <Card variant="feature" tone="sage" as="aside">
                <Text variant="promise" tone="ink" data-source={S.promise.source}>
                  {S.promise.text}
                </Text>
              </Card>
            </Grid>
          </Spec>
          <Spec name='Grid layout="split-45-55" + "stack" + PresenceCard + InfoPanel' detail="45 : 55 → stacked (900px). Select a card to show its address." sample="grid-split-45-55" frame="bare">
            <Grid layout="split-45-55">
              <div>
                <Heading level={3} variant="section" tone="strong" className={g.mb20}>
                  {S.presenceTitle.text}
                </Heading>
                <Text variant="intro" tone="grey" data-source={S.presenceText.source}>
                  {S.presenceText.text}
                </Text>
              </div>
              <PresenceDemo />
            </Grid>
          </Spec>
          <Spec name='Grid layout="split-45-55-center" + Eyebrow + ChipList' detail="45 : 55, centred → stacked (900px)" sample="grid-split-45-55-center" frame="bare">
            <Grid layout="split-45-55-center">
              <div>
                <Eyebrow tone="grey">{S.roadmapEyebrow}</Eyebrow>
                <ChipList label={S.roadmapLabel} items={S.roadmapCountries} />
              </div>
              <Text variant="regular" tone="grey" data-source={S.roadmapText.source}>
                {S.roadmapText.text}
              </Text>
            </Grid>
          </Spec>
          <Spec name='Grid layout="cards-2" + Card variant="panel"' detail="2 → 1 (900px) columns" sample="grid-cards-2" frame="bare">
            <Grid layout="cards-2">
              <Card variant="panel" tone="sky">
                <Heading level={3} variant="card">
                  {S.vision.title}
                </Heading>
                <Text variant="large" data-source={S.vision.text.source} className={g.cardText}>
                  {S.vision.text.text}
                </Text>
              </Card>
              <Card variant="panel" tone="sage">
                <Heading level={3} variant="card">
                  {S.mission.title}
                </Heading>
                <Text variant="large" data-source={S.mission.text.source} className={g.cardText}>
                  {S.mission.text.text}
                </Text>
              </Card>
            </Grid>
          </Spec>
          <Spec name='Grid layout="split-5-7" + NumberedList variant="rows"' detail="5 : 7 → stacked (900px)" sample="grid-split-5-7" frame="bare">
            <Grid layout="split-5-7">
              <Heading level={3} variant="service" data-source={S.serviceTitle.source}>
                {S.serviceTitle.text}
              </Heading>
              <div className={g.stackMd}>
                <Text variant="lead" tone="ink" preserveLines data-source={S.serviceText.source}>
                  {S.serviceText.text}
                </Text>
                <Text variant="medium" preserveLines data-source={S.serviceListIntro.source}>
                  {S.serviceListIntro.text}
                </Text>
                <NumberedList variant="rows" items={S.serviceList.map((i) => ({ key: String(i.source), content: i.text, source: i.source }))} />
              </div>
            </Grid>
          </Spec>
          <Spec name='Grid layout="split-4-8"' detail="Profile 4 : biography 8 → stacked (760px)" sample="grid-split-4-8" frame="bare">
            <Grid layout="split-4-8">
              <div>
                <div className={g.portrait} aria-hidden="true" />
                <Heading level={3} variant="person" data-source={S.person.name.source}>
                  {S.person.name.text}
                </Heading>
              </div>
              <Text variant="relaxed" preserveLines data-source={S.person.bio.source}>
                {S.person.bio.text}
              </Text>
            </Grid>
          </Spec>
          <Spec name='Section tone="surface" · "bg"' detail="Padding 64px → 120px top and bottom · white or warm off-white" sample="sections" frame="flush">
            <Section tone="surface">
              <Heading level={3} variant="section" tone="strong">
                {S.homeServicesTitle}
              </Heading>
            </Section>
            <Section tone="bg">
              <Heading level={3} variant="section-inner">
                {S.teamSectionTitle.text}
              </Heading>
            </Section>
          </Spec>
          <Spec name='Grid layout="tiles-3" + Card variant="tile"' detail="3 → 1 (900px) columns" sample="grid-tiles-3" frame="bare">
            <Grid layout="tiles-3">
              {S.contactTiles.map((tile, i) => (
                <Card key={tile.title.source} variant="tile" tone={i === 0 ? "sky" : "plain"}>
                  <Heading level={3} variant="tile" data-source={tile.title.source} className={g.tileTitle}>
                    {tile.title.text}
                  </Heading>
                  {tile.lines.map((line) => (
                    <Text key={line.source} variant="regular" preserveLines data-source={line.source} className={g.tileLine}>
                      {line.text}
                    </Text>
                  ))}
                </Card>
              ))}
            </Grid>
          </Spec>
          <Spec name='NumberedList variant="cards"' detail="3 → 2 (900px) → 1 (480px) columns" sample="numbered-cards" frame="bare">
            <NumberedList variant="cards" as="ol" items={S.partners.map((p) => ({ key: String(p.source), content: p.text, source: p.source }))} />
          </Spec>
        </Group>
      </Container>

      <Section tone="band" aria-labelledby="ds-values-title">
        <Container>
          <div data-sample="section-band">
            <Heading level={2} variant="section" tone="white" id="ds-values-title" data-source={S.valuesTitle.source} className={g.bandTitle}>
              {S.valuesTitle.text}
            </Heading>
            <Grid layout="columns-3">
              {S.values.map((v) => (
                <article key={v.source} className={g.value} data-source={v.source}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, like the static site */}
                  <img src={v.motif} alt="" width={100} height={100} />
                  <Heading level={3} variant="item" tone="white">
                    {v.title}
                  </Heading>
                  <Text variant="regular" tone="on-dark-muted">
                    {v.text}
                  </Text>
                </article>
              ))}
            </Grid>
          </div>
        </Container>
      </Section>

      <Container>
        <Group id="buttons" title="Buttons and calls to action" note="Pill buttons with an arrow. On the red photo backgrounds use light and outline-light; on light pages use accent. On narrow phones (430px and narrower) the hero buttons stack at full width.">
          <Spec name='ButtonGroup + Button variant="light" · "outline-light"' detail="50px tall · hover: light grey / white tint · focus: white ring" sample="buttons-on-image" frame="flush">
            <div className={g.photo}>
              <ButtonGroup>
                <Button variant="light" href="/services/">
                  {S.buttonServices}
                </Button>
                <Button variant="outline-light" href="/contact/">
                  {S.buttonContact}
                </Button>
              </ButtonGroup>
            </div>
          </Spec>
          <Spec name='Button variant="accent"' detail="50px tall · hover: darker blue-grey · focus: grey ring" sample="button-accent">
            <div className={g.inlineRow}>
              <Button variant="accent" href={`mailto:${S.email}`}>
                {S.buttonEmail}
              </Button>
              <Button variant="accent" type="button">
                {S.buttonContact}
              </Button>
            </div>
          </Spec>
          <Spec name='Button variant="brand"' detail="50px tall · brand red · hover: black, arrow slides right · focus: grey ring" sample="button-brand">
            <Button variant="brand" href={`mailto:${S.email}`}>
              {S.buttonEmail}
            </Button>
          </Spec>
          <Spec name='Button variant="accent" size="compact"' detail="42px tall · the header button" sample="button-compact">
            <Button variant="accent" size="compact" href="/contact/">
              {S.buttonContact}
            </Button>
          </Spec>
          <Spec name="CtaPanel" detail="Closing call to action on the Services page" sample="cta-panel" frame="bare">
            <CtaPanel
              lead={S.closing.text}
              leadSource={S.closing.source}
              action={
                <Button variant="accent" href="/contact/">
                  {S.buttonContact}
                </Button>
              }
            />
          </Spec>
          <Spec name="InlineLink" detail="Underlined accent link inside text" sample="inline-link">
            <Text variant="contact" data-source={S.website.source}>
              {S.website.prefix}
              <InlineLink href={S.website.href} target="_blank" rel="noopener">
                {S.website.text}
              </InlineLink>
            </Text>
          </Spec>
        </Group>

        <Group id="cards" title="Cards and lists" note="All card components in one place. Cards with a link or button are fully keyboard accessible.">
          <Spec name='Card variant="panel" tone="sky" · "sage"' detail="Padding 28px → 56px · 16px corners" sample="cards-panel" frame="bare">
            <Grid layout="cards-2">
              <Card variant="panel" tone="sky">
                <Heading level={3} variant="card">
                  {S.vision.title}
                </Heading>
              </Card>
              <Card variant="panel" tone="sage">
                <Heading level={3} variant="card">
                  {S.mission.title}
                </Heading>
              </Card>
            </Grid>
          </Spec>
          <Spec name="ServiceCard" detail="Hover: darker card · focus: dark ring" sample="cards-service" frame="bare">
            <Grid layout="cards-4" as="ul">
              {SERVICES.slice(0, 2).map((s) => (
                <GridItem key={s.key}>
                  <ServiceCard href={serviceHref(s.key)} name={s.name} image={{ src: `/assets/services-3d/${s.key}.webp`, width: 800, height: 600 }} />
                </GridItem>
              ))}
            </Grid>
          </Spec>
          <Spec name="ChipList" detail="Not interactive" sample="cards-chips">
            <ChipList label={S.roadmapLabel} items={S.roadmapCountries} />
          </Spec>
        </Group>

        <Group id="accessibility" title="Keyboard and focus" note="Every link and button shows a focus ring when reached with the keyboard (Tab). Mouse clicks do not show it.">
          <ul className={g.focusDemo}>
            <li>Default: 3px grey ring (#77777a), 3px away, with a white halo. Accent buttons: same ring without the halo.</li>
            <li>On red photos: 2px white ring. Service cards: 2px dark ring. Presence cards: 3px dark ring, 4px away.</li>
            <li>Presence cards are real buttons: Tab to reach, Enter or Space to select. The selected card is announced as “pressed” and the address is read out.</li>
            <li>Touch targets: buttons are 42–50px tall; navigation links 44px.</li>
            <li>Motion: the approved design has no entrance or scroll animation (the static site’s scroll-reveal script is switched off by its stylesheet on every page). Hover changes are short colour fades, and the Services menu arrow turns when the menu opens. When the device asks for reduced motion, these changes happen instantly.</li>
          </ul>
        </Group>
      </Container>
    </main>
  );
}
