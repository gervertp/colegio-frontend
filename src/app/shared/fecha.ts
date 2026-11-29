export function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return '—';
  const [fecha] = valor.split('T');
  const partes = fecha.split('-');
  if (partes.length !== 3) return valor;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}
