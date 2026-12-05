import { Routes } from '@angular/router';

export const docenteRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../features/inicio/inicio-docente').then((m) => m.InicioDocente) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../features/cursos/cursos-docente').then((m) => m.CursosDocente) },
      { path: ':id', title: 'Alumnos del curso', loadComponent: () => import('../features/cursos/curso-alumnos').then((m) => m.CursoAlumnosDocente) },
    ],
  },
  {
    path: 'calificaciones',
    children: [
      { path: '', title: 'Calificaciones', loadComponent: () => import('../features/calificaciones/notas-docente').then((m) => m.NotasDocente) },
      { path: ':id', title: 'Calificaciones del curso', loadComponent: () => import('../features/calificaciones/notas-docente').then((m) => m.NotasDocente) },
    ],
  },
];
