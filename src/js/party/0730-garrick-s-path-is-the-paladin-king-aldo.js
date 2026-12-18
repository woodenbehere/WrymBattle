/* v3.20: Garrick's path is the Paladin. King Aldous sets the Oath of Light, a trial against the Black Knight */
{
  const K = NPCS_C.find(n => n.spr === 'king'),
    t0 = K.talk;
  K.talk = () => {
    const f = S.flags,
      g = S.heroes.find(h => h.key === 'fighter');
    const busy = f.islandUp && !f.port;
    if (!busy && promoReady('fighter')) {
      const r = t0();
      if (r === null) return null;
      const ask = () =>
        askChoice(
          'King Aldous: Garrick, you have bled for this kingdom more than any knight I have. Will you take the Oath of Light? You must stand against the Black Knight, the paladin who broke his. It is a trial: none will truly fall.',
          ['Take the Oath', 'Not now']
        ).then(c => {
          if (c === 0) trialStart('fighter');
        });
      if (r && r.length) showDialog(r, ask);
      else ask();
      return null;
    }
    const r = t0();
    if (!busy && r && f.ogre && !promoted('fighter') && !f.palTold) {
      f.palTold = true;
      saveGame();
      return r.concat([
        'King Aldous: One more thing. Garrick fights like the holy knights of old.',
        `King Aldous: When he reaches level 20, bring him to me. I would see him take the Oath of Light and become a Paladin.${g && g.lv < 20 ? ' (Level ' + g.lv + ' now.)' : ''}`,
      ]);
    }
    return r;
  };
}
