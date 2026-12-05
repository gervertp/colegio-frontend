/** Peso fijo de cada calificación según su posición: la 1.ª y la 2.ª valen 20 % y la 3.ª, 60 %. */
export const PONDERACIONES = [20, 20, 60];
export const NOTAS_REQUERIDAS = PONDERACIONES.length;

/** Promedio ponderado con los pesos de posición: suma(nota × peso) / suma(pesos). Las notas deben venir en orden de registro. */
export function promedioPonderado(notas: { calificacion: number | string }[]): number | null {
  if (notas.length === 0) return null;
  const pesos = notas.map((_, i) => PONDERACIONES[i] ?? 0);
  const total = pesos.reduce((a, b) => a + b, 0);
  const acumulado = notas.reduce((suma, nota, i) => suma + Number(nota.calificacion) * pesos[i], 0);
  return Math.round((acumulado / total) * 100) / 100;
}

/** El promedio final solo existe cuando el alumno ya tiene las tres calificaciones. */
export function promedioFinal(notas: { calificacion: number | string }[]): number | null {
  return notas.length >= NOTAS_REQUERIDAS ? promedioPonderado(notas) : null;
}

/** Color de la insignia de una nota: verde si aprueba (11 o más), rojo si no; sin insignia si no hay nota. */
export function claseNota(nota: number | string | null | undefined): string {
  if (nota === null || nota === undefined || nota === '') return '';
  return Number(nota) >= 11 ? 'nota-chip nota-aprobada' : 'nota-chip nota-desaprobada';
}
