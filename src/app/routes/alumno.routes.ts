import { Routes } from '@angular/router';

export const alumnoRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../modules/inicio/pages/inicio-alumno/inicio-alumno').then((m) => m.InicioAlumno) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../modules/curso/pages/cursos-alumno/cursos-alumno').then((m) => m.CursosAlumno) },
      { path: ':id', title: 'Notas del curso', loadComponent: () => import('../modules/calificacion/pages/notas-alumno/notas-alumno').then((m) => m.NotasAlumno) },
    ],
  },
  { path: 'notas', title: 'Notas', loadComponent: () => import('../modules/calificacion/pages/notas-alumno/notas-alumno').then((m) => m.NotasAlumno) },
];
