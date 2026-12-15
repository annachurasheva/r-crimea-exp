# TASK-006F: CSS-щит темы — иконка-якорь заголовка и полноширинные плееры

Контекст: визуальное ревью TASK-006 (коммит 4aaeb19) и TASK-006R. Тема
Retypeset, Astro 6, Node 24.5.0 (в песочнице НЕТ — сборку не запускать).
Сети нет. Единственный изменяемый файл: `src/styles/extension.css`.

## 0. Точки входа

1. `src/styles/extension.css` — сюда добавляется CSS-щит.
2. Тест-пост `src/content/posts/test-video-embeds.md` — на нём видны дефекты.

## 1. Дефект

При визуальном ревью TASK-006 (плееры `::ok`/`::vk`/`::rutube`) обнаружены
два дефекта ТЕМЫ (не обработчиков директив — код TASK-006 корректен):

1. **Иконка-якорь заголовка** («звено цепи») без размерных ограничений
   растягивается на всю колонку (~600px) вместо 1em.
2. **Плееры рендерятся на ~300px** вместо полной ширины колонки: `figure`
   в теме сжимается по содержимому, и `width:100%` у iframe разрешается
   к intrinsic-ширине.

## 2. Сделать

Добавить в `src/styles/extension.css` CSS-щит (селекторы точечные — TOC,
mermaid, github-карточки, стили lite-youtube не задеваются):

```css
/* TASK-006F (ревью 2026-12-16): иконка-якорь заголовка ("звено цепи")
   без размерных ограничений раздувалась на всю колонку. Возвращаем 1em. */
article :is(h1, h2, h3, h4, h5, h6) a svg,
article a[href^="#"] > svg {
  width: 1em !important;
  height: 1em !important;
  display: inline-block;
  vertical-align: -0.125em;
}

/* Плееры ::rutube/::ok/::vk: рамка ratio на всю колонку текста.
   figure в теме сжимается по содержимому, iframe падал до intrinsic 300px. */
article figure {
  display: block;
  width: 100%;
}
article figure > iframe {
  width: 100%;
}
```

## 3. Не делать

- Не добавлять атрибуты директив, пакеты, fetch.
- Не трогать TOC, mermaid, github-карточки, стили lite-youtube.
- Не менять контракты `RUTUBE.md`, `docs/OK.md`, `docs/VK.md`.

## 4. Приёмка (владелица, живая машина)

1. `pnpm dev`, затем Ctrl+F5 (сброс кэша CSS).
2. У заголовков — маленькая цепочка в строку текста.
3. Плееры 16/9 и 9/16 — на всю ширину колонки.
4. TOC и оглавление без изменений.
5. `pnpm build` — код выхода 0; `astro check` — 0 ошибок.

## 5. Статус

Визуальный PASS принят (2026-12-16). Ревью пройдено.

## Коммит для человека

fix(theme): constrain heading-anchor icon to 1em; full-width ratio embed figures
