/* Fighting and resting inside dungeons: a battle that starts from a dungeon returns there, and camping is only
   allowed on a save circle. First written at the end of the steeple file (towns/0810), moved here in v3.259. */
// #region a dungeon encounter, and camping on a save circle
async function dungeonEncounter(form) {
  S.battleReturn = 'castle';
  S.transIn = true;
  S.scene = 'trans';
  for (const k in keys) keys[k] = false;
  steer = null;
  S.world.moving = false;
  for (let i = 0; i < 2; i++) {
    flash('#ffffff', 140);
    await sleep(170);
  }
  await addFx(650, (c, p) => {
    pixelate(c, 1 + p * 15);
    c.fillStyle = `rgba(0,0,0,${p})`;
    c.fillRect(0, 0, W, H);
  });
  startBattle(form);
  flash('#000000', 450);
}
async function dungeonCamp() {
  if (!onSave()) return say('You can only camp on a save circle.');
  if (!S.items.tent) return say('You need a Tent. Item shops sell them.');
  S.items.tent--;
  S.resting = true;
  renderMenu();
  await dungeonCampScene(5600);
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  toMorning();
  S.resting = false;
  say((S._dcText ? S._dcText + ' ' : '') + 'Rested and ready: HP and MP fully restored.');
  S._dcText = null;
  renderMenu();
  saveGame();
}
// #endregion
