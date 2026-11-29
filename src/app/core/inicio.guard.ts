import { inject, Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { rutaInicio } from './modelos';
import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class InicioGuard implements CanActivate {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  canActivate(): UrlTree {
    const actual = this.sesion.sesion();
    if (this.sesion.vigente() && actual) return this.router.createUrlTree([rutaInicio(actual.rol)]);
    return this.router.createUrlTree(['/login']);
  }
}
