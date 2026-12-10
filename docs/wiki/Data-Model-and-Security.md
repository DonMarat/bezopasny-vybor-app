# Модель данных и безопасность

## Структура Firestore (`firebase-blueprint.json`)
- `/users/{userId}` — настройки пользователя (`ownerId`, `activeProfileId`, `shoppingMode`, `hasCompletedOnboarding`, `createdAt`, `updatedAt`).
- `/users/{userId}/familyProfiles/{profileId}` — профили семьи и детей (`name`, `initials`, `isChild`, `ageGroup`, `ageLabel`, `allergens` <= 30, `rules`).
- `/users/{userId}/scanHistory/{entryId}` — история сканирований EAN-13 (`productId`, `barcode`, `scannedAt`, `timestamp`).
- `/users/{userId}/favorites/{productId}` — избранные безопасные продукты.
- `/reports/{reportId}` — обращения пользователей об ошибках состава (`issueType`, `comment` <= 300 симв., `photoName`, `status`: `pending` / `reviewed` / `resolved`).

## Правила безопасности (`firestore.rules`)
- **Запрет по умолчанию:** `match /{document=**} { allow read, write: if false; }`.
- **Изоляция данных (PII Isolation):** ветка `/users/{userId}` доступна только владельцу (`request.auth.uid == userId`) с подтверждённым email (`email_verified == true`).
- **Валидация схемы и размеров:** проверка обязательных и разрешённых ключей (`hasAll` + `hasOnly`), строгих длин строк/массивов, регулярных выражений для ID и серверных меток `request.time`.
- **Атомарность и неизменяемость:** защита `ownerId` и `createdAt` от изменения после создания.
