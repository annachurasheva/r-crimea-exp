# Roses Crimea

> <<SITE-TITLE>> — <<SITE-DESCRIPTION>>
> Сайт-архив на Astro: посты, реестры авторов/локаций/хранителей,
> видео-встройки RuTube / VK / OK / YouTube.

## О проекте

Roses Crimea — <<ОПИСАНИЕ ПРОЕКТА: 2–3 предложения, утвердит владелица>>.
Контент ведётся постами в Markdown; справочные сущности (авторы, локации,
хранители) живут в YAML-реестрах и подключаются к постам по коротким id.

## Технологии

- Astro 6 и тема [Retypeset](https://github.com/radishzzz/astro-theme-retypeset)
  (автор radishzzz) — спасибо автору за отличный шаблон
- UnoCSS, TypeScript
- pnpm 10 (зависимости фиксируются pnpm-lock.yaml)

## Запуск локально

Node 24.5.0 + "packageManager": "pnpm@10.33.0" (строго этот комплект)

```bash
pnpm install
pnpm dev        # разработка
pnpm build      # сборка: astro check + build + lqip
pnpm preview
```

## Контент

- Посты: `src/content/posts` (Markdown/MDX)
- Реестры: `src/data` — authors.yaml, locations.yaml, guardians.yaml
  Руководство редактора: `docs/REGISTRIES-GUIDE.md`
- Видео-директивы: `::rutube`, `::vk`, `::ok`, `::youtube` — контракты:
  `RUTUBE.md`, `VK.md`, `OK.md`; SEO-слой: `RUTUBE-SEO.md`

## Контакты

<<CONTACT — по решению владельца; кандидат: 79787883649@ya.ru>>

## Лицензия

См. LICENSE в корне репозитория.
