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
