# PROMPT-CLEAN-GITVERSE-1 — чистовая ветка clean-gitverse для публикации на gitverse

## ПРЕАМБУЛА (GigaIDE)

Ты работаешь в облачном IDE с копией репозитория roses-crimea. Правила:

1. Сначала создай ветку clean-gitverse от main и работай ТОЛЬКО в ней.
   Никаких изменений, коммитов и пушей в main. Финальный пуш — только ветки clean-gitverse.
2. Донорские фрагменты восстановления — ТОЛЬКО из папки donor-ref/ в корне
   проекта (это копии шаблона astro-theme-retypeset). Иных источников донора нет;
   восстанавливать «по памяти» запрещено — только дословно из donor-ref/.
3. Границы: правишь ТОЛЬКО файлы из списка правок промпта. Не рефакторить,
   не «улучшать», не трогать соседние файлы, не менять форматирование вне правок.
4. После каждой правки — одна строка отчёта: файл → что сделано.
5. Если какая-то правка из списка невозможна или её место не находится —
   НЕ improvising: пропусти и отметь в итоговом отчёте с причиной.
6. Итог — отчёт по финальному разделу промпта (список правок, находки grep,
   самопроверка). Сборку не запускать.


> Ты — ИИ-исполнитель (кодер) в sourcecraft.dev, репозиторий mem-2026/r-crimea-exp.
> Промпт самодостаточен: работай строго по спискам ниже; всё за пределами списков —
> не делать, а внести в раздел «Находки». Сборку НЕ запускать (Node песочницы ≠ 24.5.0),
> pnpm install НЕ запускать, pnpm-lock.yaml НЕ трогать.
> Рабочая ветка main НЕ трогается: создаёшь ветку clean-gitverse от main и работаешь в ней.

## 0. Цель и контекст

Подготовить ветку, которую владелица заберёт как чистовую копию для публичного
репозитория https://gitverse.ru/annachurasheva/roses-crimea
Имя проекта: Roses Crimea.
В публичную копию не должно попасть: внутренних трекеров, архивной документации
(Qwen-эпоха), донорских артефактов, лишних контактов, ссылок на внутренние площадки.

К заданию приложены донорские файлы (брать фрагменты из них ДОСЛОВНО):
- extension-DONOR.css (донорский src/styles/extension.css)
- MediaEmbed-DONOR_astro.txt (донорский src/components/Widgets/MediaEmbed.astro)
- Head-DONOR_astro.txt (донорский src/layouts/Head.astro)
- astro-config-DONOR_ts.txt (донорский astro.config.ts)

## 1. УДАЛИТЬ (целиком, только в ветке clean-gitverse)

1. `.github/` — вся папка (решение владелицы: платформа не используется)
2. `docs/archive/` — вся папка (внутренняя память: legacy, ai-context, old-guides, pending,
   включая README-2.md — это не README, а архив переписки)
3. `docs/tasks/` — вся папка (внутренний задачник)
4. `docs/DEBTS-LEDGER.md`
5. `PROGRESS.md` (корень)
6. `SESSION-START.md` (корень)

НЕ удалять: `docs/ДОВЕРИЕ.md`, `docs/API-CALLSIGNS.md`, `docs/ARCHITECTURE-VIDEO-UPDATE.md` —
оставить и описать в «Находках» одной строкой каждый («что это»); судьбу решает владелица.

## 2. ИЗМЕНИТЬ (файл за файлом)

### 2.1 astro.config.ts — восстановить донорский конвейер Markdown (откат TASK-006)

В начало файла добавить импорты (их нет в текущей версии):

```ts
import { unified } from '@astrojs/markdown-remark'
import rehypeKatex from 'rehype-katex'
import rehypeMermaid from 'rehype-mermaid'
import remarkMath from 'remark-math'
```

Текущий блок `markdown: { ... }` заменить на донорский (verbatim, из astro-config-DONOR_ts.txt):

```ts
markdown: {
  processor: unified({
    remarkPlugins: [
      remarkDirective,
      remarkMath,
      remarkContainerDirectives,
      remarkLeafDirectives,
      remarkReadingTime,
    ],
    rehypePlugins: [
      rehypeKatex,
      [rehypeMermaid, { strategy: 'pre-mermaid' }],
      rehypeSlug,
      rehypeHeadingAnchor,
      rehypeImageProcessor,
      rehypeExternalLinks,
      rehypeCodeCopyButton,
    ],
  }),
  syntaxHighlight: {
    type: 'shiki',
    excludeLangs: ['mermaid'],
  },
  shikiConfig: {
    // Available themes: https://shiki.style/themes
    themes: {
      light: 'github-light',
      dark: 'github-dark',
    },
  },
},
```

В `vite.build` вернуть донорское значение `chunkSizeWarningLimit: 800`
(в донорском файле 800; если в текущей ветке 600 — восстановить 800 и отметить в «Находках»).

### 2.2 src/components/Widgets/MediaEmbed.astro — вернуть Mermaid

Из MediaEmbed-DONOR_astro.txt взять дословно:
1) функцию `setupMermaidEmbeds()` — вставить в начало `<script>` (перед setupYouTubeEmbeds);
2) слушатель события `theme-changed` (в доноре перезапускает рендер диаграмм при смене темы) —
   вставить в то же место, где он стоит в донорском файле.
Текущий код (YouTube, Twitter, gallery) НЕ убирать — донорская версия добавляется поверх.

### 2.3 src/layouts/Head.astro — вернуть KaTeX, убрать apiflash

1) Из Head-DONOR_astro.txt взять дословно: импорт `katexCSS` и условный рендер `<link>`
   по флагу `katexEnabled` — вставить, сохранив ВСЕ текущие инъекции
   (Article JSON-LD, authorsJsonLd, zen-verification, счётчик Метрики).
2) Блок apiflash-fallback УДАЛИТЬ: в доноре при незаданном apiflashKey og:image ведёт на
   чужой ключ и URL демо-сайта автора (api.apiflash.com ... retypeset.radishzz.cc).
   Новое поведение: если apiflashKey не задан — og:image не выдаётся вовсе.
3) Счётчик Яндекс.Метрики: ID из кода убрать, брать из themeConfig (см. 2.5).

### 2.4 src/styles/extension.css — вернуть 2 блока + консолидация щитов (долг D11)

1) Из extension-DONOR.css вернуть дословно два блока, которых нет в текущей версии:
   блок Mermaid (стили `pre.mermaid` svg) и блок «KaTeX Overflow Fix» (`.katex-display`).
2) Консолидировать слои CSS-щитов TASK-006F → 006G → 006G2 → 006G3 в ОДИН блок:
   убрать дублирующиеся правила и избыточные `!important`, СОХРАНИВ итоговое
   поведение (приёмка 376px/669px из отчётов задачника — ориентир).
   Итоговый блок пометить заголовком-комментарием: `/* CSS-щиты (консолидация 006F–006G3) */`.
3) В «Находки» — список правил, которые после консолидации остались бы без эффекта.

### 2.5 src/config.ts

- `site.title` → `<<SITE-TITLE>>` (текущее «Мемориал Корпечь, Крым» — убрать; новое имя «Roses Crimea» )
- `site.subtitle` → `<<SITE-SUBTITLE>>` (текущее «Памяти павших в ВОВ» — убрать до утверждения)
- `site.description` → `<<SITE-DESCRIPTION>>` (текущее «Списки павших. Крым Фронт 1-1942», новое «Ароматные, эфиромасличные розы. Крым» )
- `site.url` → `<<SITE-URL>>` (https://roses-crimea.htmlkin.ru/)
- `site.emails` → `['79787883649@ya.ru']` — оставить 
   Адрес `annachurashevaoutlook@yandex.ru` УДАЛИТЬ (это вход в SC,
  наружу не показывать).
- В `seo` добавить `yandexMetrikaID: '109911463'` (перенос зашитого в Head.astro ID). это новый `115246496`
  Если поле отсутствует в `src/types/index.d.ts` (interface ThemeConfig → seo) —
  добавить туда `yandexMetrikaID?: string`.

### 2.6 package.json

- `"name": "roses-crimea"`
- `"repository": "https://gitverse.ru/annachurasheva/roses-crimea"`
- `version` и всё остальное — не трогать. pnpm-lock.yaml НЕ трогать вообще.

### 2.7 Контрактные доки — чистка внутренних ссылок

`RUTUBE.md`, `VK.md`, `OK.md`, `RUTUBE-SEO.md`:
заменить ссылки/упоминания `sourcecraft.dev/mem-2026/r-crimea-exp` и
`mem-2026/r-crimea-exp` на `https://gitverse.ru/annachurasheva/roses-crimea`;
упоминания репозитория комбайна (`mem-2026/mdx-combine-clean2`) — на https://gitverse.ru/Tetyana_S/mdx-combine-clean2
«репозиторий комбайна» (  публично). Формулировки НЕ переписывать —
только адреса и названия репо.

## 3. ДОБАВИТЬ

### 3.1 README.md (корень) — записать дословно текст ниже

```markdown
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

pnpm install
pnpm dev        # разработка
pnpm build      # сборка: astro check + build + lqip
pnpm preview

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
```

(в файле README.md блок запуска оформить код-блоком bash — при записи дословно сохранить структуру)

### 3.2 docs/ADAPTATION.md — записать дословно текст ниже

```markdown
# ADAPTATION — отличия этой копии от донорского шаблона

База: тема astro-theme-retypeset (автор radishzzz, GitHub).
Правило проекта: правки донора вносятся осознанно и фиксируются здесь; логика шаблона сохраняется.

1. Реестры сущностей (TASK-007): src/data/{authors,locations,guardians}.yaml;
   коллекции и soft-resolve — src/content.config.ts; пути — src/i18n/path.ts.
2. Видео-директивы (TASK-001/006/006R): обработчики rutube/vk/ok в
   src/plugins/remark-leaf-directives.mjs; белый список пропорций ratio.
3. SEO-слой: JSON-LD Article/VideoObject в src/layouts/Head.astro;
   src/utils/feed.ts — расширение RSS (конвертер Dzen-формата, enclosure,
   categories с term; попутно исправлен баг донора follow_challenge).
4. CSS-щиты (TASK-006F–006G3, консолидированы в один блок) — правки отображения
   embed-плееров и шортов на мобильных ширинах.
5. KaTeX и Mermaid восстановлены из донора после случайного удаления при зачистке щитов.
6. apiflash-fallback донора (чужой ключ и URL демо-сайта) удалён.
7. ID Яндекс.Метрики вынесен из разметки в config.ts (seo.yandexMetrikaID).
```

## 4. НАЙТИ И ОТЧИТАТЬСЯ (не менять самому)

Поиском по всему репо (без node_modules, dist, .git, docs/archive, docs/tasks) найди вхождения:

- `korpech` и `Корпечь` (любой регистр)
- `memorial-korpech`
- `annachurashevaoutlook`
- `mem-2026` (вне уже изменённых мест §2.7)

Каждое вхождение — в «Находки»: файл:строка + контекст строки. НЕ заменять — решает владелица.

## 5. Формат отчёта

1. Список удалённых файлов (полные пути).
2. Полные тексты изменённых файлов: astro.config.ts, MediaEmbed.astro, Head.astro,
   extension.css, config.ts, package.json; по докам §2.7 — перечень внесённых замен.
3. README.md и docs/ADAPTATION.md — как записаны.
4. Раздел «Находки» (включая п. 4 и вопросы по docs/, отложенным в §1).

## 6. Самопроверка перед сдачей

- В clean-gitverse нет: .github, docs/archive, docs/tasks, PROGRESS.md, SESSION-START.md, DEBTS-LEDGER.md
- В astro.config.ts есть unified + remarkMath + rehypeKatex + rehypeMermaid
- В MediaEmbed.astro есть setupMermaidEmbeds и слушатель theme-changed
- В Head.astro есть katexCSS; НЕТ apiflash-fallback; Метрика из конфига
- В extension.css есть блоки Mermaid и KaTeX; щиты в одном блоке
- В config.ts один email; плейсхолдеры <<...>> на месте
- В package.json — roses-crimea и gitverse-URL
- README.md и docs/ADAPTATION.md на месте

## 7. Приёмка (владелица, после принятия правок)

- Синхронизировать ветку clean-gitverse локально (GitHub Desktop)
- pnpm install (строго по pnpm-lock.yaml)
- pnpm build — сборка должна пройти; в логе не должно быть warn про katex/mermaid/неизвестный ratio
- Визуально: светлая/тёмная тема, плееры, страницы локаций/хранителей
- Затем: zip чистой папки (без .git, node_modules, dist) → загрузка в gitverse
  как начальное состояние репо roses-crimea (свежая история; старая остаётся на sourcecraft)
