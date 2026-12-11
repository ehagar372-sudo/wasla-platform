import Link from "next/link";
import { ArrowRight, BookOpenCheck, Check, GraduationCap, HeartHandshake, Search, Sparkles, UserPlus, Users, Wallet } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { getCategories, getListings } from "@/lib/data";
import { categoryPhoto, photos } from "@/lib/photos";
import { Container, Section, SectionHeading } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PhotoSlot } from "@/components/ui/photo-slot";
import { CategoryIcon } from "@/components/ui/category-icon";
import { Reveal } from "@/components/ui/reveal";
import { DemoNotice } from "@/components/ui/badge";
import { SkillCard } from "@/components/skills/skill-card";
import { SplitWords } from "@/components/motion/split-words";
import { PointerField } from "@/components/motion/pointer-field";
import { InteractiveCard } from "@/components/motion/interactive-card";
import { Magnetic } from "@/components/motion/magnetic";
import { CtaBand } from "@/components/motion/cta-band";

export default async function HomePage() {
  const { locale, t } = await getI18n();
  const h = t.home;
  const [categoriesResult, listingsResult] = await Promise.all([getCategories(locale), getListings(locale, {}, 3)]);
  const categories = categoriesResult.data;
  const featured = listingsResult.data;

  const stepIcons = [UserPlus, BookOpenCheck, Search, HeartHandshake];
  const benefitIcons = [Wallet, Sparkles, Users, BookOpenCheck];

  return (
    <>
      {/* HERO */}
      {/* HERO — opening scene: words rise in, the photo is unveiled, chips pop and follow the pointer */}
      <PointerField className="hero-glow relative overflow-clip">
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
          <div className="sd-hero-out">
            <p className="enter enter-pop mb-5 inline-flex items-center gap-2 rounded-full bg-lavender px-4 py-1.5 text-sm font-semibold text-accent">
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/50" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              {h.hero.eyebrow}
            </p>
            <h1 className="text-4xl font-black sm:text-5xl lg:text-6xl">
              <SplitWords text={h.hero.title} delay={120} />
            </h1>
            <p className="enter [--d:520ms] mt-6 max-w-xl text-lg leading-8 text-muted">{h.hero.text}</p>
            <div className="enter [--d:680ms] mt-9 flex flex-wrap gap-3">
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

          <div className="sd-parallax relative [--px-amt:26px]">
            <div className="depth [--depth:-8]">
              <div className="media-reveal brand-live enter enter-fade [--d:180ms] rounded-[2rem] shadow-[var(--shadow-lg)] ring-1 ring-border">
                <PhotoSlot
                  file={photos.hero.file}
                  alt={photos.hero.alt[locale]}
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="aspect-[4/4.3] rounded-[2rem]"
                />
              </div>
            </div>
            {/* Decorative chips illustrating the concept (marked as an example) */}
            <div aria-hidden="true" className="depth absolute -bottom-5 start-4 [--depth:16] sm:start-[-1.5rem]">
              <div className="enter enter-pop [--d:1000ms]">
                <div className="animate-float rounded-2xl border border-border bg-surface px-4 py-3 shadow-[var(--shadow-lg)]">
                  <p className="text-xs font-semibold text-muted">{h.hero.chipLabel}</p>
                  <p className="mt-1 font-bold text-accent">{h.hero.chipTeach}</p>
                  <p className="font-bold">{h.hero.chipLearn}</p>
                </div>
              </div>
            </div>
            {/* Decorative "connection": two people linked by a flowing line */}
            <div aria-hidden="true" className="depth absolute -top-5 end-4 [--depth:-18] sm:end-[-1.25rem]">
              <div className="enter enter-pop [--d:1150ms]">
                <div className="animate-float-slow flex items-center gap-1.5 rounded-2xl border border-border bg-surface/95 p-2.5 shadow-[var(--shadow-lg)]">
                  <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-primary to-ring text-white">
                    <GraduationCap className="size-[1.1rem]" />
                  </span>
                  <svg viewBox="0 0 56 16" className="connect-flow h-4 w-12">
                    <path d="M2 8 C 16 -2, 40 18, 54 8" fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
                  </svg>
                  <span className="grid size-9 place-items-center rounded-full bg-lavender text-accent">
                    <Sparkles className="size-[1.1rem]" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </PointerField>

      {/* CONCEPT */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal variant="media" className="sd-media brand-live rounded-3xl">
            <PhotoSlot
              file={photos.concept.file}
              alt={photos.concept.alt[locale]}
              className="aspect-[4/3] rounded-3xl shadow-[var(--shadow)] ring-1 ring-border"
            />
          </Reveal>
          <div>
            <SectionHeading align="start" eyebrow={h.concept.eyebrow} title={h.concept.title} text={h.concept.text} />
            <Reveal variant="stagger" delay={200}>
            <ul className="mt-8 space-y-5">
              {h.concept.points.map((p) => (
                <li key={p.title} className="flex gap-4">
                  <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-fg">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold">{p.title}</h3>
                    <p className="text-muted">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* CATEGORIES */}
      <Section tone="soft">
        <SectionHeading eyebrow={h.categories.eyebrow} title={h.categories.title} text={h.categories.text} />
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} variant="scale" delay={(i % 4) * 80} className="h-full">
              <InteractiveCard tilt={8}>
                <Link
                  href={`/explore?category=${c.slug}`}
                  className="card card-hover flex h-full flex-col overflow-hidden text-center"
                >
                  <PhotoSlot
                    file={categoryPhoto(c.slug)}
                    alt={c.name}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="photo-zoom aspect-[4/3]"
                  />
                  <span className="relative flex flex-1 flex-col items-center gap-2 px-4 pb-5 pt-9">
                    <span className="icon-pop icon-fill absolute -top-6 grid size-12 place-items-center rounded-2xl border border-border bg-surface text-accent shadow-[var(--shadow)]">
                      <CategoryIcon slug={c.slug} className="size-6" />
                    </span>
                    <span className="font-bold leading-snug">{c.name}</span>
                  </span>
                </Link>
              </InteractiveCard>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <ButtonLink href="/explore" variant="secondary">
            {h.categories.explore}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Section>

      {/* STEPS */}
      <Section>
        <SectionHeading eyebrow={h.steps.eyebrow} title={h.steps.title} text={h.steps.text} />
        <div className="relative mt-14">
        {/* connecting line that draws across the four steps (large screens) */}
        <Reveal variant="fade" className="pointer-events-none absolute inset-x-[12%] top-12 hidden lg:block">
          <span aria-hidden="true" className="reveal-line block h-0.5 rounded-full bg-gradient-to-r from-primary via-ring to-primary/20" />
        </Reveal>
        <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {h.steps.items.map((step, i) => {
            const Icon = stepIcons[i] ?? UserPlus;
            return (
              <li key={step.title}>
                <Reveal delay={i * 110} className="h-full">
                  <div className="card card-hover relative h-full p-6">
                    <span className="step-number absolute end-5 top-4 text-5xl font-black text-lavender" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="reveal-icon mb-5 grid size-12 place-items-center rounded-2xl bg-primary text-primary-fg shadow-[0_10px_24px_-10px_var(--primary)]">
                      <span className="icon-pop grid place-items-center">
                        <Icon className="size-6" aria-hidden="true" />
                      </span>
                    </span>
                    <h3 className="text-lg font-bold">{step.title}</h3>
                    <p className="mt-2 text-muted">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
        </div>
        <div className="mt-10 text-center">
          <ButtonLink href="/how-it-works" variant="ghost">
            {h.steps.learnMore}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Section>

      {/* FEATURED SKILLS */}
      <Section tone="soft">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading align="start" eyebrow={h.featured.eyebrow} title={h.featured.title} text={h.featured.text} />
          <ButtonLink href="/explore" variant="secondary">
            {h.featured.all}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </ButtonLink>
        </div>
        {listingsResult.demo && (
          <div className="mt-6">
            <DemoNotice>{t.common.demoNotice}</DemoNotice>
          </div>
        )}
        {featured.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((listing, i) => (
              <Reveal key={listing.id} variant="scale" delay={i * 110} className="h-full">
                <SkillCard listing={listing} t={t} locale={locale} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="card mt-10 p-8 text-center text-muted">{h.featured.empty}</p>
        )}
      </Section>

      {/* BENEFITS */}
      <Section>
        <SectionHeading eyebrow={h.benefits.eyebrow} title={h.benefits.title} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {h.benefits.items.map((b, i) => {
            const Icon = benefitIcons[i] ?? Sparkles;
            return (
              <Reveal key={b.title} delay={i * 90} className="h-full">
                <div className="card card-hover h-full p-6">
                  <span className="icon-pop icon-fill mb-4 grid size-12 place-items-center rounded-2xl bg-lavender text-accent">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-bold">{b.title}</h3>
                  <p className="mt-2 text-muted">{b.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* WHY KNOWLEDGE EXCHANGE MATTERS */}
      <Section tone="soft">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <SectionHeading align="start" eyebrow={h.why.eyebrow} title={h.why.title} text={h.why.text} />
            <Reveal variant="stagger" delay={250}>
            <ul className="mt-6 space-y-3">
              {h.why.points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check className="mt-1.5 size-5 shrink-0 text-success" aria-hidden="true" />
                  <span className="leading-8">{point}</span>
                </li>
              ))}
            </ul>
            </Reveal>
          </div>
          <Reveal variant="media" className="sd-media brand-live order-1 rounded-3xl lg:order-2" delay={100}>
            <PhotoSlot
              file={photos.language.file}
              alt={photos.language.alt[locale]}
              className="aspect-[4/3] rounded-3xl shadow-[var(--shadow)] ring-1 ring-border"
            />
          </Reveal>
        </div>
      </Section>

      {/* FINAL CTA */}
      <Section>
        <CtaBand title={h.cta.title} text={h.cta.text}>
          <Magnetic>
            <Link
              href="/sign-up"
              className="btn btn-sheen inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 font-bold text-[#3d1d8a] shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)] transition hover:-translate-y-0.5 hover:bg-lavender"
            >
              {h.cta.button}
            </Link>
          </Magnetic>
          <Link
            href="/explore"
            className="btn inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 px-7 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
          >
            {h.cta.secondary}
          </Link>
        </CtaBand>
      </Section>
    </>
  );
}
