// Tempo entre quadros ativos, em ms. Muda só a resolução de desenho,
// preservando layout, área de toque e preferências de qualidade manuais.
export class Ritmo {
  private pressao = 0;
  private folga = 0;
  private perda = 0;
  private ativo = false;
  private pausa = 0;

  reiniciar() {
    this.ativo = false;
    this.pressao = this.folga = this.perda = this.pausa = 0;
  }

  observar(ms: number, ativo: boolean) {
    if (!ativo) {
      this.ativo = false;
      this.pausa += ms;
      return;
    }
    const comparar = this.ativo && ms > 0 && ms < 600;
    this.ativo = true;
    this.pausa = 0;
    if (!comparar) return;
    this.pressao = Math.max(0, this.pressao + (ms > 44 ? 2 : ms > 34 ? 1 : -1));
    this.folga = ms < 24 ? this.folga + 1 : Math.max(0, this.folga - 4);
    if (this.pressao >= 18 || this.folga >= 100) {
      // Degrada em duas etapas e recupera mais devagar para não oscilar.
      this.perda = Math.max(0, Math.min(2, this.perda + (this.pressao >= 18 ? 1 : -1)));
      this.pressao = this.folga = 0;
    }
  }

  get nivel() { return this.perda; }
  pixels(base: number) {
    if (!this.perda || this.pausa > 320) return base;
    return Math.min(base, this.perda === 1 ? Math.max(.9, base*.78) : Math.max(.8, base*.6));
  }
}
