// Rosácea de linha e folha. O miolo com dezesseis pontas retoma o verso do baralho.
// Uma única impressão, compartilhável pela mesa 2D e pela textura com mipmaps do 3D.
export function bordado(tamanho = 1024) {
  const tela = document.createElement('canvas');
  tela.width = tela.height = tamanho;
  const t = tela.getContext('2d');
  if (!t || typeof Path2D === 'undefined') return tela;
  t.translate(tamanho / 2, tamanho / 2);
  t.scale(tamanho / 1024, tamanho / 1024);
  t.strokeStyle = t.fillStyle = '#ddae6b';
  t.lineJoin = t.lineCap = 'round';
  const volta = Math.PI * 2;
  const aro = (raio: number, largura: number, alfa: number) => {
    t.lineWidth = largura; t.globalAlpha = alfa;
    t.beginPath(); t.arc(0, 0, raio, 0, volta); t.stroke();
  };
  const risco = (traco: string, largura: number, alfa: number) => {
    t.lineWidth = largura; t.globalAlpha = alfa; t.stroke(new Path2D(traco));
  };
  const cheio = (traco: string, alfa: number) => {
    t.globalAlpha = alfa; t.fill(new Path2D(traco));
  };
  aro(261, 2, .55); aro(268, 3, .70); aro(322, 2, .48); aro(390, 2, .60);
  t.setLineDash([2, 8]); aro(380, 3, .72); t.setLineDash([]);
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 485 : 434;
    risco('M-66 -332 Q0 -286 66 -332 Q0 -365 -66 -332', 2.5, .68);
    cheio('M0 -316 L7 -331 L0 -346 L-7 -331 Z', .89);
    risco('M-47 -265 L0 -365 L47 -265 M-29 -268 L0 -329 L29 -268', 2, .54);
    cheio('M0 -271 L0 -309 L10 -271 Z', .62);
    risco('M-48 -389 Q-16 -383 0 -'+r+' Q16 -383 48 -389', 2, .66);
    cheio('M0 -389 Q6 -395 0 -'+(r-22)+' Q-6 -395 0 -389 Z', .83);
    if (i % 2 === 0) {
      folhas(t);
      t.globalAlpha = .80; t.beginPath(); t.arc(0, -497, 4, 0, volta); t.fill();
    }
    t.rotate(volta / 16);
  }
  function folhas(t: CanvasRenderingContext2D) {
    for (const s of [-1, 1]) {
      t.save(); t.scale(s, 1);
      risco('M18 -413 Q51 -413 73 -455 C42 -449 29 -439 18 -413 Z M20 -415 L60 -444', 2, .69);
      cheio('M42 -399 Q75 -405 91 -430 Q64 -427 42 -399', .51);
      t.restore();
    }
  }
  return tela;
}
