# mem-2026 — публикация и документы проекта «Мемориал Корпечь, Крым»

Живой сайт: https://mem-2026.sourcecraft.site
Исходник сайта: https://github.com/annachurasheva/memorial-korpech-crimea

## Документы
- docs/00-ЦЕЛЬ-И-РОЛИ.md — цель, факты, контуры, принципы
- docs/01-ПОИСКОВИКАМ.md — как работать с вашими материалами
- docs/02-ДАННЫЕ-И-ПРАВИЛА.md — статусы и правила конвейера
- docs/04-НАСЛЕДИЕ.md — преемственность
- docs/05-RSS-И-ЛЕНТЫ.md — ленты Дзен и ОК
- docs/06-СООТЕЧЕСТВЕННИКИ.md — внешний контур: потомки и инициативы за рубежом
- VERSIONING.md — версии, теги, публикация, откат
- docs/archive/ — план MVP мая-2026 (WordPress/WSL2, не реализован)

Манифест проекта («Формулирую») — в docs/00 и на главной сайта.

## SSH-ключ для GitHub (моя памятка)

> **Пространство применимости:** Windows-сборка «HOME-PC» (кастомный образ,
> pwsh 7.6.10). Пункты, помеченные ⚠ КЛЮЧ — это обходы под ЭТОТ образ.
> На обычной Windows они не нужны и не вредны.

### 1. Проверка ssh

OpenSSH установлен в `C:\Tools\OpenSSH` (не в System32).

```powershell
& 'C:\Tools\OpenSSH\ssh.exe' -V
```

### 2. Генерация ключа (ed25519)

```powershell
& 'C:\Tools\OpenSSH\ssh-keygen.exe' -t ed25519 -C 'анна@HOME-PC имя-проекта' `
    -f "$env:USERPROFILE\.ssh\имя-ключа"
```
Пароль можно оставить пустым: `-N ''`. Один ключ на машину, в комментарии
указывать назначение.

⚠ КЛЮЧ: если в скрипте встречается `hostname` — заменить на `$env:COMPUTERNAME`
(hostname.exe в образе недоступен из-за PATH, см. п. 8).

### 3. Права на приватный ключ

⚠ КЛЮЧ: в pwsh 7.4+ у FileInfo нет `.GetAccessControl()`, а `icacls.exe`
из этого образа не вызывается — работаем только через `Get-Acl`/`Set-Acl`:

```powershell
$p = "$env:USERPROFILE\.ssh\имя-ключа"
$acl = New-Object System.Security.AccessControl.FileSecurity
$acl.SetAccessRuleProtection($true, $false)   # срубить наследование
$acl.AddAccessRule((New-Object System.Security.AccessControl.FileSystemAccessRule(
    "$env:COMPUTERNAME\$env:USERNAME", 'FullControl', 'Allow')))
Set-Acl -Path $p -AclObject $acl
# проверка: должна остаться одна строка
(Get-Acl $p).Access | Format-Table IdentityReference, FileSystemRights, AccessControlType
```

### 4. known_hosts — ДОПИСАТЬ, не затереть!

```powershell
# сначала проверить, нет ли уже такой записи:
Select-String -Path "$env:USERPROFILE\.ssh\known_hosts" -Pattern 'github.com'
# если пусто — дописать (Out-File БЕЗ -Append затирает файл!):
& 'C:\Tools\OpenSSH\ssh-keyscan.exe' -t ed25519 github.com 2>$null |
    Out-File "$env:USERPROFILE\.ssh\known_hosts" -Encoding ascii -Append
```
В known_hosts могут уже жить записи beget/sourcecraft — их сохранять.

### 5. Добавить публичный ключ на GitHub

```powershell
Get-Content "$env:USERPROFILE\.ssh\имя-ключа.pub" | Set-Clipboard
```
GitHub → Settings → SSH and GPG keys → New SSH key → вставить.

### 6. Проверка

```powershell
& 'C:\Tools\OpenSSH\ssh.exe' -i $p -o IdentitiesOnly=yes -T git@github.com
```
Успех: `Hi <ник>! You've successfully authenticated...`

### 7. Привязать ключ к репозиторию (локально, не глобально)

```powershell
git config --local core.sshCommand "C:/Tools/OpenSSH/ssh.exe -i C:/Users/An/.ssh/имя-ключа -o IdentitiesOnly=yes"
```
Так каждый репозиторий может носить свой ключ.

### 8. ⚠ КЛЮЧ: PATH в этом образе сохранён типом REG_SZ вместо REG_EXPAND_SZ

Из-за этого `%SystemRoot%\system32` не раскрывается, и всё, что лежит
в System32 (`cmd`, `hostname`, `icacls`, `ssh-keygen`…), невидимо для pwsh.
Лечение — раз и навсегда, из pwsh под админом:

```powershell
$p = (Get-Item 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment').GetValue('Path','','DoNotExpandEnvironmentNames')
Set-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment' -Name Path -Value $p -Type ExpandString
```
После — новое окно pwsh: `Get-Command cmd.exe, hostname, icacls` должны найтись.

### Шпаргалка замен для ЭТОГО образа (до починки PATH)

| Вырезано/сломано | Замена |
|---|---|
| `hostname` | `$env:COMPUTERNAME` |
| `whoami` | `\$env:USERNAME` |
| `icacls` | `Get-Acl` / `Set-Acl` |
| `cmd /c start` (src auth login и пр.) | сначала починить PATH (п. 8), либо обход токеном `SOURCECRAFT_TOKEN` |
| `Out-File` | всегда помнить: без `-Append` затирает файл |

