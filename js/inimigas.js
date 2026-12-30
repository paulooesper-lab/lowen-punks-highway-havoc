// Inimigas (e os poucos inimigos): como andam, atacam, apanham, perdem a bota e reagem aos golpes de desenho animado
"use strict";
let SERIE = 0;
const Q_BASE = { para: [0], anda: [1, 2, 3, 2], dor: 8, voa: 9, chao: 10, levanta: 11, bloqueia: 7, preso: 8 }, PARADA = ["voa", "some", "foguete", "fora"];
class Inimigo extends Lut {
  constructor(tipo, x, z, o) {
    const [base, cor] = tipo.split("_"), D = INIMIGOS[base]; super(folhaDe(base, "", cor) || base, x, z); const nj = J.herois.length > 1 ? 1.25 : 1, hp = Math.round(D.hp * [.8, 1, 1.18, 1.35][OPC.dif] * (D.chefe ? nj : 1) * (D.chefe ? 1 : 1 + J.nf * .034));
    Object.assign(this, { tipo, base, cor: cor || "", D, lado: "i", id: "i" + (++SERIE), alt: D.alt, larg: D.larg || 0, hp, hpMax: hp, chefe: D.chefe, pesado: D.pesado || D.chefe, nome: D.nome || escolha(D.nomes), ret: D.ret, cd: sorte(20, 80), quer: null, meta: null, entrando: true, semBota: false, meia: window.ARTE.spr["socksuit_" + tipo] ? tipo : base, vel: D.vel * [.88, 1, 1.1, 1.2][OPC.dif] }, o); this.refaz();
  }
  // a folha e os quadros de agora, com ou sem bota
  refaz() { this.spr = folhaDe(this.base, this.semBota ? "_m" : "", this.cor) || this.base; this.Q = Object.assign({}, Q_BASE, { bloqueia: this.chefe ? 0 : this.semBota ? 4 : 7 }); }
  quadroGolpe() { const q = super.quadroGolpe(); return this.semBota && !this.chefe && (q === 6 || q === 7) ? 5 : q; }
  agarravel() { return this.vivo && !this.roupa && this.y <= 0 && !this.entrando && ["livre", "dor", "ri", "vergonha"].includes(this.est) && this.inv <= 0 && !(this.chefe && this.recusa > 0) && !this.punks; }
  leva(d, tipo, dir, autor) {
    if (!this.atacavel()) return "nada"; if (this.est === "travada") { fx(3, this.x, this.z + 1, 30, { dur: 9 }); return "bloqueou"; } if (this.roupa) { d *= this.chefe ? 1 : 1.3; if (this.chefe) this.roupaT -= 26; Som.fx("boing"); } if (this.hp > 0 && this.est === "livre" && this.D.bloqueia && this.y <= 0 && !this.semBota && !this.costas(autor) && Math.random() < this.D.bloqueia && autor && !(autor.at && autor.at.especial)) { this.muda("bloqueia"); this.x += dir * 3; return "bloqueou"; }
    if (this.est === "varal") { d *= 1.4; this.balV += dir * .09; } this.hp -= d; this.branco = 3; this.travaVida(); J.mostraVida(this); if (autor && autor.lado === "h") { autor.ganha(Math.round(d) * 10); autor.gauge = Math.min(100, autor.gauge + 1.5); this.quem = autor; } if (this.zonzar()) return "ok"; if (this.est === "varal") { if (this.hp <= 0) { this.y = 26; this.cair(dir, 2.4, 2.5); } return "ok"; }
    if (this.punks && (this.punksHp -= d) <= 0) { this.largaPunks(); this.soltar(); this.at = null; this.durDor = 40; this.muda("dor"); return "ok"; }
    const arm = this.est === "ataque" && this.at && this.at.g.armadura && this.hp > 0, firme = (this.pesado && tipo !== "derruba" && tipo !== "joga" && this.est === "ataque") || !!this.punks || (this.chefe && this.est === "especial" && tipo !== "derruba" && tipo !== "joga"); if ((arm || firme) && this.hp > 0) return "ok"; this.danoSeg = (this.danoSeg || 0) + d;
    if (this.hp <= 0 || tipo === "derruba" || tipo === "joga" || this.y > 0) { this.cair(dir, tipo === "joga" ? 4 : 2.7, this.hp <= 0 ? 4.2 : 3.4); if (this.hp <= 0 && this.ultimoChefe()) J.camera = 50; if (this.chefe) this.recusa = 90; return "ok"; }
    this.soltar(); this.at = null; this.x += dir * (this.pesado ? 1 : 3); this.durDor = tipo === "forte" ? 26 : 19; this.quer = null; this.muda("dor"); return "ok";
  }
  // as botas de ferro seguram metade da vida da Baronesa
  travaVida() { if (this.D.ferro && !this.semBota && this.hp <= this.hpMax * .5) { this.hp = this.hpMax * .5; this.travou = 1; } }
  // a dupla do derby não cai: fica zonza, esperando o golpe final
  zonzar() { if (!this.D.dupla || this.hp > 0 || this.zonzo) return !!this.zonzo; this.hp = 0; this.zonzo = 1; this.soltar(); this.at = this.quer = this.roupa = null; this.y = 0; this.inv = 0; this.muda("zonza"); J.camera = 40; const o = J.inim.find(i => i.base === this.D.dupla); if (o && !o.zonzo) { o.soltar(); o.at = o.quer = o.roupa = null; o.y = 0; o.muda("pasma"); } return true; }
  ultimoChefe() { return this.chefe && !J.inim.some(i => i !== this && i.chefe && i.hp > 0); }
  costas(a) { return a && Math.sign(a.x - this.x) !== this.dir; }
  cair(dir, vx, vy) { super.cair(dir, vx, vy); if (J.sec.comboio && !this.chefe && this.z > J.z1 - 26) this.vz = .95; } // na beira da carroceria, cai na estrada
  premio(autor) { const h = autor && autor.lado === "h" ? autor : J.herois[0]; h.ganha(this.D.pontos); pontosEm(this.D.pontos, lim(this.x, J.cam + 20, J.cam + V.W - 20), this.z, this.y + 60); if (this.item) J.itens.push(new Item(this.item, lim(this.x, J.cam + 30, J.cam + V.W - 30), lim(this.z, J.sec.z0 + 6, J.z1 - 6), { y: 30, vy: 2.6 })); }
  passo() {
    if (this.branco > 0) this.branco--; if (this.tremeX > 0) this.tremeX--; if (this.pausa > 0) { this.pausa--; return; } this.t++; for (const k of ["inv", "cd", "recusa", "recusaW", "recusaM", "roupaT"]) if (this[k] > 0) this[k]--; this.desenho = null;
    if (this.est === "livre") { if (this.zonzo) this.muda(this.presa ? "tonta" : "zonza"); else if (this.travou && !this.semBota) { this.travou = 0; if (this.roupa) { this.roupa = null; this.despe(); } this.muda("travada"); } else if (this.hp <= 0) this.cair(-this.dir, 1.5, 3); else if (this.roupa) this.muda("tonta"); } this["e_" + this.est]();
    if (this.entrando) { if (this.x > J.cam + 22 && this.x < J.cam + V.W - 22 && this.y <= 1) this.entrando = false; } else if (this.vivo && !PARADA.includes(this.est) && !(this.est === "puxada" && this.algoz && this.algoz.wTipo === "arranca") && !(this.est === "especial" && this.espN === "moto")) J.limitar(this, 1);
  }
  alvo() { let m = null, d = 1e9; for (const h of J.herois) if (h.vivo && h.est !== "morta") { const k = Math.abs(h.x - this.x) + Math.abs(h.z - this.z) * 1.5 + (h.inv > 60 ? 200 : 0); if (k < d) { d = k; m = h; } } return m; }
  irPara(x, z, v) { const dx = x - this.x, dz = z - this.z; let a = 0; if (Math.abs(dx) > v) { this.x += Math.sign(dx) * v; a = 1; } if (Math.abs(dz) > v * .6) { this.z += Math.sign(dz) * v * .6; a = 1; } if (a) { this.passoAnda += .1 * v; this.q = this.Q.anda[(this.passoAnda | 0) % this.Q.anda.length]; if (this.D.patins && J.t % 8 === 0) fx(4, this.x, this.z, 2, { dur: 10 }); } else this.q = this.Q.para[(J.t >> 5) % this.Q.para.length]; if (this.punks && !this.desenho) this.q = 6; return !a; }
  meusGolpes() { return (this.D.ferro && this.semBota ? this.D.golpesM : this.D.golpes).filter(g => g.peso && (this.base !== "mallet" || !!g.armada === !!this.punks) && (!g.esp || this.podeEsp(g))); }
  e_livre() {
    this.quedas = 0; this.danoSeg = 0; const h = this.alvo(); if (!h || J.travado) { this.q = this.Q.para[0]; if (J.travado && this.entrando) this.irPara(lim(this.x, J.cam + 80, J.cam + V.W - 80), this.z, this.vel); return; }
    if (this.semBota && !this.chefe && this.buscaBota()) return; if (this.base === "mallet" && !this.punks && !this.entrando && J.t - (this.semP || 0) > 330) { this.comeca(this.D.golpes[0]); return; } if (h.est !== "voa" || !this.quer) this.dir = h.x >= this.x ? 1 : -1; for (const o of J.inim) if (o !== this && o.vivo && o.est === "livre" && Math.abs(o.x - this.x) < 22 && Math.abs(o.z - this.z) < 9) { this.x += this.x >= o.x ? .5 : -.5; this.z += this.z >= o.z ? .35 : -.35; }
    if (!this.quer && this.cd <= 0 && !this.entrando && h.atacavel() && J.vagas(this)) { const L = this.meusGolpes(), dx = Math.abs(h.x - this.x); if (L.length) { let tot = 0; const w = L.map(g => { const p = g.peso * (Math.abs(dx - g.dist) < 60 ? 1.6 : 1); tot += p; return p; }); let r = Math.random() * tot, i = 0; while (r > w[i] && i < L.length - 1) r -= w[i++]; this.quer = L[i]; this.querT = 0; } }
    const lento = this.semBota ? .8 : 1; if (this.quer) { const g = this.quer; this.querT++; if (g.dist > 900) { this.comeca(g); return; } const s = this.x >= h.x ? 1 : -1, lx = lim(h.x + s * g.dist, J.cam + 18, J.cam + V.W - 18), perto = Math.abs(h.x - this.x) <= g.dist + 8 && (g.dist > 90 || Math.abs(h.x - this.x) > 8); this.irPara(perto && !(g.dist > 90) ? this.x : lx, h.z, this.vel * lento * (this.chefe ? 1.15 : 1)); if (Math.abs(h.z - this.z) < 6 && (perto || Math.abs(this.x - lx) < 5)) { this.dir = h.x >= this.x ? 1 : -1; this.comeca(g); } else if (this.querT > 170) { this.quer = null; this.cd = 30; } this.desliza(); return; }
    if (!this.meta || this.metaT-- <= 0) { const s = this.x >= h.x ? 1 : -1; this.metaT = sorte(40, 100); const l = Math.random() < .25 ? -s : s; this.meta = [lim(h.x + l * sorte(70, 140), J.cam + 24, J.cam + V.W - 24), lim(h.z + sorte(-34, 34), J.sec.z0, J.z1)]; } if (this.irPara(this.meta[0], this.meta[1], this.vel * .8 * lento) && this.metaT > 20) this.metaT = 20; this.desliza();
  }
  // de meião no chão encerado: de vez em quando escorrega
  desliza() { if (!this.semBota || this.punks || this.y > 0 || Math.random() > (this.chefe ? .0032 : .0024)) return; falaZ(this, TX.escorrega, "branco", { dur: 40 }); Som.fx("rola"); this.quer = null; this.muda("resvala"); }
  e_resvala() { this.q = this.chefe ? 7 : this.Q.dor; this.x += this.dir * 2.4; if (this.t % 4 === 0) fx(4, this.x - this.dir * 8, this.z, 2, { dur: 10 }); if (this.t > 18) { this.quedas = 0; this.cair(-this.dir, .8, 2.6); } }
  // se a bota dela está no chão, larga tudo e corre para calçar
  buscaBota() { const i = J.itens.find(i => i.tipo === "bota" && i.dona === this.id && !i.pego && i.y < 4); if (!i || Math.abs(i.x - this.x) > 260) return false; if (this.t % 90 === 20) falaZ(this, escolha(DEVOLVE), "verm", { dur: 44 }); this.dir = i.x >= this.x ? 1 : -1; this.irPara(i.x, i.z, this.vel * 1.1); if (Math.abs(i.x - this.x) < 12 && Math.abs(i.z - this.z) < 6) { i.pego = true; J.itens.forEach(o => { if (o.tipo === "bota" && o.dona === this.id) o.pego = true; }); this.muda("calca"); Som.fx("arma"); } return true; }
  e_calca() { this.q = 11; if (this.t % 12 === 6) { this.tremeX = 2; Som.fx("estica"); } if (this.t > 60) { this.semBota = false; this.refaz(); Som.fx("pouso"); falaZ(this, P("AH, AGORA SIM.", "AH, MUCH BETTER."), "branco", { dur: 44 }); this.muda("livre"); this.cd = 30; } }
  podeEsp(g) { if (g.esp === "wedgie") return this.podeW(); if (["apito", "ordem", "reuniao", "chamada", "apitoR"].includes(g.esp)) return J.inim.filter(i => i.vivo && i.hp > 0 && !i.chefe).length + J.extras.filter(e => e.conta).length < 2; if (g.esp === "corrente") { const o = J.inim.find(i => i.base === this.D.dupla); return !!o && o.est === "livre" && o.hp > 0 && !o.roupa && !o.entrando; } if (g.esp === "moto") return !J.extras.some(e => e.moto) && this.hp < this.hpMax * .92; return true; }
  comeca(g) { this.quer = null; this.cd = sorte(50, 120) * [1.35, 1, .78, .6][OPC.dif] * (this.chefe ? .75 : 1); if (g.pula) { this.vy = 5.2; this.vx = this.dir * 2.7; this.y = .1; this.bateuAr = false; Som.fx("pulo"); this.muda("pulo"); return; } if (g.esp) { this.espN = g.esp; this.muda("especial"); return; } this.golpe(g, { alc: 1 }); this.at.mult = this.semBota && !this.chefe ? .8 : 1; if (g.ofusca) this.at.usou = v => { if (v.est === "dor") { v.durDor = 44; falaZ(v, TX.ofusca, "ouro", { dur: 40 }); } }; }
  e_ataque() { const g = this.at.g, a = this.at; if (g.pulo) { if (this.y > 0 || this.vy > 0) { this.y += this.vy; this.vy -= GRAV * .8; if (this.y <= 0) { this.y = 0; this.vy = 0; } } } if (!this.rodaGolpe()) return; if (g.gira) this.desenho = { vira: (a.t >> 2) & 1 }; if (g.mov && this.chefe && a.t > g.mov[1] && a.t < g.mov[2] && (this.x < J.cam + 20 || this.x > J.cam + V.W - 20)) a.t = Math.max(a.t, g.mov[2]); }
  e_pulo() { this.q = this.semBota ? 5 : 6; this.x += this.vx; this.y += this.vy; this.vy -= GRAV; if (this.vy < 1 && !this.bateuAr) { const h = { x0: 0, x1: 48, y0: 0, y1: 60, dano: 10, tipo: "derruba", z: 11 }; for (const v of J.alvos(this)) if (this.pega(v, h)) { this.bateuAr = true; this.bate(v, h, { mult: 1 }); break; } } if (this.y <= 0) { this.y = 0; this.vy = this.vx = 0; Som.fx("pouso"); this.muda("livre"); } }
  e_especial() { Especiais[this.espN](this, this.t); }
  e_bloqueia() { this.q = this.Q.bloqueia; if (this.t > 20) { this.muda("livre"); this.cd = Math.min(this.cd, 10); } }
  e_preso() { this.q = this.Q.preso; if (!this.preso) this.muda("livre"); }
  e_dor() { this.q = this.Q.dor; if (this.t > (this.durDor || 16)) { this.muda("livre"); if (this.chefe && this.danoSeg > 34) { this.inv = 30; this.recusa = 80; this.danoSeg = 0; this.cd = 0; } } }
  e_voa() {
    this.q = this.Q.voa; const A = this.arremessado; if (A) for (const v of J.inim) if (!A.ja.has(v.id) && v.atacavel() && !v.entrando && Math.abs(v.x - this.x) < 28 && Math.abs(v.z - this.z) < (A.forte ? 20 : 13) && this.y < 70) { A.ja.add(v.id); v.leva(A.forte ? 14 : 10, "derruba", Math.sign(this.vx) || 1, A.por); Som.fx("pancada"); fx(2, v.x, v.z + 1, 40, { dur: 9 }); }
    this.fisicaVoo(); if (this.est === "voa") { this.x = lim(this.x, J.cam + 6, J.cam + V.W - 6); if (A && A.forte && (this.x <= J.cam + 7 || this.x >= J.cam + V.W - 7) && Math.abs(this.vx) > 4) { this.vx *= -.35; V.tremor = 6; Som.fx("pancada"); } this.z = lim(this.z, J.sec.z0, J.sec.comboio && !this.chefe ? 999 : J.z1); }
  }
  e_chao() {
    this.q = this.Q.chao; if (this.hp <= 0) { if (this.t === 1) { this.premio(this.quem); if (this.chefe) J.chefeCaiu(this); } if (this.chefe) { if (this.t === 60) { this.sprN = this.roupa = null; this.refaz(); } this.q = this.t > 60 ? 11 : this.Q.chao; return; } if (this.t > 34) { this.vivo = false; if (this.t === 35) fx(11, this.x, this.z + 1, 10, { dur: 26, vy: .5 }); if (this.t > 70) this.fora = true; } return; }
    if (this.t > (this.chefe ? 22 : 38)) this.muda("levanta");
  }
  e_levanta() { this.q = this.Q.levanta; this.inv = 12; if (this.t > 18) { this.quedas = 0; if (this.chefe) { this.inv = 26; this.recusa = Math.max(this.recusa || 0, 50); this.cd = Math.min(this.cd, 8); } else this.cd = Math.max(this.cd, 20); this.muda("livre"); } }
  e_cai() { this.q = 11; this.y += this.vy; this.vy -= .3; if (this.y <= 0) { this.y = 0; this.vy = 0; fx(5, this.x, this.z + 1, 8, { dur: 20 }); V.tremor = 4; Som.fx("queda"); this.muda("levanta"); } }
  e_some() { this.fora = true; }
  e_fora() { this.q = 0; this.inv = 5; }

  // ---------------------------------------------------------------- depois do wedgie
  podeW() { const h = this.alvo(); return J.wT <= 0 && !!h && !h.roupa && h.y <= 0 && h.inv <= 0 && !!folhaZ(this) && !!folhaZ(h) && ["livre", "ataque", "segura", "pega", "tenta", "dor"].includes(h.est) && !(h.at && h.at.especial); }
  e_tonta() {
    const meia = this.roupa === "meia"; if (this.presa) { this.inv = 3; if (J.travado) { this.quadroFinal(); return; } } else if (J.travado) { this.y = 0; this.q = this.Q.para[0]; return; } if (this.roupaT <= 0 && !this.presa) { this.y = 0; this.muda("tira"); Som.fx("estica"); return; }
    if (!this.rumo || --this.rumoT <= 0) { this.y = 0; this.rumoT = sorte(50, 105); this.rumo = [Math.random() < .5 ? -1 : 1, sorte(-.45, .45)]; this.gesto = meia && Math.random() < .55 ? escolha([7, 8, 9, 11]) : null; }
    this.dir = this.rumo[0]; if (this.gesto != null) { this.q = this.gesto; this.y = this.gesto === 8 ? Math.abs(Math.sin(this.rumoT * .16)) * 11 : 0; if (this.gesto === 8) this.x += this.dir * .5; if (this.gesto === 9 && Math.floor(this.rumoT) === 20) { Som.fx("boing"); this.tremeX = 5; } return; }
    const v = this.vel * (meia ? .55 : .7); this.x += this.dir * v; this.z += this.rumo[1] * v; this.passoAnda += .085; this.q = this.Q.anda[(this.passoAnda | 0) % this.Q.anda.length]; if (this.x < J.cam + 24 || this.x > J.cam + V.W - 24) { this.rumo[0] = this.x < J.cam + 100 ? 1 : -1; this.x += this.rumo[0] * 3; }
    if (meia && !this.presa && Math.random() < .005) { falaZ(this, TX.escorrega, "branco", { dur: 40 }); Som.fx("rola"); this.leva(2, "derruba", -this.dir, this.autorZ); return; } this.tromba();
  }
  e_tira() {
    const meia = this.roupa === "meia"; this.y = 0; if (this.chefe) this.inv = 4; this.q = meia ? (this.t < 32 ? 9 : 7) : this.Q.tira; if (this.t % 4 === 0) this.tremeX = 2; if (this.t < 46) return; Som.fx("estala"); falaZ(this, escolha(meia ? ALIVIO : BRAVA), "verm"); if (meia) { fx(5, this.x, this.z + 2, 50, { folha: "meias_" + this.meia, dur: 26, cresce: .02 }); Som.fx("quebra"); } else fx(3, this.x - this.dir * 10, this.z + 1, 92, { folha: "meias_branco", dur: 20, esc: .35, vy: 1 });
    this.roupa = null; this.recusaW = this.chefe ? 420 : 260; this.recusaM = this.chefe ? 540 : 0; this.cd = this.chefe ? 6 : 40; if (this.chefe) { this.inv = 30; this.recusa = 80; } this.muda("livre");
  }
  // foguete: sobe, some, a sombra procura outra inimiga e ela cai em cima
  e_foguete() {
    const t = this.t; this.q = qCapuz(this).pux; this.inv = 9; if (t < 34) { this.y += 4 + t * .5; this.desenho = { giro: Math.sin(t * .7) * .12, meio: 50 }; if (t % 3 === 0) fx(4, this.x + sorte(-5, 5), this.z, this.y - 8, { dur: 20 }); return; }
    if (t === 34) { let m = null, d = 1e9; for (const o of J.inim) if (o !== this && o.vivo && o.hp > 0 && !o.entrando && !["foguete", "fora"].includes(o.est)) { const k = Math.abs(o.x - this.x); if (k < d) { d = k; m = o; } } this.alvoF = m; Som.fx("estica"); } const o = this.alvoF; if (t < 92) { this.y = 400; if (o && o.vivo && t < 84) { this.x += (o.x - this.x) * .2; this.z += (o.z + 1 - this.z) * .2; } this.x = lim(this.x, J.cam + 20, J.cam + V.W - 20); return; }
    this.q = qCapuz(this).voa; this.desenho = { giro: Math.PI * .5, meio: 30 }; this.y = Math.max(0, 210 - (t - 92) * 15); if (this.y > 0) return; Som.fx("grave"); Som.fx("queda"); V.tremor = 11; fx(14, this.x, this.z + 1, 0, { dur: 26, cresce: .08 }); fx(11, this.x, this.z + 2, 40, { dur: 40 }); const h = this.autorZ; for (const v of J.inim) if (v !== this && v.atacavel() && !v.entrando && Math.abs(v.x - this.x) < 52 && Math.abs(v.z - this.z) < 22) { v.leva(17 * h.H.dano, "derruba", Math.sign(v.x - this.x) || 1, h); fx(2, v.x, v.z + 1, 40, { dur: 9 }); }
    this.hp -= 14 * h.H.dano; this.travaVida(); J.mostraVida(this); this.inv = 0; this.desenho = null; if (this.zonzar()) return; this.veste("capuz", 160); this.quem = h; this.quedas = 1; this.muda("chao");
  }
  // pião: roda pela tela, quica nas bordas e varre quem estiver no caminho
  e_piao() {
    const t = this.t; this.inv = 9; this.q = qCapuz(this).pux; this.dir = (t >> 2) & 1 ? 1 : -1; this.x += this.rodaD * 3.5; this.z = lim(this.z + Math.sin(t * .09) * .9, J.sec.z0, J.z1); this.y = 2; if (t % 5 === 0) fx(4, this.x, this.z, 3, { dur: 14 }); if (t % 12 === 0) Som.fx("ar"); if (this.x < J.cam + 18 || this.x > J.cam + V.W - 18) { this.rodaD = this.x < J.cam + 40 ? 1 : -1; this.x += this.rodaD * 6; Som.fx("boing"); V.tremor = 3; this.jaP = new Set([this.id]); }
    for (const v of J.inim) if (!this.jaP.has(v.id) && v.atacavel() && !v.entrando && Math.abs(v.x - this.x) < 26 && Math.abs(v.z - this.z) < 14) { this.jaP.add(v.id); v.leva(11, "derruba", this.rodaD, this.autorZ); Som.fx("pancada"); fx(2, v.x, v.z + 1, 40, { dur: 9 }); } if (t < this.rodaT) return; this.y = 0; this.inv = 0; fx(11, this.x, this.z + 2, 98, { dur: 50 }); if (this.zonzar()) return; this.veste("capuz", this.chefe ? 100 : 190); this.muda("livre");
  }
  // varal: pendurada no gancho, balança e vira saco de pancada
  e_varal() {
    this.q = qCapuz(this).pux; this.balV += -this.balanco * .008; this.balV *= .994; this.balanco = lim(this.balanco + this.balV, -.7, .7); this.y = 26; this.desenho = { giro: this.balanco, meio: ALTURA_GANCHO - 26 }; if (this.t % 90 === 66) falaZ(this, P("ME DESCE DAQUI!", "GET ME DOWN!"), "branco", { dur: 44 }); if (this.t % 48 === 0) Som.fx("corrente");
    if (--this.varalT <= 0) { this.desenho = null; Som.fx("estala"); this.cair(this.dir, 1, 1.5); this.quem = this.autorZ; }
  }
  desenhaVaral(cx) { // o gancho, a corrente e o tecido esticado
    const c = V.c, x = Math.round(this.x - cx), topo = this.z - ALTURA_GANCHO, L = ALTURA_GANCHO - 26 - 47, s = Math.sin(this.balanco), k = Math.cos(this.balanco); for (let y = 0; y < topo - 14; y += 5) { c.fillStyle = y % 10 ? "#8a8698" : "#c8c4d4"; c.fillRect(x - 1, y, 3, 4); c.fillStyle = "#2a2634"; c.fillRect(x, y + 1, 1, 2); } spr("itens", 14, x, topo + 4); tiraBranca(x - s * L - this.dir * 9 * k, topo + k * L, x, topo + 1, Math.sin(this.t * .4) * 1.2);
  }

  // ---------------------------------------------------------------- socksuit
  engole(por) { if (this.est === "travada") { falaZ(this, TX.arranque, "ouro", { dur: 44 }); return; } this.soltar(); if (this.largaPunks) this.largaPunks(); this.at = this.quer = this.roupa = null; Object.assign(this, { autorZ: por, y: 0, vx: 0, vy: 0, inv: 60 }); this.muda("engolida"); Som.fx("engole"); if (por) por.pausa = 3; }
  e_engolida() {
    this.q = this.Q.dor; if (this.t % 9 === 0) Som.fx("boing"); if (this.t < 46) return; const h = this.autorZ; J.nS = (J.nS || 0) + 1; fx(3, this.x, this.z + 2, 50, { folha: "meias_" + this.meia, dur: 26, cresce: .015 }); Som.fx("puf"); Som.fx("estala"); V.tremor = 4; falaZ(this, TX.socksuit, "ouro", { dur: 64 }); if (h) h.ganha(1500); this.inv = 0; J.poeAlbum(this.meia); if (this.zonzo) { this.prende("meia"); return; } this.hp -= 20 * (h ? h.H.dano : 1); this.travaVida(); J.mostraVida(this); if (this.zonzar()) return; this.quem = h; this.veste("meia", this.chefe ? 210 : 460); this.muda("livre"); if (this.hp <= 0) this.leva(5, "derruba", this.dir, h);
  }
  desenhaEngolida(cx) { const t = this.t, x = this.x - cx, f = Math.min(1, t / 9), b = t > 9 ? Math.sin(t * .9) * .1 : 0; if (t < 9) Lut.prototype.desenhar.call(this, cx); spr("meias_" + this.meia, 2, x + b * 26, this.z - 53 - (1 - f) * 74, this.dir < 0, { giro: b, meio: 0, esc: .75 + f * .25 + Math.abs(b) * .5 }); }

  // ---------------------------------------------------------------- botas
  e_descalca() { const a = this.algoz; if (!a || a.est !== "puxabota") { this.algoz = null; this.muda("livre"); return; } const t = this.t; this.q = t < 8 ? this.Q.voa : this.Q.chao; this.y = t < 8 ? 8 - t : 0; if (t === 16) falaZ(this, TX.minhaBota, "verm", { dur: 40 }); }
  perdeBota(h) { this.semBota = true; this.algoz = null; this.y = 0; this.inv = 10; J.poeAlbum(this.meia); if (this.roupa === "capuz") this.Q = qCapuz(this); else this.refaz(); if (this.hp <= 0) { this.quem = h; this.quedas = 1; this.muda("chao"); return; } this.muda("vergonha"); J.riem(this); if (this.D.ferro) J.patinhos(this); }
  e_vergonha() { if (this.roupa) { this.muda("livre"); return; } this.q = this.t < 10 ? this.Q.chao : 11; if (this.t === 22 && !this.D.ferro) falaZ(this, escolha(VERGONHA), "rosa", { dur: 54 }); if (this.t > 84 && !J.travado) { this.muda("levanta"); this.recusaW = 40; } }
  e_ri() { const w = !this.D.nerd && !temBota(this) && folhaZ(this); this.q = this.D.nerd ? 7 : 0; if (w) this.desenho = { folha: w, q: 10 }; this.y = Math.abs(Math.sin(this.t * .4)) * 2; if (this.t === 6) falaZ(this, escolha(RISOS), "branco", { dur: 44 }); if (this.t > 56) { this.y = 0; this.muda("livre"); this.cd = Math.max(this.cd, 20); } }

  desenhar(cx) {
    if (this.est === "fora" || this.y > 330) { if (this.est === "foguete" && this.t > 40) this.marca(cx); return; } if (this.est === "foguete" && this.t > 40) this.marca(cx); if (this.est === "chao" && this.hp <= 0 && !this.chefe && this.t > 34 && this.t % 4 < 2) return; if (this.est === "engolida") { this.desenhaEngolida(cx); return; } if (this.est === "varal") this.desenhaVaral(cx); if (this.punks) this.desenhaPunks(cx, 0); super.desenhar(cx); if (this.punks) this.desenhaPunks(cx, 1);
  }
  marca(cx) { const c = V.c, x = Math.round(this.x - cx), f = Math.min(1, (this.t - 40) / 46); c.strokeStyle = this.t % 8 < 4 ? "#ff4050" : "#ffd23c"; c.beginPath(); c.ellipse(x, this.z, 10 + 16 * f, 3 + 4 * f, 0, 0, 7); c.stroke(); c.fillStyle = xadrez(4 + 6 * f, "#05030c"); c.beginPath(); c.ellipse(x, this.z, 8 + 14 * f, 2 + 4 * f, 0, 0, 7); c.fill(); }
  desenhaSombra(cx, w) { if (this.est === "fora" || this.est === "foguete") return; super.desenhaSombra(cx, w); }
}

// uma punk que saiu correndo de vergonha (depois que a Mama Marreta larga)
class Fujona {
  constructor(nome, x, z, o) { const [b, c] = nome.split("_"); Object.assign(this, { base: b, x, z, y: 0, t: 0, dir: x < J.cam + V.W / 2 ? -1 : 1, folha: folhaDe(b, "_mb", "") || folhaDe(b, "_m", c) || b }, o); }
  passo() { const t = ++this.t; if (t === 12) falaZ(this, escolha(VERGONHA), "rosa", { dur: 56 }); if (t > 64) { this.x += this.dir * 3; if (t === 65) Som.fx("rola"); if (t % 12 === 0) fx(4, this.x - this.dir * 10, this.z, 3, { dur: 12 }); this.y = Math.abs(Math.sin(t * .35)) * 4; } return this.x > J.cam - 60 && this.x < J.cam + V.W + 60; }
  desenhar(cx) { const t = this.t; V.c.fillStyle = xadrez(8, "#05030c"); V.c.beginPath(); V.c.ellipse(Math.round(this.x - cx), Math.round(this.z), 20, 4, 0, 0, 7); V.c.fill(); spr(this.folha, t < 10 ? 10 : t < 60 ? 11 : [1, 2, 3, 2][(t >> 2) % 4], this.x - cx, this.z - this.y, this.dir < 0); }
}

// moto que atravessa a tela. Perto dela, F arranca a motoqueira; voadora ou golpe forte derruba
class Moto {
  constructor(d, z, o) { Object.assign(this, { moto: 1, d, z, y: 0, t: 0, vel: 6.6, aviso: 54, x: d > 0 ? J.cam - 90 : J.cam + V.W + 90, tipo: "estrada", ja: new Set(), piloto: true }, o); }
  get q() { return !this.piloto ? this.caiu ? 5 : 4 : this.dona ? (this.t % 60 < 30 ? 0 : 1) : 2; }
  passo() {
    const t = ++this.t; if (this.amiga) this.mira(); if (t < this.aviso) { this.x = this.d > 0 ? J.cam - 90 : J.cam + V.W + 90; if (t === 1) Som.fx("motor"); if (t % 14 === 1) Som.fx("contagem"); return true; } if (t === this.aviso) Som.fx("motor"); if (this.caiu) { this.vel *= .94; this.caiu++; } this.x += this.d * this.vel; if (t % 4 === 0) fx(4, this.x - this.d * 52, this.z, 5, { dur: 14 });
    if (this.desce && this.piloto && (this.d > 0 ? this.x > J.cam + 120 : this.x < J.cam + V.W - 120)) { this.salta(); return true; }
    if (this.piloto && !this.amiga) for (const h of J.herois) { if (!h.vivo || Math.abs(h.x - this.x) > 58 || Math.abs(h.z - this.z) > 17) continue; const g = h.at && h.at.g.hit[0]; if ((h.est === "pulo" && h.bateuAr) || (h.est === "ataque" && g && (g.tipo === "derruba" || h.at.especial))) { this.derruba(h); return true; } }
    for (const v of [...(this.amiga ? [] : J.herois), ...(this.piloto && !this.amiga ? [] : J.inim)]) if (!this.ja.has(v.id) && v.atacavel() && !v.entrando && v !== this.quemCaiu && v.y < 40 && Math.abs(v.x - this.x) < 44 && Math.abs(v.z - this.z) < 10) { this.ja.add(v.id); v.leva(!v.chefe ? 14 : this.amiga ? lim(v.hp - 1, 0, 36) : 12, "derruba", this.d, this.autor || null); Som.fx("pancada"); V.tremor = 5; fx(2, v.x, v.z + 1, 40, { dur: 9 }); if (!this.piloto) { this.caiu = 1; Som.fx("metal"); } }
    const fim = this.caiu > 60 || (this.d > 0 ? this.x > J.cam + V.W + 100 : this.x < J.cam - 100); if (fim && this.piloto && this.dona) this.volta(); return !fim;
  }
  // só as amigas: no aviso a faixa acompanha a chefona, e a moto só sai com ela de pé. No caminho a motoqueira ainda vira um pouco o guidão, senão a chefona sai da faixa andando. O dano nunca tira o último ponto: o golpe final é da lutadora
  mira() {
    const c = J.inim.find(i => i.chefe && i.hp > 0); if (!c) return; const z = lim(c.z, J.sec.z0 + 8, J.z1 - 4); if (this.t > this.aviso) { if ((c.x - this.x) * this.d > 0 && !this.ja.has(c.id)) this.z += lim(z - this.z, -.9, .9); return; } this.z = z; if (this.t === this.aviso - 1 && !c.atacavel() && (this.segura = (this.segura || 0) + 1) < 240) this.t--;
  }
  // a chefona desce da moto fora da tela e volta andando (ou passa de novo)
  volta() { const e = this.dona; if (this.passadas > 1) { const h = e.alvo(); J.extras.push(new Moto(-this.d, h ? h.z : this.z, { dona: e, passadas: this.passadas - 1, aviso: 40 })); return; } Object.assign(e, { x: this.d > 0 ? J.cam + V.W + 30 : J.cam - 30, z: this.z, dir: -this.d, y: 0, inv: 0, entrando: true, cd: 60 }); e.muda("livre"); }
  nasceu() { const e = this.dona || J.novaInimiga(this.tipo, this.x, this.z, this.item); Object.assign(e, { x: this.x, z: this.z, dir: this.d, entrando: false, inv: 0, y: 20 }); this.piloto = false; this.conta = false; this.quemCaiu = e; this.vel = 7.5; return e; }
  salta() { const e = this.nasceu(); e.vy = 3.6; e.vx = -this.d * .8; e.bateuAr = true; e.muda("pulo"); Som.fx("freio"); }
  derruba(h) { const e = this.nasceu(); this.autor = h; h.ganha(500); e.leva(18 * h.H.dano, "derruba", h.x < this.x ? 1 : -1, h); fx(2, e.x, e.z + 1, 60, { dur: 10 }); Som.fx("pancada"); V.tremor = 6; h.pausa = 5; }
  arranca(h) { const e = this.nasceu(); this.autor = h; h.y = 0; e.y = 0; h.x = lim(this.x - this.d * 30, J.cam + 16, J.cam + V.W - 16); h.z = this.z - .6; h.comecaWedgie(e, "arranca"); h.dir = e.dir = this.d; h.t = 29; e.y = 26; Som.fx("estica"); }
  desenhar(cx) {
    const x = this.x - cx, c = V.c; if (this.t < this.aviso) { if (this.t % 12 < 8) { const X = this.d > 0 ? 8 : V.W - 8, y = Math.round(this.z - 30); c.fillStyle = "#ffd23c"; for (let i = 0; i < 12; i++) c.fillRect(X + this.d * (12 - i) - (this.d > 0 ? 0 : 1), y - i, 1, i * 2 + 1); c.fillStyle = this.amiga ? "#58d048" : "#ff4050"; c.fillRect(X - 3, y - 16, 5, 10); c.fillRect(X - 3, y - 4, 5, 4); } return; }
    c.fillStyle = xadrez(9, "#05030c"); c.fillRect(Math.round(x) - 52, this.z - 2, 104, 5); const pe = this.t & 1; spr("motos", this.q, x, this.z + 2 - pe, this.d < 0); if (this.piloto) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(255,230,150,.16)"; c.beginPath(); c.moveTo(x + this.d * 50, this.z - 34); c.lineTo(x + this.d * 170, this.z - 54); c.lineTo(x + this.d * 170, this.z + 4); c.fill(); c.restore(); }
  }
}
