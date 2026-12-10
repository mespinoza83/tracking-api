# Webhooks de estado de paquetes

Configure `WEBHOOK_INBOUND_SECRET`, `WEBHOOK_OUTBOUND_URL` y `WEBHOOK_OUTBOUND_SECRET` en la API. Use secretos distintos y una URL HTTPS. Si falta el secreto entrante, el endpoint responde 503. El envío requiere URL y secreto y solo se generan entregas mientras la URL esté configurada.

## Recepción

POST `/api/webhooks/package-status`, con `Content-Type: application/json`:

```json
{"id":"evento-unico","type":"package.status_changed","data":{"packageCode":"PKG-123","statusId":2}}
```

El paquete y el estado deben existir y estar activos. Cada ID de evento debe ser único; repetirlo responde con `duplicate: true`. Un cambio entrante también genera una entrega saliente con `origin: webhook`.

## Firma

En ambos sentidos se usa `X-Webhook-Timestamp` (Unix en segundos) y `X-Webhook-Signature: sha256=<hex>`. El valor hexadecimal es HMAC-SHA256 de los bytes UTF-8 de `timestamp + "." + cuerpo JSON exacto`, usando el secreto correspondiente. El receptor valida una ventana de cinco minutos.

## Salida

Se envía un POST con `X-Webhook-Event-Id` y un objeto como:

```json
{"id":"UUID","type":"package.status_changed","occurredAt":"2026-01-01T00:00:00.000Z","data":{"packageId":1,"packageCode":"PKG-123","previousStatusId":1,"statusId":2,"origin":"api"}}
```

Solo se envían cambios reales de estado en paquetes existentes. Las entregas pendientes se guardan en PostgreSQL y se reintentan mientras la API esté activa, con espera exponencial de hasta 15 minutos. Respuestas 2xx confirman la entrega. La entrega puede repetirse, por lo que el receptor debe deduplicar por ID. No se siguen redirecciones.
