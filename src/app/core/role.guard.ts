import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const roles = route.data['roles'] as string[] | undefined;
    const rol = this.sesion.sesion()?.rol;
    if (rol && roles?.includes(rol)) return true;
    return this.router.createUrlTree(['/acceso-denegado']);
  }
}
