import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';
import { Usuario } from '../../../usuario/models/usuario.model';
import { UsuarioService } from '../../../usuario/services/usuario.service';
import { DocenteForm } from '../../components/docente-form/docente-form';
import { DocenteTabla } from '../../components/docente-tabla/docente-tabla';
import { Docente } from '../../models/docente.model';
import { DocenteService } from '../../services/docente.service';

@Component({
  selector: 'app-docentes',
  imports: [Encabezado, Alerta, Boton, Buscador, DocenteTabla, DocenteForm],
  templateUrl: './docentes.html',
})
export class Docentes {
  private readonly servicio = inject(DocenteService);
  private readonly usuariosServicio = inject(UsuarioService);
  readonly registros = signal<Docente[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly disponibles = computed(() => {
    const usados = new Set(this.registros().map((item) => item.idUsuario));
    return this.usuarios().filter((usuario) => usuario.nombreRol === 'DOCENTE' && usuario.estado && !usados.has(usuario.idUsuario));
  });
  readonly filtrados = computed(() =>
    this.registros()
      .filter((item) => coincide([item.codigo, item.dni, item.nombre, item.apellido, item.email, item.especialidad], this.busqueda()))
      .sort((a, b) => b.idDocente - a.idDocente),
  );

  constructor() { this.cargar(); }

  buscar(texto: string): void { this.busqueda.set(texto); }

  async baja(docente: Docente): Promise<void> {
    const ok = await confirmar('Dar de baja', `Se desactivará el usuario de ${docente.nombre} ${docente.apellido}.`);
    if (!ok) return;
    this.servicio.eliminar(docente.idDocente).subscribe({
      next: () => { avisarOk('Docente dado de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({ docentes: this.servicio.listar(), usuarios: this.usuariosServicio.listar() }).subscribe({
      next: ({ docentes, usuarios }) => { this.registros.set(docentes); this.usuarios.set(usuarios); this.cargando.set(false); this.error.set(''); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
