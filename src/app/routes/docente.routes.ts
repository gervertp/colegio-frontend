import { Routes } from '@angular/router';

export const docenteRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../modules/inicio/pages/inicio-docente/inicio-docente').then((m) => m.InicioDocente) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../modules/curso/pages/cursos-docente/cursos-docente').then((m) => m.CursosDocente) },
      { path: ':id', title: 'Alumnos del curso', loadComponent: () => import('../modules/curso/pages/curso-alumnos/curso-alumnos').then((m) => m.CursoAlumnosDocente) },
    ],
  },
  {
    path: 'calificaciones',
    children: [
      { path: '', title: 'Calificaciones', loadComponent: () => import('../modules/calificacion/pages/notas-docente/notas-docente').then((m) => m.NotasDocente) },
      { path: ':id', title: 'Calificaciones del curso', loadComponent: () => import('../modules/calificacion/pages/notas-docente/notas-docente').then((m) => m.NotasDocente) },
    ],
  },
];
