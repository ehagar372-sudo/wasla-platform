import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Photograph registry.
 *
 * Real photographs from Unsplash (free to use under the Unsplash License, no attribution required;
 * credits are kept in PHOTO-CREDITS.md). They are served through next/image, so Next resizes and
 * re-encodes them (WebP/AVIF) for each screen. A file placed in /public/photos with the same role
 * can replace any of them: set `file` to its path. If a photo ever fails to load, <PhotoSlot> shows
 * the branded artwork instead of a broken image.
 */
export interface PhotoSpec {
  file: string;
  alt: Record<Locale, string>;
}

const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

export const photos = {
  // Brooke Cagle: friends laughing together around a table with laptops
  hero: {
    file: unsplash("photo-1522202176988-66273c2fd55f"),
    alt: {
      ar: "ثلاثة أصدقاء يضحكون معًا حول طاولة وأمامهم حواسيب محمولة",
      en: "Three friends laughing together around a table with laptops",
    },
  },
  // Chidera Faustina Okeke: two women studying together
  concept: {
    file: unsplash("photo-1760351561007-526f5353cc76"),
    alt: {
      ar: "امرأتان تذاكران وتتعلمان معًا على طاولة أمام حاسوب محمول",
      en: "Two women studying together at a table with a laptop",
    },
  },
  // Vitaly Gariev: two colleagues talking over a laptop
  howHero: {
    file: unsplash("photo-1758691737083-0e7fdbde0f05"),
    alt: {
      ar: "زميلان يتحدثان ويتعلمان معًا أمام حاسوب محمول",
      en: "Two colleagues talking and learning together over a laptop",
    },
  },
  // Vitaly Gariev: colleagues talking over a laptop (reserved)
  mentor: {
    file: unsplash("photo-1758691737467-fe12934ddc58"),
    alt: {
      ar: "فريق يتناقش أمام حاسوب محمول",
      en: "A team talking in front of a laptop",
    },
  },
  // Vitaly Gariev: two women working together in a sewing workshop
  about: {
    file: unsplash("photo-1753162659622-371949a713ec"),
    alt: {
      ar: "امرأتان تعملان معًا في ورشة خياطة إبداعية",
      en: "Two women working together in a creative sewing workshop",
    },
  },
  // Thomas Leblanc: two people talking at a café table
  language: {
    file: unsplash("photo-1769153662792-5510efba2d5d"),
    alt: {
      ar: "شخصان يتحدثان على طاولة في مقهى",
      en: "Two people talking at a table in a café",
    },
  },
} satisfies Record<string, PhotoSpec>;

/** One real photograph per skill category (slugs match the database categories). */
const categoryPhotos: Record<string, string> = {
  // Alicia Christin Gerald: web developer coding
  programming: unsplash("photo-1780253256194-34e5867ccb8c"),
  // Vitaly Gariev: colleagues in conversation over a laptop
  languages: unsplash("photo-1758691737467-fe12934ddc58"),
  // Theme Photos: designer with drawing tablet, laptop and colour swatches
  design: unsplash("photo-1572044162444-ad60f128bdea"),
  // Vitaly Gariev: team discussing charts around a table
  business: unsplash("photo-1758518729685-f88df7890776"),
  // Kyle Loftus: photographer with a DSLR camera
  media: unsplash("photo-1533231432516-553b08545547"),
  // Clay Banks: open notebook with pen and pencils on a desk
  writing: unsplash("photo-1761322572550-967ea8c0bfd9"),
  // Brent Gorwin: man reading and journaling outside a coffee shop
  personal: unsplash("photo-1526941780295-0d86f47a8842"),
  // Austin Pacheco: photographer outdoors (any other category)
  other: unsplash("photo-1523295433367-08fa9ba06685"),
};

/** Cover photo for a skill category; unknown categories get a general photo, so no card is ever empty. */
export function categoryPhoto(slug: string | null | undefined): string {
  return (slug && categoryPhotos[slug]) || categoryPhotos.other!;
}
