<div align="center">

<img src="docs/assets/logo.svg" alt="Logo de SystemRifa" width="96" />

# SystemRifa

**Plataforma web de rifas solidarias: organizá, vendé tickets y sorteá con total transparencia.**

![Estado](https://img.shields.io/badge/estado-v1.0.0-10b981?style=for-the-badge)
![Stack](https://img.shields.io/badge/stack-React%20%C2%B7%20Express%20%C2%B7%20Prisma-0d9488?style=for-the-badge)
![Base de datos](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Licencia](https://img.shields.io/badge/licencia-MIT-blue?style=for-the-badge)
![Último commit](https://img.shields.io/github/last-commit/Luiss2080/SystemRifa?style=for-the-badge)
![PRs bienvenidos](https://img.shields.io/badge/PRs-bienvenidos-brightgreen?style=for-the-badge)

[Demo](https://rifas-demo.onrender.com/) · [Documentación](docs/README.md) · [Hoja de ruta](docs/ROADMAP.md) · [Changelog](CHANGELOG.md) · [Contribuir](CONTRIBUTING.md)

  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

---

## 🎬 Vista rápida

App real con backend y base de datos en local. Las rifas, personas e importes son los datos ficticios de `npm run seed:demo`. Pulsa una imagen para verla en grande.

<table>
  <tr>
    <td align="center" valign="top" width="100%"><a href="docs/screenshots/inicio.png"><img src="docs/screenshots/inicio.png" width="100%" alt="Portada de Rifas Solidarias con un carrusel de rifas activas" /></a><br /><sub>Portada con las rifas activas</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/explorar-rifas.png"><img src="docs/screenshots/explorar-rifas.png" width="100%" alt="Catálogo con seis rifas, precio, premio y avance de venta" /></a><br /><sub>Catálogo con precio, premio y porcentaje vendido</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/detalle-rifa.png"><img src="docs/screenshots/detalle-rifa.png" width="100%" alt="Detalle de una rifa con premios y los tres pasos de compra" /></a><br /><sub>Detalle: premios y pasos para reservar</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/mis-tickets.png"><img src="docs/screenshots/mis-tickets.png" width="100%" alt="Panel del participante con 18 tickets confirmados" /></a><br /><sub>Participante: mis tickets</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/organizador-rifas.png"><img src="docs/screenshots/organizador-rifas.png" width="100%" alt="Panel del organizador con cuatro campañas" /></a><br /><sub>Organizador: campañas y avance de venta</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/admin-pagos.png"><img src="docs/screenshots/admin-pagos.png" width="100%" alt="Bandeja del administrador con un pago pendiente de verificar" /></a><br /><sub>Administrador: verificación de pagos</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/admin-reportes.png"><img src="docs/screenshots/admin-reportes.png" width="100%" alt="Reportes con recaudación, tickets vendidos y gráficos" /></a><br /><sub>Administrador: reportes por causa y estado</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="74%"><a href="docs/screenshots/resultado-publico.png"><img src="docs/screenshots/resultado-publico.png" width="100%" alt="Acta pública con el boleto ganador número 7" /></a><br /><sub>Resultado público del sorteo</sub></td>
    <td align="center" valign="top" width="26%"><a href="docs/screenshots/movil.png"><img src="docs/screenshots/movil.png" width="100%" alt="Catálogo de rifas en pantalla de móvil" /></a><br /><sub>Catálogo en el móvil</sub></td>
  </tr>
</table>

SystemRifa es un proyecto de **Desarrollo de Sistemas I (UPDS)**. Permite que organizaciones publiquen rifas con fines solidarios, que los participantes reserven y paguen tickets, y que el sorteo se realice de forma verificable y sin repeticiones.

Podés probar una demo en [rifas-demo.onrender.com](https://rifas-demo.onrender.com/). Corre en un plan gratuito, así que la primera carga puede tardar unos segundos.

## ✨ Características

| Característica | Detalle |
|---|---|
| 🔐 Autenticación | Registro e inicio de sesión con JWT de acceso y refresh token rotativo |
| 👥 Roles y permisos | Administrador, organizador y participante, con historial inmutable de cambios de permisos |
| 📝 Solicitud de rifas | Flujo con estados y aprobación administrativa |
| 🎟️ Tickets | Numeración 1..N con restricción única por rifa y liberación automática de reservas vencidas |
| 💳 Pagos | Pago pendiente y verificación administrativa, con bloqueo de doble confirmación |
| 🎲 Sorteo | Selección criptográfica solo entre tickets vendidos, con resultado público |
| 🔔 Extras | Causas solidarias, notificaciones, reportes y auditoría |

## 🏗️ Arquitectura

Monorepo con backend y frontend independientes.

<details>
<summary>Estructura de carpetas</summary>

```
SystemRifa/
├── backend/            # API Express + Prisma (Node, ESM)
├── frontend/           # React + Vite + Tailwind (servido con Nginx en producción)
├── database/           # Recursos de base de datos
├── docker/mysql/       # Configuración de MySQL para Docker
├── scripts/            # Respaldos de MySQL (.sh / .ps1)
├── docs/               # Documentación y recursos gráficos
├── docker-compose.yml        # MySQL para desarrollo
└── docker-compose.prod.yml   # MySQL + Backend + Frontend
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 24 |
| MySQL | 8 (o Docker) |

```bash
git clone https://github.com/Luiss2080/SystemRifa.git
cd SystemRifa
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cp backend/.env.example backend/.env   # completá las variables
cd backend && npx prisma generate && npx prisma migrate deploy && npm run seed && cd ..
npm run dev
```

Para ver la app con rifas, tickets y usuarios de ejemplo (los de las [capturas](#-vista-rápida)), ejecutá además `npm run seed:demo` desde la raíz.

Para levantar solo MySQL con Docker: `docker compose up -d`. Para producción: `docker compose -f docker-compose.prod.yml up -d --build`.

<details>
<summary>Variables de entorno</summary>

**Backend** (`backend/.env`): `NODE_ENV`, `PORT`, `CORS_ORIGIN`, `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ACCESS_TTL`, `REFRESH_TTL`, `TARIFA_PUBLICACION`, `RESERVA_MINUTOS`, `MAX_TICKETS_POR_RESERVA`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

**Frontend** (`frontend/.env`): `VITE_API_URL`, `VITE_DEMO_ADMIN_EMAIL`, `VITE_DEMO_ADMIN_PASSWORD`, `VITE_DEMO_ORG_EMAIL`, `VITE_DEMO_ORG_PASSWORD`.

Usá secretos propios y largos en producción; nunca subas archivos `.env`.

</details>

## 🧪 Pruebas

```bash
npm test            # pruebas del backend
npm run test:ci      # con cobertura
```

Las pruebas usan Vitest y Supertest contra una base separada (`DATABASE_URL_TEST`) y cubren autenticación, tickets, pagos, sorteo, permisos, notificaciones y reportes. Incluyen una prueba de concurrencia: 20 reservas simultáneas del mismo ticket dan 1 éxito y 19 respuestas 409.

## 🔒 Seguridad

- Contraseñas con bcrypt (cost 12) y sesiones con JWT y refresh token rotativo.
- Helmet, límite de peticiones y validación de entradas con Zod.
- Pagos y cambios de permisos quedan en auditoría.

Para reportar una vulnerabilidad, mirá la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- No hay pasarela de pago real: la verificación del pago es administrativa.
- No hay integración continua configurada en GitHub Actions.
- **La recaudación por causa no se muestra**: la API devuelve la meta, pero no lo recaudado, ni la entidad o los beneficiarios.

Más ideas en la [hoja de ruta](docs/ROADMAP.md). Los requisitos funcionales y no funcionales están en el [CHECKLIST](CHECKLIST.md).

## 🤝 Contribuir

Las contribuciones son bienvenidas. Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md).

## 📄 Licencia

Distribuido bajo licencia MIT. Mirá el archivo [LICENSE](LICENSE).
