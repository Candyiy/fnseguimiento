export function soloTexto(valor: string) {
  return valor.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, "");
}

export function soloTextoNumero(valor: string) {
  return valor.replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ\s-]/g, "");
}
