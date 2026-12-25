// Original authored vocabulary puzzles. No external data or media.
export const GAMES = [
 {
  "id": "homophone-hollow",
  "name": "Homophone Hollow",
  "icon": "🌳",
  "theme": [
   "#658d79",
   "#243b34"
  ],
  "kind": "homophone",
  "tagline": "Sound alike, spell differently.",
  "rules": "Fill both blanks with the correct sound-alike words. Read the whole sentence carefully.",
  "rounds": [
   {
    "prompt": "We will ___ the deer near the ___ tree.",
    "groups": [
     [
      "see",
      "sea"
     ],
     [
      "beech",
      "beach"
     ]
    ],
    "answer": [
     0,
     0
    ]
   },
   {
    "prompt": "I ___ the words to a ___ song.",
    "groups": [
     [
      "new",
      "knew"
     ],
     [
      "knew",
      "new"
     ]
    ],
    "answer": [
     1,
     1
    ]
   },
   {
    "prompt": "The baker made ___ loaves to eat by the ___.",
    "groups": [
     [
      "too",
      "two",
      "to"
     ],
     [
      "sea",
      "see"
     ]
    ],
    "answer": [
     1,
     0
    ]
   },
   {
    "prompt": "Please ___ your name on the ___ side.",
    "groups": [
     [
      "right",
      "write"
     ],
     [
      "write",
      "right"
     ]
    ],
    "answer": [
     1,
     1
    ]
   },
   {
    "prompt": "She bought a ___ of shoes and a ripe ___.",
    "groups": [
     [
      "pair",
      "pear"
     ],
     [
      "pair",
      "pear"
     ]
    ],
    "answer": [
     0,
     1
    ]
   },
   {
    "prompt": "The ___ boy could ___ music in the hallway.",
    "groups": [
     [
      "pale",
      "pail"
     ],
     [
      "here",
      "hear"
     ]
    ],
    "answer": [
     0,
     1
    ]
   },
   {
    "prompt": "The ___ flower grew near the old water ___.",
    "groups": [
     [
      "blew",
      "blue"
     ],
     [
      "wheel",
      "weal"
     ]
    ],
    "answer": [
     1,
     0
    ]
   },
   {
    "prompt": "The ___ was long, but the knight knew the ___.",
    "groups": [
     [
      "night",
      "knight"
     ],
     [
      "weigh",
      "way"
     ]
    ],
    "answer": [
     0,
     1
    ]
   }
  ]
 },
 {
  "id": "analogy-atelier",
  "name": "Analogy Atelier",
  "icon": "🖼️",
  "theme": [
   "#7789bd",
   "#292f50"
  ],
  "kind": "analogy",
  "tagline": "Complete the relationship, not just the word.",
  "rules": "Read the top pair. Choose a word that relates to the bottom word in exactly the same way.",
  "rounds": [
   {
    "prompt": "Complete the analogy.",
    "options": [
     "flock",
     "saddle",
     "nest",
     "library"
    ],
    "answer": 2,
    "pairs": [
     "dog",
     "kennel",
     "bird"
    ]
   },
   {
    "prompt": "Complete the analogy.",
    "options": [
     "saw",
     "book",
     "paint",
     "thermometer"
    ],
    "answer": 3,
    "pairs": [
     "distance",
     "ruler",
     "temperature"
    ]
   },
   {
    "prompt": "Complete the analogy.",
    "options": [
     "calf",
     "map",
     "ewe",
     "foal"
    ],
    "answer": 3,
    "pairs": [
     "cow",
     "calf",
     "horse"
    ]
   },
   {
    "prompt": "Complete the analogy.",
    "options": [
     "spoon",
     "chalk",
     "camera",
     "scissors"
    ],
    "answer": 2,
    "pairs": [
     "music",
     "microphone",
     "photograph"
    ]
   },
   {
    "prompt": "Complete the analogy.",
    "options": [
     "tired",
     "happy",
     "soft",
     "dark"
    ],
    "answer": 3,
    "pairs": [
     "loud",
     "quiet",
     "bright"
    ]
   },
   {
    "prompt": "Complete the analogy.",
    "pairs": [
     "book",
     "page",
     "tree"
    ],
    "options": [
     "seed",
     "hand",
     "leaf",
     "trunk"
    ],
    "answer": 2
   },
   {
    "prompt": "Complete the analogy.",
    "options": [
     "shoe",
     "sweater",
     "cake",
     "scarf"
    ],
    "answer": 2,
    "pairs": [
     "potter",
     "vase",
     "baker"
    ]
   },
   {
    "prompt": "Complete the analogy.",
    "pairs": [
     "hour",
     "minute",
     "week"
    ],
    "options": [
     "day",
     "year",
     "hour",
     "second"
    ],
    "answer": 0
   }
  ]
 },
 {
  "id": "rebus-room",
  "name": "Rebus Room",
  "icon": "🪟",
  "theme": [
   "#bf8056",
   "#4b2d36"
  ],
  "kind": "rebus",
  "tagline": "Read the picture, solve the phrase.",
  "rules": "Look at the position, repetition or decoration of the displayed words. Choose the phrase it represents.",
  "rounds": [
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "head over heels",
     "under the weather",
     "high five",
     "on cloud nine"
    ],
    "answer": 1,
    "visual": [
     "WEATHER",
     "ME"
    ],
    "arrange": "stack"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "double trouble",
     "side by side",
     "between the lines",
     "reading room"
    ],
    "answer": 2,
    "visual": [
     "LINE",
     "READING",
     "LINE"
    ],
    "arrange": "stack"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "time after time",
     "three blind mice",
     "four corners",
     "crossroads"
    ],
    "answer": 0,
    "visual": [
     "TIME",
     "AFTER",
     "TIME"
    ],
    "arrange": "stack"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "boxed lunch",
     "thinking outside the box",
     "inside story",
     "out of sight"
    ],
    "answer": 1,
    "visual": [
     "THINK",
     "BOX"
    ],
    "arrange": "outside"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "big picture",
     "heavy heart",
     "broken record",
     "small talk"
    ],
    "answer": 3,
    "visual": [
     "talk"
    ],
    "arrange": "tiny"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "backward glance",
     "halfway home",
     "upside down",
     "back to back"
    ],
    "answer": 2,
    "visual": [
     "DOWN"
    ],
    "arrange": "rotate"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "swim upstream",
     "big fish",
     "fish out of water",
     "a school of fish"
    ],
    "answer": 2,
    "visual": [
     "FISH",
     "WATER"
    ],
    "arrange": "fish"
   },
   {
    "prompt": "Which phrase does this picture show?",
    "options": [
     "step by step",
     "falling down",
     "stairway",
     "standing tall"
    ],
    "answer": 0,
    "visual": [
     "STEP",
     "STEP",
     "STEP"
    ],
    "arrange": "stairs"
   }
  ]
 },
 {
  "id": "domino-dialogue",
  "name": "Domino Dialogue",
  "icon": "🁢",
  "theme": [
   "#628aaf",
   "#23394a"
  ],
  "kind": "chain",
  "tagline": "Link overlapping words into a chain.",
  "rules": "Use every domino once. Each word must begin with the final two letters of the preceding word.",
  "rounds": [
   {
    "prompt": "Start with SHORE. Finish with EDEN.",
    "options": [
     "EDEN",
     "REED",
     "SHORE"
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "Start with CRANE. Finish with STORM.",
    "options": [
     "STORM",
     "NEST",
     "CRANE"
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "Start with FROG. Finish with ENTRY.",
    "options": [
     "REED",
     "ENTRY",
     "FROG",
     "EDEN",
     "OGRE"
    ],
    "answer": [
     2,
     4,
     0,
     3,
     1
    ]
   },
   {
    "prompt": "Start with SHINE. Finish with STAR.",
    "options": [
     "STAR",
     "NEST",
     "SHINE"
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "Start with MOUSE. Finish with ENTRY.",
    "options": [
     "ENTRY",
     "SEED",
     "MOUSE",
     "EDEN"
    ],
    "answer": [
     2,
     1,
     3,
     0
    ]
   }
  ]
 },
 {
  "id": "pyramid-pages",
  "name": "Pyramid Pages",
  "icon": "📚",
  "theme": [
   "#9e8bb8",
   "#3f3055"
  ],
  "kind": "growth",
  "tagline": "Grow a tiny word into a larger word.",
  "rules": "Start at the bottom. Pick the next word that keeps every earlier letter and adds exactly one new letter. Rearranging is allowed.",
  "rounds": [
   {
    "prompt": "Grow AT into EARTHS.",
    "base": "AT",
    "target": "EARTHS",
    "groups": [
     [
      "FAT",
      "HAT",
      "TEA"
     ],
     [
      "HATE",
      "RATE",
      "FEAT"
     ],
     [
      "HEART",
      "FEAST",
      "HATES"
     ],
     [
      "THREAD",
      "HAZARD",
      "EARTHS"
     ]
    ],
    "answer": [
     2,
     1,
     0,
     2
    ]
   },
   {
    "prompt": "Grow IN into TINTS.",
    "base": "IN",
    "target": "TINTS",
    "groups": [
     [
      "FIN",
      "TIN",
      "INK"
     ],
     [
      "TINT",
      "LINK",
      "FIND"
     ],
     [
      "STINK",
      "FINDS",
      "TINTS"
     ]
    ],
    "answer": [
     1,
     0,
     2
    ]
   },
   {
    "prompt": "Grow ON into STONED.",
    "base": "ON",
    "target": "STONED",
    "groups": [
     [
      "ONE",
      "NOW",
      "NOT"
     ],
     [
      "WONT",
      "NOTE",
      "TONE"
     ],
     [
      "NORTH",
      "STONE",
      "TONAL"
     ],
     [
      "STONED",
      "DONATE",
      "NESTER"
     ]
    ],
    "answer": [
     0,
     2,
     1,
     0
    ]
   },
   {
    "prompt": "Grow AS into SHAMES.",
    "base": "AS",
    "target": "SHAMES",
    "groups": [
     [
      "SEA",
      "SAD",
      "ASH"
     ],
     [
      "MASH",
      "SHAM",
      "SHOE"
     ],
     [
      "SMASH",
      "SHAME",
      "MATHS"
     ],
     [
      "MASHES",
      "MASHED",
      "SHAMES"
     ]
    ],
    "answer": [
     2,
     1,
     1,
     2
    ]
   },
   {
    "prompt": "Grow HE into HEARTS.",
    "base": "HE",
    "target": "HEARTS",
    "groups": [
     [
      "HEY",
      "HER",
      "HEN"
     ],
     [
      "HEAR",
      "HERS",
      "HERO"
     ],
     [
      "SHORE",
      "HERON",
      "HEART"
     ],
     [
      "HERONS",
      "HEARTS",
      "SHORES"
     ]
    ],
    "answer": [
     1,
     0,
     2,
     1
    ]
   }
  ]
 },
 {
  "id": "plural-press",
  "name": "Plural Press",
  "icon": "📰",
  "theme": [
   "#9d8061",
   "#4b3427"
  ],
  "kind": "spell",
  "tagline": "Print the correct irregular plural.",
  "rules": "Type the plural form using the letter keys. These words do not all form plurals by adding S.",
  "rounds": [
   {
    "prompt": "One mouse, several …",
    "answer": "MICE"
   },
   {
    "prompt": "One child, several …",
    "answer": "CHILDREN"
   },
   {
    "prompt": "One tooth, several …",
    "answer": "TEETH"
   },
   {
    "prompt": "One goose, several …",
    "answer": "GEESE"
   },
   {
    "prompt": "One foot, several …",
    "answer": "FEET"
   },
   {
    "prompt": "One ox, several …",
    "answer": "OXEN"
   },
   {
    "prompt": "One person, several …",
    "answer": "PEOPLE"
   },
   {
    "prompt": "One cactus (traditional Latin plural), several …",
    "answer": "CACTI"
   },
   {
    "prompt": "One loaf, several …",
    "answer": "LOAVES"
   },
   {
    "prompt": "One sheep, several …",
    "answer": "SHEEP"
   }
  ]
 },
 {
  "id": "pangram-pantry",
  "name": "Pangram Pantry",
  "icon": "🥣",
  "theme": [
   "#83a270",
   "#354631"
  ],
  "kind": "pangram",
  "tagline": "Cover every letter without overspending.",
  "rules": "Select words to cover all 26 alphabet letters. Each word costs one token; finish within the displayed budget.",
  "rounds": [
   {
    "prompt": "Fill the alphabet shelf.",
    "options": [
     "quartz",
     "fjord",
     "nymph",
     "vex",
     "black",
     "swing",
     "cob",
     "jump",
     "sax",
     "wilt"
    ],
    "budget": 6
   },
   {
    "prompt": "Fill the alphabet shelf.",
    "options": [
     "wizard",
     "jump",
     "vex",
     "sphinx",
     "clock",
     "graft",
     "brown",
     "quiet",
     "jolly",
     "mink",
     "hymn",
     "fox"
    ],
    "budget": 9
   },
   {
    "prompt": "Fill the alphabet shelf.",
    "options": [
     "jazz",
     "quick",
     "brown",
     "fox",
     "vex",
     "nymph",
     "golds",
     "twist",
     "joke",
     "lamp"
    ],
    "budget": 8
   },
   {
    "prompt": "Fill the alphabet shelf.",
    "options": [
     "fjord",
     "vex",
     "waltz",
     "quick",
     "nymph",
     "big",
     "sack",
     "glow",
     "just",
     "brown"
    ],
    "budget": 7
   }
  ]
 },
 {
  "id": "word-weights",
  "name": "Word Weights",
  "icon": "⚖️",
  "theme": [
   "#77a59f",
   "#274545"
  ],
  "kind": "weights",
  "tagline": "Balance words by their alphabet values.",
  "rules": "Letters weigh their alphabet position (A=1, Z=26). Select exactly the stated number of words whose combined weight equals the target.",
  "rounds": [
   {
    "prompt": "Pick 2 words weighing 51.",
    "options": [
     "CAT",
     "DOG",
     "HEN",
     "OWL",
     "FOX"
    ],
    "count": 2,
    "target": 51
   },
   {
    "prompt": "Pick 3 words weighing 97.",
    "options": [
     "SUN",
     "ICE",
     "SEA",
     "SKY",
     "BAY",
     "HILL"
    ],
    "count": 3,
    "target": 97
   },
   {
    "prompt": "Pick 2 words weighing 80.",
    "options": [
     "MAP",
     "BOAT",
     "ROPE",
     "LAMP",
     "COIN"
    ],
    "count": 2,
    "target": 80
   },
   {
    "prompt": "Pick 3 words weighing 98.",
    "options": [
     "BEE",
     "ANT",
     "MOTH",
     "FLY",
     "WASP",
     "BUG"
    ],
    "count": 3,
    "target": 98
   }
  ]
 },
 {
  "id": "alliteration-alley",
  "name": "Alliteration Alley",
  "icon": "🎙️",
  "theme": [
   "#be817b",
   "#4d2d3b"
  ],
  "kind": "alliteration",
  "tagline": "Build sentences with a repeating first sound.",
  "rules": "Choose one word per blank. Each chosen word must start with the specified sound and fit the sentence.",
  "rounds": [
   {
    "prompt": "Soft S sound: The ___ ___ ___ by the sea.",
    "groups": [
     [
      "shiny",
      "quiet",
      "silent"
     ],
     [
      "chef",
      "sailor",
      "teacher"
     ],
     [
      "sang",
      "played",
      "chattered"
     ]
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "Hard K sound: The ___ ___ ___ carrots.",
    "groups": [
     [
      "cheerful",
      "clever",
      "gentle"
     ],
     [
      "cook",
      "singer",
      "child"
     ],
     [
      "slices",
      "peels",
      "cuts"
     ]
    ],
    "answer": [
     1,
     0,
     2
    ]
   },
   {
    "prompt": "B sound: The ___ ___ ___ berries.",
    "groups": [
     [
      "brave",
      "tiny",
      "soft"
     ],
     [
      "fox",
      "mouse",
      "bear"
     ],
     [
      "eats",
      "bites",
      "chews"
     ]
    ],
    "answer": [
     0,
     2,
     1
    ]
   },
   {
    "prompt": "F sound: A ___ ___ ___ over the field.",
    "groups": [
     [
      "slow",
      "swift",
      "fast"
     ],
     [
      "eagle",
      "falcon",
      "hawk"
     ],
     [
      "flew",
      "soared",
      "drifted"
     ]
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "M sound: The ___ ___ ___ music.",
    "groups": [
     [
      "happy",
      "merry",
      "jolly"
     ],
     [
      "musician",
      "artist",
      "singer"
     ],
     [
      "played",
      "wrote",
      "made"
     ]
    ],
    "answer": [
     1,
     0,
     2
    ]
   },
   {
    "prompt": "P sound: The ___ ___ ___ paper.",
    "groups": [
     [
      "patient",
      "steady",
      "nimble"
     ],
     [
      "artist",
      "maker",
      "painter"
     ],
     [
      "takes",
      "picks",
      "chooses"
     ]
    ],
    "answer": [
     0,
     2,
     1
    ]
   }
  ]
 },
 {
  "id": "contronym-court",
  "name": "Contronym Court",
  "icon": "⚖️",
  "theme": [
   "#8b91ac",
   "#35384d"
  ],
  "kind": "contronym",
  "tagline": "Find one word with two opposing meanings.",
  "rules": "Both witness statements contain a blank. Choose the single word that completes both, with opposite meanings in the contexts.",
  "rounds": [
   {
    "prompt": "Find the double-meaning word.",
    "options": [
     "dust",
     "fold",
     "wipe",
     "clip"
    ],
    "answer": 0,
    "lines": [
     "Please ___ the bookshelf to remove dirt.",
     "___ the cake with a layer of sugar."
    ]
   },
   {
    "prompt": "Find the double-meaning word.",
    "options": [
     "cleave",
     "bind",
     "open",
     "split"
    ],
    "answer": 0,
    "lines": [
     "The axe can ___ wood apart.",
     "They will ___ to each other through hardship."
    ]
   },
   {
    "prompt": "Find the double-meaning word.",
    "options": [
     "water",
     "seed",
     "plant",
     "grow"
    ],
    "answer": 1,
    "lines": [
     "___ the watermelon before blending it (remove the seeds).",
     "___ the lawn before the spring rain (add seeds)."
    ]
   },
   {
    "prompt": "Find the double-meaning word.",
    "options": [
     "trim",
     "polish",
     "cut",
     "wash"
    ],
    "answer": 0,
    "lines": [
     "___ the tree with festive ornaments.",
     "___ the hedge to remove excess growth."
    ]
   },
   {
    "prompt": "Find the double-meaning word.",
    "options": [
     "slow",
     "still",
     "wide",
     "fast"
    ],
    "answer": 3,
    "lines": [
     "The cyclist is very ___.",
     "Tie the rope ___ so it cannot move."
    ]
   },
   {
    "prompt": "Find the double-meaning word.",
    "options": [
     "review",
     "planning",
     "oversight",
     "insight"
    ],
    "answer": 2,
    "lines": [
     "The committee provides ___ of the project.",
     "Leaving out the attachment was an ___."
    ]
   }
  ]
 },
 {
  "id": "portmanteau-pier",
  "name": "Portmanteau Pier",
  "icon": "⚓",
  "theme": [
   "#69abb0",
   "#23505a"
  ],
  "kind": "blend",
  "tagline": "Splice two words into one familiar blend.",
  "rules": "Move the seam by choosing a prefix of the first word and a suffix of the second. Join them to make the blended word described.",
  "rounds": [
   {
    "prompt": "Late morning meal",
    "first": "BREAKFAST",
    "second": "LUNCH",
    "answer": "BRUNCH"
   },
   {
    "prompt": "Travel holiday spent close to home",
    "first": "STAY",
    "second": "VACATION",
    "answer": "STAYCATION"
   },
   {
    "prompt": "Fog mixed with smoke",
    "first": "SMOKE",
    "second": "FOG",
    "answer": "SMOG"
   },
   {
    "prompt": "A combined motor and hotel",
    "first": "MOTOR",
    "second": "HOTEL",
    "answer": "MOTEL"
   },
   {
    "prompt": "A spoon combined with a fork",
    "first": "SPOON",
    "second": "FORK",
    "answer": "SPORK"
   },
   {
    "prompt": "Information delivered as entertainment",
    "first": "INFORMATION",
    "second": "ENTERTAINMENT",
    "answer": "INFOTAINMENT"
   }
  ]
 },
 {
  "id": "collocation-cottage",
  "name": "Collocation Cottage",
  "icon": "🏡",
  "theme": [
   "#a2a566",
   "#43432d"
  ],
  "kind": "shared",
  "tagline": "One word belongs with all three phrases.",
  "rules": "Choose a single word that naturally completes all three phrases.",
  "rounds": [
   {
    "prompt": "Find the missing link.",
    "options": [
     "bright",
     "sharp",
     "soft",
     "heavy"
    ],
    "answer": 3,
    "lines": [
     "___ rain",
     "___ traffic",
     "___ luggage"
    ]
   },
   {
    "prompt": "Find the missing link.",
    "options": [
     "hold",
     "keep",
     "make",
     "take"
    ],
    "answer": 3,
    "lines": [
     "___ a break",
     "___ a chance",
     "___ a photo"
    ]
   },
   {
    "prompt": "Find the missing link.",
    "options": [
     "wide",
     "strong",
     "hard",
     "deep"
    ],
    "answer": 3,
    "lines": [
     "___ sleep",
     "___ thought",
     "___ water"
    ]
   },
   {
    "prompt": "Find the missing link.",
    "options": [
     "quick",
     "close",
     "short",
     "clear"
    ],
    "answer": 1,
    "lines": [
     "___ friend",
     "___ call",
     "___ race"
    ]
   },
   {
    "prompt": "Find the missing link.",
    "options": [
     "give",
     "do",
     "make",
     "break"
    ],
    "answer": 2,
    "lines": [
     "___ a promise",
     "___ a mistake",
     "___ a plan"
    ]
   },
   {
    "prompt": "Find the missing link.",
    "options": [
     "new",
     "ripe",
     "fresh",
     "green"
    ],
    "answer": 2,
    "lines": [
     "___ air",
     "___ start",
     "___ bread"
    ]
   }
  ]
 },
 {
  "id": "punctuation-parlor",
  "name": "Punctuation Parlor",
  "icon": "🪶",
  "theme": [
   "#aa82a4",
   "#432a46"
  ],
  "kind": "punctuation",
  "tagline": "Place the marks that make meaning.",
  "rules": "Choose punctuation for each marked spot. Read the sentence aloud in your mind, then check the complete text.",
  "rounds": [
   {
    "prompt": "Wait[_] I forgot my keys[_]",
    "groups": [
     [
      "?",
      ";",
      ","
     ],
     [
      ";",
      ".",
      "?"
     ]
    ],
    "answer": [
     2,
     1
    ]
   },
   {
    "prompt": "“Where did you put the map[_]” she asked[_]",
    "groups": [
     [
      ":",
      "?",
      "."
     ],
     [
      ".",
      "?",
      ","
     ]
    ],
    "answer": [
     1,
     0
    ]
   },
   {
    "prompt": "We need three things[_] string[_] paper and tape[_]",
    "groups": [
     [
      ":",
      ",",
      "?"
     ],
     [
      ";",
      "!",
      ","
     ],
     [
      ":",
      ".",
      "?"
     ]
    ],
    "answer": [
     0,
     2,
     1
    ]
   },
   {
    "prompt": "It[_]s raining[_] bring an umbrella[_]",
    "groups": [
     [
      ",",
      "-",
      "'"
     ],
     [
      "?",
      ";",
      "'"
     ],
     [
      ".",
      "?",
      ":"
     ]
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "The cat[_]s toy rolled beneath the sofa[_]",
    "groups": [
     [
      ";",
      "'",
      "-"
     ],
     [
      ".",
      "?",
      ":"
     ]
    ],
    "answer": [
     1,
     0
    ]
   },
   {
    "prompt": "I brought the bread[_] she brought the soup[_]",
    "groups": [
     [
      ";",
      "'",
      "?"
     ],
     [
      "?",
      ":",
      "."
     ]
    ],
    "answer": [
     0,
     2
    ]
   }
  ]
 },
 {
  "id": "acronym-assembly",
  "name": "Acronym Assembly",
  "icon": "🧰",
  "theme": [
   "#7e9bba",
   "#2c3e5c"
  ],
  "kind": "acronym",
  "tagline": "Unpack a short code one initial at a time.",
  "rules": "Fill each initial-letter slot with the word that creates the familiar expansion. Every choice starts with the right letter, so meaning matters.",
  "rounds": [
   {
    "prompt": "DIY — making or fixing things yourself.",
    "groups": [
     [
      "Draw",
      "Drive",
      "Do"
     ],
     [
      "Is",
      "It",
      "In"
     ],
     [
      "Yourself",
      "Yearly",
      "Yesterday"
     ]
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "FAQ — common questions and answers.",
    "groups": [
     [
      "Finally",
      "Frequently",
      "Friendly"
     ],
     [
      "Asked",
      "Answered",
      "Assigned"
     ],
     [
      "Queues",
      "Quotes",
      "Questions"
     ]
    ],
    "answer": [
     1,
     0,
     2
    ]
   },
   {
    "prompt": "GPS — satellite location technology.",
    "groups": [
     [
      "Global",
      "Grand",
      "General"
     ],
     [
      "Planning",
      "Playing",
      "Positioning"
     ],
     [
      "Service",
      "System",
      "Station"
     ]
    ],
    "answer": [
     0,
     2,
     1
    ]
   },
   {
    "prompt": "ATM — a machine for cash withdrawals.",
    "groups": [
     [
      "Average",
      "Automatic",
      "Automated"
     ],
     [
      "Transfer",
      "Teller",
      "Ticket"
     ],
     [
      "Machine",
      "Manager",
      "Map"
     ]
    ],
    "answer": [
     2,
     1,
     0
    ]
   },
   {
    "prompt": "PIN — a private identifying code.",
    "groups": [
     [
      "Possible",
      "Personal",
      "Public"
     ],
     [
      "Identification",
      "Information",
      "Internet"
     ],
     [
      "Name",
      "Network",
      "Number"
     ]
    ],
    "answer": [
     1,
     0,
     2
    ]
   },
   {
    "prompt": "LED — efficient semiconductor light.",
    "groups": [
     [
      "Light",
      "Low",
      "Local"
     ],
     [
      "Entering",
      "Ending",
      "Emitting"
     ],
     [
      "Display",
      "Diode",
      "Device"
     ]
    ],
    "answer": [
     0,
     2,
     1
    ]
   }
  ]
 },
 {
  "id": "palindrome-pavilion",
  "name": "Palindrome Pavilion",
  "icon": "🪞",
  "theme": [
   "#7e92bc",
   "#293752"
  ],
  "kind": "mirror",
  "tagline": "Complete words that read the same backward.",
  "rules": "Choose the missing center or mirror segment. The complete word must read the same from either direction, and fit its clue.",
  "rounds": [
   {
    "prompt": "A device that detects distant objects.",
    "options": [
     "B",
     "L",
     "N",
     "D"
    ],
    "answer": 3,
    "left": "RA",
    "right": "AR"
   },
   {
    "prompt": "A flat or even surface.",
    "options": [
     "R",
     "X",
     "V",
     "B"
    ],
    "answer": 2,
    "left": "LE",
    "right": "EL"
   },
   {
    "prompt": "A machine that turns around an axis.",
    "options": [
     "P",
     "T",
     "R",
     "M"
    ],
    "answer": 1,
    "left": "RO",
    "right": "OR"
   },
   {
    "prompt": "A moment in the day when the sun is highest.",
    "options": [
     "OO",
     "AA",
     "II",
     "EE"
    ],
    "answer": 0,
    "left": "N",
    "right": "N"
   },
   {
    "prompt": "A small riding boat powered by a paddle.",
    "options": [
     "T",
     "X",
     "S",
     "Y"
    ],
    "answer": 3,
    "left": "KA",
    "right": "AK"
   },
   {
    "prompt": "A friendly title of address for a woman.",
    "options": [
     "R",
     "N",
     "D",
     "T"
    ],
    "answer": 2,
    "left": "MA",
    "right": "AM"
   }
  ]
 },
 {
  "id": "lipogram-lodge",
  "name": "Lipogram Lodge",
  "icon": "📝",
  "theme": [
   "#a6a170",
   "#48412f"
  ],
  "kind": "lipogram",
  "tagline": "Keep the meaning; lose the forbidden letter.",
  "rules": "Build a replacement sentence. Preserve its meaning while avoiding the banned letter in every selected word.",
  "rounds": [
   {
    "prompt": "The large dog ran quickly.",
    "ban": "E",
    "groups": [
     [
      "The",
      "A"
     ],
     [
      "huge",
      "big",
      "large"
     ],
     [
      "pet",
      "dog"
     ],
     [
      "ran",
      "raced"
     ],
     [
      "speedily",
      "fast"
     ]
    ],
    "answer": [
     1,
     1,
     1,
     0,
     1
    ]
   },
   {
    "prompt": "I like the warm sunshine.",
    "ban": "E",
    "groups": [
     [
      "I",
      "We"
     ],
     [
      "fancy",
      "like"
     ],
     [
      "a",
      "the"
     ],
     [
      "warm",
      "heated"
     ],
     [
      "sun",
      "sphere"
     ]
    ],
    "answer": [
     0,
     0,
     0,
     0,
     0
    ]
   },
   {
    "prompt": "The tiny bird flew high.",
    "ban": "A",
    "groups": [
     [
      "A",
      "The"
     ],
     [
      "tiny",
      "small"
     ],
     [
      "avian",
      "bird"
     ],
     [
      "flew",
      "glided"
     ],
     [
      "far",
      "high"
     ]
    ],
    "answer": [
     1,
     0,
     1,
     0,
     1
    ]
   },
   {
    "prompt": "A cool wind blew.",
    "ban": "I",
    "groups": [
     [
      "A",
      "This"
     ],
     [
      "chilly",
      "cool"
     ],
     [
      "breeze",
      "wind"
     ],
     [
      "whirled",
      "blew"
     ]
    ],
    "answer": [
     0,
     1,
     0,
     1
    ]
   },
   {
    "prompt": "A red boat floated on water.",
    "ban": "I",
    "groups": [
     [
      "This",
      "A"
     ],
     [
      "red",
      "crimson"
     ],
     [
      "ship",
      "boat"
     ],
     [
      "floated",
      "drifted"
     ],
     [
      "in",
      "on"
     ],
     [
      "water",
      "a river"
     ]
    ],
    "answer": [
     1,
     0,
     1,
     0,
     1,
     0
    ]
   }
  ]
 },
 {
  "id": "connotation-compass",
  "name": "Connotation Compass",
  "icon": "🧭",
  "theme": [
   "#8ba384",
   "#354836"
  ],
  "kind": "intensity",
  "tagline": "Arrange words from mild to extreme.",
  "rules": "Tap adjectives in order of increasing intensity. They describe degrees of the same idea, not alphabetical order.",
  "rounds": [
   {
    "prompt": "Temperature: mild chill to extreme cold.",
    "options": [
     "freezing",
     "cool",
     "cold",
     "chilly"
    ],
    "answer": [
     1,
     3,
     2,
     0
    ]
   },
   {
    "prompt": "Heat: mild to extreme.",
    "options": [
     "blazing",
     "warm",
     "hot"
    ],
    "answer": [
     1,
     2,
     0
    ]
   },
   {
    "prompt": "Size: small to large.",
    "options": [
     "enormous",
     "small",
     "tiny",
     "large"
    ],
    "answer": [
     2,
     1,
     3,
     0
    ]
   },
   {
    "prompt": "Happiness: mild to extreme.",
    "options": [
     "ecstatic",
     "pleased",
     "delighted",
     "happy"
    ],
    "answer": [
     1,
     3,
     2,
     0
    ]
   },
   {
    "prompt": "Noise: quiet to loud.",
    "options": [
     "deafening",
     "soft",
     "loud",
     "silent"
    ],
    "answer": [
     3,
     1,
     2,
     0
    ]
   },
   {
    "prompt": "Speed: slow to fast.",
    "options": [
     "quick",
     "leisurely",
     "lightning-fast",
     "stationary"
    ],
    "answer": [
     3,
     1,
     0,
     2
    ]
   }
  ]
 }
];
