import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../features/inicio/inicio-admin').then((m) => m.InicioAdmin) },
  { path: 'usuarios', title: 'Usuarios', loadComponent: () => import('../features/usuarios/usuarios').then((m) => m.Usuarios) },
  { path: 'usuarios/:id', title: 'Detalle de usuario', loadComponent: () => import('../features/usuarios/usuario-detalle').then((m) => m.UsuarioDetalle) },
  { path: 'alumnos', title: 'Alumnos', loadComponent: () => import('../features/alumnos/alumnos').then((m) => m.Alumnos) },
  { path: 'alumnos/:id', title: 'Detalle del alumno', loadComponent: () => import('../features/alumnos/alumno-detalle').then((m) => m.AlumnoDetalle) },
  { path: 'docentes', title: 'Docentes', loadComponent: () => import('../features/docentes/docentes').then((m) => m.Docentes) },
  { path: 'docentes/:id', title: 'Detalle del docente', loadComponent: () => import('../features/docentes/docente-detalle').then((m) => m.DocenteDetalle) },
  { path: 'secciones', title: 'Secciones', loadComponent: () => import('../features/secciones/secciones').then((m) => m.Secciones) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../features/cursos/cursos-admin').then((m) => m.Cursos) },
      { path: ':id', title: 'Detalle del curso', loadComponent: () => import('../features/cursos/curso-detalle').then((m) => m.CursoDetalle) },
    ],
  },
  { path: 'matriculas', title: 'Matrículas', loadComponent: () => import('../features/matriculas/matriculas').then((m) => m.Matriculas) },
  { path: 'asignaciones', title: 'Asignaciones', loadComponent: () => import('../features/asignaciones/asignaciones').then((m) => m.Asignaciones) },
];
