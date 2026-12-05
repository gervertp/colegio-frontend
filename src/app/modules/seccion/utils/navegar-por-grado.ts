import { computed, signal } from '@angular/core';
import { Seccion } from '../models/seccion.model';
import { agruparPorNivelYGrado } from './agrupar-secciones';
import { coincide } from '../../../shared/utils/texto';

type Nivel = 'PRIMARIA' | 'SECUNDARIA';

/** Estado compartido de la navegación Grado → Secciones usada en Matrículas y Asignaciones. */
export function navegarPorGrado(secciones: () => Seccion[], busqueda: () => string) {
  const gradoElegido = signal<{ nivel: Nivel; titulo: string } | null>(null);
  const grupos = computed(() =>
    agruparPorNivelYGrado(secciones().filter((s) => coincide([s.nombreSeccion, s.nivel, s.periodoAcademico], busqueda()))),
  );
  const gradoActual = computed(() => {
    const elegido = gradoElegido();
    if (!elegido) return null;
    const grado = agruparPorNivelYGrado(secciones()).find((n) => n.nivel === elegido.nivel)?.grados.find((g) => g.titulo === elegido.titulo);
    return grado ? { ...elegido, secciones: grado.secciones } : null;
  });
  const seccionesDelGrado = computed(() =>
    (gradoActual()?.secciones ?? []).filter((s) => coincide([s.nombreSeccion, s.periodoAcademico], busqueda())),
  );
  return {
    gradoElegido,
    grupos,
    gradoActual,
    seccionesDelGrado,
    verGrado: (nivel: Nivel, titulo: string) => gradoElegido.set({ nivel, titulo }),
    salirDelGrado: () => gradoElegido.set(null),
  };
}
