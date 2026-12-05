interface ConNombreYNivel {
  nombreSeccion: string;
  nivel: 'PRIMARIA' | 'SECUNDARIA';
}

export interface GrupoGrado<T> {
  titulo: string;
  secciones: T[];
}

export interface GrupoNivel<T> {
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  titulo: string;
  grados: GrupoGrado<T>[];
}

/** Agrupa por nivel y, dentro de cada nivel, por grado (el número al inicio del nombre: "4.° A" → 4). */
export function agruparPorNivelYGrado<T extends ConNombreYNivel>(secciones: T[]): GrupoNivel<T>[] {
  const gradoDe = (s: T): number | null => {
    const m = /^\s*(\d+)/.exec(s.nombreSeccion);
    return m ? Number(m[1]) : null;
  };
  return (['PRIMARIA', 'SECUNDARIA'] as const)
    .map((nivel) => {
      const delNivel = secciones.filter((s) => s.nivel === nivel);
      const numeros = [...new Set(delNivel.map(gradoDe).filter((g): g is number => g !== null))].sort((a, b) => a - b);
      const grados: GrupoGrado<T>[] = numeros.map((g) => ({
        titulo: `${g}.° grado`,
        secciones: delNivel.filter((s) => gradoDe(s) === g).sort((a, b) => a.nombreSeccion.localeCompare(b.nombreSeccion, 'es')),
      }));
      const otras = delNivel.filter((s) => gradoDe(s) === null).sort((a, b) => a.nombreSeccion.localeCompare(b.nombreSeccion, 'es'));
      if (otras.length) grados.push({ titulo: 'Otras secciones', secciones: otras });
      return { nivel, titulo: nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria', grados };
    })
    .filter((grupo) => grupo.grados.length > 0);
}
