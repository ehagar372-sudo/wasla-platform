import type { Metadata } from "next";
import { ArrowRight, BookOpenCheck, GraduationCap, HeartHandshake, Search, Send, UserPlus, Users, Wallet, Sparkles } from "lucide-react";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { photos } from "@/lib/photos";
import { Container, Section, SectionHeading } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PhotoSlot } from "@/components/ui/photo-slot";
import { Reveal } from "@/components/ui/reveal";
import { Accordion } from "@/components/ui/accordion";
import { ExchangeExample } from "@/components/home/exchange-example";
import { SplitWords } from "@/components/motion/split-words";
import { PointerField } from "@/components/motion/pointer-field";
import { Magnetic } from "@/components/motion/magnetic";
import { CtaBand } from "@/components/motion/cta-band";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.how.metaTitle, description: t.how.hero.text };
}

export default async function HowItWorksPage() {
  const { locale, t } = await getI18n();
  const h = t.how;

  const stepIcons = [UserPlus, GraduationCap, BookOpenCheck, Search, Send, HeartHandshake];
  const whyIcons = [Wallet, Users, Sparkles, HeartHandshake];

  // The six questions requested for this page, taken from the FAQ dictionary (single source of truth).
  // Positions in the flattened FAQ list (same order in both languages): what is WASLA, free, several skills,
  // finding a partner, how sessions work, reviewing.
  const allFaq = t.faq.groups.flatMap((g) => g.items);
  const faqItems = [0, 2, 4, 5, 7, 8].flatMap((index) => {
    const item = allFaq[index];
    return item ? [{ id: `how-${index}`, q: item.q, a: item.a }] : [];
  });

  return (
    <>
      {/* HERO */}
      <PointerField className="hero-glow relative overflow-clip border-b border-border">
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div className="sd-hero-out">
            <p className="enter enter-pop mb-5 inline-flex rounded-full bg-lavender px-4 py-1.5 text-sm font-semibold text-accent">
              {h.hero.eyebrow}
            </p>
            <h1 className="text-4xl font-black sm:text-5xl">
              <SplitWords text={h.hero.title} delay={120} />
            </h1>
            <p className="enter [--d:480ms] mt-6 max-w-xl text-lg leading-8 text-muted">{h.hero.text}</p>
            <div className="enter [--d:640ms] mt-9 flex flex-wrap gap-3">
              <Magnetic>
                <ButtonLink href="/sign-up" size="lg">
                  {h.hero.ctaPrimary}
                </ButtonLink>
              </Magnetic>
              <Magnetic>
                <ButtonLink href="/explore" variant="secondary" size="lg">
                  {h.hero.ctaSecondary}
                </ButtonLink>
              </Magnetic>
            </div>
          </div>
          <div className="sd-parallax [--px-amt:22px]">
            <div className="depth [--depth:-10]">
              <div className="media-reveal brand-live enter enter-fade [--d:180ms] rounded-[2rem] shadow-[var(--shadow-lg)] ring-1 ring-border">
                <PhotoSlot
                  file={photos.howHero.file}
                  alt={photos.howHero.alt[locale]}
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="aspect-[4/3] rounded-[2rem]"
                />
              </div>
            </div>
          </div>
        </Container>
      </PointerField>

      {/* STEPS TIMELINE */}
      <Section>
        <SectionHeading eyebrow={h.steps.eyebrow} title={h.steps.title} text={h.steps.text} />
        <ol className="relative mx-auto mt-16 max-w-3xl space-y-8">
          {/* connecting line: a faint track that fills with colour as you scroll through the steps */}
          <span aria-hidden="true" className="absolute start-7 top-2 bottom-2 w-0.5 rounded-full bg-border sm:start-8" />
          <span
            aria-hidden="true"
            className="timeline-fill absolute start-7 top-2 bottom-2 w-0.5 rounded-full bg-gradient-to-b from-primary via-ring to-primary/30 sm:start-8"
          />
          {h.steps.items.map((step, i) => {
            const Icon = stepIcons[i] ?? UserPlus;
            return (
              <li key={step.title} className="relative ps-20 sm:ps-24">
                <Reveal variant="end" delay={60}>
                  <span className="reveal-icon absolute start-0 top-0 grid size-14 place-items-center rounded-2xl bg-primary text-primary-fg shadow-[0_10px_24px_-10px_var(--primary)] sm:size-16">
                    <Icon className="size-6 sm:size-7" aria-hidden="true" />
                  </span>
                  <div className="card card-hover p-6">
                    <p className="text-sm font-bold text-accent">
                      {h.steps.stepWord} {i + 1}
                    </p>
                    <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
                    <p className="mt-2 leading-8 text-muted">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* EXAMPLE */}
      <Section tone="soft">
        <SectionHeading eyebrow={h.example.eyebrow} title={h.example.title} text={h.example.text} />
        <div className="mt-12">
          <ExchangeExample />
        </div>
      </Section>

      {/* WHY WASLA */}
      <Section>
        <SectionHeading eyebrow={h.why.eyebrow} title={h.why.title} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {h.why.items.map((item, i) => {
            const Icon = whyIcons[i] ?? Sparkles;
            return (
              <Reveal key={item.title} variant="scale" delay={i * 90} className="h-full">
                <div className="card card-hover h-full p-6">
                  <span className="icon-pop icon-fill mb-4 grid size-12 place-items-center rounded-2xl bg-lavender text-accent">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-bold leading-snug">{item.title}</h3>
                  <p className="mt-2 text-muted">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* FAQ */}
      <Section tone="soft">
        <SectionHeading eyebrow={h.faq.eyebrow} title={h.faq.title} />
        <Reveal variant="up" className="mx-auto mt-12 max-w-3xl">
          <Accordion items={faqItems} />
          <div className="mt-8 text-center">
            <Link href="/faq" className="link-underline inline-flex items-center gap-2 font-semibold text-accent">
              {h.faq.all}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </Section>

      {/* FINAL CTA */}
      <Section>
        <CtaBand title={h.cta.title} text={h.cta.text}>
          <Magnetic>
            <Link
              href="/sign-up"
              className="btn btn-sheen inline-flex min-h-12 items-center justify-center rounded-full bg-white px-8 font-bold text-[#3d1d8a] shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)] transition hover:-translate-y-0.5 hover:bg-lavender"
            >
              {h.cta.button}
            </Link>
          </Magnetic>
        </CtaBand>
      </Section>
    </>
  );
}
