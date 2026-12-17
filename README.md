# iStep

Публичный сайт [istep.kz](https://istep.kz) и локальная основа будущей образовательной платформы ТОО «iStep», Астана.

Рабочая ветка модернизации: `feature/istep-lms`. Опубликованная версия сайта остаётся на коммите `316c293`. Эта ветка не публикуется и не отправляется в удалённый репозиторий без отдельного решения владельца.

## Запуск

```bash
npm install
npm run dev
```

Локальный просмотр: http://localhost:3000

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

`npm test` не ходит во внешние сервисы и не применяет миграцию к реальной базе. Проверка публичных страниц требует уже запущенного локального сервера:

```bash
node --test tests/public.smoke.mjs
```

## Что работает сейчас

- Главная страница, каталог из 15 корпоративных программ и отдельные страницы `/courses/[slug]`.
- Русский, казахский и английский интерфейс. Язык задаётся cookie `istep-locale` и параметром `?lang=kk` или `?lang=en`.
- Демонстрации и диагностика считаются в браузере на локальных данных.
- Форма коммерческого предложения проверяется на сервере и открывает черновик WhatsApp. Отправка в мессенджер остаётся действием посетителя.
- Закрытые модули выключены флагами в `lib/features.ts` и не показываются в навигации.

## Что ещё не является продуктом

Авторизация, личные кабинеты, видеокурсы, оплата, сертификаты, CRM и административная панель не реализованы как работающие разделы. Файл `db/migrations/001_foundation.sql` — черновик схемы для пустой базы. Его нельзя применять к действующей базе без отдельного решения.

## Документы

- [MASTER_SPEC.md](MASTER_SPEC.md) — техническое задание
- [ROADMAP.md](ROADMAP.md) — этапы
- [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) — фактический статус
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DATABASE.md](DATABASE.md)
- [SECURITY.md](SECURITY.md)
- [PRIVACY.md](PRIVACY.md)
- [BACKUP.md](BACKUP.md)
- [INCIDENT_RESPONSE.md](INCIDENT_RESPONSE.md)
- [DEPLOYMENT.md](DEPLOYMENT.md)
- [ADMIN_GUIDE.md](ADMIN_GUIDE.md)
- [CERTIFICATES_GUIDE.md](CERTIFICATES_GUIDE.md)
- [PAYMENTS.md](PAYMENTS.md)
- [.env.example](.env.example)
