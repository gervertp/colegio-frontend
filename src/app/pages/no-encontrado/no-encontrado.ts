import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrado',
  imports: [RouterLink],
  template: `
    <section class="estado-page">
      <i class="bi bi-signpost-split" aria-hidden="true"></i>
      <h1>Página no encontrada</h1>
      <p>La dirección no existe en el sistema.</p>
      <a class="btn btn-primary" routerLink="/">Ir al inicio</a>
    </section>
  `,
})
export class NoEncontrado {}
