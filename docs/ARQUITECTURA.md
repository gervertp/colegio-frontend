# Arquitectura del frontend

El frontend está organizado igual que el backend: un **módulo por dominio** y, dentro de cada uno, **una carpeta por capa**.

## Estructura

```text
src/app/
├── modules/                 un módulo por dominio, como com.colegio.modules
│   ├── auth/
│   ├── usuario/
│   ├── alumno/
│   │   ├── pages/           una carpeta por pantalla, con TypeScript y HTML
│   │   ├── components/      una carpeta por formulario, tabla u otra pieza visual
│   │   ├── services/        peticiones HTTP a la API
│   │   └── models/          forma de los datos que se reciben y se envían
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
| `entity/` y `dto/` | `models/` | Qué forma tienen los datos; en el frontend son solo tipos, por eso no hay `dto/` |
| `shared/security/` | `shared/security/` | Token y permisos |
| `shared/exception/` | `shared/exception/` | Tratamiento de errores |

La correspondencia es de organización, no exacta: las reglas de negocio viven en los servicios del backend, y el frontend solo valida formularios y presenta datos.

## Recorrido de una petición (listar alumnos)

```text
routes/admin.routes.ts
  → modules/alumno/pages/alumnos/alumnos.ts
    → modules/alumno/services/alumno.service.ts
      → shared/security/auth.interceptor.ts   (agrega el token)
        → GET /api/alumnos
          → AlumnoController → AlumnoService → AlumnoRepository → MySQL
```

## Componentes

Las **páginas** tienen ruta: cargan los datos y coordinan. Los **componentes** son piezas de una página: reciben datos con `input` y avisan con `output`.

| Módulo | Formularios | Tablas | Tarjetas |
| --- | --- | --- | --- |
| usuario | `usuario-form`, `cuenta-form` | `usuario-tabla` | |
| alumno | `alumno-form` | `alumno-tabla`, `alumno-matriculas-tabla`, `alumno-cursos-tabla` | |
| docente | `docente-form` | `docente-tabla`, `docente-cursos-tabla` | |
| seccion | `seccion-form` | | `grados-lista`, `secciones-selector`, `seccion-tarjetas` |
| curso | `curso-form` | `curso-tabla`, `curso-alumnos-tabla` | `pagina-cursos` |
| matricula | `matricula-form` | `matricula-tabla` | |
| asignacion | `asignacion-form` | `asignacion-tabla` | |
| calificacion | `nota-form` | `notas-matriz`, `notas-tabla` | |

En `shared/ui/` están las piezas genéricas: `tarjeta`, `tarjeta-resumen`, `modal-registro`, `buscador`, `combo-buscable`, `pasos` y `paginacion`.

```text
PÁGINA  ── [datos] ──►  COMPONENTE
        ◄── (evento) ──
```

## Sistema de diseño: cada cosa se cambia en un solo lugar

| Quiero cambiar… | Archivo |
| --- | --- |
| Un color (botones, enlaces, menú, avisos) o el redondeo de los botones | `src/tema.css`, variables de `:root` |
| El estilo de tablas, tarjetas, ventanas o insignias | `src/tema.css` |
| Cómo se comporta o qué variantes tiene un botón | `src/app/shared/ui/boton/boton.ts` |
| La estructura de **todas** las tablas (encabezado, carga, vacío, acciones, paginación) | `src/app/shared/ui/tabla/` |
| La ventana de registro y sus botones Cancelar y Guardar | `src/app/shared/ui/modal-registro/` y `src/app/shared/ui/pie-modal/` |
| Las tarjetas | `src/app/shared/ui/tarjeta/` y `src/app/shared/ui/tarjeta-resumen/` |
| Las columnas o acciones de una tabla concreta | `modules/<módulo>/components/<módulo>-tabla/<módulo>-tabla.ts` |

```html
<button appBoton="editar">Editar</button>
<app-tabla [datos]="alumnos" [columnas]="columnas" [acciones]="acciones" />
```

La excepción es la matriz de calificaciones (`notas-matriz`), que tiene su propio HTML porque cada celda permite agregar, editar y eliminar; usa los mismos botones y estilos.

Además, en `shared/ui/` están `encabezado` (título y botones de cada pantalla), `alerta` (errores), `campo` (etiqueta, ayuda y error de un formulario) y `ficha` (detalles).

## Convención de archivos

Cada página y componente tiene su propia carpeta. El TypeScript y el HTML llevan el mismo nombre. El CSS se añade cuando existen estilos propios; no se crean archivos vacíos.

```text
modules/alumno/
├── models/alumno.model.ts
├── services/alumno.service.ts
├── components/
│   ├── alumno-form/
│   │   ├── alumno-form.ts
│   │   └── alumno-form.html
│   └── alumno-tabla/
│       ├── alumno-tabla.ts
│       └── alumno-tabla.html
└── pages/
    ├── alumnos/
    │   ├── alumnos.ts
    │   └── alumnos.html
    └── alumno-detalle/
        ├── alumno-detalle.ts
        └── alumno-detalle.html
```

La misma convención se usa en `shared/ui/`. Por ejemplo, `campo/campo.ts` define sus entradas y `campo/campo.html` contiene su presentación. `avisos.ts` contiene funciones para mensajes y confirmaciones, por eso permanece como utilidad sin carpeta de componente.

Los controles y validadores comunes de las cuentas están en `modules/usuario/forms/controles-cuenta.ts`; el componente `cuenta-form/` se encarga de mostrarlos.

### Ubicación de los estilos

- `src/tema.css`: colores y estilos compartidos de la interfaz.
- `src/styles.css`: importaciones de librerías, reglas generales y ajustes comunes de pantalla pequeña.
- `src/app/layout/layout.css`: menú lateral, cabecera y estructura de las pantallas internas.
- `src/app/modules/auth/pages/login/login.css`: estilos exclusivos del inicio de sesión.

### Cómo recorrer el módulo de alumnos

1. `models/alumno.model.ts`: estructura de los datos.
2. `services/alumno.service.ts`: peticiones a la API.
3. `components/alumno-form/`: registro y edición.
4. `components/alumno-tabla/`: columnas y acciones.
5. `pages/alumnos/`: coordinación del listado, búsqueda y actualización.
6. `routes/admin.routes.ts`: navegación al listado y al detalle.
