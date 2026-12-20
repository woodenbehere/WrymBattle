/* ---------- v3.61: Ironhold's knightly arts for Garrick (replacing the monk arts) ---------- */
function holyStrike(h, mult) {
  const crit = Math.random() < 0.1;
  hitDragon(h.str * 8.2 * mult * rnd(0.88, 1.12) * (crit ? 2 : 1), 'holy', crit);
}
{
  const dh2 = doHero2;
  doHero2 = async function (h, id, tg) {
    const d = S.dragon;
    if (id === 'pummel') {
      await stepIn(h, 24);
      await addFx(220, (c, p) => {
        const x = DX + 8 - p * 6,
          y = DY;
        c.fillStyle = '#8a8a96';
        c.fillRect(Math.round(x) - 4, Math.round(y) - 6, 8, 12);
        c.fillStyle = '#d8b84a';
        c.fillRect(Math.round(x) - 1, Math.round(y) - 4, 2, 8);
        c.fillRect(Math.round(x) - 3, Math.round(y) - 1, 6, 2);
      });
      punchFx(DX, DY);
      shake();
      strike(h, 1.35);
      if (!d.dead) {
        d.atb = Math.max(0, (d.atb || 0) - 45);
        pop(d.ax, d.ay - 14, 'Staggered', 'lbl');
      }
      await sleep(250);
      await stepOut(h, 24);
      return;
    }
    if (id === 'wavefist') {
      await castPose(h, '#fff3c4', 300);
      await addFx(520, (c, p) => {
        const w = Math.max(1, 10 * (1 - Math.abs(p - 0.5) * 2));
        const g = c.createLinearGradient(0, 0, 0, DY + 10);
        g.addColorStop(0, 'rgba(255,243,196,0)');
        g.addColorStop(1, 'rgba(255,243,196,.9)');
        c.fillStyle = g;
        c.fillRect(DX - w / 2, 0, w, DY + 10);
        c.fillStyle = '#ffffff';
        c.fillRect(DX - 1, 0, 2, DY + 10);
        if (Math.random() < 0.8)
          part(DX + rnd(-8, 8), DY + rnd(-6, 8), {
            vx: rnd(-20, 20),
            vy: rnd(-40, -10),
            life: 0.4,
            c: pick(['#ffffff', '#fff3c4', '#ffd34a']),
          });
      });
      holyStrike(h, 1.6);
      shake();
      await sleep(300);
      return;
    }
    if (id === 'earthslash') {
      await castPose(h, '#ffd34a', 300);
      await addFx(700, (c, p) => {
        for (const f of liveFoes()) {
          c.strokeStyle = `rgba(255,220,120,${1 - p})`;
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(f.bx, f.by, 8 + p * 26, 3 + p * 8, 0, 0, 7);
          c.stroke();
          c.fillStyle = `rgba(255,243,196,${0.35 * (1 - p)})`;
          c.fillRect(f.bx - 2, f.by - 40 * p, 4, 40 * p);
          if (Math.random() < 0.5)
            part(f.bx + rnd(-14, 14), f.by, {
              vy: rnd(-60, -25),
              life: 0.5,
              c: pick(['#fff3c4', '#ffd34a', '#ffffff']),
            });
        }
      });
      eachFoe(() => holyStrike(h, 1.05));
      await sleep(300);
      return;
    }
    if (id === 'phoenixpalm') {
      const cost = Math.min(h.hp - 1, Math.round(h.maxhp * 0.15));
      h.hp -= cost;
      pop(h.x, h.y - 12, cost, '');
      await castPose(h, '#fff3c4', 360);
      await addFx(500, (c, p) => {
        c.strokeStyle = `rgba(255,243,196,${1 - p})`;
        c.beginPath();
        c.moveTo(h.x, h.y - 10);
        c.quadraticCurveTo((h.x + tg.x) / 2, Math.min(h.y, tg.y) - 30, tg.x, tg.y - 8);
        c.stroke();
      });
      for (let k = 0; k < 26; k++)
        part(tg.x + rnd(-8, 8), tg.y - rnd(0, 6), {
          vx: rnd(-10, 10),
          vy: rnd(-60, -25),
          life: rnd(0.4, 0.9),
          c: pick(['#ffffff', '#fff3c4', '#ffd34a']),
        });
      healFx(tg);
      revive(tg, 0.3);
      await sleep(400);
      return;
    }
    return dh2(h, id, tg);
  };
}
