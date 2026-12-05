import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Boton } from '../../../ui/boton/boton';
import { RUTAS } from '../../../routing/rutas';
import { rutaInicio } from '../../../routing/rutas';
import { SesionService } from '../../../security/sesion.service';

@Component({
  selector: 'app-acceso-denegado',
  imports: [Boton, RouterLink],
  templateUrl: './acceso-denegado.html',
})
export class AccesoDenegado {
  private readonly sesion = inject(SesionService);
  readonly destino = computed(() => {
    const actual = this.sesion.sesion();
    return actual && this.sesion.vigente() ? rutaInicio(actual.rol) : RUTAS.login;
  });
}
