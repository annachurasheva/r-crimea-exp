# TASK-006R: общий ratio-хелпер (рефактор; поведение и warn-строки не менять)

Контекст: ревью TASK-006 (коммит 4aaeb19, 2026-12-15). Ratio-блок продублирован
в rutube/ok/vk; константа RUTUBE_RATIOS обслуживает три платформы. Тема Retypeset,
Astro 6, Node 24.5.0 (в песочнице НЕТ — сборку не запускать). Сети нет.
Единственный изменяемый файл: src/plugins/remark-leaf-directives.mjs.

## 1. Сделать
1. Переименовать RUTUBE_RATIOS -> EMBED_RATIOS (определение, комментарий, все использования).
2. Добавить хелпер рядом с константой:

function resolveRatio(node, name) {
  let ratio = node.attributes?.ratio ?? '16/9'
  if (!EMBED_RATIOS.includes(ratio)) {
    console.warn(`::${name}: неизвестный ratio "${ratio}" — заменён на 16/9`)
    ratio = '16/9'
  }
  return ratio
}

3. В обработчиках rutube, ok, vk заменить пятистрочный ratio-блок на:
   const ratio = resolveRatio(node, 'rutube')  // и 'ok', 'vk' соответственно.
4. Warn-строки — байт-в-байт как сейчас; контракты RUTUBE.md / docs/OK.md / docs/VK.md не менять.
5. Экранировать & в src iframe: vk (?oid=...&id=... -> &amp;id=...) и bilibili
   (все & в query) — единообразно; на поведение браузера не влияет.

## 2. Не делать
- Новых атрибутов (hash, title, sandbox и пр.), пакетов, fetch.
- Не трогать youtube/github/tweet/codepen/spotify и любые другие файлы.
- Не менять тексты warn — их дословно фиксируют контракты.

## 3. Приёмка (владелица, живая машина)
1. pnpm dev: тест-пост ok/vk и пост с ::rutube — плееры как раньше.
2. Неизвестный ratio у всех трёх директив -> те же warn-строки, умолчание 16/9.
3. pnpm build: код выхода 0; astro check: 0 ошибок.
4. В HTML src у vk/bilibili — &amp;; плейбек не изменился.

## Коммит для человека
refactor(embeds): shared resolveRatio helper (EMBED_RATIOS); escape & in vk/bilibili src
