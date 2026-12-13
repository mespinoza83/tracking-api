# Despliegue del backend en un VPS

Esta guía instala la API en un servidor Ubuntu con Docker y Nginx. PostgreSQL puede estar en el mismo servidor o, preferiblemente, en un servicio administrado. El proceso deja la API escuchando solo en `localhost`; Nginx recibe el tráfico público y termina TLS.

## Requisitos

- VPS Ubuntu 22.04 o posterior, con acceso sudo y un dominio apuntando a su IP pública.
- Docker Engine instalado desde la [documentación oficial para Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
- Git, Nginx y Certbot (`sudo apt update && sudo apt install -y git nginx certbot python3-certbot-nginx`).
- PostgreSQL 15 o posterior, una base de datos y un usuario dedicados a la aplicación. Permita conexiones solo desde el VPS y use una contraseña segura.

No use el `docker-compose.yml` del repositorio para producción: está preparado para desarrollo, publica PostgreSQL y Redis, monta el código local y contiene credenciales de ejemplo.

## 1. Preparar el servidor

Abra únicamente SSH, HTTP y HTTPS en el firewall del proveedor. Si utiliza UFW, permita SSH antes de activarlo para no perder el acceso:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Clone el repositorio y construya la imagen:

```bash
sudo mkdir -p /opt
sudo git clone https://github.com/mespinoza83/tracking-api.git /opt/tracking-api
cd /opt/tracking-api
sudo docker build -t tracking-api:latest .
```

## 2. Configurar secretos y base de datos

Cree un archivo de entorno fuera del repositorio y restrinja sus permisos:

```bash
sudo install -d -m 700 /etc/tracking-api
sudo install -m 600 /dev/null /etc/tracking-api/api.env
sudo nano /etc/tracking-api/api.env
```

Contenido de ejemplo; reemplace los valores entre `<...>`:

```dotenv
PORT=3000
DATABASE_URL=postgresql://<usuario>:<contraseña>@<host-postgres>:5432/<base>?schema=public
JWT_SECRET=<secreto-aleatorio-largo>
JWT_REFRESH_SECRET=<otro-secreto-aleatorio-largo>
```

Genere secretos distintos, por ejemplo con `openssl rand -hex 32`. Si la contraseña de PostgreSQL incluye caracteres reservados de URL, codifíquelos antes de ponerla en `DATABASE_URL`. No suba este archivo al repositorio ni lo copie a tickets o registros.

Opcionalmente configure `WEBHOOK_INBOUND_SECRET`, `WEBHOOK_OUTBOUND_URL` y `WEBHOOK_OUTBOUND_SECRET` para webhooks. La aplicación intenta conectarse a Redis en `redis:6379` por defecto; configure `REDIS_URL` o `REDIS_HOST`/`REDIS_PORT` con la dirección privada del servicio Redis. La API puede arrancar sin que Redis esté disponible, pero registrará avisos y el bloqueo de access tokens al cerrar sesión no estará operativo. No exponga Redis a Internet.

## 3. Iniciar la API

Inicie el contenedor con el puerto publicado únicamente en la interfaz local:

```bash
sudo docker run -d \
  --name tracking-api \
  --restart unless-stopped \
  --env-file /etc/tracking-api/api.env \
  -p 127.0.0.1:3000:3000 \
  tracking-api:latest
```

El comando `railway:start` usado por la imagen genera Prisma, aplica migraciones y ejecuta el seed antes de iniciar el servidor. Revise que el contenedor siga activo y que el log indique que escucha en el puerto configurado:

```bash
sudo docker ps --filter name=tracking-api
sudo docker logs --tail 100 tracking-api
curl -fsS -o /dev/null http://127.0.0.1:3000/api-docs/
```

La ruta `/api-docs/` comprueba que la aplicación responde por HTTP, pero no es una comprobación de salud de la base de datos. Confirme también que las migraciones concluyeron correctamente en los logs.

### Credenciales iniciales

El seed crea una cuenta administradora con credenciales predeterminadas definidas en `prisma/seeds/seed.ts`. No exponga la API públicamente con esas credenciales: inicie sesión y cámbielas desde un flujo administrativo seguro antes de habilitar el acceso externo. El seed se ejecuta en cada inicio, pero sus operaciones de usuario existentes no reemplazan la contraseña de una cuenta ya creada. Los tiempos de vida de los JWT están fijados actualmente en el código (access token: 1 hora; refresh token: 7 días); las variables `*_EXPIRES_IN` no los modifican.

## 4. Configurar Nginx y HTTPS

Cree `/etc/nginx/sites-available/tracking-api` y sustituya `api.example.com` por su dominio:

```nginx
server {
    listen 80;
    server_name api.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Habilite el sitio y solicite el certificado TLS:

```bash
sudo ln -s /etc/nginx/sites-available/tracking-api /etc/nginx/sites-enabled/tracking-api
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d api.example.com
```

Después de emitir el certificado, valide `https://api.example.com/api-docs/`. Configure el frontend para llamar a la API mediante HTTPS. La aplicación actualmente usa CORS abierto (`cors()` sin lista de orígenes); antes de servir datos a navegadores de producción, limite CORS a los dominios autorizados por el frontend.

## 5. Actualizar la instalación

Haga una copia de seguridad de PostgreSQL antes de desplegar cambios que puedan modificar el esquema. La migración se ejecuta al arrancar la imagen nueva:

```bash
cd /opt/tracking-api
sudo git pull --ff-only origin master
sudo docker build -t tracking-api:latest .
sudo docker stop tracking-api
sudo docker rm tracking-api
sudo docker run -d \
  --name tracking-api \
  --restart unless-stopped \
  --env-file /etc/tracking-api/api.env \
  -p 127.0.0.1:3000:3000 \
  tracking-api:latest
sudo docker logs --tail 100 tracking-api
```

Si una migración falla, consulte los logs y restaure la copia de seguridad o corrija el problema antes de volver a exponer el servicio. No elimine los volúmenes o la base de datos como método de actualización.

## Operación y diagnóstico

- Ver logs: `sudo docker logs -f tracking-api`.
- Reiniciar: `sudo docker restart tracking-api`.
- Consultar estado: `sudo docker ps --filter name=tracking-api`.
- Revisar Nginx: `sudo nginx -t` y `sudo journalctl -u nginx`.
- Mantenga Docker, Ubuntu y PostgreSQL actualizados; programe copias de seguridad de PostgreSQL y pruebe periódicamente su restauración.
- No publique el puerto `3000`, PostgreSQL ni Redis directamente en Internet. El único punto de entrada público debe ser HTTPS en Nginx.
