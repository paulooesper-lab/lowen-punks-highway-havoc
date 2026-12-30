// A segunda metade da história: nerds que não voltam a ser punks, o drone e a máquina da Doutora Prisma, as Caçadoras de Rastro e o Mossfoot
"use strict";
const ehNerd = v => v.lado === "i" && !!v.D.nerd;
// em que nerd cada punk se transforma, e a linha dela na folha "transforma" (as outras trocam dentro do clarão)
const PUNK_NERD = { rebite: "regua", corvina: "enigma", estrada: "pixel", brita: "regua", franja: "enigma", manobra: "pixel" }, LINHA_T = { rebite: 0, corvina: 1, estrada: 2, regua: 0, enigma: 1, pixel: 2 };
const podeVirar = v => v.lado === "i" && v.vivo && v.hp > 0 && !!PUNK_NERD[v.base] && !v.roupa && !v.entrando && v.y <= 0 && !v.preso && ["livre", "dor", "ri", "bloqueia", "ataque", "vergonha", "levanta"].includes(v.est);
const faisca = (x, z, y, n) => { for (let i = 0; i < (n || 3); i++) fx(3, x + sorte(-22, 22), z + 1, y + sorte(-30, 30), { dur: 9 + i * 3, esc: .7 }); };

// ---------------------------------------------------------------- punk vira nerd, e fica assim
Object.assign(Inimigo.prototype, {
  nerdifica() { this.soltar(); this.at = this.quer = null; this.y = 0; this.inv = 120; this.muda("virando"); Som.fx("raio"); falaZ(this, TX.nerd, "verde", { dur: 66 }); J.nT = (J.nT || 0) + 1; },
  trocaBase(n) { const D = INIMIGOS[n], cheio = Math.round(D.hp * [.8, 1, 1.18, 1.35][OPC.dif] * (1 + J.nf * .034)); Object.assign(this, { tipo: n, base: n, cor: "", D, alt: D.alt, larg: D.larg || 0, nome: escolha(D.nomes), ret: D.ret, semBota: false, meia: n, vel: D.vel * [.88, 1, 1.1, 1.2][OPC.dif], hp: Math.max(this.hp, Math.round(cheio * .75)), hpMax: cheio, pesado: 0 }); this.refaz(); },
  e_virando() {
    const t = this.t, L = LINHA_T[this.base]; this.inv = 6; this.q = this.D.nerd ? 7 : this.Q.dor; if (L != null && window.ARTE.spr.transforma) this.desenho = { folha: "transforma", q: L * 4 + (this.virou ? 3 : Math.min(2, t / 16 | 0)) }; if (t < 58 && t % 13 === 1) this.branco = 2; if (t < 58 && t % 6 === 0) faisca(this.x, this.z, 48, 2);
    if (t === 52 && !this.virou) { this.virou = 1; this.trocaBase(PUNK_NERD[this.base]); this.branco = 6; Som.fx("puf"); fx(5, this.x, this.z + 2, 44, { dur: 24, folha: "efeitos" }); } if (t === 62) falaZ(this, escolha(VIREI), "branco", { dur: 60 }); if (t > 104) { this.inv = 0; this.cd = 30; this.muda("livre"); }
  },
  // perdeu: nerd não some. Esconde o rosto no livro, ajeita os óculos e sai de fininho
  e_vexame() {
    const t = this.t, w = folhaZ(this), sai = !this.chefe && t > 128; this.y = 0; if (t === 1) { this.dir = this.x < J.cam + V.W / 2 ? -1 : 1; } if (t === 18) falaZ(this, escolha(VEXAME), "rosa", { dur: 66 }); if (!sai) { const k = this.chefe ? t % 260 < 140 : t < 66; this.desenho = { folha: w, q: k ? 8 : 9 }; if (t % 70 === 40) fx(0, this.x + this.dir * 15, this.z + 3, 84, { texto: "...", cor: "branco", dur: 30, vy: .2 }); return; }
    this.passoAnda += .07; this.desenho = { folha: w, q: 10 + ((this.passoAnda | 0) & 1) }; this.x += this.dir * 1.15; this.y = (this.passoAnda % 1) < .3 ? 1 : 0; if (this.x < J.cam - 40 || this.x > J.cam + V.W + 40 || t > 900) this.fora = true;
  },
  // Rute: o galho em que ela mesma armou o laço sobe com o elástico dela. Fica lá, vestida, de braços cruzados, dando bronca
  e_galho() {
    const t = this.t, f = suave(t / 20), b = this.semBota ? 3 : 0, k = (t - 60) % 300; this.inv = 9; this.x = lim(this.x, J.cam + 96, J.cam + V.W - 96); this.z += lim(226 - this.z, -1, 1); this.y = 40 * f + (t < 60 ? Math.sin(t * .5) * 8 * Math.max(0, 1 - t / 60) : 0); const a = Math.sin(t * .045) * (t < 60 ? .1 : .13); this.desenho = { folha: "rute_f", q: b + (t < 60 ? 1 : k < 120 ? 0 : k < 230 ? 1 : 2), giro: a, meio: 118 }; this.balG = a;
    if (t === 1) { Som.fx("estica"); Som.fx("foguete"); } if (t === 16) { Som.fx("estala"); Som.fx("boing"); V.tremor = 6; falaZ(this, TX.pendurada, "ouro", { dur: 80 }); for (let i = 0; i < 5; i++) fx(4, this.x + sorte(-70, 90), this.z + 2, 182 + sorte(-8, 10), { dur: 34, vy: -1.4, vx: sorte(-.5, .5), esc: .8 }); } if (t % 130 === 90) Som.fx("estica");
  },
  desenhaGalho(cx) { const x = this.x - cx, a = this.balG || 0, X = x + Math.sin(a) * -10; const g = quadro("objetos_2", 9), y1 = 44; if (g) spr("objetos_2", 9, x + 30, y1 - 12 + Math.round(g[3] * .68) + (this.t < 26 ? Math.sin(this.t * .9) * 4 : 0), false); const f = quadro("rute_f", 0), y0 = this.z - this.y - (f ? f[5] : 110) + 6; if (y0 > y1) tiraBranca(X + Math.sin(a) * (y0 - y1) * .5, y0, x, y1, Math.sin(this.t * .2) * 1.2); }
});
{ // a queda delas muda conforme quem é
  const chao = Inimigo.prototype.e_chao; Inimigo.prototype.e_chao = function () {
    if (this.hp <= 0 && (this.D.nerd || this.D.galho)) { this.q = this.Q.chao; if (this.t === 1) { this.premio(this.quem); if (this.chefe) J.chefeCaiu(this); } if (this.t > (this.D.galho ? 40 : 26)) { this.sprN = this.roupa = null; this.refaz(); if (!this.chefe) this.vivo = false; this.muda(this.D.galho ? "galho" : "vexame"); } return; } chao.call(this);
  };
  const passo = Inimigo.prototype.passo; Inimigo.prototype.passo = function () { passo.call(this); if (this.vaiVirar && !this.entrando && --this.vaiVirar <= 0) { if (podeVirar(this)) { fx(12, this.x, this.z + 1, 150, { dur: 20 }); this.nerdifica(); } else this.vaiVirar = this.D.nerd ? 0 : 10; } };
  const des = Inimigo.prototype.desenhar; Inimigo.prototype.desenhar = function (cx) { if (this.est === "galho") this.desenhaGalho(cx); if (this.est === "especial" && this.espN === "raio") desenhaMira(this, cx); if (this.est === "ataque" && this.at && this.at.g.ofusca) desenhaFacho(this, cx); des.call(this, cx); if (this.est === "especial" && this.espN === "raio") desenhaRaio(this, cx); };
}

// ---------------------------------------------------------------- golpes especiais novos
Object.assign(Especiais, {
  // nerd: dá uma palestra, e as fórmulas vêm em cima da gente
  palestra(e, t) { const n = e.chefe ? 5 : 2 + (OPC.dif > 1); e.q = t < 20 + n * 16 ? 6 : 0; if (t >= 18 && (t - 18) % 16 === 0 && (t - 18) / 16 < n) { J.tiros.push(new Tiro("formula", e, { x: e.x + e.dir * 30, z: e.z + (e.chefe ? sorte(-14, 14) : 0), y: 62, vx: e.dir * 2.5, dur: 170, s: escolha(FORMULAS) })); Som.fx("papel"); } if (t > 34 + n * 16) e.muda("livre"); },
  // nerd: avião de papel com ponta afiada
  aviao(e, t) { e.q = t < 34 ? 6 : 0; if (t === 16) { J.tiros.push(new Tiro("aviao", e, { x: e.x + e.dir * 34, z: e.z, y: 74, vx: e.dir * 3.3, dur: 170 })); Som.fx("papel"); } if (t > 52) e.muda("livre"); },
  // caçadora: joga a rede
  rede(e, t) { e.q = t < 44 ? (e.semBota ? 5 : 6) : 0; if (t === 4) falaZ(e, "!", "verm", { dur: 18, vy: 0 }); if (t === 22) { J.tiros.push(new Tiro("rede", e, { x: e.x + e.dir * 36, z: e.z, y: 60, vx: e.dir * 3.5, vy: .7, dur: 90 })); Som.fx("ar2"); } if (t > 62) e.muda("livre"); },
  // Rute: apito de sargento. Chegam duas caçadoras e aparecem armadilhas no chão
  apitoR(e, t) { e.q = t < 48 ? (e.semBota ? 6 : 7) : 0; if (t === 12) { Som.fx("apito"); fx(12, e.x + e.dir * 22, e.z + 1, 78, { dur: 20, esc: .6 }); falaZ(e, P("CAÇADORAS! EM POSIÇÃO!", "TRACKERS! POSITIONS!"), "verm", { dur: 60 }); } if (t === 28) { for (let i = 0; i < (e.hp < e.hpMax * .5 ? 2 : 1); i++) J.nasce(escolha(["trilha", "trilha_b", "mata", "mata_b"]), i ? "e" : "d"); for (const h of J.herois) if (h.vivo) J.perigos.push(new Armadilha(lim(h.x + sorte(-70, 70), J.cam + 40, J.cam + V.W - 40), lim(h.z + sorte(-24, 24), J.sec.z0 + 4, J.z1 - 2))); } if (t > 60) e.muda("livre"); },
  // Dra. Diesel: duas motos de controle remoto, que vão e voltam
  motinhas(e, t) { e.q = t < 78 ? 6 : 0; if (t === 6) falaZ(e, P("AGENDA CHEIA HOJE!", "BUSY SCHEDULE TODAY!"), "rosa", { dur: 50 }); if (t === 18 || t === 34) { const s = t === 18 ? -1 : 1; J.tiros.push(new Tiro("motinha", e, { x: e.x + e.dir * 30, z: lim(e.z + s * 13, J.sec.z0 + 2, J.z1 - 2), zb: s * 13, y: 0, vx: e.dir * 5, dur: 210 })); Som.fx("motor"); } if (t > 96) e.muda("livre"); },
  // Dra. Diesel: convoca as nerds
  reuniao(e, t) { e.q = t < 46 ? 7 : 0; if (t === 10) { falaZ(e, P("REUNIÃO DE EQUIPE!", "TEAM MEETING!"), "rosa", { dur: 60 }); Som.fx("siga"); } if (t === 28) for (let i = 0; i < (e.hp < e.hpMax * .5 ? 2 : 1); i++) J.nasce(escolha(["regua", "enigma", "pixel"]), i ? "e" : "d"); if (t > 58) e.muda("livre"); },
  // Prisma: mira, carrega e dispara. Punk no caminho vira nerd de vez; heroína fica de colete por seis segundos. Dá para pular
  raio(e, t) {
    const p = [66, 54, 46, 38][OPC.dif], h = e.alvo(); if (t === 1) { falaZ(e, "!", "verde", { dur: p, vy: 0 }); Som.fx("carga"); } if (t < p) { e.q = 4; if (h && t < p - 15) { e.dir = h.x >= e.x ? 1 : -1; e.z += lim(h.z - e.z, -1, 1); } if (t % 12 === 0) Som.fx("menu"); e.raioF = t / p; return; }
    e.q = t < p + 26 ? 5 : 0; e.raioT = t - p; if (t === p) { Som.fx("raio"); V.tremor = 7; V.flash = 4; V.corFlash = "#a0ffc8"; const na = v => (v.x - e.x) * e.dir > 6 && Math.abs(v.z - e.z) < 13 && v.y < 30; for (const v of J.herois) if (v.vivo && na(v) && v.atacavel() && !v.viraNerd()) v.leva(9, "derruba", e.dir, e); for (const v of J.inim) if (v !== e && na(v) && podeVirar(v)) v.nerdifica(); } if (t > p + 44) { e.raioT = null; e.muda("livre"); }
  },
  // Prisma: chuva de livros
  livros(e, t) { e.q = t < 96 ? 6 : 0; const n = e.hp < e.hpMax * .5 ? 7 : 5; if (t === 6) falaZ(e, P("LEITURA OBRIGATÓRIA!", "REQUIRED READING!"), "verde", { dur: 60 }); if (t >= 14 && (t - 14) % 12 === 0 && (t - 14) / 12 < n) { const i = (t - 14) / 12, h = e.alvo(); if (h) J.perigos.push(new Queda("livro", lim(h.x + (i % 2 ? sorte(-80, 80) : h.vx * 8), J.cam + 20, J.cam + V.W - 20), lim(h.z + (i % 2 ? sorte(-24, 24) : 0), J.sec.z0, J.z1))); Som.fx("ar"); } if (t > 110) e.muda("livre"); },
  // Prisma: chama punks da plateia, e a máquina transforma as que entrarem
  chamada(e, t) { e.q = t < 50 ? 6 : 0; if (t === 8) { falaZ(e, P("PRÓXIMAS DA FILA!", "NEXT IN LINE!"), "verde", { dur: 60 }); Som.fx("siga"); } if (t === 26) for (let i = 0; i < 2; i++) { const n = J.nasce(escolha(["rebite", "corvina", "estrada"]), i ? "e" : "d"); n.vaiVirar = 70; } if (t > 62) e.muda("livre"); },
  // Prisma: a máquina varre uma faixa do chão. A faixa pisca antes
  feixe(e, t) { e.q = t < 60 ? (t < 30 ? 7 : 6) : 0; if (t === 8) falaZ(e, P("MÁQUINA, POTÊNCIA MÁXIMA!", "MACHINE, FULL POWER!"), "verde", { dur: 70 }); if (t === 26) J.perigos.push(new Feixe(e.hp < e.hpMax * .5)); if (t > 74) e.muda("livre"); }
});
// a linha verde de mira, o raio e o facho da lanterna
function desenhaMira(e, cx) { if (e.raioT != null || !e.raioF) return; const c = V.c, x0 = e.x - cx + e.dir * 40, y = e.z - 62; c.fillStyle = e.t % 6 < 3 ? "#b0ffd0" : "#20a060"; for (let i = 0; i < 30; i++) c.fillRect(Math.round(x0 + e.dir * ((i * 18 + e.t * 3) % 500)), Math.round(y + (e.z - 4 - y) * .0), 5, 1); c.fillStyle = xadrez(3 + 6 * e.raioF, "#30e088"); c.fillRect(e.dir > 0 ? x0 : 0, e.z - 7, e.dir > 0 ? V.W - x0 : Math.max(0, x0), 14); }
function desenhaRaio(e, cx) { const t = e.raioT; if (t == null || t > 20 || e.t < 30) return; const c = V.c, x0 = Math.round(e.x - cx + e.dir * 46), y = Math.round(e.z - 62), h = Math.max(1, 13 - t * .6), L = e.dir > 0 ? V.W - x0 : x0, x = e.dir > 0 ? x0 : 0; c.save(); c.globalCompositeOperation = "lighter"; for (const [k, cor] of [[1.5, "rgba(20,160,90,.45)"], [1, "rgba(80,240,150,.7)"], [.45, "#ffffff"]]) { c.fillStyle = cor; for (let i = 0; i < L; i += 6) { const o = Math.sin(i * .09 - t * 1.3) * 3 * (1 - k * .4); c.fillRect(x + i, Math.round(y - h * k + o), 6, Math.round(h * k * 2)); } } c.restore(); }
function desenhaFacho(e, cx) { const a = e.at; if (!a.g.hit[0] || a.t < a.g.hit[0].de - 2 || a.t > a.g.hit[0].de + 20) return; const c = V.c, x = e.x - cx + e.dir * 40, y = e.z - 66; c.save(); c.globalCompositeOperation = "lighter"; for (const [w, cor] of [[34, "rgba(255,220,120,.20)"], [20, "rgba(255,240,180,.28)"]]) { c.fillStyle = cor; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + e.dir * 92, y - w); c.lineTo(x + e.dir * 92, y + w * 1.4); c.lineTo(x, y + 5); c.fill(); } c.restore(); }
function desenhaRede(v, cx) { spr("objetos_2", 3, v.x - cx + (v.rede % 6 < 3 ? 1 : 0), v.z + 3, false, { esc: 1.25 }); }

// ---------------------------------------------------------------- o que voa. h: [largura, y de baixo, y de cima, dano, tipo, folga em z]
const balao = (s, x, y, cor) => { const w = Letra.larg(s) + 6; V.c.fillStyle = "rgba(6,24,20,.78)"; V.c.fillRect(Math.round(x - w / 2), Math.round(y - 5), w, 12); txt(s, x, y - 3, cor, 0, "c"); };
const TIROS = {
  formula: { h: [20, -10, 14, 6, "forte", 12], passo(o) { o.y = 62 + Math.sin(o.t * .12) * 9; }, bateu(o, v) { if (o.dono.lado === "h" && v.est === "dor") { v.durDor = 74; falaZ(v, "ZZZ...", "azul", { dur: 60 }); } return false; }, pinta(o, x, y) { balao(o.s, x, y, o.dono.lado === "h" ? "azul" : o.t % 14 < 7 ? "lima" : "ouro"); } },
  aviao: { h: [14, -8, 10, 8, "forte", 11], passo(o) { o.y = 66 + Math.sin(o.t * .09) * 14; if (o.t % 20 === 5) Som.fx("ar"); }, bateu() { return false; }, pinta(o, x, y, v) { const c = V.c, d = v ? -1 : 1; for (const [cor, P2] of [["#5a5670", [[-13, -7], [14, 1], [-10, 7]]], ["#f4f2fc", [[-12, -6], [12, 0], [-7, 1]]], ["#c4c0d8", [[-7, 1], [12, 0], [-9, 5]]]]) { c.fillStyle = cor; c.beginPath(); P2.forEach(([a, b], i) => i ? c.lineTo(x + a * d, y + b) : c.moveTo(x + a * d, y + b)); c.fill(); } } },
  rede: { h: [22, -16, 24, 5, "rede", 13], passo(o) { o.vy -= .035; o.y = Math.max(6, o.y + o.vy); }, pinta(o, x, y, v) { spr("objetos_2", 3, x, y + 20, v, { esc: Math.min(1.2, .5 + o.t * .03), giro: Math.sin(o.t * .2) * .2, meio: 20 }); } },
  motinha: { h: [20, 0, 22, 11, "derruba", 9], passo(o) { const d = o.dono; if (o.t % 4 === 0) fx(4, o.x - Math.sign(o.vx) * 18, o.z, 3, { dur: 10, esc: .6 }); if (o.t > 42) { o.vx = lim(o.vx + Math.sign(d.x - o.x) * .32, -5.2, 5.2); o.z += lim(d.z + o.zb - o.z, -.8, .8); if (o.t === 48) o.ja.clear(); if (o.t > 64 && Math.abs(d.x - o.x) < 18) return false; } }, pinta(o, x, y, v) { V.c.fillStyle = xadrez(8, "#05030c"); V.c.fillRect(Math.round(x) - 18, o.z - 1, 36, 3); spr("objetos_2", 2, x, o.z + 1 - (o.t & 1), v); } },
  // uma punk arremessada pelo Mossfoot
  gente: { h: [34, -20, 40, 24, "joga", 60], passo(o) { o.vy -= .11; o.y += o.vy; if (o.y <= 0) { o.y = 0; TIROS.gente.cai(o); return false; } }, bateu(o) { Som.fx("queda"); V.tremor = 9; TIROS.gente.cai(o); return false; }, cai(o) { if (o.largou) return; o.largou = 1; J.extras.push(new Fujona(o.base, lim(o.x, J.cam + 24, J.cam + V.W - 24), lim(o.z, J.sec.z0 + 2, J.z1), o.nerd ? {} : { folha: o.folha })); }, pinta(o, x, y, v) { spr(o.folha, 9, x, y + 22, !v, { giro: o.t * .16 * (v ? -1 : 1), meio: 22 }); } }
};

// ---------------------------------------------------------------- armadilha das caçadoras: um laço no chão. Quem pisa sobe na rede (vale para os dois lados)
class Armadilha {
  constructor(x, z) { Object.assign(this, { x, z, t: 0, pegou: null }); }
  passo() {
    const t = ++this.t; if (t < 34) return true; if (!this.pegou) { for (const v of [...J.herois, ...J.inim]) if (v.vivo && v.y <= 0 && !v.entrando && !v.chefe && v.atacavel() && !v.roupa && Math.abs(v.x - this.x) < 13 && Math.abs(v.z - this.z) < 7 && ["livre", "ataque", "dor"].includes(v.est)) { this.pegou = v; this.tp = 0; v.leva(4, "forte", v.dir, null); if (v.est === "ataque") { v.soltar(); v.at = v.quer = null; v.muda("dor"); } /* a pesada não para o golpe com pancada, mas o laço puxa pelo pé */ if (v.est === "dor") { v.durDor = v.lado === "h" ? 96 : 130; v.rede = v.durDor; v.redeF = 1; if (v.lado === "h") falaZ(v, TX.solta, "lima", { dur: 60 }); } Som.fx("chicote"); Som.fx("agarra"); break; } return t < 1400; }
    const v = this.pegou; this.tp++; if (v.lado === "i" && v.rede > 0) v.rede--; if (v.est !== "dor" || !(v.rede > 0)) { v.rede = 0; Som.fx("ar"); return false; } return this.tp < 150;
  }
  desenhar(cx) { const c = V.c, x = Math.round(this.x - cx), z = Math.round(this.z), f = Math.min(1, this.t / 34); if (this.pegou) { const v = this.pegou; c.fillStyle = "#c8a468"; for (let y = 0; y < v.z - 88; y += 3) c.fillRect(Math.round(v.x - cx), y, 2, 2); if (v.lado === "i") desenhaRede(v, cx); return; } if (this.t > 1300 && this.t % 6 < 3) return; for (const [cor, d] of [["#241808", 1], [this.t % 40 < 20 ? "#ffdc90" : "#d0aa68", 0]]) { c.strokeStyle = cor; c.lineWidth = d ? 3 : 1; c.beginPath(); c.ellipse(x, z, 18 * f, 6 * f, 0, 0, 7); c.stroke(); } c.lineWidth = 1; c.fillStyle = "#d0aa68"; c.fillRect(x + 14, z - 1, 8, 1); c.fillStyle = "#5a7a34"; for (const [a, b] of [[-10, -3], [7, 3], [-3, 4], [11, -2]]) c.fillRect(x + a, z + b, 4, 2); if (this.t % 70 < 8) { c.fillStyle = "#fff6d8"; c.fillRect(x - 12, z - 2, 2, 2); } }
}
// a faixa que a máquina da Prisma varre
class Feixe {
  constructor(dois) { const h = J.herois.find(h => h.vivo), m = (J.sec.z0 + J.z1) / 2, cima = h ? h.z < m : true; Object.assign(this, { a: cima ? J.sec.z0 - 6 : m + 2, b: cima ? m - 2 : J.z1 + 6, d: Math.random() < .5 ? 1 : -1, t: 0, z: J.z1 + 20, ja: new Set(), dois }); this.x = this.d > 0 ? J.cam - 20 : J.cam + V.W + 20; }
  passo() {
    const t = ++this.t; if (t < 84) { if (t % 20 === 1) Som.fx("contagem"); if (t === 2) fx(0, J.cam + V.W / 2, 62, 0, { texto: TX.faixa, cor: "verde", dur: 80 }); return true; } if (t === 84) Som.fx("raio"); this.x += this.d * 5.4; if (t % 8 === 0) { V.tremor = 2; fx(4, this.x, (this.a + this.b) / 2, 2, { dur: 14 }); }
    for (const v of [...J.herois, ...J.inim]) if (!this.ja.has(v.id) && v.vivo && Math.abs(v.x - this.x) < 15 && v.z > this.a && v.z < this.b) { this.ja.add(v.id); if (v.lado === "i") { if (podeVirar(v)) v.nerdifica(); } else if (v.atacavel() && !v.viraNerd()) v.leva(9, "derruba", this.d, null); }
    if (this.x > J.cam - 30 && this.x < J.cam + V.W + 30) return true; if (this.dois) { this.dois = 0; this.d = -this.d; const h = J.herois.find(h => h.vivo), m = (J.sec.z0 + J.z1) / 2; if (h) { const cima = h.z < m; this.a = cima ? J.sec.z0 - 6 : m + 2; this.b = cima ? m - 2 : J.z1 + 6; } this.t = 30; this.ja.clear(); return true; } return false;
  }
  desenhar(cx) { const c = V.c; if (this.t < 84) { c.fillStyle = xadrez(this.t % 16 < 8 ? 5 : 3, "#30e088"); c.fillRect(0, this.a, V.W, this.b - this.a); c.fillStyle = "#b0ffd0"; for (let i = 0; i < 26; i++) { const x = ((i * 20 + this.t * this.d * 3) % 520 + 520) % 520 - 20; c.fillRect(Math.round(x), Math.round(this.a), 9, 1); c.fillRect(Math.round(x), Math.round(this.b), 9, 1); } return; } const x = Math.round(this.x - cx), m = (this.a + this.b) / 2; c.save(); c.globalCompositeOperation = "lighter"; for (const [w, cor] of [[26, "rgba(20,150,80,.35)"], [16, "rgba(80,240,150,.55)"], [6, "rgba(240,255,246,.9)"]]) { c.fillStyle = cor; c.fillRect(x - w / 2, 0, w, m); c.beginPath(); c.ellipse(x, m, w * .9, (this.b - this.a) / 2, 0, 0, 7); c.fill(); } c.restore(); }
}

// ---------------------------------------------------------------- o drone: escolhe uma punk, acende a mira no chão e transforma. Cai com voadora, especial ou qualquer coisa arremessada
class Drone {
  constructor() { this.d = Math.random() < .5 ? 1 : -1; Object.assign(this, { drone: 1, x: this.d > 0 ? J.cam - 30 : J.cam + V.W + 30, z: J.sec.z0 + 20, y: 150, t: 0, mira: 0, alvo: null, feitos: 0 }); J.nD = (J.nD || 0) + 1; if (J.nD < 4) fx(0, J.cam + V.W / 2, 62, 0, { texto: TX.drone, cor: "verde", dur: 130, vy: 0 }); Som.fx("drone"); }
  cai(h) { if (this.caiu) return; this.caiu = 1; this.vy = 1.5; this.vx = (h ? h.dir : 1) * 1.8; Som.fx("metal"); Som.fx("choque"); V.tremor = 4; fx(2, this.x, this.z + 2, this.y, { dur: 10 }); if (h && h.ganha) { h.ganha(1500); pontosEm(1500, this.x, this.z, this.y + 20); h.gauge = Math.min(100, h.gauge + 25); } }
  passo() {
    const t = ++this.t; if (this.zap > 0) this.zap--; if (this.caiu) { if (this.caiu > 1) return ++this.caiu < 80; this.x += this.vx; this.y += this.vy; this.vy -= .22; if (t % 3 === 0) fx(4, this.x, this.z, this.y, { dur: 16 }); if (this.y <= 0) { this.y = 0; this.caiu = 2; Som.fx("explode"); V.tremor = 6; fx(5, this.x, this.z + 1, 14, { dur: 22 }); J.itens.push(new Item(escolha(["refri", "torta", "moeda", "refri"]), lim(this.x, J.cam + 24, J.cam + V.W - 24), lim(this.z + 3, J.sec.z0 + 4, J.z1 - 3), { y: 16, vy: 2.6 })); } return true; }
    if (t % 46 === 0) Som.fx("drone"); for (const h of J.herois) { if (!h.vivo || Math.abs(h.z - this.z) > 30) continue; const dx = Math.abs(h.x - this.x); if ((h.est === "pulo" && h.bateuAr && dx < 50) || (h.est === "ataque" && h.at && h.at.especial && h.at.t > 8 && dx < 84)) { this.cai(h); return true; } } for (const o of J.tiros) if (o.dono.lado === "h" && Math.abs(o.x - this.x) < 26 && Math.abs(o.z - this.z) < 26) { this.cai(o.dono); return true; }
    const fim = t > 1000 || this.feitos >= (OPC.dif > 1 ? 3 : 2) || J.travado || this.descanso > 0; if (this.descanso > 0) this.descanso--; if (!this.alvo || !podeVirar(this.alvo)) { this.mira = 0; this.alvo = fim ? null : escolha(J.inim.filter(podeVirar)) || null; } const a = this.alvo; if (!a) { if (this.descanso > 0 && this.feitos < 2) return true; if (t < 150 && !fim) { this.x += lim(J.cam + V.W / 2 - this.x, -1.6, 1.6); return true; } this.x += this.d * 3; this.y += 1.2; return this.x > J.cam - 60 && this.x < J.cam + V.W + 60; }
    this.y += lim(112 - this.y, -1.2, 1.2); this.x += lim((a.x - this.x) * .1, -3.6, 3.6); this.z += lim((a.z + 1 - this.z) * .1, -1.6, 1.6); if (Math.abs(a.x - this.x) < 15 && Math.abs(a.z + 1 - this.z) < 9) { if (this.mira++ % 16 === 0) Som.fx("menu"); if (this.mira > 46) { this.mira = 0; this.feitos++; this.descanso = 110; this.alvo = null; this.zap = 14; a.nerdifica(); } } return true;
  }
  desenhar(cx) {
    const c = V.c, x = Math.round(this.x - cx), y = this.z - this.y + Math.sin(this.t * .11) * 3; if (this.caiu) { if (this.caiu > 50 && this.caiu % 4 < 2) return; spr("objetos_2", 1, x, y, false, this.caiu > 1 ? null : { giro: this.t * .2, meio: 14 }); return; } const m = this.zap > 0 ? 1 : this.mira / 46; c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = this.zap > 0 ? "rgba(170,255,210,.75)" : `rgba(60,230,140,${.10 + m * .22})`; c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y - 4); c.lineTo(x + 20, this.z); c.lineTo(x - 20, this.z); c.fill(); c.restore(); c.strokeStyle = this.t % 8 < 4 ? "#b0ffd0" : "#28b070"; c.beginPath(); c.ellipse(x, this.z, 24 - 8 * m, 7 - 2 * m, 0, 0, 7); c.stroke(); spr("objetos_2", 0, x, y, this.d < 0);
  }
}

// ---------------------------------------------------------------- Mossfoot: três metros de pelo, musgo e mau humor. Não apanha, não leva wedgie e não usa meião
class Mossfoot {
  // modo: passa (atropela), joga (ajuda contra a chefona) ou cena (chega com o filhote)
  constructor(modo, o) { const d = Math.random() < .5 ? 1 : -1, h = escolha(J.herois.filter(h => h.vivo)) || J.herois[0]; Object.assign(this, { mossfoot: 1, modo, d, t: 0, y: 0, q: 0, z: h ? lim(h.z, J.sec.z0 + 10, J.z1 - 8) : 220, ja: new Set(), aviso: [104, 88, 76, 66][OPC.dif], amigo: !!J.sec.amigo }, o); this.x = this.d > 0 ? J.cam - 120 : J.cam + V.W + 120; if (modo !== "passa") { this.d = 1; this.x = J.cam - 110; this.z = J.z1 - 30; } if (modo === "cena") { this.d = -1; this.x = J.cam + V.W + 110; this.z = J.sec.z0 + 14; } }
  pisada(k) { if (this.t % k === 0) { Som.fx("passada"); V.tremor = Math.max(V.tremor, 3); fx(4, this.x, this.z, 3, { dur: 18 }); } }
  passo() { return this["m_" + this.modo](++this.t); }
  m_passa(t) {
    if (t < this.aviso) { this.x = this.d > 0 ? J.cam - 110 : J.cam + V.W + 110; if (t % 18 === 1) { V.tremor = 4; Som.fx("passada"); } if (t === 2 && !this.amigo) fx(0, J.cam + V.W / 2, 62, 0, { texto: TX.mossfoot, cor: "ouro", dur: 80 }); if (t === this.aviso - 26) Som.fx("rugido"); return true; } this.x += this.d * 5.6; this.q = 5 + ((t >> 3) & 1); this.pisada(9);
    for (const v of [...(this.amigo ? [] : J.herois), ...J.inim]) if (!this.ja.has(v.id) && v.atacavel() && !v.entrando && v.y < 80 && Math.abs(v.x - this.x) < 48 + (v.larg || 0) && Math.abs(v.z - this.z) < 19) { this.ja.add(v.id); v.leva(v.lado === "h" ? 15 : 20, "joga", this.d, v.lado === "i" && this.amigo ? J.herois.find(h => h.vivo) || null : null); Som.fx("pancada"); V.tremor = 9; fx(2, v.x, v.z + 1, 46, { dur: 10 }); }
    return this.d > 0 ? this.x < J.cam + V.W + 130 : this.x > J.cam - 130;
  }
  // chega com uma motoqueira debaixo do braço, ergue e arremessa na chefona
  m_joga(t) {
    const X = J.cam + 92, c = J.inim.find(i => i.chefe && i.hp > 0); if (t === 1) { this.n = escolha(["estrada", "rebite", "brita", "corvina"]); this.folha = this.n; Som.fx("rugido"); } if (!this.la) { this.x += 2.1; this.q = 1 + ((t >> 4) % 3); this.pisada(16); this.q0 = t; if (this.x >= X) { this.la = t; Som.fx("rugido"); falaZ(this, "GRROOOUM!", "lima", { dur: 50 }); this.fy = 170; } return true; }
    const k = t - this.la; if (k < 62) { this.q = 9; this.ergue = 1; if (k === 6) fx(0, this.x + 60, this.z + 4, 186, { texto: P("ME PÕE NO CHÃO!", "PUT ME DOWN!"), cor: "branco", dur: 50, vy: .1 }); return true; } if (k === 62) { this.ergue = 0; this.q = 10; if (c) { const n = 44, y0 = 150 + c.z - this.z, x0 = this.x + 40; J.tiros.push(new Tiro("gente", J.herois.find(h => h.vivo) || J.herois[0], { x: x0, z: c.z, y: y0, vx: (c.x - x0) / n, vy: (40 - y0 + .055 * n * n) / n, dur: 160, base: this.n, folha: this.folha })); } Som.fx("ar2"); Som.fx("foguete"); } if (k < 92) { this.q = 10; return true; } if (k < 150) { this.q = 4; if (k === 96) Som.fx("rugido"); return true; } this.d = -1; this.x -= 2.4; this.q = 1 + ((t >> 4) % 3); this.pisada(16); return this.x > J.cam - 120;
  }
  // depois da última onda do brejo: ruge, reconhece as quatro e fica
  m_cena(t) { const X = J.cam + 348; if (J.moss) { this.d = 1; this.x += 2; this.q = 1 + ((t >> 4) % 3); this.filho = 0; this.pisada(16); return this.x < J.cam + V.W + 130; } if (this.x > X) { this.x -= 2.2; this.q = 1 + ((t >> 4) % 3); this.pisada(16); this.tc = t; return true; } const k = t - this.tc; if (k === 4) { Som.fx("rugido"); V.tremor = 10; } this.q = k < 70 ? 4 : J.fi >= 4 && J.est === "fala" ? 4 : 0; this.filho = k > 60 ? Math.min(1, (k - 60) / 30) : 0; return true; }
  desenhar(cx) {
    const c = V.c, x = Math.round(this.x - cx); if (this.modo === "passa" && this.t < this.aviso) { if (this.t % 12 < 8) { const X = this.d > 0 ? 8 : V.W - 8, y = Math.round(this.z - 40); c.fillStyle = "#ffd23c"; for (let i = 0; i < 16; i++) c.fillRect(X + this.d * (16 - i) - (this.d > 0 ? 0 : 1), y - i, 1, i * 2 + 1); txt("!", X + this.d * 3, y - 7, "verm", 1, "c"); } return; }
    c.fillStyle = xadrez(9, "#05030c"); c.beginPath(); c.ellipse(x, this.z, 48, 8, 0, 0, 7); c.fill(); if (this.filho) { const X = x - 94 + (1 - this.filho) * 60; c.beginPath(); c.ellipse(X, this.z + 4, 17, 4, 0, 0, 7); c.fill(); spr("mossfoot", 11, X, this.z + 5, true); } spr("mossfoot", this.q, x, this.z + 1, this.d < 0); if (this.ergue) spr(this.folha, 9, x + 4, this.z - 146 + Math.sin(this.t * .8) * 2, true);
  }
}

// ---------------------------------------------------------------- a heroína que leva o raio: seis segundos de colete, óculos e golpes de livro. O meião da Dona Opal isola o resto
const MAPA_N = [0, 0, 1, 2, 3, 2, 1, 2, 4, 4, 5, 5, 6, 6, 5, 5, 5, 7, 7, 5, 1, 2, 3, 2, 8, 9, 10, 11, 11, 4, 4, 0];
Object.assign(Heroina.prototype, {
  viraNerd() { if (this.nerdT > 0 || this.recusaN > 0 || !window.ARTE.spr[this.quem + "_n"]) return false; this.soltar(); this.largaArma(); this.at = null; this.y = 0; this.vx = this.vy = 0; this.nerdT = [300, 360, 420, 480][OPC.dif]; this.inv = Math.max(this.inv, 60); this.correndo = false; this.muda("choque"); Som.fx("raio"); Som.fx("puf"); V.flash = 5; V.corFlash = "#a0ffc8"; faisca(this.x, this.z, 50, 6); falaZ(this, escolha(HEROI_NERD), "verde", { dur: 70 }); J.nH = (J.nH || 0) + 1; return true; },
  e_choque() { this.q = 27; if (this.t > 46) this.muda("livre"); },
  desnerda() { this.nerdT = 0; this.recusaN = 540; this.gauge = 100; this.inv = Math.max(this.inv, 40); Som.fx("puf"); faisca(this.x, this.z, 50, 6); if (this.vivo && this.est !== "morta") falaZ(this, TX.voltei, "lima", { dur: 60 }); }
});
{
  const passo = Heroina.prototype.passo; Heroina.prototype.passo = function () { if (this.recusaN > 0) this.recusaN--; if (this.nerdT > 0 && (--this.nerdT <= 0 || !this.vivo)) this.desnerda(); passo.call(this); const n = this.quem + "_n"; if (this.nerdT > 0 && !this.sprN && window.ARTE.spr[n]) this.desenho = Object.assign({}, this.desenho, { folha: n, q: MAPA_N[this.q] || 0 }); };
  const volta = Heroina.prototype.volta; Heroina.prototype.volta = function () { this.nerdT = 0; volta.call(this); };
}
