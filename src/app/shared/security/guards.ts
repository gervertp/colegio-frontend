import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { Rol } from '../../modules/auth/models/sesion.model';
import { rutaInicio } from '../routing/rutas';
import { RUTAS } from '../routing/rutas';
import { SesionService } from './sesion.service';

/** Exige una sesión vigente; si no la hay, manda al login. */
export const authGuard: CanActivateFn = () => inject(SesionService).vigente() || inject(Router).createUrlTree([RUTAS.login]);

/** El login solo se muestra a quien aún no inició sesión. */
export const loginGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const actual = sesion.sesion();
  return !sesion.vigente() || !actual ? true : inject(Router).createUrlTree([rutaInicio(actual.rol)]);
};

/** La raíz "/" lleva al inicio del rol, o al login si no hay sesión. */
export const inicioGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const actual = sesion.sesion();
  const router = inject(Router);
  return sesion.vigente() && actual ? router.createUrlTree([rutaInicio(actual.rol)]) : router.createUrlTree([RUTAS.login]);
};

/** Solo deja entrar (y descargar el código) a las rutas del rol indicado. */
export const rolGuard = (rol: Rol): CanMatchFn => () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  if (!sesion.vigente()) return router.createUrlTree([RUTAS.login]);
  return sesion.sesion()?.rol === rol || router.createUrlTree([RUTAS.accesoDenegado]);
};
