import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', title: 'Inicio', loadComponent: () => import('../modules/inicio/pages/inicio-admin/inicio-admin').then((m) => m.InicioAdmin) },
  { path: 'usuarios', title: 'Usuarios', loadComponent: () => import('../modules/usuario/pages/usuarios/usuarios').then((m) => m.Usuarios) },
  { path: 'usuarios/:id', title: 'Detalle de usuario', loadComponent: () => import('../modules/usuario/pages/usuario-detalle/usuario-detalle').then((m) => m.UsuarioDetalle) },
  { path: 'alumnos', title: 'Alumnos', loadComponent: () => import('../modules/alumno/pages/alumnos/alumnos').then((m) => m.Alumnos) },
  { path: 'alumnos/:id', title: 'Detalle del alumno', loadComponent: () => import('../modules/alumno/pages/alumno-detalle/alumno-detalle').then((m) => m.AlumnoDetalle) },
  { path: 'docentes', title: 'Docentes', loadComponent: () => import('../modules/docente/pages/docentes/docentes').then((m) => m.Docentes) },
  { path: 'docentes/:id', title: 'Detalle del docente', loadComponent: () => import('../modules/docente/pages/docente-detalle/docente-detalle').then((m) => m.DocenteDetalle) },
  { path: 'secciones', title: 'Secciones', loadComponent: () => import('../modules/seccion/pages/secciones/secciones').then((m) => m.Secciones) },
  {
    path: 'cursos',
    children: [
      { path: '', title: 'Cursos', loadComponent: () => import('../modules/curso/pages/cursos-admin/cursos-admin').then((m) => m.Cursos) },
      { path: ':id', title: 'Detalle del curso', loadComponent: () => import('../modules/curso/pages/curso-detalle/curso-detalle').then((m) => m.CursoDetalle) },
    ],
  },
  { path: 'matriculas', title: 'Matrículas', loadComponent: () => import('../modules/matricula/pages/matriculas/matriculas').then((m) => m.Matriculas) },
  { path: 'asignaciones', title: 'Asignaciones', loadComponent: () => import('../modules/asignacion/pages/asignaciones/asignaciones').then((m) => m.Asignaciones) },
];
