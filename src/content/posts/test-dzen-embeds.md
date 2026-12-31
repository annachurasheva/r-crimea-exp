---
title: "Тест: встраивание видео Dzen (dzen.ru)"
published: 2026-12-31
tags:
  - тест
draft: false
lang: 'ru'
---

# Тест встраивания Dzen

Проверка директивы `::dzen` (обработчик `src/plugins/remark-leaf-directives.mjs`).
`id` — токен из кода «Поделиться → Встроить» (вида `om0b1bEUIAAA`); embed-адрес — `dzen.ru/embed/<id>`. Авто-плей выключен (`autoplay=0`).

## Dzen — горизонтальное видео, рамка 16/9

::dzen{id="om0b1bEUIAAA"}

## Dzen — вертикальное видео, рамка 9/16

::dzen{id="om1uS2KkKAAA" ratio="9/16"}

## Dzen — вертикальный шортс, рамка 9/16

::dzen{id="om1soT1QIAAA" ratio="9/16"}

## Dzen — вертикальное видео, рамка 9/16

::dzen{id="om1tHbUUIAAA" ratio="9/16"}

## Проверка ошибок — warn в консоли, блок НЕ создан

::dzen{id=""}

::dzen{id="abc"}

## Проверка неизвестного ratio — warn + откат на 16/9

::dzen{id="om0b1bEUIAAA" ratio="21/9"}

## Таблица «ссылка → директива»

| Платформа | Ссылка | Директива |
| --- | --- | --- |
| Dzen | `https://dzen.ru/video/watch/{hex}` | `::dzen{id="{embed-token}"}` |
| Dzen | `https://dzen.ru/shorts/{hex}` | `::dzen{id="{embed-token}" ratio="9/16"}` |

## Не поддерживается

- Ссылка `dzen.ru/shorts/...?share_to=link` без embed-кода — комбайн не может собрать `::dzen{id=...}` (нет токена).
