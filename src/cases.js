// Raven's Christmas Case — case data (formal version, written 2026-12-12)
// Every fact the game can state lives here. The engine and the LLM layer may
// only use established facts from this file; anything else is "not established".

export const CASES = [
  {
    id: "stolen-presents",
    title: "Case 1 · The Stolen Presents",
    brief:
      "Christmas Eve, 11:47pm. Raven the detective crow found the North Pole gift vault open and twelve wrapped presents gone. No broken lock. Three people were near the vault that night. One of them took the presents — and one of them is lying about where they were at midnight.",
    culprit: "rudy",
    suspects: [
      {
        id: "pip",
        name: "Pip",
        role: "the toy-making elf",
        alibi:
          "Pip says: \"I was in the workshop finishing a wooden train until 12:30. The glue pot was still warm when Raven checked. I never went near the vault after dinner.\"",
        facts: [
          { keys: ["workshop", "train", "glue"], text: "Pip: \"The train needed its wheels glued. Ask anyone — elf glue smells like peppermint for hours. My sleeves still smell of it.\"" },
          { keys: ["vault", "key", "lock"], text: "Pip: \"Only three vault keys exist: mine, Rudy's harness key, and Frosty's spare. Mine never left my belt.\"" },
          { keys: ["midnight", "where", "when"], text: "Pip: \"At midnight I was at my bench. The workshop clock chimed and I remember thinking the train was finally done.\"" },
          { keys: ["rudy", "reindeer", "sleigh"], text: "Pip: \"Funny thing — I heard sleigh bells around midnight. Santa wasn't due back until dawn.\"" },
          { keys: ["frosty", "snowman"], text: "Pip: \"Frosty? He melts if he comes indoors. He couldn't carry twelve presents through a warm vault.\"" },
        ],
      },
      {
        id: "rudy",
        name: "Rudy",
        role: "the young reindeer",
        alibi:
          "Rudy says: \"I was asleep in the stable all night. Didn't move a hoof. Ask the hay — ha. Seriously, I was out cold by ten.\"",
        facts: [
          { keys: ["stable", "asleep", "sleep", "hay"], text: "Rudy: \"Stable, hay, asleep. That's the whole story. Why does everyone keep asking?\"" },
          { keys: ["sleigh", "bells", "fly", "flew", "midnight"], text: "Rudy: \"Sleigh bells at midnight? ...Maybe the wind. Or Pip's imagination. I definitely didn't fly anywhere.\"" },
          { keys: ["vault", "key", "presents"], text: "Rudy: \"My harness key? It's for the feed store. Wait — no, it opens the vault too. But I didn't use it.\"" },
          { keys: ["nose", "red", "glow"], text: "Rudy: \"My nose glows when I'm nervous. It's not glowing. Stop looking at it.\"" },
          { keys: ["pip", "elf"], text: "Rudy: \"Pip works too hard. If anyone was up at midnight, it was Pip.\"" },
        ],
      },
      {
        id: "frosty",
        name: "Frosty",
        role: "the snowman",
        alibi:
          "Frosty says: \"I stood in the courtyard all night, as snowmen do. But I saw something: a red glow moving over the rooftops at midnight, heading for the pine forest.\"",
        facts: [
          { keys: ["courtyard", "outside", "stand", "stood"], text: "Frosty: \"Courtyard. All night. I have excellent posture and no legs. I am not your thief.\"" },
          { keys: ["glow", "red", "roof", "midnight", "saw", "see"], text: "Frosty: \"A red glow, bobbing over the rooftops at midnight, toward the pines. Like a small lantern. Or a nose.\"" },
          { keys: ["vault", "key", "spare", "inside", "warm"], text: "Frosty: \"My spare key is frozen inside my chest for safekeeping. Raven would have to melt me to check. Please don't.\"" },
          { keys: ["presents", "carry"], text: "Frosty: \"Twelve presents? I have stick arms, detective. Stick. Arms.\"" },
          { keys: ["rudy", "reindeer"], text: "Frosty: \"Rudy visited me at nine, bragging he'd 'show everyone' this year. He seemed... restless.\"" },
        ],
      },
    ],
    locations: [
      {
        id: "vault",
        name: "the gift vault",
        keys: ["vault", "gift vault"],
        clue:
          "The vault lock is undamaged — opened with a key. On the floor: a trail of hay, and one small hoofprint in spilled cocoa powder.",
      },
      {
        id: "stable",
        name: "the stable",
        keys: ["stable", "hay", "stall"],
        clue:
          "Rudy's stall: the hay is neatly piled, undisturbed — no reindeer slept here. His harness is missing from its hook, and the feed-store key is gone with it.",
      },
      {
        id: "workshop",
        name: "the workshop",
        keys: ["workshop", "bench"],
        clue:
          "Pip's bench: a finished wooden train, a still-warm glue pot, and peppermint glue on the tools. Someone worked here past midnight, exactly as Pip said.",
      },
      {
        id: "courtyard",
        name: "the courtyard",
        keys: ["courtyard", "snow", "outside"],
        clue:
          "Frosty stands where he always stands. In the snow around him: no footprints leading anywhere — only his own round base, undisturbed all night.",
      },
      {
        id: "forest",
        name: "the pine forest edge",
        keys: ["forest", "pine", "pines", "trees"],
        clue:
          "At the pine forest edge: sleigh tracks in fresh snow, landing and taking off again. A scrap of wrapping paper is caught on a branch.",
      },
    ],
    solution:
      "Rudy took the presents. He used his harness key on the vault, loaded the sleigh, and flew them to the pine forest at midnight — Pip heard the bells, Frosty saw his glowing nose over the rooftops, the vault floor held hay and a hoofprint, and his stall was never slept in. His motive, when Raven confronted him: he wanted to deliver the presents himself and prove he was ready to lead the sleigh team. The presents were recovered from the pines, undamaged.",
    hints: [
      "Start with the vault. How was it opened — and what was left on the floor?",
      "Check each alibi against a place: workshop, stable, courtyard. One alibi doesn't match its location.",
      "Two witnesses mention midnight: bells, and a red glow. Who connects both?",
    ],
  },
  {
    id: "missing-star",
    title: "Case 2 · The Missing Star",
    brief:
      "The great star on top of the village Christmas tree vanished during the carol concert. The tree is forty feet tall, the ladder is locked away, and the snow below is unmarked. Three suspects, one impossible theft.",
    culprit: "pip",
    suspects: [
      {
        id: "pip",
        name: "Pip",
        role: "the toy-making elf",
        alibi:
          "Pip says: \"I was singing in the choir the whole concert. Front row. Everyone saw me. Well — almost everyone. I stepped out for one song. Just one.\"",
        facts: [
          { keys: ["choir", "sing", "song", "concert"], text: "Pip: \"I sang every song except 'Silent Night'. I needed air. Elves get emotional.\"" },
          { keys: ["ladder", "climb", "tree", "top"], text: "Pip: \"Climb the tree? I'm an elf, not a squirrel. ...Though we do have climbing spikes in the workshop. For decorating.\"" },
          { keys: ["star", "gold", "shiny"], text: "Pip: \"The star is solid gold-painted tin. Heavy. Whoever took it really wanted it.\"" },
          { keys: ["rudy"], text: "Pip: \"Rudy was grounded that night — wing... hoof sprain. He couldn't fly up there.\"" },
          { keys: ["frosty"], text: "Pip: \"Frosty conducted the choir with his stick arms. He never left the podium.\"" },
        ],
      },
      {
        id: "rudy",
        name: "Rudy",
        role: "the young reindeer",
        alibi:
          "Rudy says: \"Sprained hoof, remember? I watched the concert from a hay bale with a blanket. Flying was out of the question.\"",
        facts: [
          { keys: ["hoof", "sprain", "hurt", "fly"], text: "Rudy: \"Doctor's orders: no flying for a week. I have the note. It has a candy-cane stamp.\"" },
          { keys: ["concert", "choir", "where"], text: "Rudy: \"Hay bale, blanket, hot cocoa. I saw the whole concert. The star was there at the start. Gone by the last song.\"" },
          { keys: ["pip", "elf", "choir"], text: "Rudy: \"Pip left the choir during 'Silent Night'. Came back breathless, with pine needles on his hat.\"" },
          { keys: ["star"], text: "Rudy: \"If I'd taken it, I'd have flown. Check the snow — no hoofprints, no landing marks.\"" },
        ],
      },
      {
        id: "frosty",
        name: "Frosty",
        role: "the snowman",
        alibi:
          "Frosty says: \"I conducted the choir all evening. A snowman with a baton is many things, detective, but a tree-climber is not one of them.\"",
        facts: [
          { keys: ["conduct", "choir", "baton", "podium"], text: "Frosty: \"Every song, every verse. Two hundred villagers watched my stick arms wave.\"" },
          { keys: ["star", "tree", "top", "saw"], text: "Frosty: \"During 'Silent Night' the tree lights flickered — as if something heavy moved through the branches.\"" },
          { keys: ["pip"], text: "Frosty: \"Pip returned to the choir smelling of pine resin. I notice these things. I have a carrot for a nose; smell is my whole life.\"" },
          { keys: ["snow", "footprints", "ground"], text: "Frosty: \"Unmarked snow below the tree. Whoever took the star never touched the ground. They came from above — or climbed from the branches.\"" },
        ],
      },
    ],
    locations: [
      {
        id: "tree",
        name: "the Christmas tree",
        keys: ["tree", "branches"],
        clue:
          "Halfway up the trunk: fresh spike marks in the bark, small and close together — climbing spikes, elf-sized. A green thread is snagged on a branch.",
      },
      {
        id: "snow",
        name: "the snow below",
        keys: ["snow", "ground", "below"],
        clue: "The snow below the tree is smooth and unmarked. No footprints, no hoofprints, no landing marks.",
      },
      {
        id: "workshop",
        name: "the workshop",
        keys: ["workshop", "spikes"],
        clue:
          "In the workshop, the decorating spikes hang on their hook — still wet with melted snow, and one strap is freshly mended with green thread.",
      },
      {
        id: "choir",
        name: "the choir stand",
        keys: ["choir", "stand", "podium"],
        clue:
          "The choir programme: 'Silent Night' was the longest song of the night — seven full minutes. Long enough to climb a tree.",
      },
    ],
    solution:
      "Pip took the star. He slipped out of the choir during 'Silent Night', climbed the tree with workshop decorating spikes (elf-sized marks, green thread, wet spikes), and hid the star to sell its gold paint... in fact, to finish a toy he'd promised a child — a star-topped music box. Rudy couldn't fly, Frosty never left the podium, and the unmarked snow ruled out anyone approaching on the ground.",
    hints: [
      "The snow is unmarked and the ladder was locked. How else does someone reach the top of a tree?",
      "One suspect left their post during the longest song. Who — and what was on their hat?",
      "Check the workshop. What tool there is still wet?",
    ],
  },
  {
    id: "sabotaged-sleigh",
    title: "Case 3 · The Sabotaged Sleigh",
    brief:
      "An hour before takeoff, Raven found Santa's sleigh sabotaged: the harness straps cut halfway through, the compass spinning, and the cocoa flask replaced with salt water. Someone wanted Christmas delayed. Three suspects had access to the hangar.",
    culprit: "frosty",
    suspects: [
      {
        id: "pip",
        name: "Pip",
        role: "the toy-making elf",
        alibi:
          "Pip says: \"I loaded the toy sacks all afternoon and checked every strap twice. Cutting straps? I made those straps. I'd sooner cut my own hat.\"",
        facts: [
          { keys: ["straps", "harness", "cut"], text: "Pip: \"The cuts are clean and shallow — a small blade, and not elf work. We use shears. These look like... a kitchen knife.\"" },
          { keys: ["compass", "spin"], text: "Pip: \"A compass spins like that near a strong magnet. We keep magnets in the workshop, labelled. None are missing.\"" },
          { keys: ["cocoa", "salt", "flask"], text: "Pip: \"Salt water in the cocoa flask is a prank, not sabotage. Whoever did this wanted delay, not disaster.\"" },
          { keys: ["hangar", "access", "when"], text: "Pip: \"I left the hangar at six. The log book has my signature. After me, only Rudy and Frosty signed in.\"" },
        ],
      },
      {
        id: "rudy",
        name: "Rudy",
        role: "the young reindeer",
        alibi:
          "Rudy says: \"I was in the hangar practising my takeoff stance. In front of the mirror. For an hour. It's called preparation, detective.\"",
        facts: [
          { keys: ["mirror", "stance", "practise", "practice"], text: "Rudy: \"Lead reindeer stance. Chest out, nose up. The mirror doesn't lie and neither do I.\"" },
          { keys: ["straps", "cut", "knife"], text: "Rudy: \"Hooves, detective. I cannot hold a knife. I can barely hold a carrot.\"" },
          { keys: ["compass", "magnet"], text: "Rudy: \"My nose glows near magnets, did you know? It was glowing in the hangar. Something magnetic was already there before me.\"" },
          { keys: ["frosty", "snowman"], text: "Rudy: \"Frosty came in after me, carrying his scarf in a bundle. Said he was 'just visiting the sleigh'. He never visits the sleigh.\"" },
        ],
      },
      {
        id: "frosty",
        name: "Frosty",
        role: "the snowman",
        alibi:
          "Frosty says: \"I visited the sleigh to wish it luck. A snowman tradition. I touched nothing. Well — almost nothing.\"",
        facts: [
          { keys: ["scarf", "bundle", "carry"], text: "Frosty: \"My scarf? I carry it when it's warm. It was... a warm evening. In the hangar. Which is heated. Hm.\"" },
          { keys: ["compass", "magnet"], text: "Frosty: \"Compasses and I have history. My carrot once... never mind. I know nothing about magnets.\"" },
          { keys: ["cocoa", "salt"], text: "Frosty: \"Salt is poison to a snowman, detective. Why would I even touch it? ...Unless someone needed the sleigh delayed.\"" },
          { keys: ["delay", "why", "takeoff"], text: "Frosty: \"If the sleigh left on time, Santa would be gone all night — and nobody would be here for the snowman parade. Not that I planned anything.\"" },
          { keys: ["straps", "knife", "cut"], text: "Frosty: \"Stick arms, remember? ...Though a stick arm can hold a small knife. Hypothetically.\"" },
        ],
      },
    ],
    locations: [
      {
        id: "hangar",
        name: "the sleigh hangar",
        keys: ["hangar", "sleigh"],
        clue:
          "The hangar log book: Pip signed out at 6:00, Rudy 6:00–7:00, Frosty 7:00–7:20. The sabotage was found at 7:30. Under the sleigh: a small puddle of meltwater and a carrot shaving.",
      },
      {
        id: "straps",
        name: "the cut straps",
        keys: ["straps", "harness"],
        clue:
          "The straps are cut halfway — enough to fail under load, not enough to notice at a glance. The blade was small. Caught in one cut: a fibre of red scarf wool.",
      },
      {
        id: "compass",
        name: "the compass",
        keys: ["compass"],
        clue:
          "Taped under the compass housing: a strong little magnet, wrapped in red scarf wool so it wouldn't rattle.",
      },
      {
        id: "flask",
        name: "the cocoa flask",
        keys: ["flask", "cocoa"],
        clue:
          "The flask holds salt water. On its rim: a smear of snow that hasn't melted — whoever filled it had cold hands. Very cold hands.",
      },
    ],
    solution:
      "Frosty sabotaged the sleigh — gently. Half-cut straps, a magnet under the compass, salt in the cocoa: delay, not disaster. The red scarf wool in the strap and around the magnet, the meltwater and carrot shaving under the sleigh, and his 7:00 hangar visit gave him away. His motive: if Santa left on time, everyone would miss the snowman parade he'd organised. The parade was moved to Christmas morning, and Frosty repaired the straps himself — with stick arms, slowly.",
    hints: [
      "Read the hangar log book. Who was last alone with the sleigh?",
      "Look for what the saboteur left behind: fibres, meltwater, cold hands.",
      "This sabotage delays Christmas; it doesn't cancel it. Who benefits from a delay?",
    ],
  },
];

export function getCase(idOrIndex) {
  if (typeof idOrIndex === "number") return CASES[idOrIndex] || null;
  return CASES.find((c) => c.id === idOrIndex) || null;
}
