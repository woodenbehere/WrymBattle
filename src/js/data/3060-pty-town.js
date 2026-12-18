/* data: PTY_TOWN — plain values only, moved out of towns/party/3070-the-party-spreads-out.js (which uses it) so the logic there reads on its own */
const PTY_TOWN = {
  village: {
    fighter: { map: 'shop_village_weapon' },
    white: { map: 'shop_village_item' },
    summoner: { map: 'shop_village_armor' },
    thief: { map: 'shop_village_item', x: 4, y: 4, face: 1, act: 'item' },
    black: { diner: 'village', magic: 'shop_village_magic' },
  },
  town: {
    fighter: { st: 't_lane', x: 60, y: 34, face: 1 },
    white: { map: 'shop_town_item' },
    summoner: { st: 't_lane', x: 236, y: 30, face: -1 },
    thief: { map: 'shop_town_item', x: 4, y: 4, face: 1, act: 'item' },
    black: { diner: 'town', street: { st: 't_main', x: 96, y: 34, face: 1, act: 'street' } },
  },
  ironhold: {
    fighter: { map: 'shop_ironhold_dojo', act: 'dojo' },
    white: { map: 'shop_ironhold_item' },
    summoner: { map: 'shop_ironhold_dwarfarmor' },
    thief: { map: 'shop_ironhold_item', x: 4, y: 4, face: 1, act: 'item' },
    black: { diner: 'ironhold', magic: 'shop_ironhold_runehall' },
  },
  highmere: {
    fighter: { map: 'shop_highmere_arcgear' },
    white: { map: 'shop_highmere_arcitem' },
    summoner: { st: 'h_main', x: 60, y: 30, face: 1 },
    thief: { map: 'shop_highmere_arcitem', x: 4, y: 4, face: 1, act: 'item' },
    black: { diner: 'highmere', magic: 'shop_highmere_arcmagic' },
  },
  coralhaven: {
    fighter: { map: 'shop_coralhaven_cweapon' },
    white: { map: 'chapel', x: 9, y: 4, face: -1, act: 'pray' },
    summoner: { map: 'shop_coralhaven_carmor' },
    thief: { map: 'shop_coralhaven_citem', x: 4, y: 4, face: 1, act: 'item' },
    black: { diner: 'coralhaven', magic: 'shop_coralhaven_cmagic' },
  },
  stormhaven: {
    fighter: { map: 'shop_stormhaven_sweapon' },
    white: { map: 'shop_stormhaven_sitem' },
    summoner: { map: 'shop_stormhaven_sarmor' },
    thief: { map: 'shop_stormhaven_sitem', x: 4, y: 4, face: 1, act: 'item' },
    black: { diner: 'stormhaven', magic: 'shop_stormhaven_smagic' },
  },
  umbra: {
    fighter: { map: 'shop_umbra_gweapon' },
    white: { map: 'shop_umbra_gitem' },
    summoner: { map: 'shop_umbra_garmor' },
    thief: { map: 'shop_umbra_gitem', x: 4, y: 4, face: 1, act: 'item' },
    black: { magic: 'shop_umbra_gmagic' },
  },
};
