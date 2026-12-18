/* ---------- hero actions ---------- */
async function doLimit(h) {
  banner(LB[h.key].name);
  flash('#ee7ad6', 260);
  await castPose(h, '#ee7ad6', 380);
  switch (h.key) {
    case 'fighter': {
      const sx = h.x;
      await tween(320, p => {
        h.dx = -(sx - 118) * p;
        h.dy = -Math.sin(p * Math.PI) * 46;
      });
      for (const o of [
        [-6, -6],
        [0, 0],
        [6, 6],
      ])
        slashFx(DX + o[0], DY + o[1], '#ffd34a');
      flash('#ffffff', 220);
      shake();
      strike(h, 5, true);
      for (let k = 0; k < 40; k++)
        part(DX, DY + 20, {
          vx: rnd(-90, 90),
          vy: rnd(-90, -10),
          g: 160,
          life: rnd(0.4, 0.8),
          c: pick(['#ffd34a', '#ffffff', '#c9a074']),
          s: 2,
        });
      await sleep(380);
      await tween(260, p => {
        h.dx = -(sx - 118) * (1 - p);
      });
      h.dy = 0;
      break;
    }
    case 'thief': {
      await stepIn(h, 40);
      for (let k = 0; k < 6; k++) {
        slashFx(DX + rnd(-16, 16), DY + rnd(-16, 12), pick(['#ffffff', '#d9b8ff', '#ee7ad6']));
        strike(h, 1.1, true);
        h.dx = -40 + rnd(-6, 6);
        await sleep(130);
      }
      if (S.dragon.steals > 0 && !S.dragon.dead) trySteal(h, 1);
      await sleep(300);
      h.dx = -40;
      await stepOut(h, 40);
      break;
    }
    case 'white': {
      await addFx(900, (c, p) => {
        c.globalAlpha = Math.sin(p * Math.PI) * 0.5;
        c.fillStyle = '#fff8d8';
        for (const x of S.heroes) c.fillRect(Math.round(x.x - 5), 0, 10, x.y);
        c.globalAlpha = 1;
        if (Math.random() < 0.6) part(rnd(185, 235), rnd(0, 30), { vy: rnd(30, 60), life: 1, c: '#fff8d8' });
      });
      for (const x of S.heroes) {
        if (x.ko) revive(x, 0.5);
        else heal(x, x.maxhp - x.hp);
        x.protect = 30;
        protectFx(x);
      }
      say('Light pours over the party.');
      await sleep(400);
      break;
    }
    case 'black': {
      await addFx(1000, (c, p) => {
        for (let k = 0; k < 4; k++) {
          const r = p * 60 - k * 10;
          if (r <= 0) continue;
          c.strokeStyle = ['#ffffff', '#bfefff', '#b48cff', '#ee7ad6'][k];
          c.globalAlpha = Math.max(0, 1 - p * 0.9);
          c.beginPath();
          c.arc(DX, DY, r, 0, 7);
          c.stroke();
        }
        c.globalAlpha = Math.sin(p * Math.PI) * 0.5;
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(DX, DY, 4 + p * 18, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      });
      flash('#ffffff', 400);
      shake();
      hitDragon(h.mag * 45 * rnd(0.95, 1.05), null);
      for (let k = 0; k < 50; k++)
        part(DX, DY, {
          vx: rnd(-120, 120),
          vy: rnd(-120, 120),
          life: rnd(0.3, 0.8),
          c: pick(['#ffffff', '#b48cff', '#bfefff']),
        });
      await sleep(400);
      break;
    }
    case 'summoner': {
      await summonIntro('#3f86d0');
      banner('Thalassa · Abyssal Wave');
      shake();
      await addFx(1400, (c, p) => {
        const lvl = H - Math.sin(p * Math.PI) * 110;
        c.fillStyle = 'rgba(20,70,150,.7)';
        c.fillRect(0, lvl, 170, H - lvl);
        c.fillStyle = 'rgba(140,200,255,.8)';
        for (let x = 0; x < 170; x += 3) c.fillRect(x, Math.round(lvl + Math.sin(x * 0.15 + p * 18) * 2), 2, 1);
        c.strokeStyle = '#2f6fb8';
        c.lineWidth = 5;
        c.beginPath();
        for (let x = -20; x <= 190; x += 6) {
          const y = lvl - 10 + Math.sin(x * 0.06 + p * 9) * 14;
          x === -20 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
        c.lineWidth = 1;
        if (Math.random() < 0.8)
          part(rnd(0, 170), lvl, { vx: rnd(-20, 20), vy: rnd(-50, -10), life: 0.4, c: '#dff3ff' });
      });
      hitAll(h.mag * 30, 'water');
      await sleep(400);
      break;
    }
  }
}
async function doHero(h, kind, id, tg) {
  if (kind === 'confused') return confusedAct(h);
  if (kind === 'limit') {
    if (h.limit < 100) return;
    h.limit = 0;
    return doLimit(h);
  }
  if (kind === 'row') {
    const to = h.row === 'front' ? 'back' : 'front';
    h.row = to;
    const x0 = h.x,
      x1 = homeX(h);
    await tween(260, p => (h.x = x0 + (x1 - x0) * p));
    pop(h.x, h.y - 12, to === 'back' ? 'Back row' : 'Front row', 'lbl');
    await sleep(150);
    return;
  }
  if (kind === 'throw') {
    await throwDagger(h, id);
    return;
  }
  if (kind === 'fight' && isArcher(h)) {
    await shootArrow(h);
    return;
  }
  if (kind === 'fight') {
    await stepIn(h);
    slashFx(DX + 4, DY, '#ffffff');
    await sleep(110);
    strike(h, 1);
    await sleep(120);
    await stepOut(h);
    return;
  }
  if (kind === 'defend') {
    h.defend = true;
    pop(h.x, h.y - 12, 'Defend', 'lbl');
    await sleep(200);
    return;
  }
  if (kind === 'run') {
    if (S.foes[0].kind === 'wyrm' || S.foes.some(f => MON[f.kind] && MON[f.kind].boss)) {
      say("There's no escape from this fight!");
      await sleep(300);
      return;
    }
    if (Math.random() < 0.75) {
      say('The party turns and runs!');
      await Promise.all(alive().map(x => tween(420, p => (x.dx = 70 * p))));
      S.escaped = true;
    } else {
      pop(h.x, h.y - 12, 'Blocked', 'lbl');
      say("Couldn't escape!");
      await sleep(300);
    }
    return;
  }
  if (kind === 'item') {
    const it = ITEMS[id];
    if (!S.items[id]) {
      say(`No ${it.name}s left.`);
      return;
    }
    if (!validTarget(it.t, tg)) {
      say(`${it.name} would do nothing for ${tg.name} now.`);
      return;
    }
    S.items[id]--;
    banner(it.name);
    await castPose(h, '#fff2b0', 260);
    if (id === 'potion') {
      healFx(tg);
      heal(tg, 500);
    }
    if (id === 'hipotion') {
      healFx(tg);
      heal(tg, 1500);
    }
    if (id === 'ether') {
      healFx(tg);
      tg.mp = Math.min(tg.maxmp, tg.mp + 60);
      pop(tg.x, tg.y - 12, '+60 MP', 'mpp');
    }
    if (id === 'feather') {
      healFx(tg);
      revive(tg, 0.3);
    }
    if (id === 'elixir') {
      healFx(tg);
      heal(tg, tg.maxhp);
      tg.mp = tg.maxmp;
    }
    if (id === 'antidote') {
      healFx(tg);
      cureStatus(tg, 'poison');
    }
    if (id === 'goldneedle') {
      healFx(tg);
      cureStatus(tg, 'stone');
    }
    if (id === 'remedy') {
      healFx(tg);
      cureStatus(tg);
    }
    if (id === 'xpotion') {
      healFx(tg);
      heal(tg, tg.maxhp);
    }
    if (id === 'hiether') {
      healFx(tg);
      tg.mp = Math.min(tg.maxmp, tg.mp + 200);
      pop(tg.x, tg.y - 12, '+200 MP', 'mpp');
    }
    if (id === 'megalixir') {
      for (const x of S.heroes)
        if (!x.ko) {
          healFx(x);
          heal(x, x.maxhp);
          x.mp = x.maxmp;
        }
    }
    await sleep(500);
    return;
  }
  const sk = SK[id];
  if ((sk.t === 'ally' || sk.t === 'ko' || sk.t === 'status') && !validTarget(sk.t, tg)) {
    say(`${sk.name} has no effect on ${tg.name} now.`);
    return;
  }
  if (h.mp < sk.mp) {
    say(`${h.name} doesn't have enough MP.`);
    return;
  }
  h.mp -= mpCost(h, sk);
  banner(sk.name);
  switch (id) {
    case 'rage': {
      const cost = Math.min(h.hp - 1, Math.round(h.maxhp * 0.1));
      h.hp -= cost;
      await stepIn(h, 22);
      slashFx(DX + 4, DY, '#ffd34a');
      await sleep(60);
      slashFx(DX - 2, DY + 6, '#ff8a4a');
      shake();
      strike(h, 2.2);
      await sleep(200);
      await stepOut(h, 22);
      break;
    }
    case 'guard': {
      h.guard = true;
      pop(h.x, h.y - 12, 'Guard', 'lbl');
      say(`${h.name} stands ready to shield the party.`);
      await sleep(300);
      break;
    }
    case 'steal': {
      await stepIn(h, 18);
      await sleep(120);
      trySteal(h, 0.72);
      await sleep(300);
      await stepOut(h, 18);
      break;
    }
    case 'mug': {
      await stepIn(h, 18);
      slashFx(DX + 4, DY, '#ffffff');
      await sleep(100);
      strike(h, 1);
      if (S.dragon.steals > 0) trySteal(h, 0.45);
      await sleep(250);
      await stepOut(h, 18);
      break;
    }
    case 'cure': {
      await castPose(h, '#9df29a');
      healFx(tg);
      heal(tg, h.mag * 15 * rnd(0.95, 1.05));
      await sleep(450);
      break;
    }
    case 'cureall': {
      await castPose(h, '#9df29a');
      for (const a of alive()) {
        healFx(a);
        heal(a, h.mag * 9 * rnd(0.95, 1.05));
      }
      await sleep(500);
      break;
    }
    case 'protect': {
      await castPose(h, '#86b4f2');
      protectFx(tg);
      tg.protect = 30;
      pop(tg.x, tg.y - 12, 'Bulwark', 'lbl');
      await sleep(450);
      break;
    }
    case 'shell': {
      await castPose(h, '#86b4f2');
      shellFx(tg);
      tg.shell = 30;
      pop(tg.x, tg.y - 12, 'Spellguard', 'mpp');
      await sleep(450);
      break;
    }
    case 'regen': {
      await castPose(h, '#9df29a');
      healFx(tg);
      tg.regen = 30;
      tg.rtick = 0;
      pop(tg.x, tg.y - 12, 'Renew', 'heal');
      await sleep(450);
      break;
    }
    case 'revive': {
      await castPose(h, '#ffffff');
      healFx(tg);
      revive(tg, 0.25);
      await sleep(450);
      break;
    }
    case 'flame': {
      await castPose(h, '#ff8a2a');
      await fireFx(DX, DY);
      hitDragon(h.mag * 13 * rnd(0.92, 1.08), 'fire');
      await sleep(250);
      break;
    }
    case 'frost': {
      await castPose(h, '#9fe6ff');
      await frostFx(DX, DY);
      hitDragon(h.mag * 13 * rnd(0.92, 1.08), 'ice');
      await sleep(300);
      break;
    }
    case 'thunder': {
      await castPose(h, '#ffe14a');
      await boltFx(DX, DY);
      hitDragon(h.mag * 13 * rnd(0.92, 1.08), 'thunder');
      await sleep(250);
      break;
    }
    case 'cura': {
      await castPose(h, '#9df29a');
      healFx(tg);
      heal(tg, h.mag * 32 * rnd(0.95, 1.05));
      await sleep(450);
      break;
    }
    case 'holy': {
      await castPose(h, '#ffffff');
      flash('#fff8d8', 300);
      await addFx(650, (c, p) => {
        c.globalAlpha = 1 - p * 0.6;
        c.fillStyle = '#fff8d8';
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * 6.283 + p * 4,
            r = 34 * (1 - p);
          c.fillRect(DX + Math.cos(a) * r - 1, DY + Math.sin(a) * r * 0.8 - 1, 3, 3);
        }
        c.globalAlpha = 1;
      });
      hitDragon(h.mag * POW.holy * rnd(0.95, 1.05), 'holy');
      await sleep(250);
      break;
    }
    case 'fira': {
      await castPose(h, '#ff8a2a');
      fireFx(DX - 8, DY);
      await fireFx(DX + 8, DY + 4);
      hitDragon(h.mag * POW.fira * rnd(0.92, 1.08), 'fire');
      await sleep(250);
      break;
    }
    case 'blizzara': {
      await castPose(h, '#9fe6ff');
      frostFx(DX - 6, DY - 4);
      await frostFx(DX + 6, DY + 4);
      hitDragon(h.mag * POW.blizzara * rnd(0.92, 1.08), 'ice');
      await sleep(300);
      break;
    }
    case 'thundara': {
      await castPose(h, '#ffe14a');
      boltFx(DX - 8, DY);
      await sleep(120);
      await boltFx(DX + 8, DY);
      hitDragon(h.mag * POW.thundara * rnd(0.92, 1.08), 'thunder');
      await sleep(250);
      break;
    }
    case 'glacia': {
      await castPose(h, '#bfefff', 300);
      await summonIntro('#bfefff');
      banner('Glacia · Frozen Gale');
      shake();
      await addFx(1000, (c, p) => {
        for (let k = 0; k < 6; k++)
          part(170 - p * 160 + rnd(-10, 10), rnd(30, 135), {
            vx: rnd(-90, -50),
            vy: rnd(-10, 10),
            life: 0.4,
            c: pick(['#ffffff', '#bfefff', '#6fc3f0']),
          });
        c.fillStyle = `rgba(200,240,255,${0.35 * Math.sin(p * Math.PI)})`;
        c.fillRect(0, 0, W, H);
      });
      hitAll(h.mag * POW.glacia, 'ice');
      await sleep(350);
      break;
    }
    case 'raijin': {
      await castPose(h, '#ffe14a', 300);
      await summonIntro('#ffe14a');
      banner('Raijin · Storm Drum');
      addFx(1700, (c, p) => {
        c.fillStyle = `rgba(10,10,30,${0.45 * Math.sin(p * Math.PI)})`;
        c.fillRect(0, 0, W, H);
      });
      {
        const ex = Math.max(40, Math.min(...S.heroes.map(q => q.x)) - 18);
        for (let k = 0; k < 14; k++) {
          if (k % 3 === 0) shake();
          boltFx(rnd(8, ex), rnd(36, H - 16));
          if (k % 2) boltFx(rnd(8, ex), rnd(36, H - 16));
          await sleep(95);
        }
      }
      hitAll(h.mag * POW.raijin, 'thunder');
      await sleep(350);
      break;
    }
    case 'undine': {
      await castPose(h, '#6fb3ff', 300);
      await summonIntro('#6fb3ff');
      banner('Undine · Tidal Surge');
      shake();
      await addFx(1150, (c, p) => {
        const f = 196 - p * 270;
        c.fillStyle = 'rgba(30,100,190,.6)';
        c.fillRect(f, 40, 64, 104);
        c.fillStyle = 'rgba(120,190,255,.5)';
        c.fillRect(f, 40, 8, 104);
        c.fillStyle = '#dff3ff';
        for (let y = 40; y < H; y += 4) c.fillRect(Math.round(f + Math.sin(y * 0.3 + p * 20) * 3), y, 3, 2);
        if (Math.random() < 0.7) part(f, rnd(40, H), { vx: rnd(-40, 10), vy: rnd(-40, 0), life: 0.4, c: '#cfeaff' });
      });
      hitAll(h.mag * 22, 'water');
      await sleep(350);
      break;
    }
    case 'sylph': {
      await castPose(h, '#9df29a', 300);
      await summonIntro('#9df29a');
      banner('Sylph · Mend, Haste, Spellguard, Renew');
      await addFx(1000, (c, p) => {
        for (let k = 0; k < 20; k++) {
          const a = k * 0.9 + p * 10,
            x = 212 + Math.cos(a) * (10 + k * 0.6),
            y = 40 + ((k * 13 + p * 150) % 96);
          c.fillStyle = k % 3 ? '#9df29a' : '#e6ffd8';
          c.fillRect(x | 0, y | 0, 2, 1);
        }
      });
      for (const a of alive()) {
        healFx(a);
        heal(a, h.mag * 11 * rnd(0.95, 1.05));
      }
      await sleep(350);
      for (const a of alive()) {
        a.haste = 30;
        pop(a.x + (a.mx || 0), a.y + (a.my || 0) - 20, 'Haste', 'lbl');
        for (let k = 0; k < 6; k++)
          part(a.x, a.y - 6, { vx: rnd(-40, -10), vy: rnd(-8, 8), life: 0.4, c: '#ffe14a', s: 1 });
      }
      await sleep(350);
      for (const a of alive()) {
        a.shell = 30;
        pop(a.x + (a.mx || 0), a.y + (a.my || 0) - 20, 'Spellguard', 'mpp');
        shellFx(a);
      }
      await sleep(350);
      for (const a of alive()) {
        a.regen = 30;
        a.rtick = 0;
        pop(a.x + (a.mx || 0), a.y + (a.my || 0) - 20, 'Renew', 'heal');
        healFx(a);
      }
      await sleep(400);
      break;
    }
    case 'golem': {
      await castPose(h, '#c9a074', 300);
      await summonIntro('#c9a074');
      banner('Golem · Earthen Wall');
      shake();
      await addFx(1100, (c, p) => {
        const k2 = p < 0.6 ? p / 0.6 : 1 - (p - 0.6) / 0.4;
        for (let k = 0; k < 5; k++) {
          const x = 188 + (k % 2) * 6,
            by = 60 + k * 18,
            hh = Math.round(17 * k2);
          c.fillStyle = '#6a5240';
          c.fillRect(x, by - hh, 7, hh);
          c.fillStyle = '#9a7e5e';
          c.fillRect(x, by - hh, 7, 2);
        }
      });
      for (const a of alive()) {
        a.protect = 30;
        protectFx(a);
      }
      say('Stone guards the party.');
      await sleep(300);
      break;
    }
    default:
      await doHero2(h, id, tg);
  }
}
function queueHero(h, kind, id, tg, foe) {
  h.ready = false;
  h.queued = true;
  S.readyQ = S.readyQ.filter(x => x !== h);
  if (S.menu && S.menu.hero === h) S.menu = null;
  S.actQ.push({
    actor: h,
    run: async () => {
      if (h.ko || h.stone) return;
      const fo = foe && !foe.dead ? foe : liveFoes()[0];
      if (!fo) return;
      setTarget(fo);
      await doHero(h, kind, id, tg);
      if (!h.ko) {
        h.atb = 0;
        h.queued = false;
      }
      S.turns++;
    },
  });
  renderMenu();
}
