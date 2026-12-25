/* v3.284: the traps and the checkmates taught at Bobby's chess school, written like the openings (3240). A checkmate starts from a
   position of its own (fen) */
// #region famous traps
const CH_TRAPS = [
  {
    id: 'scholar',
    side: 'b',
    t: 'Stopping Scholar’s Mate',
    s: 'The one everybody tries on you',
    at: 5,
    idea: 'Queen to h5, bishop to c4, and mate on f7. It works on beginners all over the world. Meet it calmly and White has only wasted time.',
    watch:
      'Guard e5 <b>first</b>, then block the queen with the g-pawn. After that, every time she moves you get a piece out for nothing.',
    lines: [
      {
        t: 'Send her packing',
        pgn: `e4 e5 {A pawn in the middle.} Qh5 {Here she comes, after e5.} Nc6 {Guard it first.} (g6 {That blocks her, but she takes on e5 with check and hits your rook in the corner as well.}) Bc4 {Now it’s mate next move, on f7.}
          g6 {Block her, and hit her too.} (Nf6 {It hits the queen, but she isn’t staying: she takes on f7, and that’s mate.}) Qf3 {Still looking at f7.} Nf6 {Block again, and that’s another piece out.} Ne2 Bg7 {And another.} O-O O-O {King in.} d3 d5 {Now it’s you that’s attacking.}`,
        end: 'You have more pieces out, and White’s queen is in everybody’s way. That’s what comes of bringing her out too soon.',
      },
    ],
  },
  {
    id: 'legal',
    side: 'w',
    t: 'Légal’s Mate',
    s: 'Leave the queen, mate the king',
    at: 7,
    idea: 'A bishop pins your knight to your queen. Move the knight anyway! If Black grabs the queen, three small pieces mate the king in the middle of the board. A Frenchman played it back in the 1700s.',
    watch:
      'It only works while Black’s king hasn’t moved and the knight can come to d5. If you’re Black: don’t grab a queen without asking why she was left there.',
    lines: [
      {
        t: 'Give up the queen',
        pgn: `e4 {Nothing funny yet.} e5 Nf3 {Hits e5.} d6 Bc4 {To the good slant.} Bg4 {Pins your knight.} Nc3 {Out comes the other one. He’s the one that matters.} g6? {Wastes a move.}
          Nxe5 {The pinned knight just goes. If Black takes him with the pawn, your queen takes on g4 and you’re a pawn up.} Bxd1? {Took the bait.} Bxf7+ {Check…} Ke7 {…and there’s only the one square…} Nd5# {…and that’s mate. Three small pieces, and Black still has your queen.}`,
        end: 'A pin to the queen isn’t like a pin to the king. The piece is allowed to move. Just be sure it’s worth her.',
      },
    ],
  },
  {
    id: 'carosmother',
    side: 'w',
    t: 'The Caro-Kann trick',
    s: 'Mate on move six',
    at: 9,
    idea: 'Put the queen on e2, behind your knight. She pins the pawn on e7, and if Black’s own pieces crowd the king, one hop of the knight is mate.',
    watch:
      'Black has only to play a different move on the last turn, such as moving the d7 knight to f6 instead of the other one. You haven’t lost anything if it fails.',
    lines: [
      {
        t: 'Six moves',
        pgn: `e4 {King’s pawn, as ever.} c6 {The Caro-Kann.} d4 {Take the middle.} d5 Nc3 {Guards e4.} dxe4 Nxe4 {Take back.} Nd7 {Getting ready to trade knights on f6. That’s perfectly good.} Qe2 {An odd-looking square. She’s looking at e7, through your knight.}
          Ngf6? {Natural as breathing, and it loses on the spot.} Nd6# {The pawn on e7 could take him, except it’s pinned to the king. And the king’s own family has him boxed in.}`,
        end: 'They call that a smothered mate: the king can’t move because of his own side. There’s a bigger one waiting for you under the checkmates.',
      },
    ],
  },
  {
    id: 'noahsark',
    side: 'b',
    t: 'Noah’s Ark',
    s: 'Pawns shut a bishop in',
    at: 10,
    idea: 'In the Ruy Lopez, White’s bishop steps back to b3. If the queen’s off chasing pawns, yours march up on the queen’s side and lock him in for good. The trick is so old, they say Noah played it.',
    watch:
      'If you’re White: play c3 early, so your bishop has a way out through c2. And don’t take back on d4 with the queen.',
    lines: [
      {
        t: 'Lock the door',
        pgn: `e4 e5 {Meet it in the middle.} Nf3 Nc6 {Guard the pawn.} Bb5 a6 {Ask him to decide.} Ba4 d6 {Guard e5 again.} d4 b5 {Chase the bishop first.} Bb3 Nxd4 {Now trade in the middle.} Nxd4 exd4 {Take back.}
          Qxd4? {Looks free.} c5 {Kick her, and start building the ark.} Qd5 {She threatens mate on f7 and your rook as well.} Be6 {Covers both.} (Rb8 {Saves the rook, and she takes on f7. Mate.}) Qc6+ {One more check.}
          Bd7 {Block, and hit her again.} Qd5 c4 {And the door’s shut. That bishop isn’t going anywhere.}`,
        end: 'White gets a pawn or two for the bishop, and that’s all. You’re well ahead.',
      },
    ],
  },
  {
    id: 'elephant',
    side: 'b',
    t: 'The Elephant Trap',
    s: 'A pinned knight that isn’t',
    at: 8,
    idea: 'In the Queen’s Gambit, White’s bishop pins your knight to your queen, so the pawn on d5 looks free. It isn’t: you’ve a check on b4 that wins everything back, and more.',
    watch: 'If you’re White: just play e3 and get your pieces out. The pawn on d5 is guarded after all.',
    lines: [
      {
        t: 'Let the queen go',
        pgn: `d4 d5 {Stake your claim.} c4 e6 {Hold the middle.} Nc3 Nf6 {Guard d5.} Bg5 Nbd7 {Looks as if you forgot about d5.} cxd5 exd5 {Take back.} Nxd5? {“He’s pinned,” thinks White.}
          Nxd5 {Pinned, my foot. Take!} Bxd8 {There goes your queen.} Bb4+ {And here’s the point. White’s king has nowhere to go, so the queen has to block.} Qd2 {Forced.} Kxd8 {Take the bishop first. The queen’s pinned. She’ll keep.}`,
        end: 'She can take your bishop or you’ll take her. Either way, when the dust settles you’re a whole piece up for one pawn.',
      },
    ],
  },
  {
    id: 'lasker',
    side: 'b',
    t: 'The Lasker Trap',
    s: 'The pawn that wouldn’t be a queen',
    at: 4,
    idea: 'It’s the most famous <b>knight promotion</b> there is. Your pawn marches from d5 all the way to g1, and making a queen there would be a mistake.',
    watch:
      'If you’re White: don’t play e3 against that pawn on d4. Bring out your knight to f3, and you’re simply a pawn up.',
    lines: [
      {
        t: 'Ask for a knight',
        pgn: `d4 d5 {Fair enough.} c4 e5 {Hits back at once. It’s called the Albin, and it’s a gamble.} dxe5 d4 {Push past. That pawn’s a nuisance.} e3? {Tries to get rid of it.} Bb4+ {Check first.} Bd2 dxe3 {Leave the bishop hanging!}
          Bxb4? {White should take the pawn instead.} exf2+ {Check. If the king takes, you take his queen.} Ke2 {So he guards her.} fxg1=N+ {<b>A knight, with check.</b> No time for White to take your queen.} (fxg1=Q {Then White takes your queen with check, takes the new one with the rook, and it’s all for nothing.}) Ke1 {Taking him with the rook drops the queen to your bishop on g4.}
          Qh4+ {And now the queen joins in.}`,
        end: 'You’re a piece up, and White’s king will never castle. Bring the bishop out to g4 and the other knight to c6, and finish it.',
      },
    ],
  },
  {
    id: 'shilling',
    side: 'b',
    t: 'The Shilling Trap',
    s: 'An old coffee-house hustle',
    at: 6,
    idea: 'Against the Italian, hop your knight to d4 and leave a pawn hanging. If White gets greedy, your queen and knight mate the king on move seven. It’s named for Blackburne, an English master who played all comers for a shilling a game.',
    watch:
      'It’s a <b>bad move against anybody who knows</b>: White just takes your knight, or castles, and is better. Good for a laugh. If you’re White, leave the pawn alone.',
    lines: [
      {
        t: 'Let White be greedy',
        pgn: `e4 e5 {Nothing to see here.} Nf3 Nc6 {All normal.} Bc4 Nd4 {“Oh dear, my pawn on e5.”} Nxe5? {Can’t resist.} Qg5 {Hits the knight, and the pawn on g2 as well.} Nxf7? {Forks queen and rook. Looks wonderful.}
          Qxg2 {Never mind the fork.} Rf1 {Saves the rook.} Qxe4+ {Check.} Be2? {The queen was the only block, and she’d have been lost. But look who’s standing around the king now.} Nf3# {Smothered. The bishop’s pinned, so nobody can take him.}`,
        end: 'Pocket your shilling. But don’t make a habit of it.',
      },
    ],
  },
  {
    id: 'fishingpole',
    side: 'b',
    t: 'The Fishing Pole',
    s: 'Dangle a knight, open a file',
    at: 8,
    idea: 'White has castled. Put a knight on g4, back him up with the h-pawn, and hope White takes him. If the bait’s taken, your rook has the whole h-file, and the king’s sitting at the end of it.',
    watch:
      'If White doesn’t take, your knight’s only made trouble for himself, so it’s <b>a gamble, not a good opening</b>. If you’re White: leave him be, and push in the middle.',
    lines: [
      {
        t: 'Take the bait',
        pgn: `e4 e5 {King’s pawns.} Nf3 Nc6 {Same as ever.} Bb5 Nf6 {The Berlin.} O-O Ng4 {In he goes, on his own.} h3 {“Shoo.”} h5 {He stays right there.} hxg4? {Hook, line and sinker.}
          hxg4 {Your rook on h8 just woke up. And the knight on f3 has to run.} Ne1? {The natural square.} Qh4 {Two of you down the h-file, and mate is coming on h1.} f3 {Making the king a way out by f2.} g3 {Slam the door. There’s no stopping it now.} d4 Qh1# {Got him.}`,
        end: 'The king had one way out, and you shut it before you went for him. Remember that part. It works everywhere.',
      },
    ],
  },
  {
    id: 'siberian',
    side: 'b',
    t: 'The Siberian Trap',
    s: 'Sicilian players, this is for you',
    at: 6,
    idea: 'White gives up a pawn in the Sicilian to get out quickly. Line up your queen with h2, put a knight on g4, and wait for somebody to say “shoo”.',
    watch:
      'If you’re White: when the knight lands on g4 with the queen on c7 behind him, look at h2 before you do anything. A rook to d1 keeps d4 covered.',
    lines: [
      {
        t: 'The knight on d4',
        pgn: `e4 c5 {The Sicilian.} d4 cxd4 {Take it.} c3 dxc3 {And that one.} Nxc3 Nc6 {Now get your pieces out.} Nf3 e6 {Keep that bishop on c4 quiet.} Bc4 Qc7 {She’s looking straight down at h2.} O-O Nf6 {Out.} Qe2 {Getting ready to push e5.}
          Ng4 {Get ahead of it. Now it’s two of you on h2.} h3? {“Shoo.”} Nd4 {There it is! It hits her, and if anybody takes this knight, or if she runs, you’ve mate on h2. The knight on f3 can’t be in two places.}`,
        end: 'Best White can do is give up the queen for a couple of knights. It’s a well-known trick, and good players have still walked into it.',
      },
    ],
  },
  {
    id: 'budapest',
    side: 'b',
    t: 'The Budapest Trap',
    s: 'Mate with a knight on move eight',
    at: 4,
    idea: 'Against the queen’s pawn, give up your e-pawn and go get it back with both knights. If White’s busy chasing your bishop, the king gets smothered in his own bed.',
    watch: 'If you’re White: give the king some air first with e3. The bishop on b4 can wait a move.',
    lines: [
      {
        t: 'Leave the bishop',
        pgn: `d4 Nf6 {Out with a knight.} c4 e5 {A surprise.} dxe5 Ng4 {He’ll get the pawn back.} Bf4 {White holds on to it.} Nc6 {So bring a friend.} Nf3 Bb4+ {Check.} Nbd2 Qe7 {A third one on e5. And the queen’s on the king’s file now. Keep that in mind.} a3 {Chases your bishop…}
          Ngxe5 {…but he isn’t moving. Take the pawn, and let White wonder why.} axb4? {Didn’t wonder.} Nd3# {The e-pawn can’t take him, because it’s pinned by your queen. And the king can’t budge.}`,
        end: 'Look at White’s king: five of his own men around him, and not one can help.',
      },
    ],
  },
];
// #endregion
// #region checkmates worth knowing
const CH_MATES = [
  {
    id: 'm-friend',
    side: 'w',
    t: 'The queen and a friend',
    s: 'Mate in 1',
    fen: 'r4rk1/pppq1ppp/8/7Q/8/3B4/PPP2PPP/R5K1 w',
    idea: 'It’s the plainest mate there is, and you’ll use it more than all the others together: the queen lands <b>right next to the king</b>, with a friend behind her so he can’t take her.',
    watch:
      'Any friend will do: a bishop, a knight, a rook or a pawn. Look at the pawns in front of a castled king, and count who’s aiming at them.',
    lines: [
      {
        t: 'Find it',
        pgn: `Qxh7# {The bishop on d3 has her back all the way down that slant.}`,
        end: 'Two on h7 and only the king to guard it. That’s all it takes.',
      },
    ],
  },
  {
    id: 'm-ladder',
    side: 'w',
    t: 'The ladder',
    s: 'Mate in 3',
    fen: '8/8/5k2/R7/1R6/8/8/6K1 w',
    idea: 'Two rooks don’t need any help. One holds a row so the king can’t step down, and the other checks him from the next row up. Then swap jobs, and climb.',
    watch:
      'If the king walks up to a rook, <b>slide the rook to the far side</b> of the board and carry on. Don’t check just to be checking.',
    lines: [
      {
        t: 'Climb it',
        pgn: `Rb6+ {One row up. The other rook holds the fifth, so he can’t come down.} Ke7 Ra7+ {Next rung. Now this one checks and the other one holds.} Kd8 Rb8# {Top of the ladder, and nowhere left to go.}`,
        end: 'A queen and a rook do it the same way. Practice this one till you can do it half asleep.',
      },
    ],
  },
  {
    id: 'm-back',
    side: 'w',
    t: 'The back row',
    s: 'Mate in 2',
    fen: '3r2k1/2q2ppp/8/8/4Q3/8/5PPP/4R1K1 w',
    idea: 'A king tucked in behind three pawns is safe from the front, and helpless from the side. If only one piece guards his back row, <b>make it take something</b>.',
    watch:
      'It happens to you too. When you’ve nothing better to do, push a pawn in front of your king one square and give him some air.',
    lines: [
      {
        t: 'Pull the guard away',
        pgn: `Qe8+ {Give her up! The rook has to take: nothing else stops the check.} Rxe8 Rxe8# {And now nobody’s minding the back row.}`,
        end: 'The guard could only do one job. When somebody’s overworked, give him one more thing to do.',
      },
    ],
  },
  {
    id: 'm-opera',
    side: 'w',
    t: 'Morphy at the opera',
    s: 'Mate in 2',
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k',
    idea: 'Paris, 1858. Paul Morphy of New Orleans played a duke and a count in their box at the opera, with a show going on. This is how it ended, and people have been showing it to their kids ever since.',
    watch:
      'Look at what he had: every piece he owned was in the game. Black’s bishop and rook on the king’s side never moved.',
    lines: [
      {
        t: 'Finish it like Morphy',
        pgn: `Qb8+ {The whole queen, for one knight moving over.} Nxb8 {Forced. And now the d-file’s open.} Rd8# {The bishop on g5 has his back.}`,
        end: 'Rook and bishop, and a king at home on his own square. They call it the opera mate to this day.',
      },
    ],
  },
  {
    id: 'm-smother',
    side: 'w',
    t: 'The smothered mate',
    s: 'Mate in 4',
    fen: '3r3k/6pp/8/6N1/2Q5/8/1q3PPP/6K1 w',
    idea: 'It’s the prettiest mate a <b>knight</b> can give. You drive the king into the corner, make his own rook wall him in, and hop over the top. It’s more than five hundred years old.',
    watch:
      'You need the queen on the slant to g8 and the knight in reach of f7. Look for it whenever a king is in the corner behind his g and h pawns.',
    lines: [
      {
        t: 'Smother him',
        pgn: `Nf7+ {A check to get started.} Kg8 Nh6+ {Two checks at once: the knight and the queen behind him. Only the king can answer that.} Kh8 {If he goes to f8, she mates him on f7.}
          Qg8+ {Now the famous part. The king can’t take her, because the knight’s guarding. So the rook has to.} Rxg8 Nf7# {And there he sits, walled in by his own men.}`,
        end: 'Everybody remembers the first time they get to play that one for real.',
      },
    ],
  },
  {
    id: 'm-anastasia',
    side: 'w',
    t: 'Anastasia’s mate',
    s: 'Mate in 3',
    fen: 'r4rk1/pp3ppp/8/3N3Q/8/4R3/5PPP/6K1 w',
    idea: 'A knight on <b>e7</b> takes away g8 and g6, the king’s own pawn takes g7, and a rook comes down the h-file. The name’s from an old German novel.',
    watch:
      'The knight goes first. Once he’s on e7 with check, ask yourself how to open the h-file, no matter the cost.',
    lines: [
      {
        t: 'Open the file',
        pgn: `Ne7+ {Into the corner with him.} Kh8 Qxh7+ {Opens the file, at a price.} Kxh7 Rh3# {The knight has both the squares he’d like to run to.}`,
        end: 'Knight for the escape squares, rook for the check. The queen was just the crowbar.',
      },
    ],
  },
  {
    id: 'm-arabian',
    side: 'w',
    t: 'The Arabian mate',
    s: 'Mate in 2',
    fen: '5bk1/1R6/8/3N4/8/8/r4PPP/6K1 w',
    idea: 'A rook right beside the king, and a knight on <b>f6</b> that guards the rook and the way out both. It’s named for the old Arabic chess books it turns up in, from back when the game was young.',
    watch: 'A rook on the seventh row and a knight that can reach f6: that’s your cue.',
    lines: [
      {
        t: 'Rook and knight',
        pgn: `Nf6+ {He guards h7 and g8 at once.} Kh8 {The rook has the whole seventh row, so there’s only the corner.} Rh7# {Right up beside him, and the knight has the rook’s back.}`,
        end: 'Two pieces, and not another soul had to help.',
      },
    ],
  },
  {
    id: 'm-boden',
    side: 'w',
    t: 'Two bishops crossing',
    s: 'Mate in 2',
    fen: '2kr3r/pp1n1ppp/2p1p3/8/3P1B2/3B1Q2/PPP2PPP/R4RK1 w',
    idea: 'When the king castles <b>long</b>, two bishops can cross right in front of him like a pair of scissors. It’s called Boden’s mate, after an English player from back in the 1800s.',
    watch:
      'If you’ve castled long yourself, mind a bishop looking at b8. Tucking the king onto b1 early takes care of most of it.',
    lines: [
      {
        t: 'Cut the net',
        pgn: `Qxc6+ {Rips the pawn off b7. It has to take.} bxc6 Ba6# {One bishop has a6 to c8, the other has b8 and c7. Snip.}`,
        end: 'The bishops did the work. The queen only opened the door, and that’s often what a queen’s for.',
      },
    ],
  },
  {
    id: 'm-reti',
    side: 'w',
    t: 'Réti’s double check',
    s: 'Mate in 3',
    fen: 'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq',
    idea: 'Vienna, 1910. Richard Réti gave Tartakower his queen on move nine and mated him on move eleven. The secret is the <b>double check</b>: when two pieces check at once, the king has to move. Nothing else will do.',
    watch:
      'A piece that moves out of the way of another one can go nearly anywhere. When both of them give check, that’s as strong as chess gets.',
    lines: [
      {
        t: 'Two at once',
        pgn: `Qd8+ {Drag him onto the file.} Kxd8 Bg5+ {The bishop checks, and so does the rook behind him. Black could take either one, but not both.} Kc7 {If he goes to e8, the rook mates on d8.} Bd8# {And the bishop finishes it.}`,
        end: 'Tartakower was one of the best players alive. It can happen to anybody.',
      },
    ],
  },
  {
    id: 'm-damiano',
    side: 'w',
    t: 'Damiano’s mate',
    s: 'Mate in 5',
    fen: 'r4rk1/pp4p1/1qp3P1/8/4P3/8/PPP2P2/1K2QR1R w',
    idea: 'It was printed in 1512, and it’s still as good as new. With your pawn on <b>g6</b>, the queen mates on h7. She only needs to get to the h-file, and both rooks are in her way. So get rid of them. With check.',
    watch: 'It’s all checks, so Black never gets a turn to himself. That’s the only reason you can afford it.',
    lines: [
      {
        t: 'Clear the way',
        pgn: `Rh8+ {There goes the first one.} Kxh8 Rh1+ {The second steps over with a check.} Kg8 Rh8+ {There he goes too.} Kxh8 Qh1+ {And now it’s her turn.} Kg8 Qh7# {With the pawn on g6 behind her.}`,
        end: 'Two rooks for a clear road. If every move’s a check and the last one’s mate, it doesn’t matter what it cost.',
      },
    ],
  },
  {
    id: 'm-greek',
    side: 'w',
    t: 'The Greek gift',
    s: 'A winning attack',
    fen: 'r1b2rk1/ppqn1ppp/2n1p3/2ppP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ',
    idea: 'It’s the most famous sacrifice in chess: <b>bishop takes h7</b>. The king takes, the knight checks from g5, and the queen comes to h5. An Italian named Greco wrote it down four hundred years ago.',
    watch:
      'Before you give the bishop, check three things: your knight can reach g5, your queen can reach h5, and <b>no black knight can get to f6</b>. Here your pawn on e5 sees to that.',
    lines: [
      {
        t: 'Give it, and follow through',
        pgn: `Bxh7+ {Here’s your present.} Kxh7 Ng5+ {With check. If he steps up to g6 instead of back, the queen comes to d3 with check and hunts him in the open.} Kg8 Qh5 {Mate on h7 is coming, and there’s no knight on f6 to stop it.} Rd8 {Makes the king a way out.}
          Qxf7+ {Take this one first. You’ll see why.} (Qh7+ {Then he slips out by f8, and there’s no finish. There’s something to take first.}) Kh8 Qh5+ {Back again, now that f7’s gone.} Kg8 Qh7+ {Now.} Kf8 Qh8+ {Keep him moving.} Ke7 Qxg7+ {Round the back.} Ke8 Qf7# {The knight has her back, and that’s that.}`,
        end: 'You won’t remember every check, and you don’t need to. Remember the start: bishop takes h7, knight g5, queen h5. The rest you’ll find.',
      },
    ],
  },
];
/* the school's rooms, in order */
const CH_SCHOOL = [
  { t: 'Openings with White', list: CH_OPEN_W },
  { t: 'Openings with Black', list: CH_OPEN_B },
  { t: 'Famous traps', list: CH_TRAPS },
  { t: 'Checkmates worth knowing', list: CH_MATES },
];
// #endregion
