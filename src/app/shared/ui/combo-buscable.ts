import { Component, ElementRef, HostListener, computed, forwardRef, inject, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface OpcionCombo {
  valor: number | string;
  etiqueta: string;
}

const sinTildes = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Lista desplegable con buscador. Se usa igual que un <select>: formControlName + opciones. */
@Component({
  selector: 'app-combo-buscable',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ComboBuscable), multi: true }],
  template: `
    <div class="combo">
      <button type="button" class="form-select combo-boton" [id]="inputId()" [disabled]="deshabilitado()"
              [attr.aria-expanded]="abierto()" aria-haspopup="listbox" (click)="alternar()">
        <span [class.combo-placeholder]="!etiqueta()">{{ etiqueta() || placeholder() }}</span>
      </button>
      @if (abierto()) {
        <div class="combo-panel">
          <input #buscador type="search" class="form-control form-control-sm" placeholder="Buscar…" aria-label="Buscar en la lista"
                 [value]="texto()" (input)="escribir($event)" (keydown)="teclas($event)" />
          <ul class="combo-lista" role="listbox">
            @for (opcion of filtradas(); track opcion.valor; let i = $index) {
              <li role="option" class="combo-opcion" [class.activa]="i === activa()" [class.elegida]="opcion.valor === valor()"
                  [attr.aria-selected]="opcion.valor === valor()" (mousedown)="elegir(opcion.valor, $event)">{{ opcion.etiqueta }}</li>
            } @empty { <li class="combo-vacio">Sin resultados</li> }
          </ul>
        </div>
      }
    </div>
  `,
})
export class ComboBuscable implements ControlValueAccessor {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly buscador = viewChild<ElementRef<HTMLInputElement>>('buscador');

  readonly opciones = input.required<OpcionCombo[]>();
  readonly placeholder = input('Selecciona');
  readonly inputId = input('');

  readonly valor = signal<number | string | null>(null);
  readonly abierto = signal(false);
  readonly texto = signal('');
  readonly activa = signal(0);
  readonly deshabilitado = signal(false);

  readonly etiqueta = computed(() => this.opciones().find((o) => o.valor === this.valor())?.etiqueta ?? '');
  readonly filtradas = computed(() => {
    const consulta = sinTildes(this.texto().trim());
    return consulta ? this.opciones().filter((o) => sinTildes(o.etiqueta).includes(consulta)) : this.opciones();
  });

  private alCambiar: (valor: number | string | null) => void = () => {};
  private alTocar: () => void = () => {};

  writeValue(valor: number | string | null): void { this.valor.set(valor ?? null); }
  registerOnChange(fn: (valor: number | string | null) => void): void { this.alCambiar = fn; }
  registerOnTouched(fn: () => void): void { this.alTocar = fn; }
  setDisabledState(deshabilitado: boolean): void { this.deshabilitado.set(deshabilitado); }

  alternar(): void {
    if (this.abierto()) { this.cerrar(); return; }
    this.texto.set('');
    this.activa.set(Math.max(0, this.opciones().findIndex((o) => o.valor === this.valor())));
    this.abierto.set(true);
    setTimeout(() => this.buscador()?.nativeElement.focus());
  }

  escribir(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
    this.activa.set(0);
  }

  elegir(valor: number | string, evento?: Event): void {
    evento?.preventDefault();
    this.valor.set(valor);
    this.alCambiar(valor);
    this.cerrar();
  }

  teclas(evento: KeyboardEvent): void {
    const total = this.filtradas().length;
    if (evento.key === 'ArrowDown') { evento.preventDefault(); this.activa.set(Math.min(total - 1, this.activa() + 1)); }
    else if (evento.key === 'ArrowUp') { evento.preventDefault(); this.activa.set(Math.max(0, this.activa() - 1)); }
    else if (evento.key === 'Enter') { evento.preventDefault(); const o = this.filtradas()[this.activa()]; if (o) this.elegir(o.valor); }
    else if (evento.key === 'Escape') { evento.preventDefault(); evento.stopPropagation(); this.cerrar(); }
  }

  @HostListener('document:click', ['$event'])
  fuera(evento: Event): void {
    if (this.abierto() && !this.host.nativeElement.contains(evento.target as Node)) this.cerrar();
  }

  private cerrar(): void {
    this.abierto.set(false);
    this.alTocar();
  }
}
