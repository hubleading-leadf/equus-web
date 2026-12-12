import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const str = z.string().nullish().transform((v) => v ?? '');
const num = z.number().nullish();
const feature = z.object({ feature: str, details: str });

const properties = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/properties' }),
  schema: z.object({
    title: z.string(),
    published: z.boolean().default(true),
    featured: z.boolean().default(false),
    order: z.number().nullish().transform((v) => v ?? 10),
    category: z.enum(['property', 'yacht', 'investment']),
    status: z.enum(['for-sale', 'for-rent', 'sold', 'investment']),
    propertyType: str,
    destination: z.string().nullish(),
    address: str,
    price: num,
    currency: z.string().default('EUR'),
    pricePeriod: str,
    bedrooms: num,
    bathrooms: num,
    size: str,
    specs: z.array(z.object({ label: str, value: str })).default([]),
    cover: z.string().nullish(),
    gallery: z.array(z.string()).default([]),
    video: str,
    floorPlan: z.string().nullish(),
    summary: str,
    description: str,
    highlights: z.array(z.string()).default([]),
    interiorFeatures: z.array(feature).default([]),
    exteriorFeatures: z.array(feature).default([]),
    additionalInfo: str,
    mapQuery: str,
    i18n: z.any().optional(),
  }),
});

const destinations = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/destinations' }),
  schema: z.object({ name: z.string(), order: z.number().default(10), tagline: str, image: z.string().nullish(), i18n: z.any().optional() }),
});

const team = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/team' }),
  schema: z.object({
    name: z.string(), order: z.number().default(10), badge: str, role: str,
    photo: z.string().nullish(), visible: z.boolean().default(true), i18n: z.any().optional(),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '*.mdoc', base: './src/content/posts' }),
  schema: z.object({ title: z.string(), date: z.coerce.date().nullish(), excerpt: str, cover: z.string().nullish() }),
});

export const collections = { properties, destinations, team, posts };
