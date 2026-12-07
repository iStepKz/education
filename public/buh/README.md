# Сайт Бекеновой Гаухар Забкеновны

Премиальный статический сайт бухгалтера и налогового консультанта (ИП / ТОО, Казахстан).  
Стек: HTML5 · CSS3 · Vanilla JS · SVG. Без бэкенда и БД.

Код удобно хранить в GitHub-репозитории `GaukharBekenova/buh`.  
**Рекомендуемый хостинг для коммерческого сайта услуг:** Cloudflare Pages или Netlify (см. ниже). GitHub Pages по ToS не предназначен для онлайн-бизнеса.

## Структура

```
index.html          — главная (одностраничник)
assets/docs/politika-konfidencialnosti.pdf        — политика конфиденциальности
css/style.css       — стили
js/config.js        — контакты и тексты (редактируйте в первую очередь)
js/main.js          — меню, формы → WhatsApp, анимации, вкладки
assets/images/      — фото и favicon
assets/icons/       — SVG-иконки
articles/           — каркас полезных материалов
sitemap.xml
robots.txt
.nojekyll
scripts/push-to-github.sh
```

## Что заполнить в `js/config.js`

| Поле | Сейчас | Зачем |
|------|--------|--------|
| `telegram` | `""` | username без `@` — появится в контактах |
| `email` | `""` | рабочий email |
| `city` | `""` | например «Астана» |
| `schedule` | `""` | график работы |
| `about.bio` | `""` | текст «Обо мне» |
| `about.facts` | `[]` | факты (опыт, образование, сертификаты) — только реальное |
| `siteUrl` | черновик URL | обновить на фактический адрес после публикации |
| `ogImage` / SEO в HTML | Pages URL | синхронизировать canonical, OG, sitemap, robots |

Телефон / WhatsApp: `+77021644984`.  
Цены: «По запросу».  
Копирайт: ТОО `"iStep KZ"`.

Пустые поля **не показываются** в интерфейсе.

## Локальный просмотр

```bash
cd tax-accounting-kz
python3 -m http.server 8080
# http://127.0.0.1:8080/
```

## Рекомендуемая публикация (Cloudflare Pages)

1. Создайте публичный репозиторий `GaukharBekenova/buh` и загрузите содержимое этой папки в ветку `main`.
2. Откройте [Cloudflare Pages](https://pages.cloudflare.com/) → Create project → Connect to Git → выберите репозиторий.
3. Build settings: **Framework preset = None**, **Build command** пусто, **Output directory** = `/` (корень).
4. После деплоя скопируйте выданный URL (например `https://….pages.dev`).
5. Обновите `siteUrl` в `js/config.js`, а также canonical / OG / `sitemap.xml` / `robots.txt` на этот URL.
6. Закоммитьте и снова `git push` — сайт обновится сам.

Альтернатива с тем же потоком: [Netlify](https://www.netlify.com/) (Publish directory = `.`) или [Render Static Site](https://render.com/).

Пути к ассетам **относительные** — сайт работает и в корне хостинга, и в подпапке.

## GitHub Pages (опционально, с оговоркой)

По [условиям GitHub Pages](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#pages) сервис **нельзя** использовать как бесплатный хостинг онлайн-бизнеса / сайта коммерческих услуг. Репозиторий для кода — можно; продакшен-хостинг лучше перенести на Cloudflare/Netlify.

Если всё же включаете Pages для черновика:

1. Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
2. URL вида `https://gaukharbekenova.github.io/buh/`.
3. SEO-поля в репозитории уже настроены под этот URL — смените их при переезде на другой хост.

## Как править и обновлять

1. Чаще всего достаточно `js/config.js` (контакты, «Обо мне»).
2. Тексты секций — в `index.html`; стили — `css/style.css`.
3. Фото — заменить файлы в `assets/images/` (сохраняя имена) или обновить пути в HTML.
4. Сохранить изменения:

```bash
git add -A
git commit -m "Update site content"
git push origin main
```

Подключённый Cloudflare/Netlify/Pages подтянет обновление за 1–2 минуты.

## Лицензия контента

Фото и персональные данные принадлежат заказчику. Код сайта подготовлен ТОО "iStep KZ".
