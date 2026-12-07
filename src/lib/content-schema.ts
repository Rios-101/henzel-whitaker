import { z } from 'zod';

const text = z.string().trim().min(1).max(1200);
const heading = z.string().trim().min(1).max(180);
const optionalText = z.string().trim().max(1200);
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
export const imageSource = z
  .string()
  .max(1000)
  .refine(
    (value) =>
      !value ||
      /^\/(?!\/)[a-zA-Z0-9/_.-]+$/.test(value) ||
      /^https:\/\//.test(value),
    'Use a local image path or an HTTPS image URL.',
  );
const intro = z.object({ eyebrow: heading, title: heading, description: text });
export const contentSchema = z
  .object({
    site: z.object({
      name: heading,
      descriptor: heading,
      tagline: heading,
      location: heading,
      email: z.union([z.literal(''), z.email()]),
      phone: z.string().max(80),
      address: optionalText,
      linkedIn: z.union([z.literal(''), z.url().startsWith('https://')]),
      instagram: z.union([z.literal(''), z.url().startsWith('https://')]),
      x: z.union([z.literal(''), z.url().startsWith('https://')]),
      seoTitle: heading,
      seoDescription: z.string().min(1).max(320),
      footerText: text,
      legalNotice: text,
    }),
    hero: z.object({
      eyebrow: heading,
      title: heading,
      description: text,
      image: imageSource,
      imageAlt: heading,
      note: heading,
    }),
    about: z.object({
      eyebrow: heading,
      title: heading,
      paragraphs: z.array(text).min(1).max(6),
      image: imageSource,
      imageAlt: heading,
      imageCaption: heading,
    }),
    principles: z
      .array(z.object({ title: heading, description: text }))
      .min(1)
      .max(6),
    practiceIntro: intro,
    practices: z
      .array(
        z.object({
          id: slug,
          category: heading,
          title: heading,
          description: text,
          services: z.array(heading).min(1).max(20),
        }),
      )
      .min(1)
      .max(20),
    peopleIntro: intro,
    people: z
      .array(
        z.object({
          id: slug,
          name: heading,
          role: heading,
          bio: text,
          photo: imageSource,
          published: z.boolean(),
        }),
      )
      .max(30),
    culture: z.object({
      eyebrow: heading,
      title: heading,
      description: text,
      values: z
        .array(z.object({ title: heading, description: text }))
        .min(1)
        .max(10),
    }),
    quote: z.object({ text: text, attribution: heading }),
    insightsIntro: intro,
    insights: z
      .array(
        z.object({
          slug,
          category: heading,
          title: heading,
          excerpt: text,
          body: z.string().trim().max(30000),
          date: z.union([z.literal(''), z.iso.date()]),
          published: z.boolean(),
        }),
      )
      .max(40),
    newsletter: z.object({
      eyebrow: heading,
      title: heading,
      description: text,
    }),
    contact: z.object({
      eyebrow: heading,
      title: heading,
      description: text,
      formNotice: text,
    }),
  })
  .superRefine((data, ctx) => {
    for (const [key, ids] of [
      ['practices', data.practices.map((x) => x.id)],
      ['people', data.people.map((x) => x.id)],
      ['insights', data.insights.map((x) => x.slug)],
    ] as const) {
      if (new Set(ids).size !== ids.length)
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: 'Each entry must have a unique identifier.',
        });
    }
    data.insights.forEach((article, i) => {
      if (article.published && (!article.body || !article.date))
        ctx.addIssue({
          code: 'custom',
          path: ['insights', i],
          message: 'Published articles need a body and publication date.',
        });
    });
  });
export type SiteContent = z.infer<typeof contentSchema>;
export const enquiryAreas = [
  'Corporate & Commercial',
  'Dispute Resolution',
  'Real Estate & Property',
  'Technology, GRC & Innovation',
  'Careers / Internship',
  'Other',
] as const;
export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  phone: z.string().trim().max(40).optional().default(''),
  area: z.enum(enquiryAreas),
  message: z.string().trim().min(10).max(5000),
  consent: z.literal(true),
  website: z.string().max(200).optional().default(''),
});
export const subscriptionSchema = z.object({
  email: z.email().max(254),
  consent: z.literal(true),
  website: z.string().max(200).optional().default(''),
});
export const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(12, 'Use at least 12 characters.').max(128),
});
