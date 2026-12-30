// Luta: o lutador, as heroínas, o que voa pela tela, itens e efeitos (as inimigas estão em inimigas.js e as chefonas em chefes.js). Coordenadas: x anda na fase, z é a linha do chão na tela (fundo -> frente), y é a altura
"use strict";
const GRAV = .27;

// ---------------------------------------------------------------- efeitos soltos
class Fx {
  constructor(q, x, z, y, o) { Object.assign(this, { q, x, z, y: y || 0, t: 0, dur: 12, vx: 0, vy: 0, vz: 0, esc: 1, cresce: 0, folha: "efeitos" }, o); }
  passo() { this.t++; this.x += this.vx; this.y += this.vy; this.z += this.vz; if (this.g) this.vy -= this.g; if (this.quique && this.y < 0) { this.y = 0; this.vy *= -.45; this.vx *= .6; } this.esc += this.cresce; return this.t < this.dur; }
  desenhar(cx) { const f = this.t / this.dur; if (this.pisca && this.t % 4 < 2) return; if (this.texto) { txt(this.texto, this.x - cx, this.z - this.y, this.cor || "ouro", 0, "c"); return; } const o = {}; if (this.esc !== 1) o.esc = this.esc; if (f > .6 && !this.firme) o.alfa = Math.max(0, 1 - (f - .6) / .4); if (this.giro) o.giro = this.t * this.giro; spr(this.folha, this.q, this.x - cx, this.z - this.y, this.vira, o); }
}
const fx = (q, x, z, y, o) => { const f = new Fx(q, x, z, y, o); J.fx.push(f); return f; };
const pontosEm = (n, x, z, y) => fx(0, x, z, y, { texto: String(n), dur: 40, vy: .5 });

// ---------------------------------------------------------------- lutador: o que heroína e inimigo têm em comum
class Lut {
  constructor(folha, x, z) { Object.assign(this, { spr: folha, x, z, y: 0, vx: 0, vy: 0, vz: 0, dir: 1, est: "livre", t: 0, q: 0, inv: 0, pausa: 0, at: null, alt: 84, larg: 0, passoAnda: 0, quedas: 0, tremeX: 0, branco: 0, preso: null, segura: null, vivo: true }); }
  muda(e) { this.est = e; this.t = 0; }
  soltar() { if (this.segura) { const s = this.segura; this.segura = null; s.preso = null; if (s.est === "preso") s.muda("livre"); } if (this.preso) { const p = this.preso; this.preso = null; p.segura = null; if (p.est === "segura") p.muda("livre"); } }
  corpo() { return this.est === "chao" ? [0, 16] : this.est === "voa" ? [this.y, this.y + 44] : [this.y, this.y + this.alt]; }
  atacavel() { return this.vivo && this.inv <= 0 && this.est !== "chao" && this.est !== "levanta" && this.est !== "morta" && this.est !== "some" && !(this.est === "voa" && this.quedas > 1); }
  golpe(g, o) { this.at = Object.assign({ g, t: 0, ja: new Set(), mult: 1 }, o); this.muda("ataque"); }
  // devolve o quadro do golpe no instante t (ou -1 no fim)
  quadroGolpe() { let t = this.at.t; for (const [q, d] of this.at.g.fr) { if (t < d) return q; t -= d; } return -1; }
  rodaGolpe() {
    const a = this.at, g = a.g, q = this.quadroGolpe(); if (q < 0) { this.at = null; this.muda(this.y > 0 ? "pulo" : "livre"); return false; } this.q = q;
    if (a.t === (g.fr.length > 1 && g.hit[0] ? Math.max(0, g.hit[0].de - 1) : 0) && g.som) Som.fx(g.som);
    if (g.mov && a.t >= g.mov[1] && a.t < g.mov[2]) { this.x += this.dir * g.mov[0] * (a.vel || 1); if (a.t % 7 === 0 && this.y <= 0) fx(4, this.x - this.dir * 16, this.z, 4, { dur: 14, vx: -this.dir * .4 }); } if (g.passo && a.t < 6) this.x += this.dir * g.passo;
    if (g.puloEm === a.t) this.vy = g.pulo; if (g.treme && a.t === g.hit[0].de) { V.tremor = 8; fx(14, this.x + this.dir * 34, this.z + 1, 0, { dur: 20, esc: .6, cresce: .06 }); Som.fx("grave"); }
    g.hit.forEach((h, i) => { if (a.t < h.de || a.t >= h.ate) return; for (const v of J.alvos(this)) { const id = v.id + ":" + i; if (a.ja.has(id) || !this.pega(v, h, a)) continue; a.ja.add(id); a.acertou = 1; this.bate(v, h, a); } if (this.lado === "h") J.quebraPerto(this, h, a); });
    a.t++; return true;
  }
  pega(v, h, a) {
    if (!v.atacavel()) return false; const alc = a && a.alc || 1, dx = (v.x - this.x) * this.dir, m = v.larg || 0; if (dx < h.x0 * alc - 10 - m || dx > h.x1 * alc + 8 + m) return false; if (Math.abs(v.z - this.z) > (h.z || 9)) return false;
    const [b0, b1] = v.corpo(); return this.y + h.y0 < b1 && this.y + h.y1 > b0;
  }
  bate(v, h, a) {
    const r = v.leva(h.dano * a.mult, h.tipo, h.x0 < -20 || h.tipo === "joga" ? Math.sign(v.x - this.x) || this.dir : h.x1 <= 6 ? -this.dir : this.dir, this); if (r === "nada") return; const forte = h.tipo !== "leve", y = Math.min(this.y + (h.y0 + h.y1) / 2 + sorte(-6, 6), v.y + v.alt - 14), x = (this.x + v.x) / 2 + Math.sign(v.x - this.x) * 8;
    if (r === "bloqueou") { fx(3, x, v.z + 1, y, { dur: 9 }); Som.fx("bloqueio"); this.pausa = 4; v.pausa = 4; return; }
    fx(forte ? h.tipo === "forte" ? 1 : 2 : 0, x, v.z + 1, y, { dur: 9 }); const p = h.tipo === "derruba" ? 7 : forte ? 5 : 3; this.pausa = p; v.pausa = p; v.tremeX = p; if (h.tipo === "derruba" && this.lado === "h") V.tremor = Math.max(V.tremor, 3);
    Som.fx(a.somHit || (h.tipo === "derruba" ? "pancada" : forte ? "soco2" : "soco")); if (a.usou) a.usou(v);
  }
  cair(dir, vx, vy) { this.soltar(); this.at = null; this.dir = -dir; this.vx = dir * vx; this.vy = vy; this.vz = 0; this.y = Math.max(this.y, 1); this.quedas++; this.quica = 1; this.muda("voa"); }
  fisicaVoo() { // caindo depois de um golpe
    this.x += this.vx; this.z += this.vz; this.y += this.vy; this.vy -= GRAV; if (this.y > 0) return; this.y = 0;
    if (J.caiFora(this)) return; if (this.quica && this.vy < -2.2) { this.quica = 0; this.vy = -this.vy * .38; this.vx *= .55; this.y = .5; fx(4, this.x, this.z, 3, { dur: 16 }); Som.fx("queda"); if (this.pesado) V.tremor = 6; return; } this.vy = 0; this.vx *= .4; this.arremessado = null; this.muda("chao");
  }
  desenhaSombra(cx, w) { const c = V.c, k = Math.max(.4, 1 - this.y / 160), L = (w || 21 + this.larg) * k; c.fillStyle = xadrez(9, "#05030c"); c.beginPath(); c.ellipse(Math.round(this.x - cx), Math.round(this.z), L, 5 * k, 0, 0, 7); c.fill(); }
  desenhar(cx) {
    const x = this.x - cx + (this.tremeX > 0 ? (this.tremeX % 2 ? 2 : -2) : 0), y = this.z - this.y, o = this.desenho || {}; const u = {}; if (this.branco > 0) u.tinta = "#ffffff"; if (o.giro) { u.giro = o.giro; u.meio = o.meio; }
    if (this.est === "puxada") this.faixa(cx); spr(o.folha || this.spr, o.q == null ? this.q : o.q, x, y, (this.dir < 0) !== !!o.vira, u);
  }
  reflexo(cx, k) { const o = this.desenho || {}, n = o.folha || this.spr, q = o.q == null ? this.q : o.q, f = quadro(n, q); if (f && this.y < 70 && !["engolida", "fora", "varal", "foguete"].includes(this.est)) spr(n, q, this.x - cx, this.z + this.y * .5 + 1, this.dir < 0, { alfa: k, espelho: .55 }); }
}

// ---------------------------------------------------------------- heroína
class Heroina extends Lut {
  constructor(quem, jog, x, z) { super(folhaHeroi(quem), x, z); Object.assign(this, { quem, jog, H: HEROINAS[quem], lado: "h", id: "h" + jog, hp: 100, hpMax: 100, hpV: 100, gauge: 100, vidas: OPC.vidas, pontos: 0, estrelas: 0, prox1: 30000, fogos: 1, combo: 0, comboT: 0, buf: 0, arma: null, toqueH: 0, toqueV: 0, correndo: false, porTras: false, joelhos: 0, bp: 0, bq: 0, be: 0, bw: 0, bm: 0, bbo: 0, segA: 0, mira: false, porTecla: false, vxR: 0 }); }
  get c() { return Ctl.p[this.jog]; }
  ganha(n) { this.pontos += n; if (this.pontos >= this.prox1) { this.prox1 += 50000; this.vidas++; Som.fx("vida"); fx(0, this.x, this.z, 100, { texto: "1UP", cor: "lima", dur: 60, vy: .5 }); } if (this.pontos > OPC.recorde) OPC.recorde = this.pontos; }
  ataca(nome, o) { const h = this.H, e = (nome === "investida" ? [1, 1.25, 1.5, 1.8][this.estrelas] : 1) * (this.nerdT > 0 ? .75 : 1); this.golpe(GOLPES[nome], Object.assign({ nome, mult: h.dano * e, alc: h.alc, vel: nome === "investida" ? 1 + this.estrelas * .1 : 1 }, o)); }
  passo() {
    if (this.branco > 0) this.branco--; if (this.tremeX > 0) this.tremeX--; this.hpV = aprox(this.hpV, this.hp, .7); if (this.pausa > 0) { this.pausa--; if (!J.travado) this.guarda(this.c.k, this.c.ap); return; }
    this.t++; if (this.inv > 0) this.inv--; if (this.buf > 0) this.buf--; if (this.bp > 0) this.bp--; if (this.bq > 0) this.bq--; if (this.be > 0) this.be--; if (this.bw > 0) this.bw--; if (this.bm > 0) this.bm--; if (this.bbo > 0) this.bbo--; if (this.comboT > 0) this.comboT--; else this.combo = 0; if (this.gauge < 100 && this.est !== "morta") this.gauge = Math.min(100, this.gauge + .28); this.desenho = null; if (this.toqueH > 0) this.toqueH--; if (this.toqueV > 0) this.toqueV--;
    const { k, ap } = J.travado ? { k: vazio(), ap: vazio() } : this.c; this.guarda(k, ap); this["e_" + this.est](k, ap); if (this.est !== "voa" && this.est !== "morta") J.limitar(this);
  }
  // botão apertado um pouco antes da hora fica guardado; segurar o de bater repete o golpe
  guarda(k, ap) { if (ap.a) { this.buf = 10; this.segA = 0; this.mira = !!k.rato; } else if (!k.a) this.segA = 0; else if (++this.segA >= 14 && this.buf <= 0 && ["livre", "ataque", "segura", "joelhada"].includes(this.est)) this.buf = 6; if (ap.b) this.bp = 10; if (ap.q) this.bq = 10; if (ap.e) this.be = 10; if (ap.w) this.bw = 10; if (ap.m) this.bm = 10; if (ap.bo) this.bbo = 10; }
  // no mouse, o clique vira a lutadora: para o único lado com inimigo perto ou, na dúvida, para o lado do cursor
  mirar() { const perto = d => J.alvos(this).some(v => v.vivo && v.hp > 0 && (v.x - this.x) * d > 0 && (v.x - this.x) * d < 80 && Math.abs(v.z - this.z) < 18), f = perto(this.dir), t = perto(-this.dir); if (f !== t) { if (t) this.dir = -this.dir; return; } const dx = Ctl.rato.x + J.cam - this.x; if (Math.abs(dx) > 14) this.dir = dx > 0 ? 1 : -1; }
  rolar(dx, dz) { this.bq = 0; this.vxR = dx; this.vz = dz; this.inv = Math.max(this.inv, 20); Som.fx("rola"); this.muda("rola"); }
  // ---- em pé
  e_livre(k, ap) {
    this.quedas = 0; const h = this.H, mx = k.dir - k.esq, mz = k.baixo - k.cima;
    if (ap.dir || ap.esq) { const d = ap.dir ? 1 : -1; if (this.toqueH > 0 && this.ultH === d) this.correndo = true; this.toqueH = 14; this.ultH = d; } if (!mx || (this.correndo && mx !== this.dir)) this.correndo = false; if (k.r && mx) this.correndo = this.porTecla = true; else if (this.porTecla) this.correndo = this.porTecla = false;
    if (ap.cima || ap.baixo) { const d = ap.baixo ? 1 : -1; if (this.toqueV > 0 && this.ultV === d) { this.toqueV = 0; this.rolar(0, d); return; } this.toqueV = 14; this.ultV = d; } if (this.bq > 0) { this.rolar(mx, mz || (mx ? 0 : this.z > (J.sec.z0 + J.z1) / 2 ? -1 : 1)); return; }
    if (ap.c && this.especial()) return; if (ap.d && this.chamaFogos()) return; if (this.bw > 0 && this.tentaWedgie()) return; if (this.bm > 0 && this.lancaMeia()) return; if (this.bbo > 0 && this.tentaBota()) return;
    if (this.be > 0 || (ap.b && this.buf > 6)) { this.buf = this.bp = this.be = 0; if (this.arma) this.ataca("lanca"); else this.ataca("atras"); return; }
    if (this.bp > 0) { this.bp = 0; if (this.segA >= 14) this.buf = 0; this.vy = h.pulo; this.vx = mx * (this.correndo ? h.corre : h.vel * 1.15); this.vz = 0; this.bateuAr = false; this.y = .1; Som.fx("pulo"); this.muda("pulo"); return; }
    if (this.buf > 0) { this.buf = 0; this.atacaPerto(k); return; }
    if (mx) this.dir = mx; const v = this.correndo ? h.corre : h.vel; this.x += mx * v; this.z += mz * v * .62;
    if (mx || mz) { this.passoAnda += this.correndo ? .19 : .13 * (h.vel / 1.6); this.q = this.correndo ? 20 + (this.passoAnda | 0) % 4 : 2 + (this.passoAnda | 0) % 6; if (this.correndo && this.t % 9 === 0) fx(4, this.x - this.dir * 14, this.z, 3, { dur: 12 }); if (mx) this.tentaAgarrar(mx); } else { this.q = (J.t >> 5) & 1; this.passoAnda = 0; }
  }
  atacaPerto(k) {
    const it = J.itemPerto(this); if (it && !this.correndo) { this.pegaItem = it; this.muda("pega"); return; } if (this.correndo) { this.correndo = false; this.ataca("investida"); return; } if (this.mira && k.dir === k.esq) this.mirar();
    if (this.arma) { const A = ARMAS[this.arma.tipo], M = this.arma; const g = Object.assign({}, GOLPES.arma, { hit: [Object.assign({}, GOLPES.arma.hit[0], { dano: M.tipo === "bota" ? BOTA_DANO[M.bota] : A.dano, x1: A.x1 })] }); this.golpe(g, { nome: "arma", mult: this.H.dano, alc: 1, somHit: A.som, usou: () => { if (this.arma && --this.arma.dur <= 0) { fx(M.tipo === "bota" ? M.bota : A.q, this.x + this.dir * 40, this.z, 60, { folha: A.folha || "itens", dur: 30, vx: this.dir * 1.5, vy: 2, g: .2, giro: .3, pisca: 1 }); if (this.arma.tipo === "garrafa") Som.fx("vidro"); this.arma = null; } } }); return; }
    if (k && this.comboT > 0 && this.combo > 0) { const n = ["jab", "jab", "cruzado", "chute"][this.combo]; this.ataca(n); } else { this.combo = 0; this.ataca("jab"); }
  }
  especial() { const h = this.H; if (this.gauge < 100) { const custo = Math.ceil(12 * (1 - this.gauge / 100)); if (this.hp <= custo) return false; this.hp -= custo; } if (this.c.k.rato && this.c.k.dir === this.c.k.esq && this.est !== "segura") this.mirar(); this.gauge = 0; this.soltar(); this.inv = Math.max(this.inv, 34); this.ataca(this.nerdT > 0 ? "palestra" : h.esp); this.at.especial = 1; Som.fx("carga"); return true; }
  chamaFogos() { if (this.fogos <= 0 || J.van || !J.podeFogos()) return false; this.fogos--; J.chamaVan(this); return true; }
  e_ataque(k, ap) {
    const a = this.at; if (!this.rodaGolpe()) return; if (this.est !== "ataque") return; const n = a.nome;
    if (n === "grito" && a.t >= 10 && a.t < 34 && a.t % 6 === 4) { J.tiros.push(new Tiro("grito", this, { x: this.x + this.dir * 26, z: this.z, y: 62, vx: this.dir * 5.4, dur: 22 })); if (a.t === 10) Som.fx("grito"); V.tremor = 2; } if (n === "grito" && a.t === 10) Som.fx("grito"); if (n === "meia" && a.t === 15) { Som.fx("ar2"); J.tiros.push(new Tiro("meia", this, { x: this.x + this.dir * 26, z: this.z, y: 54, vx: this.dir * 4.8, dur: TIRO_MEIA, mira: a.mira, meia: a.mira ? a.mira.meia : "branco" })); }
    if (n === "palestra" && a.t >= 12 && a.t < 46 && a.t % 9 === 3) { J.tiros.push(new Tiro("formula", this, { x: this.x + this.dir * 34, z: this.z, y: 66, vx: this.dir * 4.4, dur: 90, s: escolha(FORMULAS) })); Som.fx("papel"); }
    if (n === "guitarra" && a.t === 9) { fx(15, this.x + this.dir * 8, this.z + 1, 24, { dur: 16, esc: 1.7, giro: .3 }); Som.fx("acorde"); } if (n === "baixo" && a.t === 14) { fx(14, this.x + this.dir * 20, this.z + 1, 0, { dur: 26, esc: .8, cresce: .07 }); V.tremor = 12; Som.fx("grave"); } if (n === "baquetas" && a.t % 6 === 1 && a.t < 32) Som.fx("caixa"); if (n === "lanca" && a.t === 7) this.soltaArma();
    if (["jab", "cruzado", "chute"].includes(n)) { if (a.acertou && !a.contou) { a.contou = 1; this.combo = Math.min(3, this.combo + 1); if (n === "chute") this.combo = 0; this.comboT = 34; } if ((this.be > 0 && a.t > 4) || (ap.b && a.t <= 6 && this.segA < 14)) { this.at = null; this.buf = this.bp = this.be = 0; this.ataca("atras"); return; } if (a.t >= a.g.solta && (this.bp > 0 || this.bq > 0 || this.bw > 0 || this.bm > 0 || this.bbo > 0)) { this.at = null; this.muda("livre"); return; } if (a.t >= a.g.solta && this.buf > 0) { this.buf = 0; this.at = null; if (k.dir !== k.esq) this.dir = k.dir ? 1 : -1; this.atacaPerto(k); return; } }
    if (n === "investida" && this.estrelas >= 2 && a.t === 18) { this.ataca("chute", { mult: this.H.dano * 1.3 }); return; } if (ap.c && !a.especial && this.especial()) return;
  }
  // ---- no ar
  e_pulo(k, ap) {
    this.x += this.vx; this.y += this.vy; this.vy -= GRAV; if (k.dir !== k.esq) this.vx = aprox(this.vx, (k.dir - k.esq) * this.H.vel * 1.1, .06); if (!this.bateuAr) this.q = 12;
    if (this.buf > 0 && !this.bateuAr) { this.buf = 0; this.bateuAr = true; this.atAr = { g: { hit: [k.baixo ? { x0: -10, x1: 30, y0: -14, y1: 40, dano: 7, tipo: "forte", z: 12 } : { x0: 0, x1: 52, y0: 0, y1: 60, dano: 11, tipo: "derruba", z: 12 }] }, ja: new Set(), mult: this.H.dano, alc: this.H.alc }; this.q = k.baixo ? 12 : 13; Som.fx("ar2"); }
    if (this.bateuAr && this.vy > -7) { const a = this.atAr, h = a.g.hit[0]; for (const v of J.alvos(this)) if (!a.ja.has(v.id) && this.pega(v, h, a)) { a.ja.add(v.id); this.bate(v, h, a); } J.quebraPerto(this, h, a); }
    if (this.y <= 0) { this.y = 0; this.vy = 0; this.vx = 0; Som.fx("pouso"); fx(4, this.x, this.z, 3, { dur: 12 }); if (!J.caiFora(this)) this.muda("livre"); }
  }
  e_rola() { const n = 20; this.z += this.vz * 2.5; this.x += this.vxR * 3; this.q = 28; this.desenho = { giro: Math.floor(this.t / 5) * Math.PI / 2 * 1, meio: 26 }; if (this.t >= n) { this.muda("livre"); this.vz = this.vxR = 0; } }
  e_pega() { this.q = 28; if (this.t === 5 && this.pegaItem) { J.pegar(this, this.pegaItem); this.pegaItem = null; } if (this.t > 11) this.muda("livre"); }
  // ---- agarrar
  tentaAgarrar(d) {
    for (const v of J.alvos(this)) { if (!v.agarravel || !v.agarravel()) continue; const dx = (v.x - this.x) * d; if (dx > 2 && dx < 25 + v.larg && Math.abs(v.z - this.z) < 7) { this.correndo = false; this.segura = v; v.soltar(); v.preso = this; v.at = null; v.muda("preso"); this.dir = d; this.porTras = v.dir === d; this.joelhos = 0; this.muda("segura"); Som.fx("agarra"); return; } }
  }
  e_segura(k, ap) {
    const v = this.segura; if (!v || v.est !== "preso") { this.segura = null; this.muda("livre"); return; } this.q = 14; v.x = this.x + this.dir * (24 + v.larg * .6); v.z = this.z - .5; v.dir = this.porTras ? this.dir : -this.dir; const mx = k.dir - k.esq;
    if (this.t > (v.chefe ? 45 : 110)) { this.soltar(); v.muda("livre"); this.x -= this.dir * 14; this.muda("livre"); return; } if (ap.c && this.especial()) return; if (this.bw > 0 && this.tentaWedgie()) return; if (this.bm > 0 && this.lancaMeia()) return; if (this.bbo > 0 && this.tentaBota()) return;
    if (ap.b && this.buf <= 6) { this.salta = { x0: this.x, x1: v.x + this.dir * (24 + v.larg * .6) }; this.muda("salta"); Som.fx("pulo"); return; }
    if (this.be > 0 || ap.b) { this.be = this.buf = this.bp = 0; this.arremessa(this.porTras ? 1.35 : 1); return; }
    if (this.buf > 0) { this.buf = 0; if (mx === -this.dir || this.porTras) { this.arremessa(this.porTras ? 1.35 : 1); return; } if (++this.joelhos >= 3) { this.soltar(); v.muda("livre"); this.ataca("cruzado"); this.at.g = Object.assign({}, this.at.g, { hit: [Object.assign({}, this.at.g.hit[0], { tipo: "derruba", dano: 12, x0: -4 })] }); return; } this.muda("joelhada"); this.golpeJ = 0; }
  }
  e_joelhada() { const v = this.segura; if (!v || v.est !== "preso") { this.segura = null; this.muda("livre"); return; } this.q = this.t < 11 ? 15 : 14; if (this.t === 3) { v.hp -= 8 * this.H.dano; v.branco = 3; v.pausa = 4; this.pausa = 4; v.q = 8; fx(1, (this.x + v.x) / 2, this.z + 1, 40, { dur: 8 }); Som.fx("soco2"); J.mostraVida(v); if (v.hp <= 0) { this.soltar(); v.leva(1, "derruba", this.dir, this); this.muda("livre"); return; } } if (this.t > 15) { const j = this.joelhos; this.muda("segura"); this.t = 30; this.joelhos = j; } }
  e_salta() { const n = 22, f = this.t / n, v = this.segura; if (!v || v.est !== "preso") { this.segura = null; this.y = 0; this.muda("livre"); return; } this.q = 12; this.x = this.salta.x0 + (this.salta.x1 - this.salta.x0) * f; this.y = Math.sin(f * Math.PI) * 70; if (this.t >= n) { this.y = 0; this.dir = -this.dir; this.porTras = !this.porTras; this.muda("segura"); } }
  arremessa(m) { const v = this.segura, d = -this.dir; this.soltar(); this.muda("arremesso"); this.dir = d; this.inv = 24; v.hp -= 18 * this.H.dano * m; J.mostraVida(v); v.x = this.x + d * 10; v.y = 30; v.cair(d, 4.2, 3.2); v.vz = (this.c.k.baixo - this.c.k.cima) * 1.3; v.arremessado = { por: this, ja: new Set([v.id]) }; Som.fx("ar2"); this.pausa = 3; }
  e_arremesso() { this.q = 16; if (this.t > 18) this.muda("livre"); }
  // ---- apanhar
  leva(d, tipo, dir, autor) {
    if (!this.atacavel()) return "nada"; d *= [.6, .85, 1.1, 1.4][OPC.dif]; this.hp -= d; this.branco = 3; this.soltar(); this.correndo = false; J.sofreu = 1; if (this.hp > 0 && tipo !== "derruba" && tipo !== "joga" && this.y <= 0) { this.at = null; this.x += dir * 4; this.durDor = tipo === "forte" ? 20 : 14; this.muda("dor"); this.q = 24; Som.voz(this.quem, "dor"); return "ok"; }
    if (this.arma && Math.random() < .7) this.largaArma(); this.cair(dir, tipo === "joga" ? 4 : 2.9, tipo === "joga" ? 4.4 : 3.7); Som.voz(this.quem, this.hp <= 0 ? "fim" : "dor"); if (this.hp <= 0) { this.hp = 0; V.tremor = 8; } return "ok";
  }
  largaArma() { if (!this.arma) return; J.itens.push(new Item(this.arma.tipo, this.x, this.z, { dur: this.arma.dur, bota: this.arma.bota, par: this.arma.par, dona: this.arma.dona, y: 40, vy: 2.4, vx: -this.dir * 1.2 })); this.arma = null; }
  e_dor() { this.q = 24; if (this.t > this.durDor) this.muda("livre"); }
  e_voa(k, ap) { this.q = this.vy > -1.5 || this.y > 14 ? 25 : 26; if (ap.b && k.cima && this.vy < 0 && this.hp > 0 && this.y < 30) { this.y = 0; this.vy = 0; this.bp = 0; this.inv = 30; this.quedas = 0; Som.fx("pouso"); this.muda("livre"); return; } this.fisicaVoo(); J.limitar(this); }
  e_chao() { this.q = 26; if (this.hp <= 0) { if (this.t > 50) this.morre(); return; } if (this.t > 26) this.muda("levanta"); }
  e_levanta() { this.q = 27; this.inv = 40; if (this.t > 16) { this.quedas = 0; this.muda("livre"); } }
  morre() { this.vidas--; this.estrelas = 0; this.arma = null; if (this.vidas > 0) this.volta(); else { this.vivo = false; this.muda("morta"); J.caiu(this); } }
  volta() { this.hp = this.hpV = 100; this.gauge = 100; this.fogos = Math.max(this.fogos, 1); this.vivo = true; this.y = 190; this.vy = -2; this.x = lim(this.x, J.cam + 60, J.cam + V.W - 60); this.z = lim(this.z, J.sec.z0 + 14, J.z1 - 8); this.inv = 170; this.muda("desce"); J.relogio = 99; }
  e_desce() { this.q = 12; this.y += this.vy; this.vy -= .3; if (this.y <= 0) { this.y = 0; this.vy = 0; V.tremor = 10; Som.fx("grave"); fx(14, this.x, this.z + 1, 0, { dur: 24, cresce: .08 }); for (const v of J.inim) if (v.atacavel()) v.leva(4, "derruba", Math.sign(v.x - this.x) || 1, this); this.muda("livre"); } }
  e_morta() { }
  e_vitoria() { this.q = 31; }
  desenhar(cx) { if (this.est === "morta") return; if (this.inv > 0 && this.est !== "ataque" && this.est !== "rola" && J.est !== "abre" && J.t % 4 < 2 && (this.est === "livre" || this.est === "levanta" || this.est === "desce")) return; if (this.arma && !this.roupa && !["ataque", "wedgie", "puxabota", "puxada"].includes(this.est)) this.desenhaArma(cx); super.desenhar(cx); if (this.arma && this.est === "ataque" && this.at && (this.at.nome === "arma" || (this.at.nome === "lanca" && this.at.t < 7))) this.desenhaArma(cx); if (this.est === "puxabota") this.desenhaPuxao(cx); if (this.rede > 0) { if (this.redeF) desenhaRede(this, cx); else this.desenhaNovelo(cx); } }
  desenhaArma(cx) { // onde fica a mão em cada quadro (ajustado olhando as folhas)
    const M = { 29: [-12, 80, -.9], 30: [37, 70, .12] }[this.q] || (this.est === "livre" ? [15, 50, -1.05] : null); if (!M) return; const b = this.arma.tipo === "bota", n = b ? "botas" : "itens", q = b ? this.arma.bota : ARMAS[this.arma.tipo].q, f = quadro(n, q); if (!f || !IM[n]) return; const c = V.c; c.save(); c.translate(Math.round(this.x - cx + M[0] * this.dir), Math.round(this.z - this.y - M[1])); if (this.dir < 0) c.scale(-1, 1); c.rotate(M[2]);
    if (b) { c.rotate(-Math.PI / 2); c.drawImage(IM[n], f[0], f[1], f[2], f[3], -f[2] / 2, -5, f[2], f[3]); } else c.drawImage(IM[n], f[0], f[1], f[2], f[3], -6, -f[3] / 2, f[2], f[3]); c.restore(); } // a bota é segurada pelo cano e bate com a sola
  // joga longe o que tiver na mão. O par de botas dá dois arremessos
  soltaArma() { const A = this.arma; if (!A) return; const b = A.tipo === "bota"; J.tiros.push(new Tiro("arma", this, { x: this.x + this.dir * 24, z: this.z, y: 58, vx: this.dir * 6.4, vy: .9, dur: 60, arma: { tipo: A.tipo, bota: A.bota, dona: A.dona, dur: b ? 5 : A.dur, par: 1 }, dano: (b ? BOTA_DANO[A.bota] : ARMAS[A.tipo].dano) * 1.15 })); if (b && A.par > 1) A.par--; else this.arma = null; }
  desenhaNovelo(cx) { const c = V.c, x = Math.round(this.x - cx), y = Math.round(this.z); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? "#a868ff" : "#6a3aa8"; c.beginPath(); c.ellipse(x, y - 14 - i * 11, 15 + (i % 3) * 2, 5, .18 * (i % 2 ? 1 : -1), 0, 7); c.stroke(); } c.lineWidth = 1; }
}

// ---------------------------------------------------------------- coisas que voam
class Tiro {
  constructor(tipo, dono, o) { Object.assign(this, { tipo, dono, t: 0, vy: 0, y: 0, ja: new Set(), vivo: true }, o); this.ini = this.x; }
  passo() {
    this.t++; this.x += this.vx; const tp0 = this.tipo, X = TIROS[tp0]; if (X) { if (X.passo && X.passo(this) === false) return false; } else if (tp0 === "novelo") { this.vy -= .035; this.y = Math.max(8, this.y + this.vy); } else if (tp0 === "arma") { this.vy -= .06; this.y += this.vy; if (this.y <= 0) { this.y = 0; this.largar(); return false; } } else if (tp0 === "boneca") { this.vy -= .1; this.y += this.vy; if (this.y <= 0) { this.y = 0; this.caiBoneca(); return false; } }
    else if (tp0 === "skate") { if (this.t > 40) { const d = this.dono, s = Math.sign(d.x - this.x); this.vx = lim(this.vx + s * .35, -5.4, 5.4); this.z += lim(d.z - this.z, -1, 1); if (this.t > 60 && Math.abs(d.x - this.x) < 16) return false; if (this.t === 46) this.ja.clear(); } if (this.t % 16 === 1) Som.fx("rola"); } else if (this.mira && this.mira.vivo) this.z += lim(this.mira.z - this.z, -1.1, 1.1);
    const T = { meia: [24, -30, 34, 15, "derruba", 15], grito: [30, -40, 40, 8, "derruba", 22], onda: [20, -10, 24, 12, "derruba", 12], novelo: [16, -16, 20, 5, "rede", 12], skate: [20, 0, 20, 12, "derruba", 10], arma: [16, -16, 24, this.dano || 14, "derruba", 13], boneca: [30, -14, 30, 14, "joga", 13] }[tp0] || X.h, [l, y0, y1, d, tp, zt] = T;
    for (const v of J.alvos(this.dono)) {
      if (this.ja.has(v.id) || !v.atacavel() || Math.abs(v.x - this.x) > l + 8 + v.larg || Math.abs(v.z - this.z) > zt) continue; const [b0, b1] = v.corpo(); if (this.y + y0 > b1 || this.y + y1 < b0) continue; this.ja.add(v.id);
      if (tp0 === "meia" && ehPunk(v) && v.roupa !== "meia" && v.recusaM > 0) falaZ(v, TX.arisca, "azul", { dur: 44 }); if (tp0 === "meia" && ehPunk(v) && v.roupa !== "meia" && !(v.recusaM > 0) && v.y <= 0 && !v.preso) { v.engole(this.dono); this.vivo = false; break; }
      if (tp === "rede") { v.leva(d, "forte", Math.sign(this.vx), this.dono); if (v.est === "dor") { v.durDor = 84; v.rede = 84; v.redeF = tp0 === "rede"; } this.vivo = false; Som.fx("agarra"); Som.fx("engole"); break; }
      const m = this.dono.lado === "h" ? this.dono.H.dano * (tp0 === "grito" ? 2.4 : 1) : 1, r = v.leva(d * m, tp, Math.sign(this.vx), this.dono); if (r !== "nada") { fx(2, v.x, v.z + 1, 46, { dur: 9 }); v.pausa = 5; v.tremeX = 5; Som.fx(tp0 === "arma" ? ARMAS[this.arma.tipo].som : "pancada"); if (tp0 === "arma") { this.largar(); return false; } if (tp0 === "boneca") { this.caiBoneca(); return false; } if (X && X.bateu && X.bateu(this, v) === false) return false; }
    }
    if (tp0 === "arma") J.quebraPerto(Object.assign(Object.create(this.dono), { x: this.x, y: this.y, z: this.z }), { x0: -12, x1: 16, y0: -30 }, { ja: this.ja });
    const viva = this.vivo && this.t < (this.dur || 200) && this.x > J.cam - 60 && this.x < J.cam + V.W + 60; if (!viva && tp0 === "boneca") this.caiBoneca(); if (!viva && tp0 === "arma") this.largar(); return viva;
  }
  // a arma que bateu cai no chão e pode ser usada de novo
  largar() { const A = this.arma; if (this.largou) return; this.largou = 1; if (A.tipo === "garrafa") { Som.fx("vidro"); fx(5, this.x, this.z, 8, { dur: 14 }); return; } A.dur -= 2; if (A.dur > 0) J.itens.push(new Item(A.tipo, lim(this.x, J.cam + 20, J.cam + V.W - 20), lim(this.z, J.sec.z0 + 4, J.z1 - 2), { dur: A.dur, bota: A.bota, dona: A.dona, par: A.par, y: Math.max(2, this.y), vy: 1.8, vx: -this.vx * .16 })); }
  caiBoneca() { if (this.largou) return; this.largou = 1; J.extras.push(new Fujona(this.base, lim(this.x, J.cam + 24, J.cam + V.W - 24), this.z)); Som.fx("queda"); }
  desenhar(cx) {
    const x = this.x - cx, y = this.z - this.y, v = this.vx < 0, t = this.tipo; if (TIROS[t]) TIROS[t].pinta(this, x, y, v, cx); else if (t === "meia") spr("meias_" + this.meia, this.t < 6 ? 4 : this.t < 16 ? 0 : 1, x, y + Math.sin(this.t * .5) * 3, v, { esc: Math.min(1.1, .6 + this.t * .04), alfa: this.t > this.dur - 10 ? (this.dur - this.t) / 10 : 1 });
    else if (t === "novelo") { const c = V.c; c.strokeStyle = "#a868ff"; c.beginPath(); c.moveTo(this.ini - cx, y + 6); c.quadraticCurveTo((this.ini - cx + x) / 2, y + 26, x, y); c.stroke(); spr("itens", 16, x, y + 13, v, { giro: this.t * .2, meio: 13 }); }
    else if (t === "skate") { V.c.fillStyle = xadrez(8, "#05030c"); V.c.fillRect(x - 18, this.z - 1, 36, 3); spr("itens", 9, x, this.z + 1 - (this.t & 1), v, { esc: 1.05 }); }
    else if (t === "arma") { const b = this.arma.tipo === "bota"; spr(b ? "botas" : "itens", b ? this.arma.bota : ARMAS[this.arma.tipo].q, x, y + 16, v, { giro: this.t * .42 * (v ? -1 : 1), meio: 17 }); }
    else if (t === "boneca") spr(this.base + "_mb", 7, x, y + 20, v, { giro: (v ? -1 : 1) * Math.sin(this.t * .5) * .2, meio: 20 });
    else if (t === "onda") spr("efeitos", 14, x, this.z + 6, v, { esc: .34 + (this.t % 8) * .02, alfa: .9 }); else spr("efeitos", 12, x, y, !v, { esc: .7 + this.t * .03, alfa: 1 - this.t / this.dur * .6 });
  }
}
// perigo que cai do alto: a sombra avisa antes
class Queda {
  constructor(tipo, x, z, o) { Object.assign(this, { tipo, x, z, t: 0, espera: tipo === "agulha" ? 48 : 62, q: Math.random() * 9 | 0 }, o); }
  passo() { this.t++; const E = this.espera; if (this.t === E) { Som.fx(this.tipo === "agulha" ? "bloqueio" : "pancada"); V.tremor = this.tipo === "agulha" ? 3 : 7; fx(this.tipo === "agulha" ? 3 : 5, this.x, this.z, 12, { dur: 20 }); for (const v of [...J.herois, ...J.inim]) if (v.atacavel() && !v.chefe && Math.abs(v.x - this.x) < (this.tipo === "agulha" ? 20 : 28) && Math.abs(v.z - this.z) < 12 && v.y < 60) { v.leva(this.tipo === "agulha" ? 10 : 13, "derruba", Math.sign(v.x - this.x) || 1, null); fx(2, v.x, v.z + 1, 40, { dur: 9 }); } } return this.t < E + 40; }
  desenhar(cx) {
    const c = V.c, x = Math.round(this.x - cx), E = this.espera, f = Math.min(1, this.t / E), cai = this.t < E ? (E - this.t) * 15 : 0; if (this.t < E) { c.strokeStyle = this.t % 8 < 4 ? "#ff4050" : "#ffd23c"; c.beginPath(); c.ellipse(x, this.z, 8 + 18 * f, 3 + 5 * f, 0, 0, 7); c.stroke(); c.fillStyle = xadrez(4 + 8 * f, "#05030c"); c.beginPath(); c.ellipse(x, this.z, 6 + 16 * f, 2 + 4 * f, 0, 0, 7); c.fill(); if (this.t < E - 16) return; } else if (this.t > E + 20 && this.t % 4 < 2) return;
    if (this.tipo === "agulha") { const y = this.z - cai; for (const [dx, cor] of [[-1, "#4a4458"], [0, "#e8e4f4"], [1, "#a8a2bc"]]) { c.fillStyle = cor; c.fillRect(x + dx, y - 74, 1, 74); } c.fillStyle = "#c8c2d8"; c.fillRect(x - 3, y - 80, 7, 7); c.fillStyle = "#4a4458"; c.fillRect(x - 1, y - 78, 3, 3); } else if (this.tipo === "livro") spr("objetos_2", this.t < E ? 8 : 7, x, this.z - cai, false, this.t < E ? { giro: Math.sin(this.t * .3) * .5, meio: 12 } : null); else spr("botas", this.q, x, this.z - cai, false, this.t < E ? { giro: this.t * .2, meio: 17 } : null);
  }
}
// o que atravessa a tela rolando: carretel da tecelagem, pneu do shopping, fardo da feira
const ROLA = { carretel: [10, 30], pneus: [9, 21], fardo: [11, 20], tronco: [11, 15, "objetos_2"], lama: [10, 17, "objetos_2"] };
class Rolando { constructor(z, d, tipo) { this.z = z; this.d = d; [this.q, this.meio, this.folha = "objetos"] = ROLA[tipo]; this.x = d > 0 ? J.cam - 50 : J.cam + V.W + 50; this.t = 0; this.ja = new Set(); } passo() { this.t++; this.x += this.d * 3.2; if (this.t % 14 === 0) Som.fx("rola"); for (const v of [...J.herois, ...J.inim]) if (!this.ja.has(v.id) && v.atacavel() && !v.entrando && !v.chefe && Math.abs(v.x - this.x) < 20 && Math.abs(v.z - this.z) < 9 && v.y < 32) { this.ja.add(v.id); v.leva(9, "derruba", this.d, null); Som.fx("pancada"); fx(2, v.x, v.z + 1, 24, { dur: 9 }); } return this.t < 230; } desenhar(cx) { V.c.fillStyle = xadrez(8, "#05030c"); V.c.fillRect(Math.round(this.x - cx) - 18, this.z - 2, 36, 4); spr(this.folha, this.q, this.x - cx, this.z, false, { giro: this.t * .14 * this.d, meio: this.meio }); } }

// ---------------------------------------------------------------- itens no chão e objetos quebráveis
class Item {
  constructor(tipo, x, z, o) { Object.assign(this, { tipo, x, z, y: 0, vx: 0, vy: 0, t: 0, arma: ARMAS[tipo], D: ARMAS[tipo] || ITENS[tipo] }, o); if (this.arma && this.dur == null) this.dur = this.arma.dur; }
  passo() { this.t++; if (this.y > 0 || this.vy > 0) { this.x = lim(this.x + this.vx, J.cam + 16, J.cam + V.W - 16); this.y += this.vy; this.vy -= .2; if (this.y <= 0) { this.y = 0; if (this.vy < -1.4) this.vy *= -.4; else this.vy = 0; this.vx *= .5; } } if (this.tipo === "bota" && this.t > 1500) this.pego = true; return !this.pego; }
  desenhar(cx) { const b = this.tipo === "bota", n = b ? "botas" : "itens", q = b ? this.bota : this.D.q, f = quadro(n, q), o = this.t % 50 < 5 ? { tinta: "#ffffff" } : null; if (!f || (b && this.t > 1400 && this.t % 6 < 3)) return; const x = this.x - cx; V.c.fillStyle = xadrez(8, "#05030c"); V.c.beginPath(); V.c.ellipse(Math.round(x), Math.round(this.z), f[2] / 2 + (b && this.par > 1 ? 8 : 0), 3, 0, 0, 7); V.c.fill(); if (b && this.par > 1) spr(n, q, x - 9, this.z - this.y - 2, false, o); spr(n, q, x + (b && this.par > 1 ? 7 : 0), this.z - this.y + (this.arma && !b ? 2 : 0), false, o); }
}
class Objeto { constructor(tipo, x, z, item) { Object.assign(this, { tipo, x, z, item, D: OBJETOS[tipo], treme: 0, id: "o" + (++SERIE) }); } passo() { if (this.treme > 0) this.treme--; if (this.quebrado) this.quebrado++; return !(this.quebrado > 90); } quebra(h) { if (this.quebrado) return; this.quebrado = 1; Som.fx(this.D.som); Som.fx("quebra"); fx(5, this.x, this.z + 1, 14, { dur: 22 }); if (h.ganha) h.ganha(200); if (this.item) J.itens.push(new Item(this.item, this.x, this.z + 3, { y: 20, vy: 3 })); } desenhar(cx) { if (this.quebrado > 50 && this.quebrado % 4 < 2) return; spr(this.D.f || "objetos", this.quebrado ? this.D.r : this.D.q, this.x - cx + (this.treme % 2), this.z); } }
