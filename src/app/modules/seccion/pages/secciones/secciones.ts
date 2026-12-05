import { Component, computed, inject, signal } from '@angular/core';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';
import { GradosLista } from '../../components/grados-lista/grados-lista';
import { SeccionForm } from '../../components/seccion-form/seccion-form';
import { SeccionTarjetas } from '../../components/seccion-tarjetas/seccion-tarjetas';
import { Seccion } from '../../models/seccion.model';
import { SeccionService } from '../../services/seccion.service';
import { agruparPorNivelYGrado } from '../../utils/agrupar-secciones';
import { nivelTexto } from '../../utils/nivel-texto';

@Component({
  selector: 'app-secciones',
  imports: [Encabezado, Alerta, Boton, Buscador, GradosLista, SeccionTarjetas, SeccionForm],
  templateUrl: './secciones.html',
})
export class Secciones {
  private readonly servicio = inject(SeccionService);
  readonly nivelTexto = nivelTexto;
  readonly registros = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly grupos = computed(() =>
    agruparPorNivelYGrado(this.registros().filter((item) => coincide([item.nombreSeccion, item.nivel, item.periodoAcademico], this.busqueda()))),
  );
  readonly gradoElegido = signal<{ nivel: 'PRIMARIA' | 'SECUNDARIA'; titulo: string } | null>(null);
  readonly gradoActual = computed(() => {
    const elegido = this.gradoElegido();
    if (!elegido) return null;
    const grado = agruparPorNivelYGrado(this.registros()).find((n) => n.nivel === elegido.nivel)?.grados.find((g) => g.titulo === elegido.titulo);
    return grado ? { ...elegido, secciones: grado.secciones } : null;
  });
  readonly seccionesDelGrado = computed(() =>
    (this.gradoActual()?.secciones ?? []).filter((item) => coincide([item.nombreSeccion, item.periodoAcademico], this.busqueda())),
  );
  constructor() { this.cargar(); }
  buscar(texto: string): void { this.busqueda.set(texto); }
  verGrado(nivel: 'PRIMARIA' | 'SECUNDARIA', titulo: string): void { this.gradoElegido.set({ nivel, titulo }); this.busqueda.set(''); }
  volver(): void { this.gradoElegido.set(null); this.busqueda.set(''); }

  async baja(seccion: Seccion): Promise<void> {
    const ok = await confirmar('Dar de baja', `La sección ${seccion.nombreSeccion} quedará inactiva.`);
    if (!ok) return;
    this.servicio.eliminar(seccion.idSeccion).subscribe({
      next: () => { avisarOk('Sección dada de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  cargar(): void {
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: (lista) => { this.registros.set(lista); this.cargando.set(false); this.error.set(''); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
