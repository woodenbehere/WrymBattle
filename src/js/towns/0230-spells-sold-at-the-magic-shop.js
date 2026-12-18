/* ---------- spells sold at the magic shop ---------- */
const POW = {
  flame: 13,
  frost: 13,
  thunder: 13,
  fira: 24,
  blizzara: 24,
  thundara: 24,
  holy: 28,
  undine: 22,
  glacia: 30,
  raijin: 30,
};
Object.assign(SK_EL, {
  fira: 'fire',
  blizzara: 'ice',
  thundara: 'thunder',
  glacia: 'ice',
  raijin: 'thunder',
  holy: 'holy',
});
const TOMES = {
  cura: { who: 'white', price: 900 },
  holy: { who: 'white', price: 3200, lv: 14 },
  fira: { who: 'black', price: 1000 },
  blizzara: { who: 'black', price: 1000 },
  thundara: { who: 'black', price: 1000 },
  glacia: { who: 'summoner', price: 1800, lv: 12 },
  raijin: { who: 'summoner', price: 1800, lv: 12 },
  shell: { who: 'white', price: 1500, lv: 12 },
  regen: { who: 'white', price: 2600, lv: 18 },
};
const ITEM_PRICE = { potion: 50, hipotion: 300, ether: 500, feather: 300, tent: 120, elixir: 5000 };
