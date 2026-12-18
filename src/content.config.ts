import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection } from 'astro:content'
import { allLocales, themeConfig } from '@/config'

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    // required
    title: z.string(),
    published: z.date(),
    // optional
    description: z.string().optional().default(''),
    updated: z.preprocess(
      val => val === '' ? undefined : val,
      z.date().optional(),
    ),
    tags: z.array(z.string()).optional().default([]),
    // Advanced
    draft: z.boolean().optional().default(false),
    pin: z.number().int().min(0).max(99).optional().default(0),
    toc: z.boolean().optional().default(themeConfig.global.toc),
    lang: z.enum(['', ...allLocales]).optional().default(''),
    abbrlink: z.string().optional().default('').refine(
      abbrlink => !abbrlink || /^[a-z0-9\-]*$/.test(abbrlink),
      { message: 'Abbrlink can only contain lowercase letters, numbers and hyphens' },
    ),
    // Authors (soft resolve: optional, empty array = no author)
    authorIds: z.array(z.string()).optional(),
    // Mention registries (soft resolve: optional, empty array = no mention)
    locationIds: z.array(z.string()).optional(),
    guardianIds: z.array(z.string()).optional(),
  }),
})

const about = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/about' }),
  schema: z.object({
    lang: z.enum(['', ...allLocales]).optional().default(''),
  }),
})

// Author registry schema (single YAML file with a list of entries)
const authorSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['персона', 'библиотека', 'сообщество', 'организация', 'редакция', 'источник']),
  // Internal fields
  credentials: z.string().optional(),
  access: z.string().optional(),
  license_note: z.string().optional(),
  link: z.string().optional(),
  note: z.string().optional(),
  // Schema.org common
  url: z.string().optional(),
  sameAs: z.array(z.string()).optional(),
  image: z.string().optional(),
  // Schema.org for persons
  jobTitle: z.string().optional(),
  affiliation: z.string().optional(),
  // Schema.org for organizations
  schema_type: z.string().optional(),
  legal_name: z.string().optional(),
  alternate_name: z.array(z.string()).optional(),

  // ИСПРАВЛЕНИЕ ДАТ (автоматический перевод Date-объектов в строки):
  founding_date: z.preprocess((val) => {
    if (val instanceof Date)
      return val.toISOString().split('T')[0]
    return val
  }, z.string().optional()),

  dissolution_date: z.preprocess((val) => {
    if (val instanceof Date)
      return val.toISOString().split('T')[0]
    return val
  }, z.string().optional()),

  successor: z.string().optional(),
  predecessor: z.array(z.string()).optional(),
  parent_organization: z.string().optional(),
  location: z.string().optional(),
})

const authors = defineCollection({
  loader: glob({ pattern: 'authors.yaml', base: './src/data' }),
  schema: z.array(authorSchema),
})

// ============================================================
// РЕЕСТРЫ locations / guardians (TASK-007)
// Розовые локации (locations.yaml) и хранители (guardians.yaml)
// заменяют мемориальные units/cemeteries. Оригинальные коллекции
// шаблона (posts/about) и реестр authors НЕ затронуты.
// Поля схем — строго по docs/NOTE-ROSES-REGISTRIES.md, п. 4.
// ============================================================

// Общий helper: YAML «умный парсинг» превращает дату без кавычек в Date-объект —
// возвращаем её к каноничной строке YYYY-MM-DD (тот же паттерн, что в authorSchema).
function isoDate() {
  return z.preprocess((val) => {
    if (val instanceof Date)
      return val.toISOString().split('T')[0]
    return val
  }, z.string().optional())
}

// --- Реестр локаций высадки роз: src/data/locations.yaml ---
const locationSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum([
    'частник',
    'храм',
    'монастырь',
    'дендрарий',
    'вуз',
    'питомник',
    'пансионат',
    'парк',
    'поле',
    'прочее',
  ]),
  location: z.string().optional(),
  coordinates: z.string().optional(),
  planted_date: isoDate(),
  // Опека: мягкие ссылки на guardians.yaml (soft resolve)
  guardian_ids: z.array(z.string()).optional(),
  url: z.string().optional(),
  sameAs: z.array(z.string()).optional(),
  image: z.string().optional(),
  access: z.string().optional(),
  license_note: z.string().optional(),
  note: z.string().optional(),
  schema_type: z.string().optional(),
})

// --- Реестр хранителей локаций: src/data/guardians.yaml ---
const guardianSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['персона', 'организация', 'сообщество']),
  schema_type: z.string().optional(),
  // База хранителя, если она сама является зарегистрированной локацией
  base_location_id: z.string().optional(),
  contact_person: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  location: z.string().optional(),
  url: z.string().optional(),
  sameAs: z.array(z.string()).optional(),
  image: z.string().optional(),
  access: z.string().optional(),
  license_note: z.string().optional(),
  note: z.string().optional(),
  alternate_name: z.array(z.string()).optional(),
})

const locations = defineCollection({
  loader: glob({ pattern: 'locations.yaml', base: './src/data' }),
  schema: z.array(locationSchema),
})

const guardians = defineCollection({
  loader: glob({ pattern: 'guardians.yaml', base: './src/data' }),
  schema: z.array(guardianSchema),
})

export const collections = { posts, about, authors, locations, guardians }
