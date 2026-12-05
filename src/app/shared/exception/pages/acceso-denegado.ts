import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RUTAS } from '../../routing/rutas';
import { rutaInicio } from '../../routing/rutas';
import { SesionService } from '../../security/sesion.service';

@Component({
  selector: 'app-acceso-denegado',
  imports: [RouterLink],
  template: `
    <section class="estado-page">
      <i class="bi bi-shield-lock" aria-hidden="true"></i>
      <h1>Acceso denegado</h1>
      <p>Tu rol no puede abrir esta pantalla.</p>
      <a class="btn btn-primary" [routerLink]="destino()">Volver a mi panel</a>
    </section>
  `,
})
export class AccesoDenegado {
  private readonly sesion = inject(SesionService);
  readonly destino = computed(() => {
    const actual = this.sesion.sesion();
    return actual && this.sesion.vigente() ? rutaInicio(actual.rol) : RUTAS.login;
  });
}
