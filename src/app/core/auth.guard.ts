import { inject, Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  canActivate(): boolean | UrlTree {
    if (this.sesion.vigente()) return true;
    return this.router.createUrlTree(['/login']);
  }
}
