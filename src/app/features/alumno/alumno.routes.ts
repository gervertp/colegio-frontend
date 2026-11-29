import { Routes } from '@angular/router';

export const alumnoRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', data: { titulo: 'Inicio' }, loadComponent: () => import('./inicio/inicio').then((m) => m.InicioAlumno) },
  {
    path: 'cursos',
    children: [
      { path: '', data: { titulo: 'Cursos' }, loadComponent: () => import('./cursos/cursos').then((m) => m.CursosAlumno) },
      { path: ':id', data: { titulo: 'Notas del curso' }, loadComponent: () => import('./notas/notas').then((m) => m.NotasAlumno) },
    ],
  },
  { path: 'notas', data: { titulo: 'Notas' }, loadComponent: () => import('./notas/notas').then((m) => m.NotasAlumno) },
  { path: '**', redirectTo: '/no-encontrado' },
];
