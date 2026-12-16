---
title: 1-3-0  Слой A (форма) — синтетические id, проверяем только распознавание и построение директивы (комбайн в сеть не ходит).
published: 2026-12-17
updated: 2026-12-16
tags:
  - recipes
  - beauty recipes
draft: false
pin: 0
toc: true
lang: 'ru'
authorIds:
  - isaev-a-v
---

## Блок 1: Текст для поля «Контент» (слой A — форма)

=== ТЕСТ 1: RuTube video голой строкой ===  
::rutube{id="b3b915154715af61381fb9d7b139d8df"}

=== ТЕСТ 2: RuTube shorts голой строкой (UPPERCASE → lowercase, auto-ratio 9/16) ===  
::rutube{id="50e3a199c40b792f907dd70a095d1df7" ratio="9/16"}

=== ТЕСТ 3: RuTube embed-iframe ===

=== ТЕСТ 4: VK Video ([vkvideo.ru](http://vkvideo.ru/)) голой строкой ===  
::vk{oid="-12345678" id="456239017"}

=== ТЕСТ 5: VK Video legacy ([vk.com](http://vk.com/)) голой строкой ===  
::vk{oid="-12345678" id="456239017"}

=== ТЕСТ 6A: VK embed-iframe БЕЗ hash ===

=== ТЕСТ 6B: VK embed-iframe С hash ===

=== ТЕСТ 6C: VK embed-iframe с мусор-параметрами ===

=== ТЕСТ 6D: VK embed-iframe с не-hex hash (комбайн пропускает как есть) ===

=== ТЕСТ 7: [OK.ru](http://ok.ru/) video голой строкой ===  
::ok{id="1234567890"}

=== ТЕСТ 8: [OK.ru](http://ok.ru/) embed-iframe ===

=== ТЕСТ 9: Ссылка с осмысленной подписью (НЕ конвертируется) ===  
[Отличное видео про розы](https://rutube.ru/video/b3b915154715af61381fb9d7b139d8df/)

=== ТЕСТ 10: Ссылка внутри фразы (НЕ конвертируется) ===  
А здесь [https://rutube.ru/video/b3b915154715af61381fb9d7b139d8df/](https://rutube.ru/video/b3b915154715af61381fb9d7b139d8df/) ссылка прямо в тексте.

=== ТЕСТ 11A: RuTube плейлист (НЕ видео) ===  
[https://rutube.ru/plst/1357516/](https://rutube.ru/plst/1357516/)

=== ТЕСТ 11B: VK плейлист (НЕ видео) ===  
[https://vkvideo.ru/video/playlist/-12345678_1](https://vkvideo.ru/video/playlist/-12345678_1)

=== ТЕСТ 11C: OK профиль (НЕ видео) ===  
[https://ok.ru/profile/1234567890](https://ok.ru/profile/1234567890)

=== ТЕСТ 11D: RuTube share-шортener (НЕ конвертируется) ===  
[https://r2be.ru/feT66kD?r=wd](https://r2be.ru/feT66kD?r=wd)

=== ТЕСТ 11E: RuTube share-шортener с?p= (НЕ конвертируется) ===  
[https://r2be.ru/DCakstJ?r=wd&p=ihd7Ue05nyJ8GqU4ICCeJA](https://r2be.ru/DCakstJ?r=wd&p=ihd7Ue05nyJ8GqU4ICCeJA)

=== ТЕСТ 12: Регресс YouTube ===  
::youtube{id="dQw4w9WgXcQ"}
::youtube{id="dQw4w9WgXcQ"}

=== ТЕСТ 13: Готовые директивы (проходят без изменений) ===  
::youtube{id="dQw4w9WgXcQ"}  
::rutube{id="b3b915154715af61381fb9d7b139d8df"}  
::vk{oid="-12345678" id="456239017"}  
::ok
