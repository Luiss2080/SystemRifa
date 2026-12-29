# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado

- Restablecer la contraseña de otra cuenta desde Usuarios, con una clave temporal que se muestra una sola vez.
- Novedades y evidencias por causa, con fotos, y página propia de cada causa.
- Favoritas, vista rápida, comparador de rifas, logros y Muro de apoyo con moderación.
- Bandeja de consultas, centro de ayuda y ajustes de cobro, contacto y anuncios.
- Gestión de todas las rifas, entregas, calendario, participantes, sala de sorteo y afiches con QR.
- Calendario público, verificador de boletos, vitrina de premios, centro legal y boleto digital.
- Migración `comunidad_y_atencion` y cuatro permisos nuevos: requieren `npx prisma migrate deploy` y `npm run seed`.

### Cambiado

- Ingreso y registro con fotos animadas, la próxima rifa en cerrar, contacto, correo recordado y ayuda para entrar.
- Rediseño completo de la web, el ingreso y los paneles de administración, organización y participante.
- Resumen por rol en `/panel`, con accesos directos, cifras y gráficos.
- Las páginas se cargan solo al visitarlas.
- `GET /api/causas` incluye lo recaudado con pagos confirmados.
- `npm run seed:demo` renueva las fechas de las rifas de demostración vencidas.

### Quitado

- Datos de relleno que se mostraban cuando la API no respondía.

### Corregido

- El proxy de desarrollo usa el puerto real del backend.

## [1.0.0] - 2026-11-19

### Agregado

- Registro e inicio de sesión con JWT de acceso y refresh token rotativo.
- Roles (administrador, organizador, participante), permisos e historial inmutable de cambios de permisos.
- Solicitud de rifas con máquina de estados y aprobación administrativa.
- Tickets numerados con restricción única por rifa y reserva con liberación automática.
- Pagos pendientes con verificación administrativa y bloqueo de doble confirmación.
- Sorteo criptográfico entre tickets vendidos, con resultado público.
- Causas solidarias, notificaciones, reportes y auditoría.
- API REST en Express con Prisma y MySQL, documentada con Swagger en desarrollo.
- Frontend en React con Vite y Tailwind.
- Pruebas con Vitest y Supertest, incluida una prueba de concurrencia de reservas.
- Docker Compose para desarrollo y producción, y scripts de respaldo de MySQL.
- Archivos de comunidad: licencia MIT, código de conducta, política de seguridad, guía de contribución y plantillas de GitHub.
