export function coincide(valores: Array<string | number | null | undefined>, consulta: string): boolean {
  const texto = consulta.trim().toLowerCase();
  if (!texto) return true;
  return valores.some((valor) => String(valor ?? '').toLowerCase().includes(texto));
}

export function vacioANulo(valor: string | null | undefined): string | null {
  const texto = valor?.trim() ?? '';
  return texto ? texto : null;
}
