# Деплой в Dokploy

## Сборка и контейнер

- **Build Type:** `Dockerfile`
- **Container Port:** `8080` (непривилегированный образ `nginxinc/nginx-unprivileged`)
- **Healthcheck:** встроен в `Dockerfile` (`GET /healthz`, каждые `15s`, timeout `3s`, start period `5s`)

## Переменные окружения

### Build-time (Build Args)

Обе переменные обязательны именно на этапе сборки (`Build Args` в Dokploy) — Vite встраивает их значения в статический JS-бандл. При изменении URL необходим пересбор (`Rebuild`).

| Переменная       | Обязательна | Пример для production            | Примечание                                                   |
| ---------------- | ----------- | -------------------------------- | ------------------------------------------------------------ |
| `VITE_API_URL`   | да          | `https://api.example.com/api/v1` | Публичный HTTPS-адрес бэкенда (для браузера)                 |
| `VITE_MEDIA_URL` | да          | `https://media.example.com`      | Публичный HTTPS-адрес бакета S3 / RustFS для превью и ссылок |

### Runtime (Environment)

Не требуются — отдаётся статический SPA через Nginx.

## Домены и безопасность

- **Один корневой домен с API по HTTPS:** админка (`admin.example.com`) и API (`api.example.com`) должны работать на одном корневом домене по HTTPS. Это требуется для cookie `__Host-session` (`SameSite=Lax`, `Secure`) и проверки `Sec-Fetch-Site: same-site` + `Origin` на стороне `fastapi-starter`.
- В настройках `fastapi-starter` добавьте origin админки (`"https://admin.example.com"`) в `ALLOWED_ORIGINS`.
- `VITE_MEDIA_URL` выносите на отдельный поддомен (`media.example.com`), чтобы загруженные файлы не делили origin с админкой.

## Настройка Traefik в Dokploy

- Направьте домен `admin.example.com` (`https`, Let's Encrypt) на **Container Port `8080`**.
- В `nginx.conf` сжатие на стороне Nginx отключено (`gzip off`), чтобы отдавать файлы через `sendfile` и делегировать сжатие **Brotli + gzip** в Traefik v3 (`compress` middleware). Security-заголовки (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`) и кэширование (`no-cache` для `index.html`, `immutable` на 1 год для `/assets/`) уже настроены в `nginx.conf`.
- При необходимости ограничьте доступ к домену админки на уровне Traefik (например, `ipAllowList`).

Пример динамической конфигурации Traefik для `admin.example.com`:

```yaml
http:
  middlewares:
    admin-compress:
      compress:
        minResponseBodyBytes: 256

  routers:
    admin-default:
      rule: 'Host(`admin.example.com`)'
      entryPoints:
        - websecure
      tls:
        certResolver: letsencrypt
      middlewares:
        - admin-compress
      service: admin-service
```
