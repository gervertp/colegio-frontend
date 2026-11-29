import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', data: { titulo: 'Inicio' }, loadComponent: () => import('./inicio/inicio').then((m) => m.InicioAdmin) },
  { path: 'usuarios', data: { titulo: 'Usuarios' }, loadComponent: () => import('./usuarios/usuarios').then((m) => m.Usuarios) },
  { path: 'usuarios/:id', data: { titulo: 'Detalle de usuario' }, loadComponent: () => import('./usuarios/usuario-detalle').then((m) => m.UsuarioDetalle) },
  { path: 'alumnos', data: { titulo: 'Alumnos' }, loadComponent: () => import('./alumnos/alumnos').then((m) => m.Alumnos) },
  { path: 'docentes', data: { titulo: 'Docentes' }, loadComponent: () => import('./docentes/docentes').then((m) => m.Docentes) },
  { path: 'secciones', data: { titulo: 'Secciones' }, loadComponent: () => import('./secciones/secciones').then((m) => m.Secciones) },
  {
    path: 'cursos',
    children: [
      { path: '', data: { titulo: 'Cursos' }, loadComponent: () => import('./cursos/cursos').then((m) => m.Cursos) },
      { path: ':id', data: { titulo: 'Detalle del curso' }, loadComponent: () => import('./cursos/curso-detalle').then((m) => m.CursoDetalle) },
    ],
  },
  { path: 'matriculas', data: { titulo: 'Matrículas' }, loadComponent: () => import('./matriculas/matriculas').then((m) => m.Matriculas) },
  { path: 'asignaciones', data: { titulo: 'Asignaciones' }, loadComponent: () => import('./asignaciones/asignaciones').then((m) => m.Asignaciones) },
  { path: '**', redirectTo: '/no-encontrado' },
];
