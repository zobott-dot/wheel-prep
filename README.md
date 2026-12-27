# Wheel Prep

An original spin-the-wheel word puzzle game for your phone. Flick the wheel, call letters, buy vowels and solve. Then send your game to somebody and see if they can beat it.

**Play it: https://zobott-dot.github.io/wheel-prep/**

## What's in it

- **Today's challenge.** A new night of puzzles every day, the same for everybody, in about five minutes. Finish it, send it, and watch each other's play back afterward.
- **Game night and Short night.** Full games against two rivals, from the first toss-up to the bonus round.
- **The Road to the Big Night.** Fifteen little theaters, each with a twist and three stars.
- **Drills.** Toss-ups, crosswords, the final spin, the bonus round, and quick lessons on when to spin, buy or solve.
- **Write a puzzle to send.** Make one up for somebody and see if they get it.
- **The dressing room.** Pick a player, take a selfie, and the game draws you into its own style.

Type your answers, speak them with the microphone key on your phone's keyboard, or say them out loud. How hard the puzzles and rivals are, and how fast the clock runs, are in Settings.

## Privacy

There is no sign-up and no server. Progress and player art stay in your own browser. A selfie is drawn on the phone and never sent anywhere. A challenge travels inside the link you send, which carries your first name, your player's look and the moves you made. The only thing the page asks another site for is its lettering, from Google Fonts.

## Running it

It is a plain web page with no build step. To run a copy on a computer, start any small web server in this folder and open the address it gives you:

```
python3 -m http.server
```

| File | What it holds |
| --- | --- |
| `index.html` | The page and its styles |
| `puzzles.js`, `more.js` | The puzzles |
| `cast.js` | The people, drawn in code |
| `engine.js`, `rounds.js`, `modes.js` | The wheel, the board, the rounds and the ways to play |
| `start.js`, `intro.mp4`, `intro.jpg` | First steps and the getting-started film |
| `dressing.js`, `portrait.js`, `facefind.js`, `facenet.js` | The dressing room, and turning a selfie into player art |
| `pages.js` | Home, challenges, progress, settings |

## Credits

The face finder uses two small networks from face-api.js. The film's voices were made with Kokoro, and its band was played with the GeneralUser GS sounds. Licenses are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

An independent practice game with its own puzzles and people. Not connected with or endorsed by any television program.
