# Frontend colegio

SPA de gestión académica con Angular 22, componentes standalone, TypeScript, Bootstrap 5.3 y RxJS. Consume la API REST del backend, distribuido en un repositorio independiente.

La guía de instalación, el SQL de instalación y los accesos de los tres roles se entregan por WhatsApp en `entrega-whatsapp.zip`. Sigue el archivo `INSTALACION.txt` incluido en ese paquete.

## Requisitos

- Node.js compatible con Angular CLI 22: `^22.22.3`, `^24.15.0` o `>=26.0.0`.
- npm.
- Backend iniciado en `http://localhost:8080`, con MySQL preparado siguiendo las instrucciones recibidas por separado.

## Ejecutar

Desde esta carpeta:

```bash
npm install
npm start
```

Abre `http://localhost:4200`. La URL del backend está en [environment.ts](src/environments/environment.ts). Si cambias el origen del frontend, revisa también CORS en el backend.

## Acceso

El login envía correo y contraseña a `POST /api/auth/login`. El JWT y los datos de sesión se guardan en `sessionStorage`. El interceptor agrega el token a las peticiones y, ante un 401 en una operación protegida, limpia la sesión y vuelve al login.

Los accesos de administrador, docente y alumno están en las instrucciones recibidas por separado. La contraseña temporal que pueda mostrar Spring Security en la consola no es una credencial de esta interfaz.

## Pantallas

| Rol | Pantallas disponibles |
| --- | --- |
| ADMIN | Inicio, usuarios, alumnos, docentes, secciones, cursos, matrículas y asignaciones |
| DOCENTE | Inicio, cursos y calificaciones |
| ALUMNO | Inicio, cursos y notas |

Al registrar un alumno o docente se ingresan sus datos personales, correo, contraseña y ficha en un solo formulario. El backend asigna el rol y guarda ambos registros juntos. La edición permite actualizar los datos personales y académicos; dejar vacía la contraseña conserva la actual.

Si existen cuentas activas del rol correspondiente sin ficha, aparece la opción **Completar una cuenta existente sin ficha**. Conserva sus credenciales y evita crear una segunda cuenta.

En Usuarios se administran las cuentas, estados y contraseñas, y se registran administradores. El backend impide cambiar a un rol incompatible con una ficha existente.

Los docentes registran notas de 0 a 20 y hasta tres evaluaciones por alumno y curso. Las vistas muestran el promedio ponderado, el estado de aprobación y las notas disponibles según los permisos del usuario.

## Organización

Misma forma que el backend: un módulo por dominio y una carpeta por capa.

- `src/app/modules/<dominio>/`: `pages/`, `components/`, `services/` y `models/`. Cada página y componente tiene su carpeta con archivos `.ts` y `.html`; se añade `.css` cuando necesita estilos propios.
- `src/app/shared/`: seguridad, errores, rutas, componentes visuales, pipes y utilidades.
- `src/app/layout/`: menú y estructura visual.
- `src/app/routes/`: rutas de cada rol.

La correspondencia con el backend y el recorrido de una petición están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Compilación

```bash
npm run build
```

La salida se guarda en `dist/fronted-colegio/`. La compilación puede mostrar una advertencia por SweetAlert2 como dependencia CommonJS.

No hay una suite de pruebas del frontend configurada en `angular.json`. La comprobación de navegación y formularios se realiza en navegador; los resultados de pruebas del backend están en `docs/PRUEBAS.md`, dentro de su repositorio.

La carpeta `docs/` del repositorio del backend incluye las rutas, reglas de negocio y estructura de la API.
