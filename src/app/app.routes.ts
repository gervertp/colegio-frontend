import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';
import { InicioGuard } from './core/inicio.guard';
import { LoginGuard } from './core/login.guard';
import { RoleGuard } from './core/role.guard';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [InicioGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'login',
    canActivate: [LoginGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'acceso-denegado',
    loadComponent: () => import('./pages/acceso-denegado/acceso-denegado').then((m) => m.AccesoDenegado),
  },
  {
    path: 'no-encontrado',
    loadComponent: () => import('./pages/no-encontrado/no-encontrado').then((m) => m.NoEncontrado),
  },
  {
    path: '',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'admin',
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] },
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes),
      },
      {
        path: 'docente',
        canActivate: [RoleGuard],
        data: { roles: ['DOCENTE'] },
        loadChildren: () => import('./features/docente/docente.routes').then((m) => m.docenteRoutes),
      },
      {
        path: 'alumno',
        canActivate: [RoleGuard],
        data: { roles: ['ALUMNO'] },
        loadChildren: () => import('./features/alumno/alumno.routes').then((m) => m.alumnoRoutes),
      },
    ],
  },
  { path: '**', redirectTo: 'no-encontrado' },
];
