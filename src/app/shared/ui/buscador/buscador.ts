import { Component, input, output } from '@angular/core';

/** Caja de búsqueda con lupa. Emite el texto cada vez que el usuario escribe. */
@Component({
  selector: 'app-buscador',
  templateUrl: './buscador.html',
})
export class Buscador {
  readonly valor = input('');
  readonly placeholder = input('Buscar');
  readonly ariaLabel = input('Buscar');
  readonly buscar = output<string>();
}
