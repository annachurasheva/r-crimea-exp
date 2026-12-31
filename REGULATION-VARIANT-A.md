Спасибо за задачу. Я провёл разведку: нашёл цитату, прочитал оба обращения целиком и сверил их с фактическим состоянием ветки `clean-gitverse` (`package.json`, `astro.config.ts`, `pnpm-lock.yaml`). Ниже — результат и предлагаемый регламент с планом. **Файлы пока не создавал и ничего не коммитил** — сначала хочу согласовать рамки (см. вопросы в конце).

## 1. Где найдена цитата

Ваша цитата дословно находится в **issue #10**, во втором блоке описания («Результат сверки → Вывод», пункт «Вариант A»):

> **Вариант A** — привести блок зависимостей в `package.json` к значениям из `pnpm-lock.yaml` (добавить `@astrojs/markdown-remark ^7.3.10`, поднять `astro`/`@astrojs/mdx`/`katex`/`mermaid`/`unocss`/`typescript` и т.д. до spec из lock, синхронизировать `patchedDependencies`). Lock-файл и `pnpm install` не трогаю. → даёт зелёную сборку.

В **issue #9** этой формулировки нет — там есть родственный, но другой вариант «A» (в таблице): «Добавить `"@astrojs/markdown-remark": "^7.1.0"` в `dependencies` `package.json`». Обращения без комментариев (`commentsCount: 0`).

## 2. Что дают два обращения вместе (сверка фактов)

- **Причина падения CI (#10, #9):** bare-импорт `import { unified } from '@astrojs/markdown-remark'` в `astro.config.ts` не резолвится, т.к. `@astrojs/markdown-remark` отсутствует в **прямых** зависимостях корня — в `pnpm-lock.yaml` он только транзитивный (в `importers → .` его нет).
- **Ключевая поправка из #9:** тезис #10 про «донорский lock = Astro 7» **не подтвердился**. Фактический `pnpm-lock.yaml` в ветке — `astro@6.1.5`, и specs в `importers → .` **уже полностью совпадают** с `package.json` (astro `^6.1.5`, `@astrojs/mdx ^5.0.3`, `katex ^0.16.45`, `mermaid ^11.14.0`, `unocss 66.6.8`, `typescript ~6.0.2` и т.д.). Единственное, чего не хватает в `package.json`, — прямого `@astrojs/markdown-remark` (в локе он `7.1.0`).
- **Фактическое состояние ветки:** сборка зелёная на **«Варианте B»** (коммит `c41bf12`: донорские `remarkPlugins`/`rehypePlugins` **без** `unified`) + реальный `site.url` (`46d99ef`). То есть в `astro.config.ts` сейчас **нет** `unified`, а `donor-ref/` удалён (коммит `26f4575`), поэтому исходник донорского §2.1-конфига в репозитории отсутствует.

## 3. Предлагаемый регламент (черновик документа)

**Имя документа:** `REGULATION-VARIANT-A.md` (по аналогии с существующим `REGULATION-CONVERSION.md`).

Структура:
- **0. Назначение** — детерминированная процедура возврата к решению «Вариант A»: `package.json` приведён к значениям `pnpm-lock.yaml`, `@astrojs/markdown-remark` — прямая зависимость корня, сборка зелёная.
- **1. Контекст** — краткая выжимка из #9/#10 (причина падения, что такое A/B, где цитата).
- **2. Предусловия** — ветка `clean-gitverse`; наличие донорского `astro.config.ts` с `unified` (иначе шаг восстановления §2.1 невыполним).
- **3. Процедура** — шаги (см. план ниже).
- **4. Критерии приёмки** — `pnpm install --frozen-lockfile` = ok; `astro check` = 0 errors; `astro build` = `Complete!`; артефакт `dist`.
- **5. Откат** — `git switch clean-gitverse`.
- **6. Расхождения** — Astro 6 vs «Astro 7»; отсутствие исходника unified-конфига.

## 4. Предлагаемый план изменений (Path / Action / Details)

| Path | Action | Details |
|:--|:--|:--|
| `REGULATION-VARIANT-A.md` | create | Регламент возврата к «Варианту A» (разделы 0–6 выше). |
| `package.json` | modify | В `dependencies` добавить `"@astrojs/markdown-remark": "^7.1.0"` (spec = версия из `pnpm-lock.yaml`). Остальные specs уже совпадают с локом. |
| `astro.config.ts` | modify *(условно)* | Вернуть донорский `unified`-блок §2.1. **Проблема:** исходник `donor-ref/astro-config-DONOR_ts.txt` удалён — восстановить дословно из репозитория нельзя. |

Отдельно отмечу: добавление прямой зависимости в `package.json` **делает lock неактуальным** → `pnpm install --frozen-lockfile` в CI упадёт, пока lock не перегенерирован (`pnpm install`). Это ровно то противоречие, что зафиксировано в #10 (пункт «Lock-файл и `pnpm install` не трогаю»), поэтому в регламенте шаг синхронизации lock обязателен.

## 5. Уточнения, которые нужны перед созданием файлов

1. **«Реализация» — это что именно?** (а) фактические правки файлов в ветке (`package.json`, возможно `astro.config.ts`); или (б) скрипт-автоматизатор, который выполняет шаги регламента (удобно для последующего выноса в отдельный репозиторий)?
2. **Astro 6 или Astro 7?** Ветка названа `clean-gitverse-astro7`, но фактический lock в репозитории — **Astro 6.1.5** (это подтвердил #9). Приводим `package.json` к **текущему** локу (Astro 6) или вы подразумеваете восстановление **донорского Astro 7** (тогда нужен источник его lock-файла/`package.json` — в репозитории его нет)?
3. **Коммит.** Вы написали «Ваш план я буду коммитить в ветку `clean-gitverse-astro7`». Значит, мне **создать ветку `clean-gitverse-astro7` (от `clean-gitverse`) и разместить в ней документ + реализацию без коммита** (закоммитите вы сами)? Или всё же закоммитить мне?

После вашего ответа создам ветку `clean-gitverse-astro7` от `clean-gitverse` и размещу регламент и реализацию ровно в согласованных рамках.

--- 

Принято, спасибо за ответы. Фиксирую:

- **Ветка `clean-gitverse` — рабочая, не травмируем.** Новую ветку делаете вы, от её текущего состояния.
- **Целевое состояние — Astro 7**: канонический lock + `package.json` приносите вы в новую ветку.
- **Дальше:** вы создаёте ветку → добавляете Astro 7 lock + `package.json` → пуш → зовёте меня.

Ниже — готовое содержимое для `/REGULATION-VARIANT-A.md` (включая дописку со списком git-команд). Я ничего в репозитории не создавал и не коммитил — вы сохраните этот текст сами и выполните действия в локале.

Ключевой ответ на ваш вопрос: **базовый коммит для новой ветки — это tip ветки `clean-gitverse`, т.е. `26f4575`** («chore: drop donor-ref artifacts, clear apiflash key, remove unused lang const»). Возвращаться «назад» по истории не нужно — рабочая точка и есть HEAD этой ветки.

---

## Содержимое `REGULATION-VARIANT-A.md`

`

bash
# 0) Свежие ссылки и переход на рабочую ветку
git fetch --all --prune
git switch clean-gitverse
git pull --ff-only

# 1) Убедиться, что стоим на нужном коммите (26f4575)
git log -1 --oneline
# ожидаем: 26f4575 chore: drop donor-ref artifacts, clear apiflash key, remove unused lang const

# 2) Создать новую ветку от ТЕКУЩЕГО коммита clean-gitverse (не травмируя её)
git switch -c clean-gitverse-astro7
# эквивалент: git checkout -b clean-gitverse-astro7

bash
> git switch -c clean-gitverse-astro7 26f4575
>

bash
# 3) Заменить файлы на канонические версии (через редактор / копирование):
#    pnpm-lock.yaml   <- канонический lock Astro 7
#    package.json     <- канонический package.json Astro 7

# 4) Проверить, что изменилось именно то, что нужно
git status
git diff --stat

bash
# 5) Добавить файлы в индекс
git add package.json pnpm-lock.yaml

# 6) Коммит (Conventional Commits)
git commit -m "chore(deps): switch to canonical Astro 7 lock and package.json (Variant A)"

# 7) Опубликовать ветку
git push -u origin clean-gitverse-astro7

bash
git switch clean-gitverse        # вернуться на рабочую ветку
# при необходимости удалить экспериментальную ветку:
git branch -D clean-gitverse-astro7

`

---

Если после вашего пуша ветку `clean-gitverse-astro7` нужно будет поправить/дополнить (сверить specs, вернуть `unified`-блок, оформить приёмку) — просто напишите, и я продолжу уже по факту содержимого ветки.