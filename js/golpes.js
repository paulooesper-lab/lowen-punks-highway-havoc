// Golpes de desenho animado: wedgie e suas variações, socksuit na cor do meião de cada uma e arranca-botas.
// Tudo pastelão: ninguém perde a roupa, só o tecido branco estica, e por baixo da bota tem sempre um meião
"use strict";
const TIRO_MEIA = 56, ALTURA_GANCHO = 116;
const ehPunk = v => v.lado === "i" && !!v.D.moca, temBota = v => v.lado === "i" && v.D.bota != null;
// folha de uma inimiga: parte "" (normal), "_m" (de meião) ou "_w" (wedgie), na cor dela
const folhaDe = (base, parte, cor) => { const S = window.ARTE.spr, a = base + parte + (cor ? "_" + cor : ""); return S[a] ? a : S[base + parte] ? base + parte : null; };
const folhaZ = e => { const n = e.lado === "h" ? e.quem + "_w" : folhaDe(e.base, "_w", e.cor); return n && window.ARTE.spr[n] ? n : null; };
// quadros das folhas novas. No capuz, quem usa bota tem a folha dividida: metade com bota, metade de meião
const Q_MEIA = { para: [0], anda: [1, 2, 3, 2], dor: 4, voa: 5, chao: 6, levanta: 10, bloqueia: 0, preso: 0 };
const qCapuz = e => { if (!temBota(e)) return { pux: 0, para: [1], anda: [1, 2], dor: 4, voa: 5, chao: 6, levanta: 7, bloqueia: 1, preso: 1, tira: 3 }; const b = e.semBota ? 4 : 0; return { pux: b, para: [b + 1], anda: [b + 1, b + 2], dor: b + 1, voa: e.semBota ? 10 : 8, chao: e.semBota ? 11 : 9, levanta: b + 1, bloqueia: b + 1, preso: b + 1, tira: b + 3 }; };
const falaZ = (e, s, cor, o) => { if (e.falaF) { const i = J.fx.indexOf(e.falaF); if (i >= 0) J.fx.splice(i, 1); } e.falaT = J.t + (o && o.dur || 60); return e.falaF = fx(0, e.x, e.z + 4, e.y + 106, Object.assign({ texto: s, cor: cor || "ouro", dur: 60, vy: .25, firme: 1 }, o)); }; // a fala nova tira a anterior da mesma pessoa
// onde fica a mão de quem puxa, em cada pose
const MAO = { h: { 14: [34, 66], 29: [-9, 80], 30: [35, 71], 28: [30, 22], 31: [20, 92], 12: [10, 66] }, i: { 8: [20, 50], 9: [2, 98], 10: [16, 92] } };
const maoZ = a => { const h = a.lado === "h", q = h ? a.q : (a.desenho || {}).q, M = (h ? MAO.h : MAO.i)[q] || (h ? [30, 60] : [16, 80]); return [a.x + a.dir * M[0], a.z - a.y - M[1]]; };

// a tira branca esticada entre dois pontos da tela, com dobra e sombra
function tiraBranca(x0, y0, x1, y1, treme) {
  const c = V.c, L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, P0 = new Map(), fino = Math.max(.45, 1 - L / 260);
  for (let i = 0; i <= L; i += .5) { const k = i / L, m = Math.sin(k * Math.PI), w = 1.2 + (4.4 - 2.6 * m + (k > .5 ? 0 : 1.4 * (1 - k * 2))) * fino, x = x0 + ux * i - uy * m * treme, y = y0 + uy * i + ux * m * treme, cos = L - i < 4; for (let o = -w; o <= w; o += .5) { const b = Math.abs(o) > w - 1, dobra = Math.abs(o + w * .3) < .6 || Math.abs(o - w * .45) < .5; P0.set(Math.round(x - uy * o) + "," + Math.round(y + ux * o), b ? "#3d3954" : cos ? (i % 2 < 1 ? "#d2cfe2" : "#ffffff") : dobra ? "#bab6d0" : "#f6f4fd"); } }
  for (const [q, cor] of P0) { const v = q.split(","); c.fillStyle = cor; c.fillRect(+v[0], +v[1], 1, 1); }
}

// ---------------------------------------------------------------- roupa trocada por cima da folha normal (e a volta)
Object.assign(Lut.prototype, {
  vesteFolha(f) { if (!this.sprN) { this.sprN = this.spr; this.QN = this.Q; } this.spr = f; },
  veste(r, t) { this.vesteFolha(r === "meia" ? "socksuit_" + this.meia : folhaZ(this)); this.roupa = r; this.roupaT = t; if (this.lado === "i") { this.Q = r === "meia" ? Q_MEIA : qCapuz(this); this.quer = null; this.rumo = null; this.gesto = null; } },
  despe() { if (!this.sprN) return; this.spr = this.sprN; if (this.QN) this.Q = this.QN; this.sprN = this.QN = this.roupa = null; if (this.refaz) this.refaz(); },

  // ---- o começo é igual para todos: agarra por trás e puxa. Depois cada um termina de um jeito
  comecaWedgie(v, tipo, v2) {
    this.soltar(); this.at = null; const d = v.x >= this.x ? 1 : -1; Object.assign(this, { vit: v, vit2: v2 || null, wTipo: tipo || "atomico", dir: d, y: 0, vx: 0, vy: 0, correndo: false, quer: null }); this.inv = Math.max(this.inv, 60);
    for (const q of v2 ? [v, v2] : [v]) { q.soltar(); q.at = null; if (q.largaPunks) q.largaPunks(); Object.assign(q, { algoz: this, dir: q === v2 ? -d : d, y: 0, vx: 0, vy: 0, correndo: false, quer: null, inv: 60, girW: 0 }); if (q.lado === "h") q.baseZ = { 2: 4, 3: 8 }[(/(\d)$/.exec(q.sprN || q.spr) || [])[1]] || 0; q.vesteFolha(folhaZ(q)); q.q = q.lado === "h" ? q.baseZ : qCapuz(q).pux; q.muda("puxada"); }
    this.muda("wedgie"); Som.fx("agarra");
  },
  poseZ(a, b) { if (this.lado === "h") this.q = a; else { this.q = 0; this.desenho = { folha: folhaZ(this), q: b }; } },
  fimW() { this.y = 0; this.vit = this.vit2 = null; this.muda("livre"); },
  soltaCedo() { return this.lado === "h" && (this.buf > 0 || this.bp > 0 || this.c.k.dir !== this.c.k.esq || this.c.k.cima !== this.c.k.baixo); },
  e_wedgie() {
    const v = this.vit, t = this.t, h = this.lado === "h", W = this.wTipo; if (!v || (t < 30 && v.est !== "puxada")) { this.fimW(); return; }
    if (t <= 30 && W !== "duplo") { const f = t < 8 ? .3 : 1, ax = v.x - this.dir * (t < 9 ? 27 : 30 + (t - 9) * .4); this.x += (ax - this.x) * f; this.z += (v.z - .6 - this.z) * f; }
    if (W !== "duplo" && t < 30) { if (t < 9) this.poseZ(14, 8); else { if (t === 9) Som.fx("estica"); this.poseZ(29, 9); v.y = 15 * Math.min(1, (t - 9) / 12) + Math.sin(t * 1.4) * 1.5; if (t % 5 === 0) v.tremeX = 2; } return; }
    this["w_" + W](v, t, h);
  },
  // salta e TLEC: o elástico vai parar na cabeça
  w_atomico(v, t, h) {
    if (t < 40) { if (v.est !== "puxada") { this.fimW(); return; } if (t === 30) Som.fx("pulo"); this.poseZ(30, 9); this.x += (v.x - this.dir * 40 - this.x) * .3; this.y = Math.sin((t - 30) / 20 * Math.PI) * 34; v.y = Math.max(0, 15 - (t - 30) * 1.2); } else if (t === 40) { this.poseZ(30, 9); this.estala(v); } else if (t < 54) { this.poseZ(30, 9); this.y = Math.max(0, 34 - (t - 40) * 4); } else { this.y = 0; this.poseZ(31, 10); if (this.soltaCedo()) { this.fimW(); return; } } if (t > (h ? 78 : 104)) this.fimW();
  },
  // recua esticando e solta: ela atravessa a tela e leva as outras junto
  w_estilingue(v, t) {
    if (t < 58) { if (v.est !== "puxada") { this.fimW(); return; } this.poseZ(t < 34 ? 29 : 14, 9); this.x -= this.dir * (t < 50 ? 3 : .6); if (t % 9 === 0) { Som.fx("estica"); fx(4, this.x + this.dir * 12, this.z, 2, { dur: 14 }); } v.y = 5 + Math.sin(t * 1.9) * 2; v.tremeX = 2; v.girW = .16; }
    else if (t === 58) { const d = this.dir; this.poseZ(31, 10); v.girW = 0; v.algoz = null; this.contaW(v, TX.estilingue, 22); v.inv = 0; v.y = 18; v.roupa = "capuz"; v.roupaT = 150; v.Q = qCapuz(v); v.quem = this; v.cair(d, v.chefe ? 5.5 : 8.6, 2.6); v.quedas = 1; v.arremessado = { por: this, ja: new Set([v.id]), forte: 1 }; }
    else { this.q = 31; if (this.soltaCedo()) { this.fimW(); return; } } if (t > 80) this.fimW();
  },
  // puxa para cima com tudo: ela sobe, some e cai em cima de outra
  w_foguete(v, t) {
    if (t < 44) { if (v.est !== "puxada") { this.fimW(); return; } this.poseZ(28, 9); v.y = Math.max(0, 15 - (t - 30) * 1.4); v.tremeX = 2; if (t % 6 === 0) fx(4, v.x + sorte(-14, 14), v.z, 2, { dur: 18, vy: .3 }); } else if (t === 44) { this.poseZ(31, 9); v.algoz = null; this.contaW(v, TX.foguete, 8); v.autorZ = this; v.inv = 999; v.muda("foguete"); Som.fx("foguete"); V.tremor = 6; fx(14, v.x, v.z + 1, 0, { dur: 24, esc: .6, cresce: .06 }); } else { this.poseZ(31, 9); if (this.soltaCedo()) { this.fimW(); return; } } if (t > 70) this.fimW();
  },
  // roda em volta e solta: ela vira um pião
  w_piao(v, t) {
    const n = 68, a = (t - 30) * (.12 + (t - 30) * .006) * this.dir; if (t < n) { if (v.est !== "puxada") { this.fimW(); return; } const c = Math.cos(a), d0 = this.dirW || (this.dirW = this.dir); this.q = 30; this.dir = c * d0 >= 0 ? 1 : -1; this.dir = c >= 0 ? 1 : -1; v.x = this.x + c * 62; v.z = lim(this.z + Math.sin(a) * 9, J.sec.z0, J.z1); v.dir = this.dir; v.y = 8; v.girW = .3; if ((t - 30) % 9 === 0) Som.fx("ar"); for (const o of J.inim) if (o !== v && o.atacavel() && !o.entrando && Math.abs(o.x - v.x) < 24 && Math.abs(o.z - this.z) < 18) { o.leva(9 * this.H.dano, "derruba", Math.sign(o.x - this.x) || 1, this); fx(2, o.x, o.z + 1, 40, { dur: 9 }); Som.fx("pancada"); } }
    else if (t === n) { this.dir = this.dirW || this.dir; this.dirW = 0; this.poseZ(31, 9); v.algoz = null; v.girW = 0; v.y = 0; this.contaW(v, TX.piao, 14); v.autorZ = this; v.inv = 999; v.rodaD = v.x >= this.x ? 1 : -1; v.rodaT = v.chefe ? 60 : 110; v.jaP = new Set([v.id]); v.muda("piao"); Som.fx("puf"); } else { this.q = 31; if (this.soltaCedo()) { this.fimW(); return; } } if (t > n + 22) this.fimW();
  },
  // salta e pendura no gancho: ela fica balançando e apanhando
  w_varal(v, t) {
    if (t < 46) { if (v.est !== "puxada") { this.fimW(); return; } this.poseZ(30, 9); if (t === 30) Som.fx("pulo"); this.x += (v.x - this.dir * 36 - this.x) * .3; this.y = Math.sin((t - 30) / 24 * Math.PI) * 44; v.y = 15 + (t - 30) * .7; } else if (t === 46) { this.poseZ(30, 9); v.algoz = null; this.contaW(v, TX.varal, 10); v.autorZ = this; v.inv = 0; v.y = 26; v.balanco = 0; v.balV = this.dir * .05; v.roupaT = 0; v.varalT = v.chefe ? 150 : 300; v.muda("varal"); Som.fx("corrente"); } else { this.y = Math.max(0, this.y - 4); this.q = this.y > 0 ? 12 : 31; if (this.y <= 0 && this.soltaCedo()) { this.fimW(); return; } } if (t > 74) this.fimW();
  },
  // duas ao mesmo tempo: puxa uma de cada lado e bate uma cabeça na outra
  w_duplo(v, t) {
    const u = this.vit2; if (t < 44 && (v.est !== "puxada" || !u || u.est !== "puxada")) { for (const q of [v, u]) if (q && q.est === "puxada") { q.algoz = null; q.y = 0; q.muda("livre"); } this.fimW(); return; }
    if (t < 44) { const L = t < 10 ? 34 : t < 34 ? 34 + (t - 10) * .8 : 53 - (t - 34) * 3.6; if (t < 10) { this.x += ((v.x + u.x) / 2 - this.x) * .2; this.z += (Math.min(v.z, u.z) - 1 - this.z) * .3; } this.q = t < 10 ? 28 : t < 34 ? 31 : 12; if (t === 10) Som.fx("estica"); if (t === 34) Som.fx("pulo"); if (t >= 34) this.y = (t - 34) * 6; v.x += (this.x + this.dir * L - v.x) * .4; u.x += (this.x - this.dir * L - u.x) * .4; v.z = u.z = this.z + 1; v.y = u.y = t < 10 ? 0 : 10 + Math.sin(t * 1.3) * 2; if (t < 34) { v.dir = this.dir; u.dir = -this.dir; } else { v.dir = -this.dir; u.dir = this.dir; } v.tremeX = u.tremeX = t % 5 ? 0 : 2; }
    else if (t === 44) { v.algoz = u.algoz = null; fx(2, this.x, this.z + 3, 78, { dur: 12, esc: 1.4 }); fx(11, this.x, this.z + 3, 96, { dur: 46 }); Som.fx("pancada"); for (const q of [v, u]) { this.contaW(q, null, 15); q.y = 0; q.inv = 0; q.veste("capuz", 240); q.muda("livre"); q.x += Math.sign(q.x - this.x) * 10; if (q.hp <= 0) q.leva(5, "derruba", Math.sign(q.x - this.x) || 1, this); } falaZ(this, TX.duplo, "ouro", { dur: 64 }); } else { this.y = Math.max(0, this.y - 5); this.q = this.y > 0 ? 12 : 31; if (this.y <= 0 && this.soltaCedo()) { this.fimW(); return; } } if (t > 74) this.fimW();
  },
  // a motoqueira passa, a mão fica: ela sai da moto e a moto vai embora sozinha
  w_arranca(v, t) {
    if (t < 46) { if (v.est !== "puxada") { this.fimW(); return; } this.poseZ(14, 9); v.x += this.dir * 5.4; v.y = 26; v.girW = -.2; if (t % 6 === 0) v.tremeX = 2; } else if (t === 46) { this.q = 31; v.algoz = null; v.girW = 0; this.contaW(v, TX.arranca, 26); v.inv = 0; v.veste("capuz", v.chefe ? 200 : 260); v.y = 26; v.cair(-this.dir, 5, 3); v.quedas = 1; v.arremessado = { por: this, ja: new Set([v.id]) }; } else if (this.soltaCedo()) { this.fimW(); return; } if (t > 70) this.fimW();
  },
  // o que todo wedgie da heroína faz na vítima: dano, pontos, barra e letreiro
  contaW(v, s, d) { v.branco = 3; Som.fx("estala"); Som.fx("boing"); V.tremor = 6; this.pausa = v.pausa = 6; v.tremeX = 7; fx(2, v.x, v.z + 1, v.y + 60, { dur: 10 }); if (s) falaZ(v, s, "ouro", { dur: 64 }); v.hp -= d * this.H.dano; if (v.travaVida) v.travaVida(); J.mostraVida(v); this.ganha(1000); this.gauge = Math.min(100, this.gauge + 12); J.nW = (J.nW || 0) + 1; v.autorZ = v.quem = this; },
  estala(v) { // o elástico solta
    const d = this.dir; v.y = 0; v.algoz = null; v.inv = 0; fx(11, v.x, v.z + 2, 100, { dur: 46 });
    if (v.lado === "i") { this.contaW(v, TX.wedgie, 16); if (v.est === "puxada" && v.zonzo) { v.prende("capuz"); return; } v.veste("capuz", v.chefe ? 170 : 330); v.muda("livre"); if (v.hp <= 0) v.leva(5, "derruba", d, this); }
    else { v.branco = 3; Som.fx("estala"); Som.fx("boing"); V.tremor = 6; this.pausa = v.pausa = 7; v.tremeX = 7; fx(2, v.x, v.z + 1, 84, { dur: 10 }); falaZ(v, TX.wedgie, "verm", { dur: 64 }); v.hp = Math.max(1, v.hp - 8 * [.6, .85, 1.1, 1.4][OPC.dif]); J.sofreu = 1; J.wT = [1500, 1000, 760, 540][OPC.dif]; Som.voz(v.quem, "dor"); v.roupa = "capuz"; v.capT = [120, 160, 190, 220][OPC.dif]; v.muda("capuz"); }
  },
  e_puxada() { this.q = this.lado === "h" ? this.baseZ || 0 : qCapuz(this).pux; if (this.girW) this.desenho = { giro: this.girW * (this.wGira || 1), meio: 40 }; const a = this.algoz; if (!a || a.est !== "wedgie" || (a.vit !== this && a.vit2 !== this)) { this.y = 0; this.algoz = null; this.girW = 0; this.muda("livre"); } },
  faixa(cx) { const a = this.algoz; if (!a || a.t < 3) return; const [x1, y1] = a.wTipo === "duplo" ? [a.x + (this === a.vit ? 1 : -1) * a.dir * 10, a.z - a.y - (a.t < 34 ? 92 : 40)] : maoZ(a); tiraBranca(this.x - cx - this.dir * 9, this.z - this.y - 47, x1 - cx, y1, a.t > 9 ? Math.sin(a.t * 1.7) * 2.2 : 0); }
});
{ const muda = Lut.prototype.muda; Lut.prototype.muda = function (e) { if (this.sprN && (this.lado === "h" ? !["puxada", "capuz", "tira"].includes(e) : !this.roupa && !["puxada", "foguete", "piao", "varal"].includes(e))) this.despe(); muda.call(this, e); }; }

// ---------------------------------------------------------------- a lutadora
const PODE_W = ["livre", "dor", "bloqueia", "ataque", "preso", "ri", "vergonha", "pasma"];
Object.assign(Heroina.prototype, {
  pertoZ(ok, X, Z) { let m = null, d = 1e9; for (const v of J.inim) { if (!v.vivo || v.entrando || !ok(v)) continue; const dx = Math.abs(v.x - this.x), dz = Math.abs(v.z - this.z); if (dx > (X || 72) || dz > (Z || 27)) continue; if (dx + dz * 2 < d) { d = dx + dz * 2; m = v; } } return m; },
  podeWedgie(v) { return ehPunk(v) && v.y <= 0 && !v.presa && !!folhaZ(v) && (v.zonzo ? v.est === "zonza" && !J.usado("capuz") : v.hp > 0 && v.inv <= 0 && !v.roupa && !(v.recusaW > 0) && !(v.chefe && v.recusa > 0) && v.est !== "travada" && PODE_W.includes(v.est) && (!v.preso || v.preso === this)); },
  // a garota mais perto que dá para puxar agora
  alvoZ() { return this.pertoZ(v => this.podeWedgie(v)); },
  // de colete e óculos ela se recusa; e com o Mossfoot ninguém brinca
  naoPode(longe) { if (this.nerdT > 0) { this.avisa(TX.cientifico, "azul"); return true; } if (!longe && J.extras.some(e => e.mossfoot && Math.abs(e.x - this.x) < 80 && Math.abs(e.z - this.z) < 34)) { this.avisa(TX.nemPensar, "azul"); return true; } return false; },
  avisa(s, cor) { if (J.t - (this.avisoT || -99) < 50) return; this.avisoT = J.t; falaZ(this, s, cor || "cinza", { dur: 46 }); },
  // a direção apertada muda o golpe
  tipoW(v) {
    const k = this.c.k, d = v.x >= this.x ? 1 : -1; if (v.zonzo) return ["atomico"]; if (k.cima && !k.baixo) return ["foguete"]; if (k.baixo && !k.cima) return ["piao"]; if (d > 0 ? k.esq && !k.dir : k.dir && !k.esq) return ["varal"];
    const u = !v.chefe && this.pertoZ(o => o !== v && !o.chefe && this.podeWedgie(o) && Math.sign(o.x - this.x) !== Math.sign(v.x - this.x), 84, 27) || (!v.chefe && this.pertoZ(o => o !== v && !o.chefe && this.podeWedgie(o) && Math.abs(o.x - v.x) < 40, 84, 20)); if (u) return ["duplo", u]; this.vezW = !this.vezW; return [this.vezW ? "atomico" : "estilingue"];
  },
  tentaWedgie() {
    this.bw = 0; if (this.naoPode()) return false; const m = J.motoPerto(this); if (m) { m.arranca(this); return true; } const v = this.alvoZ(); if (v) { const [tp, u] = this.tipoW(v); this.dirW = 0; this.comecaWedgie(v, tp, u); return true; }
    const perto = J.inim.filter(i => i.vivo && (i.hp > 0 || i.zonzo) && Math.abs(i.x - this.x) < 76 && Math.abs(i.z - this.z) < 28); if (perto.some(i => i.est === "zonza")) this.avisa(TX.esseJa, "azul"); else if (perto.some(i => ehPunk(i) && !i.roupa && i.recusaW > 0)) this.avisa(TX.arisca, "azul"); else if (perto.length && !perto.some(ehPunk)) this.avisa(TX.soElas, "azul");
    if (this.segura) return false; this.muda("tenta"); Som.fx("ar"); return true;
  },
  e_tenta() { this.q = 14; if (this.t < 7) this.x += this.dir * 1.6; if (this.t > 15) this.muda("livre"); },

  // ---- botas: só de quem usa bota longa. Chefona precisa estar cansada
  podeBota(v) { return temBota(v) && !v.semBota && v.y <= 0 && !v.presa && v.roupa !== "meia" && !!folhaDe(v.base, "_m", v.cor) && (v.D.ferro ? v.est === "travada" : v.hp > 0 && !(v.chefe && v.hp > v.hpMax * .7) && [...PODE_W, "chao", "tonta", "levanta"].includes(v.est) && (!v.preso || v.preso === this)); },
  alvoB() { return this.pertoZ(v => this.podeBota(v), 84, 28); },
  tentaBota() {
    this.bbo = 0; if (this.naoPode()) return false; const v = this.alvoB(); if (v) { this.comecaBota(v); return true; } const perto = J.inim.filter(i => i.vivo && i.hp > 0 && Math.abs(i.x - this.x) < 84 && Math.abs(i.z - this.z) < 28), b = perto.find(temBota);
    if (b) this.avisa(b.semBota ? TX.jaSem : b.D.ferro ? TX.pesadas : b.chefe ? TX.firme : TX.arisca, "azul"); else if (perto.length) this.avisa(TX.soBota, "azul"); if (this.segura) return false; this.muda("tenta"); Som.fx("ar"); return true;
  },
  comecaBota(v) {
    this.soltar(); v.soltar(); if (v.largaPunks) v.largaPunks(); this.largaArma(); this.at = v.at = null; const d = v.x >= this.x ? 1 : -1; Object.assign(this, { vit: v, dir: d, y: 0, vx: 0, vy: 0, correndo: false, durB: v.D.ferro ? 100 : 44 }); Object.assign(v, { algoz: this, dir: -d, y: 0, vx: 0, vy: 0, quer: null }); this.inv = Math.max(this.inv, 80); v.inv = 80; this.muda("puxabota"); v.muda("descalca"); Som.fx("agarra");
  },
  e_puxabota() {
    const v = this.vit, t = this.t, n = this.durB; if (!v || (t < n && v.est !== "descalca")) { this.vit = null; this.muda("livre"); return; } this.inv = Math.max(this.inv, 6);
    if (t < n) { v.inv = 20; this.q = 28; if (t < 12) { const px = v.x - this.dir * 86, fora = px < J.cam + 18 ? J.cam + 18 - px : px > J.cam + V.W - 18 ? J.cam + V.W - 18 - px : 0; v.x += fora * .3; this.x += (px - this.x) * .34; this.z += (v.z + .6 - this.z) * .4; } else { const p = Math.sin(t * .8); this.x -= this.dir * (.28 + p * .9); v.x -= this.dir * .3; if (t % 9 === 3) { Som.fx("estica"); v.tremeX = 4; } if (v.D.ferro && t % 24 === 0) { Som.fx("metal"); V.tremor = 3; } } if (t === n - 1) this.ploc(v); return; }
    this.q = 31; if (t > n + 26 || (t > n + 8 && this.soltaCedo())) { this.vit = null; this.muda("livre"); }
  },
  ploc(v) { // saíram
    const i = v.D.bota; this.arma = { tipo: "bota", bota: i, dur: v.D.ferro ? 14 : ARMAS.bota.dur, par: 2, dona: v.id }; this.x -= this.dir * 12; v.branco = 3; v.hp -= (v.chefe ? 14 : 10) * this.H.dano; if (v.travaVida) v.travaVida(); J.mostraVida(v); this.ganha(v.chefe ? 3000 : 800); this.gauge = Math.min(100, this.gauge + 10); this.pausa = v.pausa = 7; Som.fx("estala"); Som.fx("boing"); V.tremor = 6; fx(2, v.x + v.dir * 52, v.z + 2, 16, { dur: 12 }); fx(5, v.x + v.dir * 52, v.z + 2, 10, { dur: 22 }); falaZ(this, v.D.ferro ? TX.ferro : TX.botas, "ouro", { dur: 64 }); J.nB = (J.nB || 0) + 1; v.perdeBota(this);
  },
  desenhaPuxao(cx) {
    const t = this.t, n = this.durB, c = V.c; if (t < n) { if (t < 12) return; const x = Math.round(this.x - cx + this.dir * 34), y = Math.round(this.z - 12); c.fillStyle = t % 6 < 3 ? "#ffffff" : "#ffe07a"; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + t * .1, r = 13 + (t % 6); c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .7), 3, 1); } c.fillStyle = "#8ad8ff"; const g = t % 18; c.fillRect(Math.round(this.x - cx + this.dir * (18 + g * .6)), Math.round(this.z - 78 - Math.sin(g / 18 * 3.1) * 10), 2, 3); return; }
    if (this.arma && this.arma.tipo === "bota") for (const s of [0, 1]) spr("botas", this.arma.bota, this.x - cx + this.dir * (18 + s * 13), this.z - 82 - s * 3, this.dir < 0, { giro: -.25 + s * .4, meio: 17 });
  },

  // ---- meião gigante: usa a mesma barra azul do especial (ou um pouco de vida)
  lancaMeia() {
    this.bm = 0; if (this.naoPode(1)) return false; const z = J.inim.find(i => i.est === "zonza" && !J.usado("meia")); let custo = 0; if (!z && J.inim.some(i => i.est === "zonza") && !J.inim.some(i => i.vivo && i.hp > 0)) { this.avisa(TX.esseJa, "azul"); return false; }
    if (this.gauge < 100 && !z) { custo = Math.ceil(12 * (1 - this.gauge / 100)); if (this.hp <= custo) { this.avisa(TX.semBarra, "verm"); return false; } } this.hp -= custo; if (!z) this.gauge = 0; this.soltar(); let m = z || null, d = 1e9; if (!m) for (const v of J.inim) if (v.vivo && v.hp > 0 && !v.entrando) { const k = Math.abs(v.x - this.x) + Math.abs(v.z - this.z) * 2 + (ehPunk(v) && v.roupa !== "meia" ? 0 : 300); if (k < d) { d = k; m = v; } } if (m && Math.abs(m.x - this.x) > 4) this.dir = m.x > this.x ? 1 : -1;
    this.inv = Math.max(this.inv, 34); this.ataca("meia"); this.at.especial = 1; this.at.mira = m && ehPunk(m) ? m : null; Som.fx("carga"); return true;
  },
  // com o capuz na cabeça: anda torto, tromba nos outros e aperta tudo para se soltar
  e_capuz(k, ap) {
    const b = this.baseZ || 0, mx = k.dir - k.esq, mz = k.baixo - k.cima; let n = 0; for (const q of ["a", "b", "c", "d", "q", "e", "w", "m", "bo"]) if (ap[q]) n += 1; if (ap.esq || ap.dir) n += .5; if (n) { this.capT -= 16 * n; this.tremeX = 4; } this.buf = this.bp = this.bq = this.be = this.bw = this.bm = this.bbo = 0;
    if (mx) this.dir = mx; this.x += mx * this.H.vel * .5 + Math.sin(this.t * .09) * .7; this.z += mz * .5 + Math.cos(this.t * .07) * .35; this.q = b + 1 + ((this.t >> 3) & 1); if (this.t % 80 === 8) falaZ(this, TX.solta, "lima", { dur: 62, vy: .08 }); this.tromba(); if (--this.capT <= 0) { this.muda("tira"); Som.fx("estica"); }
  },
  e_tira() { this.q = (this.baseZ || 0) + 3; if (this.t % 4 === 0) this.tremeX = 2; if (this.t > 22) { Som.fx("estala"); fx(3, this.x - this.dir * 10, this.z + 1, 92, { folha: "meias_branco", dur: 20, esc: .35, vy: 1 }); this.roupa = null; this.inv = 60; this.muda("livre"); } }
});
// quem anda às cegas tromba nas outras e derruba as duas
Lut.prototype.tromba = function () {
  if (this.batT > 0) { this.batT--; return; } for (const o of J.inim) { if (o === this || !o.vivo || o.hp <= 0 || o.chefe || o.entrando || o.pesado || !["livre", "tonta"].includes(o.est) || Math.abs(o.x - this.x) > 19 || Math.abs(o.z - this.z) > 8) continue; const d = Math.sign(o.x - this.x) || this.dir, por = this.lado === "h" ? this : this.autorZ; this.batT = 100; fx(2, (o.x + this.x) / 2, this.z + 2, 76, { dur: 10 }); Som.fx("pancada"); Som.fx("boing"); o.leva(6, "derruba", d, por); if (this.lado === "i" && !this.presa) this.leva(3, "derruba", -d, por); else this.x -= d * 12; return; }
};
