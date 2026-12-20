/* data: SERAPH_TRIALS — plain values only, moved out of towns/0770-the-chapel-of-the-tide-in-coralhaven.js (which uses it) so the logic there reads on its own */
const SERAPH_TRIALS = [
  {
    q: 'Seraph: A bandit who robbed a village lies dying in the road. The villagers beg you to let him die. What do you do?',
    o: [
      'Heal him, then bring him back to face the village',
      'Walk past. He chose his road.',
      'Heal him and let him slip away',
    ],
    ok: 0,
    why: [
      '',
      'Seraph: Mercy that waits for the deserving is not mercy at all.',
      'Seraph: Mercy that forgets the people he wronged abandons them a second time.',
    ],
  },
  {
    q: 'Seraph: Two lie wounded and you can reach only one in time: a lord who promises you a fortune, and a beggar child who will die first without you.',
    o: [
      'The lord. His gold could help many more.',
      'The child, who is nearest to death.',
      'Whoever calls out to me first.',
    ],
    ok: 1,
    why: [
      'Seraph: The light does not weigh purses. It goes first where the need is greatest.',
      '',
      'Seraph: The loudest voice is not always the one in the most danger.',
    ],
  },
  {
    q: 'Seraph: A healing spell of yours goes wrong, and a farmer’s ox dies. No one saw. The farmer blames his neighbor.',
    o: [
      'Stay silent. Peace is easier.',
      'Tell the farmer the truth and make it right.',
      'Let the blame lie where it fell.',
    ],
    ok: 1,
    why: [
      'Seraph: A peace built on another’s blame is not peace.',
      '',
      'Seraph: Silence that lets an innocent suffer is a lie of its own.',
    ],
  },
  {
    q: 'Seraph: You end a plague, and the town wants to raise a statue of you. Your teacher, who did half the work, is forgotten.',
    o: [
      'Accept. You worked hard for it.',
      'Turn the statue down and say nothing more.',
      'Ask that the honor go to your teacher and all who helped.',
    ],
    ok: 2,
    why: [
      'Seraph: The light passes through you. It was never yours to be thanked for.',
      'Seraph: Humble, yes, but your teacher is still forgotten. Humility should not leave the truth untold.',
      '',
    ],
  },
  {
    q: 'Seraph: A mother begs you to bring back her son, dead three years. Forbidden magic could raise him, but not as he was.',
    o: [
      'Raise him. Her grief is too great to bear.',
      'Refuse, and stay with her in her grief.',
      'Refuse, and leave quickly before she asks again.',
    ],
    ok: 1,
    why: [
      'Seraph: What comes back would not be her son. Some doors healers must not open.',
      '',
      'Seraph: Refusing was right. Leaving her alone with her sorrow was not.',
    ],
  },
];
