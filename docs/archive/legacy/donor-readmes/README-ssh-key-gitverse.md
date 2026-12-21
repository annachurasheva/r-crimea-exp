## 6б. GitVerse: настройка доступа по SSH с использованием вашего клиента

У вас есть OpenSSH-клиент в C:\Tools\OpenSSH и обёртка ssh.bat,
которая вызывает "C:\Tools\OpenSSH\ssh.exe" %*.
Git не видит команду ssh из-за отсутствия пути в PATH —
поэтому используем обёртку или указываем путь явно.

1) Проверка клиента через обёртку:
   C:\Tools\Scripts\ssh -V
   Должно вывести версию OpenSSH. Если нет — проверить права на ssh.exe.

2) Файл ~/.ssh/config для gitverse.ru (порт 2222):
   Host gitverse.ru
       HostName gitverse.ru
       Port 2222
       User git
       IdentityFile ~/.ssh/id_ed25519_gitverse
       IdentitiesOnly yes

3) Генерация ключа (если ещё нет):
   C:\Tools\OpenSSH\ssh-keygen -t ed25519 -C "gitverse" -f "$env:USERPROFILE\.ssh\id_ed25519_gitverse"
   Пароль (passphrase) — задать! Это шифрование файла ключа на диске.
   Не путать с паролем аккаунта: ключ хранится зашифрованным, пароль спрашивается один раз при добавлении в агент.

4) Права на приватный ключ (образ HOME-PC — обходы п.8 не нужны, icacls есть):
   icacls "$env:USERPROFILE\.ssh\id_ed25519_gitverse" /inheritance:r
   icacls "$env:USERPROFILE\.ssh\id_ed25519_gitverse" /grant:r "$env:USERNAME`:F"

5) Публичный ключ → GitVerse:
   Get-Content "$env:USERPROFILE\.ssh\id_ed25519_gitverse.pub" | Set-Clipboard
   GitVerse → профиль → Настройки → SSH ключи → Добавить SSH ключ → вставить.

6) known_hosts — дописать, не затереть:
   Select-String -Path "$env:USERPROFILE\.ssh\known_hosts" -Pattern 'gitverse.ru'
   C:\Tools\OpenSSH\ssh-keyscan -t ed25519 gitverse.ru 2>$null |
     Out-File "$env:USERPROFILE\.ssh\known_hosts" -Encoding ascii -Append

7) Привязать ключ к репозиторию — локально, через обёртку:
   # в папке проекта r-crimea-exp
   git config --local core.sshCommand "C:\Tools\Scripts\ssh -i `"$env:USERPROFILE\.ssh\id_ed25519_gitverse`" -o IdentitiesOnly=yes"

8) Проверка подключения:
   C:\Tools\Scripts\ssh -T git@gitverse.ru
   Успех: Hi annachurasheva! You've successfully authenticated...

⚠ КЛЮЧ (образ): обёртка ssh.bat обязательна, пока путь до OpenSSH не добавлен в PATH.
Не добавляйте путь в PATH глобально — это затронет всё окружение; лучше оставить обёртку и привязать её в core.sshCommand.
Если когда-нибудь захотите убрать обёртку — добавить путь C:\Tools\OpenSSH в пользовательский PATH (REG_EXPAND_SZ).
