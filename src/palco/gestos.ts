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
