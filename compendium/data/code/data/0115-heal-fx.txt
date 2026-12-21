/* data: what each healing item and spell does. Battle (battle/0130 and the spell files) and the Party screen
   (party/0270) both read it, so a change here (say, potions healing 600) reaches both.
   hp: HP restored (a number, or 'max'); mp: MP restored (a number, or 'max');
   mag: for spells, HP restored as a multiple of the caster's Magic; revive: share of max HP a fallen hero gets back;
   cure: a status to clear ('all' for every one); all: every hero instead of one. */
const HEAL_FX = {
  potion: { hp: 500 },
  hipotion: { hp: 1500 },
  xpotion: { hp: 'max' },
  ether: { mp: 60 },
  hiether: { mp: 200 },
  feather: { revive: 0.3 },
  elixir: { hp: 'max', mp: 'max' },
  megalixir: { hp: 'max', mp: 'max', all: true },
  antidote: { cure: 'poison' },
  goldneedle: { cure: 'stone' },
  remedy: { cure: 'all' },
  cure: { mag: 15 },
  cura: { mag: 32 },
  curaga: { mag: 22, all: true },
  cureall: { mag: 9, all: true },
  sylph: { mag: 11, all: true },
  heal: { cure: 'all' },
  revive: { revive: 0.25 },
  arise: { revive: 1 },
  phoenix: { revive: 0.5, mag: 10, all: true },
};
