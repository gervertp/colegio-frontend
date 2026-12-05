import { Component, input, output } from '@angular/core';

/** Caja de búsqueda con lupa. Emite el texto cada vez que el usuario escribe. */
@Component({
  selector: 'app-buscador',
  template: `
    <div class="input-group table-search">
      <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
      <input type="search" class="form-control" [value]="valor()" [placeholder]="placeholder()" [attr.aria-label]="ariaLabel()"
             (input)="buscar.emit($any($event.target).value)" />
    </div>
  `,
})
export class Buscador {
  readonly valor = input('');
  readonly placeholder = input('Buscar');
  readonly ariaLabel = input('Buscar');
  readonly buscar = output<string>();
}
