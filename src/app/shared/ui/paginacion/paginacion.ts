import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ultimaPagina } from '../../pipes/paginar.pipe';

@Component({
  selector: 'app-paginacion',
  templateUrl: './paginacion.html',
})
export class Paginacion {
  @Input({ required: true }) total = 0;
  @Input() porPagina = 8;
  @Input() pagina = 1;
  @Output() paginaChange = new EventEmitter<number>();

  get totalPaginas(): number {
    return ultimaPagina(this.total, this.porPagina);
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, indice) => indice + 1);
  }

  get desde(): number {
    return this.total === 0 ? 0 : (this.pagina - 1) * this.porPagina + 1;
  }

  get hasta(): number {
    return Math.min(this.pagina * this.porPagina, this.total);
  }

  irA(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas || pagina === this.pagina) return;
    this.paginaChange.emit(pagina);
  }
}
