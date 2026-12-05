import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../modules/inicio/pages/inicio-admin').then((m) => m.InicioAdmin) },
  { path: 'usuarios', title: 'Usuarios', loadComponent: () => import('../modules/usuario/pages/usuarios').then((m) => m.Usuarios) },
  { path: 'usuarios/:id', title: 'Detalle de usuario', loadComponent: () => import('../modules/usuario/pages/usuario-detalle').then((m) => m.UsuarioDetalle) },
  { path: 'alumnos', title: 'Alumnos', loadComponent: () => import('../modules/alumno/pages/alumnos').then((m) => m.Alumnos) },
  { path: 'alumnos/:id', title: 'Detalle del alumno', loadComponent: () => import('../modules/alumno/pages/alumno-detalle').then((m) => m.AlumnoDetalle) },
  { path: 'docentes', title: 'Docentes', loadComponent: () => import('../modules/docente/pages/docentes').then((m) => m.Docentes) },
  { path: 'docentes/:id', title: 'Detalle del docente', loadComponent: () => import('../modules/docente/pages/docente-detalle').then((m) => m.DocenteDetalle) },
  { path: 'secciones', title: 'Secciones', loadComponent: () => import('../modules/seccion/pages/secciones').then((m) => m.Secciones) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../modules/curso/pages/cursos-admin').then((m) => m.Cursos) },
      { path: ':id', title: 'Detalle del curso', loadComponent: () => import('../modules/curso/pages/curso-detalle').then((m) => m.CursoDetalle) },
    ],
  },
  { path: 'matriculas', title: 'Matrículas', loadComponent: () => import('../modules/matricula/pages/matriculas').then((m) => m.Matriculas) },
  { path: 'asignaciones', title: 'Asignaciones', loadComponent: () => import('../modules/asignacion/pages/asignaciones').then((m) => m.Asignaciones) },
];
