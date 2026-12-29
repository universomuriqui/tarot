// Coordenadas em decímetros. Os gestos só deslocam as malhas já postas.
const fase = (t: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// A primeira pilha só desce depois de liberar a largura da carta.
// A segunda sobe antes de atravessar. A última fase desliza as duas juntas.
export function corte(t: number, base: number, topo: number) {
  const ida = fase(t, 0, .30), baixa = fase(t, .25, .43);
  const sobe = fase(t, .41, .56), cruza = fase(t, .51, .76);
  const pousa = fase(t, .73, .83), volta = fase(t, .83, 1);
  return {
    xTopo: (.05 + .79 * ida) * (1 - volta),
    yTopo: .16 - (.16 + base) * baixa,
    inclinacao: -.05 * (1 - ida),
    xBase: .84 * cruza * (1 - volta),
    yBase: (topo + .07) * sobe - .07 * pousa,
  };
}

// A borda solta cede durante a virada e recupera a forma sem atravessar a mesa.
export function virada(t: number) {
  const giro = fase(t, .06, .78);
  const arco = giro === 1 ? 0 : Math.sin(Math.PI * giro);
  const suspensa = fase(t, 0, .38) * (1 - fase(t, .45, .86));
  const contato = fase(t, .86, 1);
  return {
    tomba: Math.PI * (1 - giro),
    altura: .48 * suspensa + .10 * arco,
    inc: .10 * suspensa,
    curva: arco * Math.abs(Math.cos(Math.PI * giro)) * (.075 - .023 * giro) + .012 * Math.sin(Math.PI * contato) * (1 - contato),
  };
}

// i é a camada de chegada. Antes de soltar os cantos, cada metade
// ocupa um intervalo contínuo do monte, mesmo com grupos de 2 ou 3.
export function cascata(t: number, i: number, n: number, lado: number, fila: number, esquerda: number, esp: number) {
  const abre = fase(t, 0, .18), prepara = fase(t, .18, .26);
  const inicio = .26 + .34 * i / n;
  const solta = fase(t, inicio, inicio + .075);
  const entra = fase(t, inicio + .055, inicio + .115);
  const junta = fase(t, .715, .84);
  const ponte = fase(t, .84, .89) * (1 - fase(t, .89, .985));
  const pressao = prepara * (1 - solta);
  const de = fila + (lado > 0 ? esquerda : 0);
  return {
    x: lado * (.415 * abre - .16 * entra) * (1 - junta),
    y: (de + .5 + (i - de) * prepara) * esp + .09 * pressao + .048 * ponte,
    inclinacao: -lado * .24 * pressao,
    curva: .032 * pressao - .048 * ponte,
    alinha: 1 - abre + junta,
  };
}

// O punho ergue o pacote inteiro, depois deixa os blocos de baixo
// escorregarem em sequência. A folga vertical separa blocos em trânsito.
export function sobremao(t: number, bloco: number) {
  const inicio = .13 + bloco * .135;
  const ergue = fase(t, 0, .13);
  const volta = fase(t, inicio, inicio + .105);
  const cai = fase(t, inicio + .025, inicio + .19);
  const naMao = ergue * (1 - volta);
  return {
    x: -.38 * naMao,
    z: .31 * naMao + .095 * (volta - cai),
    altura: .32 * ergue * (1 - cai),
    inclinacao: -.15 * naMao,
  };
}

// O pulso primeiro destaca a carta. A última fração do percurso é
// deslizamento no tecido, com as duas bordas voltando ao plano.
export function entrega(k: number, repouso: number, distancia: number) {
  const voo = fase(k, 0, 1);
  const desliza = fase(repouso, 0, 1);
  const arco = 4 * voo * (1 - voo);
  const sobra = Math.min(.035, .038 / Math.max(.01, distancia));
  return {
    avanco: voo * (1 - sobra * (1 - desliza)),
    queda: fase(k, .54, 1),
    altura: arco * (.18 + Math.min(.2, distancia * .044)),
    inclinacao: -.115 * arco,
    curva: .038 * arco + .009 * 4 * desliza * (1 - desliza),
    pulso: arco * (1 - voo),
  };
}
