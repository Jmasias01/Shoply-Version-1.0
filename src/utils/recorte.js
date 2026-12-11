export function calcularRecorte({ marco, vista, foto, margen = 0 }) {
  const escala = Math.max(vista.ancho / foto.ancho, vista.alto / foto.alto);

  const ocultoX = (foto.ancho * escala - vista.ancho) / 2;
  const ocultoY = (foto.alto * escala - vista.alto) / 2;

  const extraX = marco.ancho * margen;
  const extraY = marco.alto * margen;
  const izquierda = marco.x - extraX;
  const arriba = marco.y - extraY;
  const ancho = marco.ancho + extraX * 2;
  const alto = marco.alto + extraY * 2;

  const bordeIzquierdo = (izquierda + ocultoX) / escala;
  const bordeSuperior = (arriba + ocultoY) / escala;
  const bordeDerecho = bordeIzquierdo + ancho / escala;
  const bordeInferior = bordeSuperior + alto / escala;

  const x1 = Math.max(0, bordeIzquierdo);
  const y1 = Math.max(0, bordeSuperior);
  const x2 = Math.min(foto.ancho, bordeDerecho);
  const y2 = Math.min(foto.alto, bordeInferior);

  return {
    originX: Math.round(x1),
    originY: Math.round(y1),
    width: Math.round(x2 - x1),
    height: Math.round(y2 - y1),
  };
}
