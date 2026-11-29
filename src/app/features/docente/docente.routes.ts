import { Routes } from '@angular/router';

export const docenteRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', data: { titulo: 'Inicio' }, loadComponent: () => import('./inicio/inicio').then((m) => m.InicioDocente) },
  {
    path: 'cursos',
    children: [
      { path: '', data: { titulo: 'Cursos' }, loadComponent: () => import('./cursos/cursos').then((m) => m.CursosDocente) },
      { path: ':id', data: { titulo: 'Calificaciones del curso' }, loadComponent: () => import('./notas/notas').then((m) => m.NotasDocente) },
    ],
  },
  { path: 'calificaciones', data: { titulo: 'Calificaciones' }, loadComponent: () => import('./notas/notas').then((m) => m.NotasDocente) },
  { path: '**', redirectTo: '/no-encontrado' },
];
