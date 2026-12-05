# Arquitectura del frontend

El frontend está organizado igual que el backend: un **módulo por dominio** y, dentro de cada uno, **una carpeta por capa**.

## Estructura

```text
src/app/
├── modules/                 un módulo por dominio, como com.colegio.modules
│   ├── auth/
│   ├── usuario/
│   ├── alumno/
│   │   ├── pages/           pantallas
│   │   ├── services/        peticiones HTTP a la API
│   │   ├── models/          forma de los datos que llegan
│   │   └── dto/             forma de los datos que se envían
│   ├── docente/
│   ├── seccion/
│   ├── curso/
│   ├── matricula/
│   ├── asignacion/
│   ├── calificacion/
│   └── inicio/              paneles de cada rol (no tiene módulo en el backend)
├── shared/                  lo que usan varios módulos, como com.colegio.shared
│   ├── security/            sesión, guards e interceptor del token
│   ├── exception/           mensajes de error y páginas 404 y acceso denegado
│   ├── routing/             direcciones, título y precarga
│   ├── ui/                  componentes visuales reutilizables
│   ├── pipes/
│   └── utils/
├── layout/                  menú lateral y cabecera
└── routes/                  rutas de cada rol
```

Algunos módulos añaden carpetas propias cuando las necesitan: `components/` (piezas visuales del dominio), `utils/`, `pipes/` o `directives/`.

## Correspondencia con el backend

| Backend | Frontend | Responsabilidad |
| --- | --- | --- |
| `controller/` | `pages/` | Recibe la acción del usuario y delega |
| `service/` y `repository/` | `services/` | Acceso a los datos; en el frontend, por HTTP |
| `entity/` | `models/` | Qué forma tienen los datos |
| `dto/` | `dto/` | Qué datos viajan en las peticiones |
| `shared/security/` | `shared/security/` | Token y permisos |
| `shared/exception/` | `shared/exception/` | Tratamiento de errores |

La correspondencia es de organización, no exacta: las reglas de negocio viven en los servicios del backend, y el frontend solo valida formularios y presenta datos.

## Recorrido de una petición (listar alumnos)

```text
routes/admin.routes.ts
  → modules/alumno/pages/alumnos.ts
    → modules/alumno/services/alumno.service.ts
      → shared/security/auth.interceptor.ts   (agrega el token)
        → GET /api/alumnos
          → AlumnoController → AlumnoService → AlumnoRepository → MySQL
```
