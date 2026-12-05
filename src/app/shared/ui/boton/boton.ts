import { Component, computed, input } from '@angular/core';

export type VarianteBoton = 'primario' | 'secundario' | 'editar' | 'peligro' | 'peligro-borde' | 'agregar';

const CLASES: Record<VarianteBoton, string> = {
  primario: 'btn-primary',
  secundario: 'btn-outline-secondary',
  editar: 'btn-warning',
  peligro: 'btn-danger',
  'peligro-borde': 'btn-outline-danger',
  agregar: 'btn-outline-primary',
};

/**
 * Botón único de la aplicación. Se usa sobre un <button> o un <a>: `<button appBoton="editar">`.
 * El aspecto de cada variante se decide aquí y sus colores en `tema.css`.
 */
@Component({
  selector: 'button[appBoton], a[appBoton]',
  templateUrl: './boton.html',
  host: { class: 'btn', '[class]': 'clase()' },
})
export class Boton {
  readonly appBoton = input<VarianteBoton | ''>('primario');
  readonly clase = computed(() => CLASES[this.appBoton() || 'primario']);
}
