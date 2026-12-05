import Swal from 'sweetalert2';

const color = 'var(--color-primario)';

export function confirmar(titulo: string, texto: string): Promise<boolean> {
  return Swal.fire({
    title: titulo,
    text: texto,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: color,
    cancelButtonColor: '#77717f',
  }).then((resultado) => resultado.isConfirmed);
}

export function avisarOk(texto: string): void {
  void Swal.fire({
    icon: 'success',
    title: texto,
    confirmButtonColor: color,
    timer: 1500,
    showConfirmButton: false,
  });
}

export function avisarError(texto: string): void {
  void Swal.fire({
    icon: 'error',
    title: 'No se pudo completar',
    text: texto,
    confirmButtonColor: color,
  });
}
