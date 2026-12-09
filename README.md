# Chess War

## Synopsis

A theatrical, story-driven chess battle game built with vanilla JavaScript, Webpack, and Three.js—combining turn-based stone-piece combat, shortest-path Knight Hunts, a pre-battle chamber curtain and silent-movie reel, full-screen 3D strike sequences, and secret character subplots revealed when pieces fall.

This chess is also welcoming for beginners because it highlights all possible legal paths where you can move your selected piece.

Making this project was possible because of **The Odin Project: Knights Travails**, which provided the algorithmic foundation to make this happen. Initially, the idea was simply to bring *Harry Potter* Wizarding Chess to life—the best part of the entire franchise, and the sport that felt real and made it worthwhile. In the process, as the project kept evolving, it grew beyond mere wizarding chess into something entirely of its own. To elevate this even further, I recommend listening to *Les Misérables* as part of the soundtrack while playing **CHESS WAR**. I drew inspiration from the song *"One Day More"* for the silent-movie reel. This is another dream come true, even if under bittersweet conditions. My dream has finally come true—because away from everything else, tucked away into this soft melancholic code of art is what I can only do. One day more towards my freedom, will that sweet match be mine? I fight for you, in this match, the checkmate shall be made! This was also my first time trying THREE.JS!## Synopsis

A theatrical, story-driven chess battle game built with vanilla JavaScript, Webpack, and Three.js—combining turn-based stone-piece combat, shortest-path Knight Hunts, a pre-battle chamber curtain and silent-movie reel, full-screen 3D strike sequences, and secret character subplots revealed when pieces fall.

This chess is also welcoming for beginners because it highlights all possible legal paths where you can move your selected piece.

Making this project was possible because of **The Odin Project: Knights Travails**, which provided the algorithmic foundation to make this happen. Initially, the idea was simply to bring *Harry Potter* Wizarding Chess to life—the best part of the entire franchise, and the sport that felt real and made it worthwhile. In the process, as the project kept evolving, it grew beyond mere wizarding chess into something entirely of its own. To elevate this even further, I recommend listening to *Les Misérables* as part of the soundtrack while playing **CHESS WAR**. I drew inspiration from the song *"One Day More"* for the silent-movie reel. This is another dream come true, even if under bittersweet conditions. My dream has finally come true—because away from everything else, tucked away into this soft melancholic code of art is what I can only do.



## How Chess War Was Built: The 5-Step Design Process

### Step 1: Freewill Over Arbitrary Numbers
Instead of reducing the knight's existence to an arbitrary single number, the knight was designed to move with agency across the board—making the pieces feel alive on the stone floor rather than mechanical tokens in a soulless grid.

### Step 2: Defining the Rules of the Hunt
Inspired by the visceral clash of stone chessmen where reaching an enemy means striking them down on the spot, the hunt follows four core laws:
- **The Strike Rule**: The knight leaps across valid L-shaped stone squares (`[x, y]` inside `0..7`). The moment the knight lands on the target square, the enemy falls—the hunt ends immediately on that square with no wasted steps past the strike.
- **The Shortest-Strike Rule**: To catch the enemy in the fewest leaps possible, the knight advances outward one move-ring at a time rather than wandering into dead ends or pacing back over old ground.
- **The Stone-Bound Rule**: Every leap obeys the board edges (`0..7`) and the knight's L-jump geometry so every move feels earned on the stone floor rather than arbitrary.
- **The Chronicle Rule**: Every square the knight crosses stays recorded in order from starting tile to final blow, so the exact march up to the strike can be replayed and logged.

### Step 3: The Queue, the Warded Stones & the Chamber Walls
To guarantee the shortest strike without wasted leaps or out-of-bounds jumps, the pathfinder (`findKnightHuntPath`) relies on three structures:
- **The Queue (The Expanding Tide)**: Every candidate move waits its turn in line—all first-leaps ring out together, then all second-leaps, then third. Nothing skips ahead, so the moment the target square is reached, the shortest strike lands immediately.
- **The Set (The Warded Stones)**: Once a square has been claimed on a wave, it stays marked in a visited set so the knight never wastes a leap pacing back over ground already answered.
- **The Off-Board Guard (The Chamber Walls)**: Any jump outside `0` through `7` hits the chamber walls and is discarded before it can ever be taken.

### Step 4: Strategy & Total War
Hopping across the board to cut down threats before harm can reach the Queen turns pathfinding into war strategy—where every square counts, in love and war anything is allowed, and the knight fights to win at all costs.

### Step 5: Bringing the Chamber, Chorus & Subplots to Life in Code
To turn raw board logic into a full dramatic experience—imagining the Queen singing *"I Need a Hero"* while the knight slashes back and forth to protect her—the project expanded into a multi-layered stage and combat presentation:
- **Full-Size 3D Chamber & Save Slots (`ChamberStage` & `chamber.meshes.js`)**: A Three.js overlay with full-sized stone warriors and warhorse knights, crimson velvet curtains, an opening march into battle formation, and commander name save slots before battle begins.
- **Silent-Movie Intertitles & *"One Day More"* Chorus (`ChamberSilentReel`)**: A dedicated silent-cinema reel inspired by *Les Misérables*—complete with barricade vows, *"One day more for revolution!"*, *"Victory for us or death!"*, and a closing board riddle.
- **Full-Screen 3D Capture Strikes & Fallen-Piece Subplots (`ChamberAttackSequence` & `ChamberSilentReel`)**: When a piece is captured, a full-screen 3D attack animation plays out with glowing visors before revealing secret romantic alliances and hidden agendas when key characters fall.

---

## Core Rules & Gameplay

### Match & Victory Conditions
- **Two Armies on an 8×8 Stone Board (`0..7`)**: White and Black each deploy a standard back rank (Rook/Vanguard, Knight, Bishop/Mage, Queen, King) and front rank of Pawns/Soldiers.
- **Beginner-Friendly Move Guides**: Clicking any active piece highlights every legal destination square on the board.
- **Turn-Based Combat & Battle Chronicle**: Moves and captures update the board, `#graveyard` (`Shattered Obsidian` and `Shattered Ivory`), rubble burst effects, and the live **Battle Chronicle** log.
- **Decisive King Capture**: The match ends immediately (`status: "finished"`) when a King is captured, crowning the victorious side.
- **Save Slots & Commander Identity**: Enter a commander name and select a save slot (`chess_war_save_slots_v1`) before entering the chamber, or reset the match anytime.

---

## Pre-Battle Stage, "One Day More" Chorus & Character Subplots

### Opening Flow
1. **Title & Velvet Curtain**: After pressing `Enter` (outside inputs), heavy crimson velvet curtains part across the grand chamber.
2. **Audience Bow**: The White and Black ranks bow before mobilizing.
3. **Silent Reel Intertitles**: Silent-cinema title cards deliver the pre-battle vows, *"One Day More"* tension, and hidden alliances before the full march advances.
4. **Hall March, Huddle & Formation**: The forces march across the hall, gather into side huddles with tactical nods and comradely embraces, and take their battle positions on the chessboard.

### Pre-Battle & March Dialogue Beats
- **White Knight**: *"Tell my wife I love her!"*
- **White Rank**: *"One day more for revolution!"* / *"One day more!"*
- **Ensemble**: *"Another day, another destiny."* / *"This never-ending road to Calvary."*
- **Black Rank**: *"At the barricades of freedom."*
- **Formation & Hesitation**:
  - *"When our ranks begin to form"*
  - *"Do I stay; and do I dare?"*
  - **Pawn**: *"Will you take your place with me?"*
  - **Reluctant Pawn**: *"Will you take your place with me?"*
  - **Pawn**: *"One more square before the storm!"*
  - **Another Pawn**: *"At the barricades of freedom! I shall give myself!"*
  - **Mage**: *"Shall I join my brothers there?"*
  - **Another Mage**: *"When our ranks begin to form"*
- **Queen & King Lines**:
  - **Queen**: *"One day full strike! And, another for my heart!"*
  - **White Queen**: *"One more square all on my own."*
  - **White Queen & White Knight**: *"I was born to be with you."*
  - **White King**: *"Do I follow where she goes? What will become of my kingdom? Will they accept, or more bloodshed if they refuse?"*
- **ALL**:
  - *"The time is now, We shall strike down at full force! Right here, right now"*
  - *"One more day to revolution"* — both White and Black declaring: *"It is victory for us or death! We shall take victory at all cost for our victory!"*
  - *"GIVE US VICTORY OR GIVE US DEATH, OUR VICTORY IS OUR FREEDOM. IN LOVE AND WAR ANYTHING IS ALLOWED, AND THIS WAR, AND BATTLE WILL BE OURS TO CONQUER!"*

### Secret Bonds & Fallen-Piece Subplot Twists
When key pieces fall in battle, `ChamberAttackSequence` plays the full-screen 3D strike and `ChamberSilentReel` uncovers the hidden stories behind their moves:
- **White Queen & White Knight**: A quiet, secret romance carried into the war—bound by *"I was born to be with you"* even as the Queen faces *"One more square all on my own."*
- **Mulan Black Knight & Black King**: A Black Knight fighting disguised in battle—just like Mulan—who is romantically involved with the Black King and carries the ache of *"What a life I might have known if I were never had been purged into this war!"*
- **Black King & Oath-Bound Black Knight**: The Black Knight rejects being traded or forced into an unwanted marriage, claiming agency over their own fate and swearing a vow with the Black King (*"You're squares away, yet with you is what made my world started"* / *"And I swear by my sword that I will be true!"*) that if they survive the war, they will wed.
- **Black Queen & White King (Hidden Agenda)**: The Black Queen is secretly romantically involved with the opposing White King, giving her a personal agenda to defeat the White ranks and claim him for herself.

---

## Project Structure

```text
src/
├── index.js            # Entry point, capture sequence orchestration, save slots & button styling
├── main.js             # Chessboard DOM rendering, square selection, rubble bursts, graveyard & log
├── match.js            # Match state machine, turn handling, king win check & Knight Hunt execution
├── chessboard.js       # 8x8 board state, square helpers & piece movement/capture helpers
├── pieces.js           # Piece movement rules, path-clearing & army creation
├── hunt.js             # Shortest-path knight search (findKnightHuntPath)
├── statues.js          # Board piece statue DOM elements
├── chamber.stage.js    # Three.js pre-battle stage, curtain, march/huddle & save-slot UI
├── chamber.meshes.js   # Three.js board, warrior & knight-on-warhorse rigs and eye glow helpers
├── chamber.attack.js   # Full-screen 3D attack animation overlay
├── silent.reel.js      # Silent-movie dialogue reel, board riddle & fallen-piece subplots
├── match.test.js       # Unit & integration test suite (node:test)
└── style.css           # Chamber, board, graveyard, rubble & chronicle styles
