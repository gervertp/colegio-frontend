import { Routes } from '@angular/router';
import { authGuard, inicioGuard, loginGuard, rolGuard } from './core/guards';
import { Layout } from './layout/layout';

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [inicioGuard], children: [] },
  {
    path: 'login',
    canActivate: [loginGuard],
    title: 'Iniciar sesión',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'acceso-denegado',
    title: 'Acceso denegado',
    loadComponent: () => import('./pages/acceso-denegado/acceso-denegado').then((m) => m.AccesoDenegado),
  },
  {
    path: 'no-encontrado',
    title: 'No encontrado',
    loadComponent: () => import('./pages/no-encontrado/no-encontrado').then((m) => m.NoEncontrado),
  },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'admin', canMatch: [rolGuard('ADMIN')], loadChildren: () => import('./routes/admin.routes').then((m) => m.adminRoutes) },
      { path: 'docente', canMatch: [rolGuard('DOCENTE')], loadChildren: () => import('./routes/docente.routes').then((m) => m.docenteRoutes) },
      { path: 'alumno', canMatch: [rolGuard('ALUMNO')], loadChildren: () => import('./routes/alumno.routes').then((m) => m.alumnoRoutes) },
    ],
  },
  { path: '**', redirectTo: 'no-encontrado' },
];
