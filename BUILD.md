# Сборка и отправка в сторы

Сборки делает облако EAS (Expo). На компьютере нужны только Node.js 22.13+ и этот репозиторий.

## Один раз

1. Доступ к организации **solopizzas-team** на expo.dev (пригласит владелец).
2. В корне проекта:
   ```powershell
   npm install
   npx eas-cli login
   ```
3. Для iOS положить в корень проекта, рядом с `app.json` (в git не попадают, взять у владельца):
   - `credentials.json` — сертификат и профиль подписи iOS;
   - папку `secrets/` с `AuthKey_2BQM4798W8.p8` (ключ App Store Connect) и `ios/` (сертификат, профиль).

Android-ключ хранится в EAS, файлы не нужны.

## Перед сборкой

```powershell
git switch main
git pull
npm install
npm test
```

Собираем из `main`. Номер сборки (versionCode / buildNumber) EAS поднимает сам.

## Android → Google Play

```powershell
npx eas-cli build --platform android --profile production
```

1. Дождаться конца сборки (~15 мин), ссылка на неё будет в консоли и на expo.dev → Builds.
2. Скачать файл `.aab`.
3. Play Console → Solo Pizza → «Тестирование и выпуск» → нужный трек → «Создать выпуск» → загрузить `.aab` → «Далее» → «Сохранить и опубликовать».

## iOS → TestFlight / App Store

```powershell
npx eas-cli build --platform ios --profile production --non-interactive
npx eas-cli submit --platform ios --profile production --latest --non-interactive
```

1. Первая команда собирает (~20 мин), вторая загружает последнюю сборку в App Store Connect.
2. Через 10–30 мин сборка появится в App Store Connect → TestFlight (Apple её обрабатывает).
3. Для выпуска в App Store: App Store Connect → приложение → новая версия → выбрать сборку → «Отправить на проверку».

## Если что-то не так

- **Вход через Google на Android: `DEVELOPER_ERROR`.** SHA-1 подписи не добавлен в Google Cloud (проект «Solo Pizza App» → Credentials → OAuth client ID → Android, пакет `by.solopizza.app`). SHA-1 брать в Play Console → «Подписи приложений» (текущий и предыдущие ключи). Пересобирать не надо.
- **iOS: сертификат истёк** (действует до 19.11.2027). Пересоздать сертификат и профиль в Apple Developer, обновить `credentials.json`.
- **Изменили `app.json` или добавили нативную библиотеку** — нужна новая сборка. Правки только в JS тоже требуют новой сборки (обновления по воздуху не настроены).
