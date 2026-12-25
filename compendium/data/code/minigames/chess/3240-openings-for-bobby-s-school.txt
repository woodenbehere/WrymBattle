/* v3.284: the openings taught at Bobby's chess school. In the moves: {a note on the move before}, and (a move {why not}) after one
   of yours, for a natural mistake. Every line was gone over with Stockfish; ? marks the other side's slips */
// #region with White
const CH_OPEN_W = [
  {
    id: 'italian',
    side: 'w',
    t: 'Italian Game',
    eco: /^Italian Game/,
    s: 'Quick and natural, aimed at f7',
    at: 5,
    idea: 'Every piece goes where it wants to go. The bishop on c4 looks straight at <b>f7</b>, the one pawn that only the king guards, and you can castle on move four.',
    when: 'When you open with the king’s pawn and Black does the same. If you only learn one opening, learn this one.',
    watch:
      'Don’t go after f7 with just a bishop and the queen. Against anybody awake, she only gets chased. Bring the knights too, and castle.',
    lines: [
      {
        t: 'The quiet game',
        s: 'Black brings out a bishop',
        pgn: `e4 {A pawn in the middle. It also lets out a bishop and the queen.} e5 {Black does the same.} Nf3 {Out comes a knight, already after the pawn on e5.} Nc6 {Guards it.}
          Bc4 {Here’s the Italian. The bishop looks down the long slant at f7.} (Nxe5 {The knight on c6 takes yours. That’s a knight gone for a pawn.})
          Bc5 {Black’s bishop does the same to you, at f2.} c3 {Gets the d-pawn ready to push to d4 later on.} (Bxf7+ {The king takes the bishop. You get a check or two out of it, and then you’re a piece short.})
          Nf6 {Hits your pawn on e4.} d3 {Guards it, and holds everything together.} d6 O-O {King safe, rook in the game.} O-O Re1 {Backs up the pawn on e4, so that d4 can come when you want it.}
          a6 Bb3 {Steps back before anything chases him. He still has his eye on f7.} Ba7 h3 {Keeps Black’s bishop and knight out of g4.}`,
        end: 'Now walk your other knight round: d2, f1, g3. When he’s there, push the d-pawn to d4 and open things up.',
      },
      {
        t: 'The Fried Liver',
        s: 'Black takes back on d5 with the knight',
        pgn: `e4 e5 Nf3 Nc6 Bc4 Nf6 {The Two Knights. Black hits e4 and lets go of g5.} Ng5 {Now two of yours aim at f7. It’s moving a piece twice, and here it’s worth it.}
          d5 {The best way to shut your bishop out.} exd5 {Take it.} Nxd5? {The natural move, and the wrong one.}
          Nxf7 {Give up the knight to drag the king out. He’s hitting the queen and a rook, so Black has to take.} Kxf7
          Qf3+ {Check, and now two of you are on the knight on d5.} Ke6 {The only way to hang on to that knight.}
          Nc3 {That’s three on him, and he’s pinned to his own king.} (Bxd5+ {The queen takes back, and all your attackers get swapped off. Pile on first.})
          Nb4 {Holds the knight, and eyes c2.} O-O {Never mind c2. Your king’s safe, and a rook comes to e1 next.}`,
        end: 'You’re a knight down for a pawn, but Black’s king is out in the yard with no coat on. Push the d-pawn, bring the rooks to the middle, and don’t trade queens.',
      },
      {
        t: 'When Black sidesteps',
        s: 'The knight goes after your bishop instead',
        pgn: `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 {This is what a careful player does: leave the pawn, and hit the bishop.} Bb5+ {Move him with a check, so Black has no time to settle.}
          c6 dxc6 {Take it.} bxc6 Be2 {Home again, with a pawn in your pocket.} h6 {Sends the knight off.} Nf3 {Back to a good square.} e4 {And again.} Ne5 {Forward, right into the middle. He’s hard to shift from there.}`,
        end: 'You’re a pawn up and Black’s pieces are quicker, so don’t get greedy. Castle, push the d-pawn, and swap a few pieces off. That extra pawn counts more every time you do.',
      },
    ],
  },
  {
    id: 'ruy',
    side: 'w',
    t: 'Ruy Lopez',
    eco: /^Ruy Lopez/,
    s: 'A slow squeeze that lasts all game',
    at: 5,
    idea: 'Lean on the knight that guards the pawn on e5. You aren’t winning that pawn yet. You’re making Black think about it for the rest of the game.',
    when: 'Same start as the Italian: king’s pawns, then the knights. It’s slower and deeper, and the best players have leaned on it for well over a hundred years.',
    watch:
      'Taking on c6 and then on e5 right away <b>doesn’t win a pawn</b>: Black’s queen comes to d4 and gets it back. And give your bishop a way home, or the pawns will shut him in (see Noah’s Ark, under the traps).',
    lines: [
      {
        t: 'The main road',
        s: 'Black asks the bishop what he wants',
        pgn: `e4 {A pawn in the middle.} e5 Nf3 {Hits the pawn on e5.} Nc6 {Guards it.} Bb5 {And this leans on the guard.} a6 {Asks the bishop to make up his mind.}
          Ba4 {Back a step, and still leaning.} Nf6 {Hits e4.} O-O {Let Black take it if he likes. With your king tucked in, a rook comes to e1 and you get it back.} Be7
          Re1 {Now e4 is guarded, so the threat to take on c6 and e5 is a real one.} b5 {So Black shuts the bishop out.} Bb3 {A fine slant, looking at f7.} d6
          c3 {Two jobs: gets d4 ready, and gives your bishop a way home through c2.} O-O h3 {Keeps Black’s bishop out of g4 before you push the d-pawn.}`,
        end: 'Push the d-pawn to d4 next. Then take the b1 knight on the long walk: d2, f1, g3. You’ve all the time in the world.',
      },
      {
        t: 'The Berlin',
        s: 'Black hits e4 straight away',
        pgn: `e4 e5 Nf3 Nc6 Bb5 Nf6 {The Berlin Defense.} O-O {Same idea: king safe first, pawn later.} Nxe4 {Black helps himself.} Re1 {Here comes the rook.}
          Nd6 {Gets away, and hits your bishop on the way.} Nxe5 {There’s your pawn back. Don’t fret about the bishop.} Be7 {Wise. If he’d taken the bishop, your knight on e5 would take on c6 with check from the rook behind him, and Black’s queen would go.}
          Bf1 {All the way home, out of everybody’s way.} Nxe5 Rxe5 {Takes back.} O-O d4 {A pawn in the middle, and both your bishops can see out.}`,
        end: 'Nobody’s ahead, but yours is the easier side to play. Step the rook back to e1 when he’s hit, put your bishops on d3 and f4, and look at Black’s king.',
      },
      {
        t: 'Black just holds on',
        s: 'The d-pawn guards e5',
        pgn: `e4 e5 Nf3 Nc6 Bb5 d6 {Solid. But now the knight on c6 is pinned to the king.} d4 {So push while he can’t help.} Bd7 {Breaks the pin.}
          Nc3 {Another piece out, and e4 is guarded.} exd4 Nxd4 {Your knight takes the middle.} Nf6 O-O {King safe.} Be7 Re1 {The rook backs up e4.}`,
        end: 'You’ve got more room, so don’t rush to swap pieces. Put the last bishop on f4 or g5 and keep Black cramped.',
      },
    ],
  },
  {
    id: 'scotch',
    side: 'w',
    t: 'Scotch Game',
    eco: /^Scotch Game/,
    s: 'Break the middle open on move three',
    at: 5,
    idea: 'Why wait? Push the d-pawn on move three and open the middle before Black has settled. Your knight lands on d4 with room all round him, and everybody gets out fast.',
    when: 'King’s pawns and knights again. Play it when you like open lines better than slow maneuvers.',
    watch:
      'Your knight on d4 gets hit early. <b>Back him up or trade him</b>. Don’t shuffle him about while Black’s pieces come out.',
    lines: [
      {
        t: 'Bishop and queen on d4',
        s: 'Black piles on your knight',
        pgn: `e4 {Same start as always.} e5 Nf3 {Hits e5.} Nc6 {Guards it.} d4 {No waiting. Break it open.} exd4 {Your two on e5 beat Black’s one, so that pawn takes.}
          Nxd4 {Your knight has the middle.} Bc5 {Hits him.} Be3 {Backs him up.}
          Qf6 {Piles on again.} c3 {That’s three guards on d4: pawn, bishop and queen.} Nge7 Bc4 {Out to the good slant.} O-O O-O {Everybody’s home safe.}`,
        end: 'Your pawn on e4 gives you a bit more room. Bring out the last knight, and think about pushing the f-pawn to f4.',
      },
      {
        t: 'Knight against e4',
        s: 'Black hits back instead',
        pgn: `e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 {Hits e4.} Nxc6 {Trade first…} bxc6 e5 {…and then the pawn kicks the other knight.} Qe7 {Pins that pawn to your king, so it can’t take.}
          Qe2 {Guards the pawn and gets your king off the hook.} Nd5 c4 {Kick him again.} Ba6 {Cheeky: now that pawn is pinned to your queen.} b3 {Prop it up.}`,
        end: 'Both sides are in a bit of a tangle, but you have the room. Bishop to b2, knight to d2, and get your king off that file.',
      },
      {
        t: 'The queen comes early',
        s: 'Black goes hunting your e-pawn',
        pgn: `e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4 {Straight at e4. Brave.} Nc3 {Guard it, and bring somebody out doing it.} Bb4 {Pins the guard.}
          Be2 {Let her have the pawn. You’re after bigger things.} Qxe4 Nb5 {Now it’s c7 you want: a knight there hits the king and a rook together.} Bxc3+ bxc3 {Take back.}
          Kd8 {Black holds c7, but that king will never castle now.} O-O {Yours will.}`,
        end: 'You’re a pawn short. But Black’s king is stuck in the middle, you’ve two bishops on an open board, and that queen is about to get chased. Rook to e1 next.',
      },
    ],
  },
  {
    id: 'kingsgambit',
    side: 'w',
    t: 'King’s Gambit',
    eco: /^King's Gambit/,
    s: 'Give a pawn, start a brawl',
    at: 3,
    idea: 'Offer the f-pawn to pull Black’s e-pawn away. Then the middle is yours, and the f-file opens up toward Black’s king.',
    when: 'When you want a fight. It was all the rage two hundred years ago. The engine frowns on it, and against a careful player you’ll be a little worse. Across a kitchen table, it’s a handful.',
    watch: 'You’ve opened up your own king as well. <b>Always know what you’ll do about a queen check on h4.</b>',
    lines: [
      {
        t: 'Taken, and held',
        s: 'Black guards the extra pawn',
        pgn: `e4 {Same as ever.} e5 f4 {There it is. Take it if you dare.} exf4 Nf3 {Before anything else, stop the queen’s check on h4.} (d4 {It’s been played. But the queen checks on h4, and your king has to go for a walk.})
          g5 {Guards the pawn, and means to drive the knight off.} h4 {Break it up before it sets.} g4 Ne5 {Forward, not back.} Nf6 d4 {Now the middle’s yours, and your bishop sees f4.} d6
          Nd3 {Steps back to look at f4 too.} Nxe4 Bxf4 {You have it back, and a bishop out with it.}`,
        end: 'You’re still a pawn short, but Black’s king has lost his front porch. Queen to e2, knight to d2, castle long, and go get him.',
      },
      {
        t: 'Taken, and given back',
        s: 'The sensible answer',
        pgn: `e4 e5 f4 exf4 Nf3 d5 {A cool head: Black gives the pawn back to get his pieces out.} exd5 {Take it. If you don’t, Black takes on e4.} Nf6 Bb5+ {Check, and one more piece out.} c6 dxc6 {Take, before that pawn gets settled.} Nxc6 d4 {A pawn in the middle, and it opens the way to f4.}
          Bd6 O-O {Your king is safest here, open file and all.}`,
        end: 'Pawns are even. Black’s are looser, but the pieces are lively. Get your knight to c3, then see about winning that pawn on f4.',
      },
      {
        t: 'Turned down',
        s: 'Black leaves the pawn alone',
        pgn: `e4 e5 f4 Bc5 {Won’t take it. And this bishop stops you from castling, for now.}
          Nf3 {Your knight comes out and hits e5 himself.} (fxe5 {That’s the old trap. The queen checks on h4, and whatever you do she lands on e4: with mate if your king steps up, and with your rook in the bag if you block.})
          d6 Nc3 {Out they come.} Nf6 Bc4 {The Italian slant.} Nc6 d3 {Holds the middle. Now it’s an Italian Game with a pawn on f4 to help.}`,
        end: 'Get rid of that bishop on c5: knight to a4 will do it. Then castle, and your f-file does the rest.',
      },
    ],
  },
  {
    id: 'queensgambit',
    side: 'w',
    t: 'Queen’s Gambit',
    eco: /^(Queen's Gambit|Slav Defense|Semi-Slav Defense)/,
    s: 'Lean on the middle from the side',
    at: 3,
    idea: 'Offer the c-pawn to pull Black’s d-pawn out of the middle. It’s hardly a gambit: if Black takes it, you get it back.',
    when: 'When you open with the queen’s pawn and Black does too. It’s steadier than the king’s pawn games. The pressure is patient, and it doesn’t let up.',
    watch:
      'If Black takes on c4, don’t chase the pawn with your queen. <b>Play e3</b> and your bishop will pick it up on his way out.',
    lines: [
      {
        t: 'Declined',
        s: 'Black holds the middle with e6',
        pgn: `d4 {A pawn in the middle, and the queen’s behind it already.} d5 c4 {Leans on d5 from the side.} e6 {Holds it, but shuts in the bishop on c8.} Nc3 {More weight on d5.} Nf6
          Bg5 {Pins the knight that guards it.} Be7 {Unpins him.} e3 {Your dark bishop’s already outside, so you can close the door behind him and let the other one out.} O-O Nf3 {Everybody works.} h6
          Bh4 {Stay on that slant.} b6 {A way out for the bishop on c8, through b7.} cxd5 {Now fix that pawn on d5. The bishop on b7 will be staring at the back of it.} Nxd5 Bxe7 {Trade…} Qxe7 Nxd5 {…and trade again.} exd5
          Rc1 {Your c-pawn’s gone, so the file is yours. The rook looks right down at c7.}`,
        end: 'Slow and steady. Double your rooks on the c-file and lean on the pawns at c7 and d5. Bishop to d3 or e2, and castle.',
      },
      {
        t: 'Accepted',
        s: 'Black takes, and lets it go',
        pgn: `d4 d5 c4 dxc4 {Takes it.} e3 {No hurry. This opens your bishop’s road to c4.} (Qa4+ {You’d get the pawn back, but your queen’s out early and she’ll be chased. Let the bishop do it.})
          Nf6 Bxc4 {There it is.} e6 Nf3 {Knight out, ready to castle.} c5 {Hits your middle.} O-O {King first.} a6 {Means to chase your bishop with the b-pawn.} Bb3 {Step back before it does.} Nc6 Nc3 {The last knight.}`,
        end: 'Queen to e2 and a rook to d1. Then push through the middle with d5 or e4, whichever Black forgets about.',
      },
      {
        t: 'Accepted, and greedy',
        s: 'Black tries to keep the pawn',
        pgn: `d4 d5 c4 dxc4 e3 b5? {Tries to hang on to it.} a4 {Hit the chain at once.} c6? {Guards it again, and falls right in.} axb5 {Take.} cxb5? {Now look at the long slant, from h1 to a8.}
          Qf3 {Straight at the rook on a8, and there’s nobody in the way.} Nc6 {The best he’s got: give up the knight to save the rook.} Qxc6+ {A whole knight, for a pawn.}`,
        end: 'That’s the game, near enough. Bring your queen home safe, get your pieces out, and swap off everything you can.',
      },
      {
        t: 'The Slav',
        s: 'Black holds the middle with c6',
        pgn: `d4 d5 c4 c6 {Holds d5, and leaves the c8 bishop’s road open.} Nf3 {Knight out.} Nf6 Nc3 {The other one.} dxc4 {Now Black takes, because b5 can hold it.} a4 {So stop b5.}
          Bf5 e3 {And collect.} e6 Bxc4 {Back it comes.} Bb4 O-O {King safe, everybody out.}`,
        end: 'You have the bigger middle. Queen to e2, then push the e-pawn to e4 and kick that bishop.',
      },
    ],
  },
  {
    id: 'london',
    side: 'w',
    t: 'London System',
    eco: /London System/,
    s: 'One shape, good against nearly anything',
    at: 3,
    idea: 'Pawns on <b>d4, e3 and c3</b>, the dark bishop outside them on <b>f4</b>, knights on <b>f3 and d2</b>. Learn that one shape and you can always start a game.',
    when: 'When you don’t fancy learning a heap of lines. It works whether Black plays the d-pawn or a knight. More solid than sharp.',
    watch: 'The bishop leaves the pawn on <b>b2</b> alone. When Black’s queen comes to b6, deal with it right then.',
    lines: [
      {
        t: 'The shape',
        s: 'Black plays in the middle',
        pgn: `d4 {A pawn in the middle.} d5 Bf4 {The bishop goes first, before e3 would shut him in.} Nf6 e3 {Backs up d4, and lets the other bishop out.} c5 {Hits your middle.} c3 {There’s your triangle. If Black takes, you take back with a pawn.} Nc6
          Nd2 {Leave f3 for the other knight.} e6 Ngf3 {That’s the shape.} Bd6 {Offers to trade.} Bg3 {Let Black come to you. If he takes, your h-file opens for the rook.} O-O Bd3 {Points right at h7.}`,
        end: 'Knight to e5, pawn to f4 behind him, and then bring the queen over to h5 or f3. That’s the London attack.',
      },
      {
        t: 'Against the fianchetto',
        s: 'Black puts a bishop on g7',
        pgn: `d4 Nf6 Bf4 {Same as always.} g6 e3 {Same.} Bg7 Nf3 {Same.} O-O Be2 {A quieter spot this time. There’s a wall of pawns on that other slant.} d6 h3 {A hole on h2, in case a knight comes to chase your bishop.} Nbd7 O-O {King safe.}`,
        end: 'Push the c-pawn to c4 or c3, whichever you like, and play on the queen’s side. Black’s bishop is staring at your wall on d4.',
      },
      {
        t: 'The queen comes to b6',
        s: 'Black goes after b2',
        pgn: `d4 d5 Bf4 Nf6 e3 c5 c3 Qb6 {She wants the pawn on b2.} Qb3 {Meet her head on.} c4 {Chases your queen.} Qc2 {One step back, still guarding b2.} Bf5? {Looks clever. If your queen takes, hers takes on b2 and has your rook in the corner.}
          Qxf5 {Take it anyway!} (Qc1 {Safe enough, but you’re letting a bishop go for nothing. Look at c8.}) Qxb2? {She has your rook trapped. But look who left c8.} Qc8# {Mate. The bishop and the queen both went off on errands, and nobody’s home to mind the back row.}`,
        end: 'Whenever a piece moves, ask what it was guarding. And if Black doesn’t blunder: knight to d2, knight to f3, back to the shape.',
      },
    ],
  },
];
// #endregion
// #region with Black
const CH_OPEN_B = [
  {
    id: 'sicilian',
    side: 'b',
    t: 'Sicilian Defense',
    eco: /^Sicilian Defense/,
    s: 'Fight for the win from move one',
    at: 2,
    idea: 'Answer White’s king’s pawn from the side. When your c-pawn gets traded for the d-pawn, you’ll have <b>two pawns for the middle to White’s one</b>, and an open c-file for your rook.',
    when: 'Against 1. e4, when you’d rather fight than sit tight. No answer gets played more by the folks who play for a living.',
    watch:
      'White gets out faster and comes at your king. Don’t dawdle, and don’t go jumping in at <b>g4</b> with your knight while a bishop can check you on b5.',
    lines: [
      {
        t: 'The Dragon',
        s: 'White castles long and storms',
        pgn: `e4 c5 {Hits d4 from the side.} Nf3 d6 {Keeps White’s pawn off e5, and opens a door for your bishop.} d4 cxd4 {Take. That’s the trade you wanted: a side pawn for a middle one.} Nxd4
          Nf6 {Out with a kick: White has to guard e4.} Nc3 g6 {Here’s the Dragon. Your bishop is going to g7, to breathe down the long slant.} Be3
          Bg7 {There he is.} (Ng4 {Looks natural, and it loses the knight. White checks on b5. If your bishop blocks, he’s pinned, and he can’t guard g4 any more.}) f3 {Shuts your knight out of g4.}
          O-O {King in.} Qd2 Nc6 {Another one looking at d4.} O-O-O d5 {Break in the middle, right now, before those pawns start rolling at your king.}`,
        end: 'If White takes twice on d5, trade a pair and get a rook to b8 or e8. Your bishop on g7 is worth more than anybody else on the board, so don’t swap him cheaply.',
      },
      {
        t: 'The quiet way',
        s: 'White castles short',
        pgn: `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 {No storm today.} Bg7 {Same as before.} O-O O-O {King safe.} Be3 Nc6 {Leans on d4.} Nb3 {White backs off.}
          Be6 {A good square, with nobody to chase you off it.} f4 Qc8 {Keeps the f-pawn from bothering your bishop, and lines up with him.}`,
        end: 'Rook to d8, then push the d-pawn when you can. Or take a knight to a5 and have a look at c4.',
      },
      {
        t: 'White plays c3',
        s: 'Wants two pawns in the middle',
        pgn: `e4 c5 c3 {Getting d4 ready.} Nf6 {So hit e4 now. White’s knight can’t come to c3 to guard it: there’s a pawn standing there.} e5 Nd5 {A fine post.} d4 cxd4 {Trade.} Nf3 Nc6 {Out he comes.}
          cxd4 d6 {Chip at e5.} Bc4 Nb6 {Step aside, and hit the bishop.} Bb5 dxe5 {Take while you can.} Nxe5 Bd7 {Breaks the pin, and leans on that knight.}`,
        end: 'White’s d-pawn is all on its own now. Swap a few pieces, blockade it, and it turns from a strong pawn into a chore.',
      },
    ],
  },
  {
    id: 'french',
    side: 'b',
    t: 'French Defense',
    eco: /^French Defense/,
    s: 'Build a fence, then hit back',
    at: 4,
    idea: 'Let White have the room, then chip away at it. Your pawns on <b>e6 and d5</b> are the fence. The push <b>c5</b> is the crowbar.',
    when: 'Against 1. e4, when you like things solid and don’t mind waiting your turn.',
    watch:
      'The bishop on c8 is stuck behind your own pawns, so don’t forget about him. And <b>do push c5</b>. If you never hit back, you’ll get squeezed.',
    lines: [
      {
        t: 'White pushes past',
        s: 'The Advance',
        pgn: `e4 e6 {Quiet, with d5 coming next.} d4 d5 {Now White has to decide about e4.} e5 {Pushes past. That chain runs from e5 back to d4.}
          c5 {Hit a chain at the bottom.} c3 Nc6 {More on d4.} Nf3 Qb6 {And more. She’s eyeing b2 as well.} Be2 cxd4 {Fix that pawn where you can get at it.} cxd4 Nge7 {On his way to f5, to join in.} (Bb4+ {White blocks with a knight that wanted to come out anyway. Save it for later.})
          Nc3 Nf5 {That’s three of you on d4.} Na4 {Chases your queen.} Qa5+ {Go with a check.} Bd2 Bb4 {And get your bishop out with an offer to trade.}`,
        end: 'Everything is about the pawn on d4. Keep hitting it. If White’s pieces are all tied to one pawn, they’re not coming after your king.',
      },
      {
        t: 'White brings a knight',
        s: 'The Classical',
        pgn: `e4 e6 d4 d5 Nc3 Nf6 {Hits e4 again.} Bg5 {Pins you.} Be7 {Unpin.} e5 {Now the push comes with a kick.} Nfd7 {Back up. He’ll be useful behind c5.}
          Bxe7 Qxe7 {Good riddance. You were cramped.} f4 O-O {King in.} Nf3 c5 {And there’s the crowbar.}`,
        end: 'Knight to c6, and keep hitting d4. When White’s tied up over there, the push f6 will open a file for your rook.',
      },
      {
        t: 'White trades',
        s: 'The Exchange',
        pgn: `e4 e6 d4 d5 exd5 exd5 {Take back, and look: that bad bishop on c8 can see out.} Nf3 Nf6 {Out they come.} Bd3 Bd6 {Same as White.} O-O O-O {Same again.} Bg5 Bg4 {And again. Pin for pin.}`,
        end: 'It’s dead even, a mirror. Bring the b8 knight to d7, put a pawn on c6, and get a rook to the open e-file first.',
      },
    ],
  },
  {
    id: 'carokann',
    side: 'b',
    t: 'Caro-Kann Defense',
    eco: /^Caro-Kann Defense/,
    s: 'Solid, with no bad bishop',
    at: 4,
    idea: 'The same fence as the French, but propped up with the c-pawn. That way your light bishop can get <b>outside before you close the gate with e6</b>.',
    when: 'Against 1. e4, when you want to be hard to beat. It’s about the sturdiest answer there is.',
    watch:
      'The bishop on f5 or g6 can get hunted down by White’s pawns. When the h-pawn runs up the board, <b>make him a hole on h7</b>.',
    lines: [
      {
        t: 'The main road',
        s: 'White brings a knight',
        pgn: `e4 c6 {Gets d5 ready, with a pawn behind it.} d4 d5 {Now.} Nc3 dxe4 {Trade.} Nxe4 Bf5 {Out he goes, before e6. And he’s hitting the knight.} Ng3 Bg6 {Stay on the slant.} h4 {Here comes that h-pawn.}
          h6 {Make him a hole.} (e6 {Then the h-pawn comes again. Your bishop has to step back to f5, and White’s knight takes him and wrecks your pawns.}) Nf3 Nd7 {Keeps that knight off e5.} h5 Bh7 {See? Snug.} Bd3 Bxd3 {Trade him now. He’s done his job.} Qxd3 e6 {And now you can shut the gate.}`,
        end: 'Knight to f6, bishop to e7 or d6, and castle. When you’re settled, push the c-pawn to c5 and trade off White’s middle.',
      },
      {
        t: 'White pushes past',
        s: 'The Advance',
        pgn: `e4 c6 d4 d5 e5 Bf5 {Out before you close up. That’s the whole point.} Nf3 e6 {Now it’s all right.} Be2 c5 {Hit the bottom of the chain, same as in the French.} Be3 cxd4 {Trade.} Nxd4 Ne7 {Guards your bishop.} O-O Nbc6 {And hit d4.}`,
        end: 'You’ve a French with the good bishop. Take on d4 when it suits you, get your king safe, and go after the pawn on e5.',
      },
      {
        t: 'White trades',
        s: 'The Exchange',
        pgn: `e4 c6 d4 d5 exd5 cxd5 {Take back toward the middle.} Bd3 Nc6 {Looks at d4.} c3 Nf6 {Out.} Bf4 Bg4 {And him too, before e6.} Qb3 {She wants b7.} Qd7 {Guard it, and keep the bishop covered.} Nd2 e6 {Close the gate behind him.}`,
        end: 'Bishop to d6 and trade off White’s good one. Then castle and push your b-pawn down the board at c3.',
      },
    ],
  },
  {
    id: 'scandinavian',
    side: 'b',
    t: 'Scandinavian Defense',
    eco: /^Scandinavian Defense/,
    s: 'Hit the pawn right away',
    at: 2,
    idea: 'Don’t let White settle. Hit the king’s pawn on move one, take back with the queen, and get a solid little set-up with everybody outside the fence.',
    when: 'Against 1. e4, when you want less to remember. <b>You</b> decide what kind of game it is, on the very first move.',
    watch:
      'Your queen’s out early, so she’ll be chased once. Pick her square and leave her there. Moving her again and again is how this goes wrong.',
    lines: [
      {
        t: 'The queen on a5',
        s: 'White chases her with the knight',
        pgn: `e4 d5 {Right at it.} exd5 Qxd5 {Take back.} Nc3 {Here’s the chase.} Qa5 {Out of reach, and she pins that knight if the d-pawn moves.} (Qe5+ {One check. White blocks with the bishop, and then a knight comes to f3 and chases her all over again.})
          d4 Nf6 {Knight out.} Nf3 c6 {Gives her a road home, and holds d5.} Bc4 Bf5 {The bishop goes out before you shut the gate.} Bd2 {The knight might jump away now and uncover this fella on your queen.} e6 {Shut it. You’re as solid as a barn.}`,
        end: 'If the knight on c3 jumps, step your queen back to d8 or c7. Then bishop to b4 or e7, knight to d7, and castle.',
      },
      {
        t: 'White holds the knight back',
        s: 'And brings out the other one',
        pgn: `e4 d5 exd5 Qxd5 Nf3 Nf6 {Nobody’s chasing her, so get on with it.} d4 Bg4 {Pins the knight that guards d4.} Be2 Nc6 {Two of you on d4 now, and the queen’s side is clearing out.} h3 Bxf3 {Take him: he was the guard.} Bxf3 Qd7 {Step back, off the bishop’s slant.}`,
        end: 'Castle long, and then there’s a rook looking down at d4 as well. White has two bishops, so keep things closed where you can.',
      },
      {
        t: 'White pushes past',
        s: 'And leaves the pawn alone',
        pgn: `e4 d5 e5 {Now it’s like a French…} c5 {…so hit the chain the same way.} Nf3 Nc6 {Leans on e5 and d4.} d4 Bg4 {…except that your bishop’s outside. That’s a good trade for one move.} c3 cxd4 {Fix the pawn.} cxd4 e6 {And shut the gate behind him.}`,
        end: 'You’ve everything the French wants, with none of the trouble. Knight to e7 and f5, queen to b6, and go to work on d4.',
      },
    ],
  },
  {
    id: 'qgd',
    side: 'b',
    t: 'Queen’s Gambit Declined',
    eco: /^(Queen's Gambit|Slav Defense|Semi-Slav Defense|Queen's Pawn Game|London System)/,
    s: 'The sturdy answer to the queen’s pawn',
    at: 4,
    idea: 'Hold <b>d5</b> with the e-pawn and don’t give an inch. Get castled early, then free yourself with one good push or a couple of trades.',
    when: 'Against 1. d4. It’ll never win a race, and it’ll never let you down either.',
    watch:
      'Same as the French: the bishop on c8 is behind the fence. <b>Have a plan for him</b>, usually b6 and b7. And don’t rush to take on c4. That gives up the middle for nothing.',
    lines: [
      {
        t: 'The main road',
        s: 'White pins your knight',
        pgn: `d4 d5 {Stake your claim.} c4 e6 {Hold it.} Nc3 Nf6 {Another guard on d5.} Bg5 Be7 {Unpin, and get ready to castle.} e3 O-O {King first.} Nf3
          h6 {Ask the bishop what he wants, while it’s free.} Bh4 b6 {Here’s the plan for that bishop.} cxd5 Nxd5 {Take with the knight, and offer to trade.} Bxe7 Qxe7 {One pair gone. You’ve got room to breathe.} Nxd5 exd5 {Two pair. And the e-file’s half open for you.}`,
        end: 'Bishop to b7 or e6, then push the c-pawn to c5. Your two pawns side by side in the middle are as good as anything White has.',
      },
      {
        t: 'White trades early',
        s: 'The Exchange',
        pgn: `d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 {Take back, and your bishop on c8 can see out.} Bg5 Be7 {Unpin.} e3 c6 {Prop up d5.} Bd3 Nbd7 {Everybody backs everybody up.} Qc2 O-O {King in.} Nf3 Re8 {The rook takes the half-open file.} O-O Nf8 {Looks odd, but he guards h7 and lets the bishop out. He’ll come to g6 or e6.}`,
        end: 'White will push pawns on the queen’s side. You look the other way: put a knight on e4, and turn everybody toward White’s king.',
      },
      {
        t: 'Against the London',
        s: 'White brings the bishop to f4',
        pgn: `d4 d5 Bf4 Nf6 {Out.} e3 c5 {Hit the middle first.} c3 Nc6 {And lean on it.} Nd2 e6 {Solid.} Ngf3 Bd6 {Offer to trade off White’s best piece.} Bg3 O-O {King in.} Bd3 b6 {And the other bishop goes to b7, watching e4.}`,
        end: 'Bishop to b7, queen to c7 or e7, and don’t let that knight sit on e5 forever. If he plants himself there, take him.',
      },
    ],
  },
  {
    id: 'kingsindian',
    side: 'b',
    t: 'King’s Indian Defense',
    eco: /^King's Indian Defense/,
    s: 'Let White build, then storm the castle',
    at: 8,
    idea: 'Let White have the whole middle, and get your king tucked in behind a bishop on g7. Then strike with <b>e5</b>, lock things up, and send your f-pawn at White’s king.',
    when: 'Against 1. d4, when you want to win and don’t mind some risk. The engine likes White’s side better. Plenty of people have been checkmated finding out it isn’t that simple.',
    watch:
      'You’ve given up the middle, so you <b>must hit back</b>. If White gets everything lined up and you haven’t pushed e5 or c5, you’ll be smothered.',
    lines: [
      {
        t: 'The race',
        s: 'White closes the middle',
        pgn: `d4 Nf6 {Keep your pawns to yourself for now.} c4 g6 {A home for the bishop.} Nc3 Bg7 {There he is.} e4 d6 {That’s far enough: no e5.} Nf3 O-O {King in, before anything else.} Be2 e5 {Now strike.} O-O Nc6 {Dare White to push.} d5 Ne7 {On your way to the king’s side.} Ne1 Nd7 {Out of the way of the f-pawn.} f3 f5 {And here it comes.}`,
        end: 'It’s a race. White comes down the c-file, and you push f4, then g5, then g4. Bring the knights to g6 and f6, and don’t look back.',
      },
      {
        t: 'White digs in with f3',
        s: 'The Sämisch',
        pgn: `d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 {A wall. But White’s own knight can’t have f3 now, so there’s one less watching d4.} O-O {King in all the same.} Be3 c5 {So hit it.} d5 e6 {Chip at the front of the chain.} Qd2 exd5 {Open the file for your rook.} cxd5 a6 {And get the b-pawn moving.}`,
        end: 'Rook to e8, knight to d7, and push the b-pawn. The minute your knight steps off f6, that bishop sees clear down to b2.',
      },
      {
        t: 'White trades it all off',
        s: 'And thinks e5 is free',
        pgn: `d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 {Take back.} Qxd8 Rxd8 {And again.} Nxe5 {It looks like a free pawn.} Nxe4 {It isn’t. Your bishop on g7 has been looking at that knight the whole time.} Nxe4 Bxe5 {Even. And your bishop is the best piece on the board.}`,
        end: 'Queens are off, and your bishop owns the long slant. Bring your knight to c6 and then d4, and lean on b2.',
      },
    ],
  },
];
// #endregion
