import { Component, ElementRef, input, output, viewChild } from '@angular/core';

let siguienteId = 0;

/**
 * Ventana modal de registro: <dialog> nativo con título y botón de cerrar.
 * El contenido (normalmente un <form> con cuerpo y pie) se proyecta dentro.
 * Se controla desde el padre con `abrir()` y `cerrar()`.
 */
@Component({
  selector: 'app-modal-registro',
  templateUrl: './modal-registro.html',
})
export class ModalRegistro {
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  readonly idTitulo = `modal-titulo-${++siguienteId}`;

  readonly titulo = input.required<string>();
  /** Mientras es true no se puede cerrar (por ejemplo, durante el guardado). */
  readonly bloqueado = input(false);
  /** El usuario pidió cerrar (botón X o tecla Esc); el padre decide si lo permite. */
  readonly cierre = output<void>();

  abrir(): void { this.dialogo().nativeElement.showModal(); }
  cerrar(): void { this.dialogo().nativeElement.close(); }

  protected alCancelar(evento: Event): void {
    evento.preventDefault();
    if (!this.bloqueado()) this.cierre.emit();
  }
}
