/* v3.285: the tactics and endgames in Bobby's chess library. They're lessons like the school's (3240, 3250), each from a position of its
   own, and they're opened the same way. solo: too long to ask for from memory; play: 'w' or 'd', what you have to do against Bobby to
   earn the star (win it, or hold the draw); show: you're shown it first, and only then asked */
// #region tactics
const CH_TACTICS = [
  {
    id: 't-fork',
    side: 'w',
    t: 'The knight fork',
    s: 'One knight, two targets',
    fen: 'r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/R3K2R w KQkq',
    idea: 'A knight can hit two things at once, and nothing can stand in his way. When one of the two is the king, the other one’s lost.',
    watch:
      'Look for squares where a knight would touch the king and something else. c7 and f7 are the famous ones, and c2 and f2 are the ones to guard at home.',
    lines: [
      {
        t: 'King and rook',
        pgn: `Nxc7+ {Check, and he’s on the rook in the corner too. The king has to deal with the check.} Kd7 Nxa8 {Thank you kindly. A whole rook.}`,
        end: 'He may not get out of that corner again. It doesn’t matter: you got a rook and a pawn for him.',
      },
    ],
  },
  {
    id: 't-forktrick',
    side: 'b',
    t: 'The fork trick',
    s: 'Give a knight and get a piece back',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq',
    idea: 'A pawn can fork as well as a knight can. Here White has just put a bishop on c4 beside the knights, and that lets you take the middle by force.',
    watch:
      'You need the d-pawn ready to go to d5 with nothing in the way. If you’re White, bring out the bishop to b5 instead, or guard e4 first.',
    lines: [
      {
        t: 'Take, then fork',
        pgn: `Nxe4 {Give the knight for a pawn…} (Bc5 {That’s a fine move, and level. But there’s something better.}) Nxe4 d5 {…and one pawn hits the bishop and the knight. White can only save one.} Bd3 dxe4 {There’s your piece back.} Bxe4 Bd6 {Even, and now you’ve got the easy game: open lines and a pawn in the middle.}`,
        end: 'You didn’t win anything. You got rid of White’s middle, and at your level that’s often better than a pawn.',
      },
    ],
  },
  {
    id: 't-double',
    side: 'w',
    t: 'The queen’s double attack',
    s: 'Check, and something loose',
    fen: 'rnbqkbnr/pppp2pp/5p2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq',
    idea: 'The queen goes in eight directions, so she’s the best forker there is. She wants a king with an open line, and something nobody’s guarding.',
    watch:
      'Black guarded e5 with the f-pawn. That’s called the Damiano, and it opens the king’s own diagonal. <b>Don’t move the f-pawn early</b> without a very good reason.',
    lines: [
      {
        t: 'Punish the f-pawn',
        pgn: `Nxe5 {Take it anyway!} (Bc4 {A good move. But you can have more.}) fxe5 Qh5+ {In she comes. If the king steps to e7, it’s worse: she takes on e5 and the hunt’s on.} g6 Qxe5+ {King and rook, both at once.} Qe7 Qxh8 {And there’s the rook.}`,
        end: 'You gave a knight and got a rook and two pawns. Get your queen home before she’s missed.',
      },
    ],
  },
  {
    id: 't-pin',
    side: 'w',
    t: 'The pin',
    s: 'He can’t move, so hit him again',
    fen: 'r2qkb1r/ppp2ppp/2np1n2/1B2p3/3PP1b1/2N2N2/PPP2PPP/R1BQK2R w KQkq',
    idea: 'Your bishop on b5 pins the knight on c6 to the king. He isn’t allowed to move. So don’t just sit there: attack him with something cheap.',
    watch:
      'A pawn’s the best thing to attack a pinned piece with. When you’re the one that’s pinned, break it at once, before the pawn comes.',
    lines: [
      {
        t: 'Pile on with a pawn',
        pgn: `d5 {A pawn hits the knight, and he’s nailed down.} (Bxc6+ {You get a pair of doubled pawns for your bishop. A pawn push gets you the whole knight.}) Bd7 {Breaks the pin, one move too late.} dxc6 {There he goes.} bxc6 Bd3 {Back out of the way, with an extra piece.}`,
        end: 'Pin it, then win it. If a piece can’t run, look for a pawn that can reach him.',
      },
    ],
  },
  {
    id: 't-skewer',
    side: 'w',
    t: 'The skewer',
    s: 'A pin back to front',
    fen: '4r3/pp3p1p/6p1/4k3/8/1P3P2/P5PP/2R3K1 w',
    idea: 'In a pin the big piece is behind. In a skewer it’s in front: he has to get out of the way, and you take what’s behind him.',
    watch:
      'Look for a king and a rook, or a king and a queen, on the same line. It turns up most in endings, when kings go walking.',
    lines: [
      {
        t: 'Straight through',
        pgn: `Re1+ {The king has to step off the line…} (Rc7 {Active, but it only bothers a pawn. Look at that e-file.}) Kd6 Rxe8 {…and there’s a rook behind him.}`,
        end: 'If his king had been next to the rook, he could have taken back. Always check who’s guarding the one at the back.',
      },
    ],
  },
  {
    id: 't-discovered',
    side: 'w',
    t: 'The discovered attack',
    s: 'One piece moves, and the one behind shoots',
    fen: 'r1b1kbnr/pp3ppp/1q2p3/3pP3/3n4/3B1N2/PP3PPP/RNBQK2R w KQkq',
    idea: 'Your queen’s looking down the d-file, with your own bishop in the way. If the bishop leaves <b>with a check</b>, Black has no time to save anything.',
    watch:
      'This comes straight out of the French Defense. If you’re Black there, get the bishop to d7 first, and then you can take on d4.',
    lines: [
      {
        t: 'The French trap',
        pgn: `Nxd4 {Take the knight, and let her take back.} (O-O {Black’s a pawn up, and he’ll be glad to swap knights. You had better.}) Qxd4 {She thinks she’s won a pawn.} Bb5+ {The bishop gets out of the way with a check, and your queen’s looking right at hers.} Bd7 Bxd7+ {Swap first, with another check.} Kxd7 Qxd4 {And there she goes.}`,
        end: 'A queen for a bishop. Whenever two pieces of yours stand on the same line, ask what the front one could do on his way out.',
      },
    ],
  },
  {
    id: 't-disccheck',
    side: 'w',
    t: 'The discovered check',
    s: 'The free move',
    fen: 'rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq',
    idea: 'When a piece steps aside and leaves the king in check from behind it, that piece gets a <b>free move</b>. He can go anywhere and take anything.',
    watch:
      'This is the old catch in Petrov’s Defense: Black took on e4 too soon, and moved his knight when your queen came to e2. He should have left the knight and brought his queen to e7.',
    lines: [
      {
        t: 'The Petrov catch',
        pgn: `Nc6+ {Check from the queen, and the knight’s on hers. He could have gone anywhere.} (Ng6+ {You’ve got the idea. That one gets a rook, though, and there’s a queen to be had.}) Qe7 {She blocks, and it doesn’t help.} Nxe7 {Queen for a knight.}`,
        end: 'Before you let a queen line up with your king, look at what’s standing between them.',
      },
    ],
  },
  {
    id: 't-guard',
    side: 'w',
    t: 'Taking the guard',
    s: 'Get rid of the piece that’s holding it',
    fen: 'r1bq1rk1/pp2bppp/2n1pn2/6B1/3P4/2NQ1N2/PPB2PPP/R4RK1 w',
    idea: 'Your queen and bishop are both aimed at h7. One thing stops the mate: the knight on f6. So take him.',
    watch:
      'Ask it every time something nearly works: <b>who’s stopping me?</b> Then see whether you can take him, chase him or pin him.',
    lines: [
      {
        t: 'The knight on f6',
        pgn: `Bxf6 {Now nobody’s looking after h7.} (Qxh7+ {The knight takes her. First things first.}) Bxf6? {The natural move, and it’s mate. Black had to let a piece go, and push the g-pawn.} Qxh7# {There it is.}`,
        end: 'A knight on f6 is the best friend a castled king has. When he goes, start looking.',
      },
    ],
  },
  {
    id: 't-deflect',
    side: 'w',
    t: 'Deflection',
    s: 'Drag a guard off his post',
    fen: 'r5k1/1p3qp1/p1p5/3p4/3P4/2P2Q2/PP3PP1/2K4R w',
    idea: 'The queens are facing each other, and Black’s is guarded by the king. So make the king go somewhere else.',
    watch: 'You’ll often give something up for it. Count what you get at the end, not what you spend at the start.',
    lines: [
      {
        t: 'Pull the king away',
        pgn: `Rh8+ {The king has to take…} (Qxf7+ {That’s only a swap of queens. You can have his for a rook.}) Kxh8 Qxf7 {…and nobody’s left to guard the queen.}`,
        end: 'A rook for a queen. The move looks mad until you see who was tied to what.',
      },
    ],
  },
  {
    id: 't-decoy',
    side: 'w',
    t: 'The decoy',
    s: 'Make him stand where you want him',
    fen: '8/pp3pk1/4p1p1/4N1q1/8/7Q/PP3PP1/6K1 w',
    idea: 'Your knight would love to take on f7 with a fork, but the king’s on the wrong square. So put him on the right one, whatever it costs.',
    watch:
      'Petrosian finished a game this way against Spassky in their 1966 title match. Even the best of us sit up when a queen’s given away.',
    lines: [
      {
        t: 'The queen for a square',
        pgn: `Qh8+ {A present! He can’t refuse it.} (Nxf7 {The king just takes him. He’s guarding f7, so get him away first.}) Kxh8 Nxf7+ {King and queen, forked. That’s why he had to be on h8.} Kg7 Nxg5 {And you’re a knight ahead.}`,
        end: 'You’ve given a queen and got one back, with a knight and a pawn for your trouble.',
      },
    ],
  },
  {
    id: 't-overload',
    side: 'w',
    t: 'The overworked piece',
    s: 'One guard, two jobs',
    fen: '3r2k1/pp2qppp/8/4b3/8/2P1Q2P/PP3PP1/3R2K1 w',
    idea: 'Black’s queen is looking after the rook on d8 <b>and</b> the bishop on e5. She can’t do both. Make her do one, and take the other.',
    watch: 'Count what each guard is guarding. If the answer’s two things, there’s nearly always something there.',
    lines: [
      {
        t: 'Give her a choice',
        pgn: `Rxd8+ {She has to take back.} (Qxe5 {Not yet: his queen takes yours. She has to be called away first.}) Qxd8 Qxe5 {And nobody’s minding the bishop.} Qd1+ Kh2 {That’s what the pawn on h3 was for.}`,
        end: 'You’re a bishop up. Without that little pawn move on h3, the last check would have been mate. It’s all one game.',
      },
    ],
  },
  {
    id: 't-between',
    side: 'b',
    t: 'The in-between move',
    s: 'Don’t take back just yet',
    fen: 'r1bBkb1r/pppn1ppp/8/3n4/3P4/8/PP2PPPP/R2QKBNR b KQkq',
    idea: 'White’s bishop has just taken your queen. Everybody’s hand goes straight to the bishop. Stop and look for a <b>check</b> first.',
    watch:
      'It’s the Elephant Trap, from the Queen’s Gambit. The Germans call a move like this a Zwischenzug, and I’ve never once said it right.',
    lines: [
      {
        t: 'First, a check',
        pgn: `Bb4+ {There’s only one thing White can do about it: put his queen in the way.} (Kxd8 {Now you’re a queen down for a knight and a bishop, and that’s the end of it. Look for a check.}) Qd2 Bxd2+ {There’s your queen back.} Kxd2 Kxd8 {And <b>now</b> you take the bishop.}`,
        end: 'You’ve come out a whole knight ahead. Before you take back, ask if there’s something better to do first.',
      },
    ],
  },
  {
    id: 't-trapped',
    side: 'w',
    t: 'The trapped piece',
    s: 'Shut the gate behind him',
    fen: 'r4rk1/pp3ppp/4pn2/8/8/3B1N2/bPP2PPP/2KRR3 w',
    idea: 'Black’s bishop has helped himself to a pawn on a2. One pawn move, and he can’t get out.',
    watch:
      'Fischer did this in the first game of his 1972 match with Spassky: he took a pawn on h2, and the bishop never came home. Think about the way back <b>before</b> you go.',
    lines: [
      {
        t: 'Close the door',
        pgn: `b3 {There’s the gate shut.} (Bc4 {He’ll just take that bishop, and walk out. Shut the gate.}) a5 {Hoping to break it open.} Kb2 {No hurry. Walk over and collect him.} a4 Kxa2 {Got him.} axb3+ Kxb3 {And he’s yours, for a couple of pawns.}`,
        end: 'Bishops get caught in corners, and queens get caught when they go shopping for pawns.',
      },
    ],
  },
  {
    id: 't-windmill',
    side: 'w',
    t: 'The windmill',
    s: 'Check, take, check, take',
    fen: 'r3rnk1/pb3pp1/3pp2p/1q4BQ/1P1P4/4N1R1/P4PPP/4R1K1 w',
    idea: 'A rook and a bishop take turns giving check. In between, the rook eats whatever he likes. Carlos Torre did it to the old champion Emanuel Lasker, in Moscow in 1925.',
    watch:
      'It needs a king in the corner, a bishop on the long diagonal, and a rook on the seventh row. If you ever see it, don’t stop early.',
    lines: [
      {
        t: 'Torre and Lasker',
        pgn: `Bf6 {Leaves the queen hanging. He means it.} (Qxh6 {Pretty, but the pawn takes her, and there’s no mate. The bishop has to move first.}) Qxh5 Rxg7+ {The wheel starts to turn.} Kh8 {The only square.} Rxf7+ {The rook takes, and the bishop gives the check.} Kg8 Rg7+ {Back again.} Kh8 Rxb7+ {There goes a bishop.} Kg8 Rg7+ {Once more round.} Kh8 Rg5+ {And now it’s her turn.} Kh7 Rxh5 {The queen’s back, and three more things with her.}`,
        end: 'White came out two pawns up, with a third to follow on h6, and won it. Lasker had been champion of the world for twenty-seven years, and it still happened to him.',
      },
    ],
  },
  {
    id: 't-perpetual',
    side: 'w',
    t: 'Perpetual check',
    s: 'Losing? Then don’t stop checking',
    fen: '6k1/2q3p1/8/8/8/8/rr2Q1PP/6K1 w',
    idea: 'Black’s two rooks up, and he’s about to finish you. But his king has nowhere to hide. Check him forever, and it’s a draw.',
    watch:
      'When you’re winning, look after your king first. Half a point is a lot to hand back for want of one pawn move.',
    lines: [
      {
        t: 'Round and round',
        pgn: `Qe8+ {He’s only got the one square.} (Qe6+ {Close! But then he can step into the corner, and you’ve lost the thread.}) Kh7 Qh5+ {And there’s only the one back.} Kg8 Qe8+ {You see how it goes.} Kh7 Qh5+ {The same position again and again. That’s a draw.}`,
        end: 'If the same position comes up three times, with the same side to move, either player can call it a draw.',
      },
    ],
  },
  {
    id: 't-stalemate',
    side: 'w',
    t: 'Saved by stalemate',
    s: 'Give everything away',
    fen: '5Q2/1R4pk/5p2/4p2p/4P2P/6q1/4r3/7K w',
    idea: 'You’re about to be mated. But look at your side: the king can’t move, and neither can the pawns. If you could get rid of your queen and your rook, it’d be stalemate.',
    watch:
      'Larry Evans saved half a point against Samuel Reshevsky like this, in the American championship of 1963. When you’re winning, always leave the other fellow a move.',
    lines: [
      {
        t: 'Take them, please',
        pgn: `Qg8+ {Here, have a queen.} (Rxg7+ {His queen takes, yours takes back, his king takes her, and you’re left with two pawns against a rook. Get rid of the queen first.}) Kxg8 Rxg7+ {And a rook. If he won’t take it, the rook goes on checking him along the row forever.} Kxg7 {Stalemate! You haven’t a move, and you’re not in check. It’s a draw.}`,
        end: 'A desperate piece like that is called a desperado. It’s worth remembering when everything’s gone wrong.',
      },
    ],
  },
];
// #endregion
// #region endgames
const CH_ENDINGS = [
  {
    id: 'e-queen',
    side: 'w',
    solo: true,
    show: true,
    play: 'w',
    t: 'Mate with the queen',
    s: 'King and queen against a king',
    fen: '8/8/8/4k3/8/8/8/3QK3 w',
    idea: 'A pawn’s become a queen, and now you have to finish it. The queen can’t do it alone. She shuts the king in a corner, and then your own king walks over to help.',
    watch:
      'Keep her <b>a knight’s move away</b> from his king, and copy him. When he’s down to two squares, <b>stop</b>, or it’s stalemate, and all that work’s for nothing.',
    lines: [
      {
        t: 'The dance',
        pgn: `Qd3 {A knight’s move from him. The whole d-file’s shut to him now.} Kf4 Qe2 {He stepped down and right. So does she.} Kf5 Qe3 {He goes up, she goes up. Just copy him.} Kf6 Qe4 Kf7 Qe5 {The box gets smaller, and there hasn’t been one check.} Kg6 Qf4 Kg7 Qf5 Kg8 Qf6 Kh7 Qg5 {Still a knight’s move away.} Kh8 {In the corner. Now <b>stop the queen</b>: he’s got h7 and h8 to shuffle between, and that’s all you want.}
          Ke2 {And here comes your king.} Kh7 Kf3 Kh8 Kf4 Kh7 Kf5 Kh8 Kf6 {Close enough to stand behind her.} Kh7 Qg7# {And that’s that.}`,
        end: 'Copy him to the edge, stop when he’s in the corner, and fetch your king. You can do it against anybody.',
      },
    ],
  },
  {
    id: 'e-rook',
    side: 'w',
    solo: true,
    show: true,
    play: 'w',
    t: 'Mate with the rook',
    s: 'King and rook against a king',
    fen: '8/8/3k4/7R/3K4/8/8/8 w',
    idea: 'The rook holds a row like a fence. When the two kings stand face to face, a check from the side pushes him back a row. Then you do it again.',
    watch:
      'If the king comes at your rook, run her to the far side. And if he won’t step across from yours, make a <b>waiting move</b> with the rook, and he’ll have to.',
    lines: [
      {
        t: 'Row by row',
        pgn: `Rh6+ {The kings are face to face, so check: he has to go back a row.} Kd7 Kd5 {Follow him.} Kc7 Kc5 {Face to face again, but he’s coming for the rook, so mind.} Kb7 Rg6 {A waiting move. He’s run out of good ones.} Kc7 {Face to face, and it’s your turn. That’s what the wait was for.} Rg7+ {Back another row.} Kd8 Kd6 {Face to face, and he’s the one who has to move.} Ke8 Ke6 Kf8 {He’s going for the rook…}
          Rb7 {…so she runs right across.} Kg8 Kf6 {Now chase him to the corner.} Kh8 Kg6 {No way out but one.} Kg8 Rb8# {Face to face, and check on the last row.}`,
        end: 'Face to face, check. Not face to face, bring the king or wait a move. That’s the whole of it.',
      },
    ],
  },
  {
    id: 'e-front',
    side: 'w',
    show: true,
    play: 'w',
    t: 'King in front of the pawn',
    s: 'One pawn, and how to queen it',
    fen: '4k3/8/8/4K3/4P3/8/8/8 w',
    idea: 'With one pawn left, the <b>king goes first</b>. If yours gets two rows ahead of the pawn, he clears the road and it walks through.',
    watch:
      'Push the pawn too soon and it runs into his king, and then it’s a draw. When the kings face each other with one square between, the one who <b>doesn’t</b> have to move is the winner. That’s called the opposition.',
    lines: [
      {
        t: 'Clear the road',
        pgn: `Ke6 {Straight at him, with the pawn left at home.} (Kf5 {You’re drifting. Keep in front of your pawn, and take the ground.}) Kf8 {He has to step aside. He’d rather stay.} Kd7 {Step to the other side. Now three squares of the road are yours: e6, e7 and e8.} Kf7 e5 {Now she can walk.} Kf8 e6 Kg7 e7 Kf7 e8=Q+ {And there’s your queen, with a check.}`,
        end: 'King first, pawn after. Say it to yourself every time.',
      },
    ],
  },
  {
    id: 'e-back',
    side: 'b',
    show: true,
    play: 'd',
    t: 'Straight back',
    s: 'Holding a draw against a pawn',
    fen: '8/3k4/3P4/3K4/8/8/8/8 b',
    idea: 'You’ve only a king, and White’s king is <b>behind</b> his pawn. You can hold this forever, if you know one thing: when you have to go back, go <b>straight</b> back.',
    watch: 'Go back at a slant and you lose. Straight back, and when his king steps up, step across from him.',
    lines: [
      {
        t: 'One right move at a time',
        pgn: `Kd8 {Straight back. It’s the only move that holds.} (Kc8 {Now his king comes to c6, and the pawn goes through. Straight back!}) (Ke8 {Now his king comes to e6, and the pawn goes through. Straight back!}) Ke6 Ke8 {Step across from him. Again it’s the only move.} (Kc8 {Then his king gets to e7, and it’s over. Face him.}) d7+ Kd8 {And if his king comes to d6 to hold the pawn, you’ve no move at all. That’s stalemate.} Kd6`,
        end: 'He has to give up the pawn or stalemate you, and it’s a draw either way.',
      },
    ],
  },
  {
    id: 'e-square',
    side: 'b',
    show: true,
    t: 'The square of the pawn',
    s: 'Can your king catch it?',
    fen: '8/8/8/P7/4k3/8/8/7K b',
    idea: 'Don’t count moves on your fingers. Draw a <b>square</b> from the pawn to the far end: three rows up from a5, so three files across, a to d. If your king can step into it, he catches the pawn.',
    watch:
      'A pawn that’s still at home can go two squares on its first move, so count it as if it were one square farther on.',
    lines: [
      {
        t: 'Step into the square',
        pgn: `Kd5 {Into the square, and just in time.} (Ke5 {That’s outside it, and the pawn’s away. You have to be on the d-file.}) (Kd4 {The right file but the wrong row. The square starts at a5.}) a6 {The square gets smaller…} Kc6 {…and you stay inside it.} a7 Kb7 {Got it.}`,
        end: 'It works the other way too: if his king can’t step into the square of your pawn, just run.',
      },
    ],
  },
  {
    id: 'e-break',
    side: 'w',
    show: true,
    t: 'The breakthrough',
    s: 'Three pawns against three',
    fen: '8/ppp5/8/PPP5/8/7k/8/7K w',
    idea: 'Three against three, and it looks locked. But yours are nearly home, and his haven’t moved. Give away two, and the third gets through.',
    watch:
      '<b>The middle one goes first.</b> If it’s Black’s move here, he plays the middle one himself, and it’s all off.',
    lines: [
      {
        t: 'Two for one',
        pgn: `b6 {The middle one!} (a6 {He takes with the b-pawn, and it goes nowhere. It has to be the middle one.}) (c6 {He takes it, or just steps past. The middle one goes first.}) cxb6 a6 {Now the a-pawn, to drag the b-pawn off.} bxa6 c6 {And there’s nobody left to stop this one.} a5 c7 a4 c8=Q+ {A queen, and with check.}`,
        end: 'If he takes with the a-pawn instead, push the c-pawn. It works on either side.',
      },
    ],
  },
  {
    id: 'e-outside',
    side: 'w',
    show: true,
    t: 'The outside passed pawn',
    s: 'Send him the wrong way',
    fen: '8/5p1p/3k2p1/8/P2K4/6P1/5P1P/8 w',
    idea: 'You have a pawn far from all the others. You don’t mean to queen it. You mean to make his king run after it, while yours goes and eats everything else.',
    watch:
      'It’s the best thing to have in a pawn ending. When you’re swapping pawns off, try to end up with the one that’s farthest away.',
    lines: [
      {
        t: 'The long errand',
        pgn: `a5 {Off you go.} Kc6 {He has to follow it, or it’s a queen.} a6 {Farther still.} Kb6 Ke5 {And your king goes the <b>other</b> way.} Kxa6 {There goes your pawn. You’re glad to see it go.} Kf6 {In among his pawns, and he’s a whole board away.} Kb6 Kxf7 {And he’ll never be back in time.}`,
        end: 'The rest of his pawns go the same way, and then one of yours will queen.',
      },
    ],
  },
  {
    id: 'e-lucena',
    side: 'w',
    show: true,
    play: 'w',
    t: 'Building a bridge',
    s: 'Rook and pawn against rook: the win',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w',
    idea: 'Your pawn’s one step from home, and your own king’s in the way. If he steps out, the rook checks him till doomsday. So bring your rook up to stand between them. They call it the <b>Lucena position</b>, and it’s the one everybody has to know.',
    watch: 'The rook goes to the <b>fourth row</b>. Any closer or any farther, and the bridge comes up short.',
    lines: [
      {
        t: 'The bridge',
        pgn: `Rd1+ {First push his king a file away.} Ke7 Rd4 {The bridge. It looks like nothing yet.} Ra1 Kc7 {Out steps the king.} Rc1+ Kb6 {Never far from the pawn.} Rb1+ Kc6 {Still looking after it.} Rc1+ Kb5 {Down toward the bridge…} Rb1+ Rb4 {…and the rook steps in between. No more checks.}`,
        end: 'Nothing stops the pawn now. Learn this one by heart: a great many rook endings are trying to get here.',
      },
    ],
  },
  {
    id: 'e-philidor',
    side: 'b',
    show: true,
    t: 'The third-row defense',
    s: 'Rook and pawn against rook: the draw',
    fen: '4k3/R7/8/3KP3/8/8/8/1r6 b',
    idea: 'You’re a pawn down with only a rook. Put her on your <b>third row</b> and his king can’t come forward. It’s <b>Philidor’s position</b>, from the 1700s, and it’s a dead draw.',
    watch:
      'Wait on the third row until the <b>pawn</b> steps onto it. That very moment, run to the far end and check from behind: his king has nowhere to hide.',
    lines: [
      {
        t: 'Wait, then run',
        pgn: `Rb6 {The third row. His king’s shut out.} Rh7 Ra6 {Just wait. Side to side, as long as he likes.} e6 {He pushes. The pawn’s standing where his king wanted to hide.} Ra1 {Now! All the way down.} Kd6 Rd1+ {Check…} Ke5 Re1+ {…and check. He can’t get away from it without losing the pawn.}`,
        end: 'With this one and the bridge, you know more about rook endings than most people ever will.',
      },
    ],
  },
  {
    id: 'e-bishop',
    side: 'b',
    show: true,
    play: 'd',
    t: 'The wrong bishop',
    s: 'A bishop and a pawn down, and it’s a draw',
    fen: '8/3k4/P7/8/8/4B3/8/K7 b',
    idea: 'White has a pawn on the edge, and a bishop that <b>can’t touch the corner</b> where it queens. a8 is a light square, and his bishop’s on the dark ones. Get your king in the corner, and nothing on earth will shift him.',
    watch:
      'Remember it when you’re losing: give up anything to get a pawn on the edge and the wrong bishop. When you’re winning, keep a second pawn.',
    lines: [
      {
        t: 'Into the corner',
        pgn: `Kc7 {Toward the corner.} (Kc8 {Now his bishop covers b8 and shuts you out. Stay close.}) Kb2 Kb8 {There’s a light square he can’t cover, and you’re next to it.} (Kc6 {Then his bishop comes to a7, and you’ll never get in.}) Kc3 Ka8 {In. Now it’s just back and forth.} Kb4 Kb8 Kb5 Ka8 Kb6 Kb8 a7+ Ka8 {Now if his king stays close it’s stalemate, and if he backs off you’re out again.}`,
        end: 'A whole bishop and a pawn, and he can’t win. Isn’t that something?',
      },
    ],
  },
  {
    id: 'e-queenpawn',
    side: 'w',
    solo: true,
    show: true,
    play: 'w',
    t: 'Queen against a pawn',
    s: 'It’s one step from being a queen',
    fen: '8/8/2K5/8/8/8/3kp3/5Q2 w',
    idea: 'His pawn’s about to queen, and your king’s far off. Check him and pin him until his king has to stand <b>in front of his own pawn</b>. Every time he does, your king gets a free step.',
    watch:
      'It works against a pawn on the b, d, e or g-file. On the a, c, f and h-files he’s usually saved by a stalemate trick, unless your king’s close.',
    lines: [
      {
        t: 'Step by step',
        pgn: `Qf4+ {Get at him.} Kd1 Qd4+ Kc2 Qe3 {Hits the pawn, so he has to come back to it.} Kd1 Qd3+ {This is the one. He can’t leave the pawn…} Ke1 {…so he has to stand in front of it.} Kd5 {And that’s a free step for your king.} Kf2 Qd2 {And round again.} Kf1 Qf4+ Kg2 Qe3 Kf1 Qf3+ {The same again from the other side.} Ke1 Kd4 {Another free step.} Kd2 Qd3+ Ke1 Ke3 {That’s near enough. The pawn can’t move, and he can’t stay.} Kf1 Qxe2+ {Got it. Now it’s just the mate.} Kg1 Kf3 {She can’t mate by herself: if she went next to him now, he’d take her. So bring the king first.} Kh1 Qg2# {And there it is.}`,
        end: 'Check, pin, drive him in front of the pawn, step up. As many times as it takes.',
      },
    ],
  },
  {
    id: 'e-reti',
    side: 'w',
    show: true,
    t: 'Réti’s king walk',
    s: 'Two errands at once',
    fen: '7K/8/k1P5/7p/8/8/8/8 w',
    idea: 'It looks hopeless. You can’t catch his pawn, and he can catch yours. Richard Réti showed the answer in 1921: walk down the <b>slant</b>, and go toward both at once.',
    watch: 'On a chessboard, a slanted walk is no longer than a straight one. That’s all the trick there is.',
    lines: [
      {
        t: 'Down the slant',
        pgn: `Kg7 {Closer to his pawn, and closer to yours.} (Kh7 {Straight down’s too slow. You’re only chasing one of them.}) h4 Kf6 {Still both.} Kb6 {He goes for your pawn, so…} Ke5 {…now you’re one move from helping yours, and one move from catching his. He can’t stop both.} (Kg5 {Now you’re only chasing his pawn again, and it’s too quick for you.}) h3 Kd6 {You’ve reached your own pawn.} h2 c7 Kb7 Kd7 {They queen together, and it’s a draw.} h1=Q c8=Q+`,
        end: 'He took a dead lost position and drew it by walking at an angle. People have been showing it to each other ever since.',
      },
    ],
  },
  {
    id: 'e-saavedra',
    side: 'w',
    show: true,
    t: 'The Saavedra',
    s: 'A priest, a pawn, and one move nobody saw',
    fen: '8/8/1KP5/3r4/8/8/8/k7 w',
    idea: 'In 1895 a Glasgow newspaper printed this as a draw. A priest living there, Father Fernando Saavedra, saw that White could win it, by <b>not</b> making a queen.',
    watch: 'He wasn’t a famous player, and he’s remembered for this one move. You never know which one it’ll be.',
    lines: [
      {
        t: 'The one move',
        pgn: `c7 {Threatens to queen, and he can’t get in front of it.} Rd6+ Kb5 {Keep off the c-file, or the rook gets round behind you.} (Kb7 {Then the rook goes to d7, and pins the pawn.}) (Kc5 {Then the rook goes to d1, and to c1 behind you when you queen.}) Rd5+ Kb4 Rd4+ Kb3 Rd3+ Kc2 {No more checks. So he sets a trap.} Rd4 {If you make a queen, the rook comes to c4 with check. She has to take, and it’s stalemate.}
          c8=R {A <b>rook</b>! Now there’s no stalemate, and it’s mate on a8 next.} (c8=Q {Rook to c4, check. You have to take, and he’s stalemated. That’s the trap.}) Ra4 {The only way to stop it.} Kb3 {Hits the rook, and it’s mate on c1 as well. He can’t stop both.}`,
        end: 'Of all the pieces it could have been. When you get to the last row, stop and ask which one you need.',
      },
    ],
  },
];
// #endregion
