# Шпаргалка: кастомный образ HOME-PC — что сломано и чем заменять

> Кастомная Windows 10, ставится с флешки на любые машины. Образ один — баги
> воспроизводятся на каждой установке. Проверено на pwsh 7.6.10.

## Диагностированные дефекты образа

| # | Дефект | Проявление |
|---|---|---|
| 1 | Системный PATH в реестре записан как `REG_SZ`, а не `REG_EXPAND_SZ` | `%SystemRoot%\system32` не раскрывается; всё из System32 (`cmd`, `hostname`, `icacls`…) невидимо для pwsh. Ошибки вида «Термин не распознается», `exec: "cmd": executable file not found in %PATH%` |
| 2 | Пользовательский PATH начинается с `;` | Безвредно, но неопрятно |
| 3 | `Out-File` без `-Append` затирает файл целиком | Универсальное правило, но критично для known_hosts |
| 4 | pwsh 7.4+: у `FileInfo` нет `.GetAccessControl()` / `.SetAccessControl()` | Свойство свежего .NET, не специфика образа; ACL — только через `Get-Acl`/`Set-Acl` |

## Починка №1 (один раз на каждую установку)

Выполнять из pwsh **под администратором**:

```powershell
# 1. Системный PATH -> правильный тип
$p = (Get-Item 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment').GetValue('Path','','DoNotExpandEnvironmentNames')
Set-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment' -Name Path -Value $p -Type ExpandString

# 2. Пользовательский PATH: убрать ведущую ';' и тоже сохранить как ExpandString
$u = (Get-Item HKCU:\Environment).GetValue('Path','','DoNotExpandEnvironmentNames').TrimStart(';')
Set-ItemProperty -Path HKCU:\Environment -Name Path -Value $u -Type ExpandString

# 3. Контроль типа
(Get-Item 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment').GetValueKind('Path')   # -> ExpandString

# 4. Контроль в НОВОМ окне pwsh
Get-Command cmd.exe, hostname, icacls
```

После починки №1 «вырезанные» exe оживают — замен из таблицы ниже больше не требуется.

## Замены на живой машине (до починки №1)

| Сломано | Замена |
|---|---|
| `hostname` | `$env:COMPUTERNAME` |
| `whoami` | `$env:USERNAME` |
| `icacls` (права на файлы) | `Get-Acl` / `Set-Acl` + `System.Security.AccessControl.FileSecurity` |
| `cmd /c start` (открыть браузер: `src auth login` и пр.) | починить PATH (№1) или обход токеном: `$env:SOURCECRAFT_TOKEN = '...'` → `src auth status` |
| `.GetAccessControl()` на файле | `(Get-Acl $p)` / `Set-Acl` |

## Золотые правила (пережили эпопею 2026-12-09)

1. **`Out-File` без `-Append` затирает файл.** Перед записью в незаменимый файл — `Select-String` на проверку, потом запись с `-Append`.
2. **Приватный ключ ssh** — права только через `Get-Acl`/`Set-Acl`; в проверке должна остаться одна строка: `ПОЛЬЗОВАТЕЛЬ … FullControl … Allow`.
3. **Токены не светить в логах** (при пересылке — маскировать дефисами, как в переписке), в переменные окружения задавать с пониманием: `$env:...` — на сессию, `[Environment]::SetEnvironmentVariable(..., 'User')` — навсегда.
4. **SSH-команды** в этом образе — только с полным путём: `C:\Tools\OpenSSH\ssh.exe`, `ssh-keyscan.exe`, `ssh-keygen.exe`.
5. **PATH-типы**: любая правка окружения — только `ExpandString`, если в строке есть `%...%`.

## Хронология одной починки (для контекста)

- Потерялись `icacls` → обход через .NET → выяснилось, что и `.GetAccessControl()` мёртв в pwsh 7.4+.
- `src auth login` упал на `cmd not found in %PATH%` → обход токеном `SOURCECRAFT_TOKEN` (push прошёл).
- `Test-Path C:\Windows\System32\cmd.exe` → `True`, а `Get-Command cmd.exe` → не находит → PATH с литеральными `%SystemRoot%`.
- Пересохранение PATH как `ExpandString` → все exe на месте, `src auth login` снова может открывать браузер.

Вывод: сначала `Test-Path` (файл есть?), потом PATH (файл виден?). Это экономит часы.
