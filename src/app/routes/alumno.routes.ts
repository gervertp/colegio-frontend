import { Routes } from '@angular/router';

export const alumnoRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../features/inicio/inicio-alumno').then((m) => m.InicioAlumno) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../features/cursos/cursos-alumno').then((m) => m.CursosAlumno) },
      { path: ':id', title: 'Notas del curso', loadComponent: () => import('../features/calificaciones/notas-alumno').then((m) => m.NotasAlumno) },
    ],
  },
  { path: 'notas', title: 'Notas', loadComponent: () => import('../features/calificaciones/notas-alumno').then((m) => m.NotasAlumno) },
];
