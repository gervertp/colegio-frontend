import { inject, Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { rutaInicio } from './modelos';
import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class LoginGuard implements CanActivate {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  canActivate(): boolean | UrlTree {
    const actual = this.sesion.sesion();
    if (!this.sesion.vigente() || !actual) return true;
    return this.router.createUrlTree([rutaInicio(actual.rol)]);
  }
}
