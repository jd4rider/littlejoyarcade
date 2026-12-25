// The catalogue is data, not markup: one entry per real, deployed game.
// Every URL here was checked against the live site or GitHub release.

import releaseData from './releases.json'

export type Category =
  | 'Puzzle'
  | 'Relaxing'
  | 'Logic'
  | 'Strategy'
  | 'Arcade'
  | 'Physics'
  | 'Brain Training'
  | 'Casual'

export type Runtime =
  | 'Phaser 4'
  | 'Phaser 3'
  | 'React 19'
  | 'Unity WebGL'
  | 'Babylon.js'
  | 'PixiJS 8'
  | 'Three.js'
  | 'Godot 4'
  | 'Canvas 2D'
  | 'DOM 2D'

export interface DownloadLink {
  label: string
  platform: 'macOS' | 'Windows' | 'Linux'
  url: string
  note?: string
}

export interface Game {
  id: string
  name: string
  tagline: string
  description: string
  categories: Category[]
  runtime: Runtime
  version: string
  updated: string
  status: 'live' | 'coming-soon'
  featured?: boolean
  playUrl: string
  /** Preferred host for this game. Probed at play time; falls back to playUrl. */
  preferredPlayUrl?: string
  /** Same-origin static game distributed with the portal; it has local saves only. */
  bundled?: boolean
  siteUrl: string
  repoUrl: string
  releasesUrl: string
  downloads: DownloadLink[]
  cover: { from: string; to: string; emoji: string }
  highlights: string[]
  howToPlay: string[]
  levels: string
  saveKey: string
}

const repo = (id: string) => `https://github.com/jd4rider/${id}`

/**
 * Database rows are the source of truth for the catalogue, but a row can be
 * written by the publish script or the admin screen with only the fields that
 * changed. Filling the gaps here keeps a partial row from rendering an
 * undefined list and taking the whole detail page down.
 */
export function normalizeGame(raw: Partial<Game> & Pick<Game, 'id' | 'name' | 'tagline' | 'playUrl'>): Game {
  const repoUrl = raw.repoUrl ?? ''
  return {
    id: raw.id,
    name: raw.name,
    tagline: raw.tagline ?? '',
    description: raw.description ?? '',
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    runtime: raw.runtime ?? 'Phaser 3',
    version: raw.version ?? '0.0.0',
    updated: raw.updated ?? '',
    status: raw.status === 'coming-soon' ? 'coming-soon' : 'live',
    featured: Boolean(raw.featured),
    playUrl: raw.playUrl,
    preferredPlayUrl: raw.preferredPlayUrl,
    bundled: raw.bundled === true,
    siteUrl: raw.siteUrl ?? raw.playUrl,
    repoUrl,
    releasesUrl: raw.releasesUrl ?? (repoUrl ? `${repoUrl}/releases` : ''),
    downloads: Array.isArray(raw.downloads) ? raw.downloads : [],
    cover: raw.cover ?? { from: '#1e293b', to: '#0b1026', emoji: '\uD83C\uDFAE' },
    highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
    howToPlay: Array.isArray(raw.howToPlay) ? raw.howToPlay : [],
    levels: raw.levels ?? '',
    saveKey: raw.saveKey ?? '',
  }
}

export const GAMES: Game[] = [
  {
    "id": "nectar-lasso",
    "name": "Nectar Lasso",
    "tagline": "Loop a safe rectangle around the honeybees.",
    "description": "Drag between two opposite corner squares to surround every bee. Leave wasps outside your lasso. You can also tap two corners or use number keys to draw the rectangle.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/nectar-lasso/",
    "siteUrl": "https://littlejoyarcade.site/games/nectar-lasso/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/nectar-lasso",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f6d88f",
      "to": "#31495d",
      "emoji": "🐝"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Drag between two opposite corner squares to surround every bee. Leave wasps outside your lasso. You can also tap two corners or use number keys to draw the rectangle.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 9 goals before 58 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 9 goals",
    "saveKey": "lja:nectar-lasso:v1"
  },
  {
    "id": "foam-frenzy",
    "name": "Foam Frenzy",
    "tagline": "Pop the soap bubbles at exactly the ripe size.",
    "description": "Watch nine soap bubbles grow independently. Tap a bubble when it is in the gold 65–100% range. Too small or bursting past 100% costs a heart. Fresh bubbles grow in the same spots.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/foam-frenzy/",
    "siteUrl": "https://littlejoyarcade.site/games/foam-frenzy/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/foam-frenzy",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9ad7e9",
      "to": "#31495d",
      "emoji": "🫧"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Watch nine soap bubbles grow independently. Tap a bubble when it is in the gold 65–100% range. Too small or bursting past 100% costs a heart. Fresh bubbles grow in the same spots.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 22 goals before 65 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 22 goals",
    "saveKey": "lja:foam-frenzy:v1"
  },
  {
    "id": "canyon-rappel",
    "name": "Canyon Rappel",
    "tagline": "Slide the rope down to clear ledges.",
    "description": "Steer left and right as the rope descends. Toggle the brake to slow your descent, but grip wears down while braking. Avoid rocks and land on the gold ledge.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/canyon-rappel/",
    "siteUrl": "https://littlejoyarcade.site/games/canyon-rappel/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/canyon-rappel",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#caa48c",
      "to": "#31495d",
      "emoji": "🧗"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Steer left and right as the rope descends. Toggle the brake to slow your descent, but grip wears down while braking. Avoid rocks and land on the gold ledge.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 9 goals before 52 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 9 goals",
    "saveKey": "lja:canyon-rappel:v1"
  },
  {
    "id": "sparrow-slipstream",
    "name": "Sparrow Slipstream",
    "tagline": "Stay in the flock’s narrow drafting pocket.",
    "description": "Use glide, flap and surge to keep your sparrow just behind the leader. Earn one feather after two seconds in the highlighted slipstream. Too close or too far loses a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sparrow-slipstream/",
    "siteUrl": "https://littlejoyarcade.site/games/sparrow-slipstream/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sparrow-slipstream",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d8cf96",
      "to": "#31495d",
      "emoji": "🐦"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Use glide, flap and surge to keep your sparrow just behind the leader. Earn one feather after two seconds in the highlighted slipstream. Too close or too far loses a heart.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 9 goals before 50 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 9 goals",
    "saveKey": "lja:sparrow-slipstream:v1"
  },
  {
    "id": "sunbeam-stencils",
    "name": "Sunbeam Stencils",
    "tagline": "Rotate two cutouts to project the target pattern.",
    "description": "Two transparent stencil plates overlap. Light passes only where both holes overlap. Turn either plate in quarter rotations until the center projection matches the target.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sunbeam-stencils/",
    "siteUrl": "https://littlejoyarcade.site/games/sunbeam-stencils/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sunbeam-stencils",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f4d384",
      "to": "#31495d",
      "emoji": "🌤"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Two transparent stencil plates overlap. Light passes only where both holes overlap. Turn either plate in quarter rotations until the center projection matches the target.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 8 goals before 68 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:sunbeam-stencils:v1"
  },
  {
    "id": "ribbon-acrobat",
    "name": "Ribbon Acrobat",
    "tagline": "Complete flips and land with your feet down.",
    "description": "Tuck to rotate quickly, extend to slow, then strike a landing pose. Finish the required one or two turns and face upright when the gymnast touches the mat.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ribbon-acrobat/",
    "siteUrl": "https://littlejoyarcade.site/games/ribbon-acrobat/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ribbon-acrobat",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d6aaf2",
      "to": "#31495d",
      "emoji": "🤸"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Tuck to rotate quickly, extend to slow, then strike a landing pose. Finish the required one or two turns and face upright when the gymnast touches the mat.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 7 goals before 48 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 7 goals",
    "saveKey": "lja:ribbon-acrobat:v1"
  },
  {
    "id": "badminton-belfry",
    "name": "Badminton Belfry",
    "tagline": "Return the shuttle to the uncovered side.",
    "description": "Wait until the shuttle enters the gold contact band. Play a short drop when the opponent covers the back court, or a deep clear when they cover the front. Swing too soon or late and concede the rally.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/badminton-belfry/",
    "siteUrl": "https://littlejoyarcade.site/games/badminton-belfry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/badminton-belfry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d6e1a6",
      "to": "#31495d",
      "emoji": "🏸"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Wait until the shuttle enters the gold contact band. Play a short drop when the opponent covers the back court, or a deep clear when they cover the front. Swing too soon or late and concede the rally.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 10 goals before 48 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:badminton-belfry:v1"
  },
  {
    "id": "owl-wingspan",
    "name": "Owl Wingspan",
    "tagline": "Fit your wings and altitude through the next ring.",
    "description": "Open or fold wings to match each gate. Open wings rise and folded wings sink; flap for a lift boost, and dive when needed. Pass each ring at its shown height and wingspan.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/owl-wingspan/",
    "siteUrl": "https://littlejoyarcade.site/games/owl-wingspan/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/owl-wingspan",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b1b1ed",
      "to": "#31495d",
      "emoji": "🦉"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Open or fold wings to match each gate. Open wings rise and folded wings sink; flap for a lift boost, and dive when needed. Pass each ring at its shown height and wingspan.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 9 goals before 60 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 9 goals",
    "saveKey": "lja:owl-wingspan:v1"
  },
  {
    "id": "jam-jar-jiggle",
    "name": "Jam Jar Jiggle",
    "tagline": "Break the clumps, then settle the layers.",
    "description": "Strong shaking breaks stuck fruit clumps, but mixes the jar. Gentle shaking separates fruit and syrup after clumps are gone. Rest when both meters are clear and let the layers settle.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/jam-jar-jiggle/",
    "siteUrl": "https://littlejoyarcade.site/games/jam-jar-jiggle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/jam-jar-jiggle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e99bbf",
      "to": "#31495d",
      "emoji": "🫙"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Strong shaking breaks stuck fruit clumps, but mixes the jar. Gentle shaking separates fruit and syrup after clumps are gone. Rest when both meters are clear and let the layers settle.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 7 goals before 62 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 7 goals",
    "saveKey": "lja:jam-jar-jiggle:v1"
  },
  {
    "id": "tulip-trampoline",
    "name": "Tulip Trampoline",
    "tagline": "Keep two bouncing flower buds aloft.",
    "description": "Two tulip buds fall on separate tracks. Tap the matching trampoline when the bud enters its gold landing zone. Good bounces send buds upward; early or late taps lose hearts. Keep both in play.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/tulip-trampoline/",
    "siteUrl": "https://littlejoyarcade.site/games/tulip-trampoline/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tulip-trampoline",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#edb2cb",
      "to": "#31495d",
      "emoji": "🌷"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Two tulip buds fall on separate tracks. Tap the matching trampoline when the bud enters its gold landing zone. Good bounces send buds upward; early or late taps lose hearts. Keep both in play.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 14 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 14 goals",
    "saveKey": "lja:tulip-trampoline:v1"
  },
  {
    "id": "feather-fanfare",
    "name": "Feather Fanfare",
    "tagline": "Hold a visual feather ribbon to the marked length.",
    "description": "Press and keep your finger on Hold ribbon, then lift when it reaches the gold target mark. Hold Space on a keyboard too. Match the target duration, not just the start time.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/feather-fanfare/",
    "siteUrl": "https://littlejoyarcade.site/games/feather-fanfare/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/feather-fanfare",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bcb5f3",
      "to": "#31495d",
      "emoji": "🪶"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Press and keep your finger on Hold ribbon, then lift when it reaches the gold target mark. Hold Space on a keyboard too. Match the target duration, not just the start time.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 12 goals before 62 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:feather-fanfare:v1"
  },
  {
    "id": "orchid-obstacle",
    "name": "Orchid Obstacle",
    "tagline": "Switch light layers to open the orchid paths.",
    "description": "Gold light opens gold gates; mint light opens mint gates. Move through the garden and toggle light only on neutral ground. Reach eight orchid blooms before the clock expires.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/orchid-obstacle/",
    "siteUrl": "https://littlejoyarcade.site/games/orchid-obstacle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchid-obstacle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d9adf1",
      "to": "#31495d",
      "emoji": "🪻"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Gold light opens gold gates; mint light opens mint gates. Move through the garden and toggle light only on neutral ground. Reach eight orchid blooms before the clock expires.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 8 goals before 62 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:orchid-obstacle:v1"
  },
  {
    "id": "wildflower-waltz",
    "name": "Wildflower Waltz",
    "tagline": "Switch rings as the dancer reaches each petal gate.",
    "description": "Your dancer goes round the flower automatically. Switch inside or outside to pass the next glowing gate. Do not cross the blocked opposite ring at the gate. Every pass advances to a new petal.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wildflower-waltz/",
    "siteUrl": "https://littlejoyarcade.site/games/wildflower-waltz/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wildflower-waltz",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6b6d8",
      "to": "#31495d",
      "emoji": "🌸"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Your dancer goes round the flower automatically. Switch inside or outside to pass the next glowing gate. Do not cross the blocked opposite ring at the gate. Every pass advances to a new petal.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 12 goals before 52 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:wildflower-waltz:v1"
  },
  {
    "id": "taffy-stretch",
    "name": "Taffy Stretch",
    "tagline": "Stretch a candy strip to its exact wrapper length.",
    "description": "Stretch to lengthen the taffy, but rapid stretching builds tension. Hold still to calm tension and preserve length; relax to shorten. Match wrapper length and keep tension low for a full second.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/taffy-stretch/",
    "siteUrl": "https://littlejoyarcade.site/games/taffy-stretch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/taffy-stretch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f2a6ba",
      "to": "#31495d",
      "emoji": "🍬"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Stretch to lengthen the taffy, but rapid stretching builds tension. Hold still to calm tension and preserve length; relax to shorten. Match wrapper length and keep tension low for a full second.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 8 goals before 70 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:taffy-stretch:v1"
  },
  {
    "id": "woodpecker-workshop",
    "name": "Woodpecker Workshop",
    "tagline": "Peck each passing knot until it loosens.",
    "description": "A spinning log brings its knot past the woodpecker’s beak. Peck only while the knot is in the gold station. Hard knots need two or three pecks. Pecking bare bark costs a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/woodpecker-workshop/",
    "siteUrl": "https://littlejoyarcade.site/games/woodpecker-workshop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/woodpecker-workshop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d1b894",
      "to": "#31495d",
      "emoji": "🪵"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "A spinning log brings its knot past the woodpecker’s beak. Peck only while the knot is in the gold station. Hard knots need two or three pecks. Pecking bare bark costs a heart.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 10 goals before 65 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:woodpecker-workshop:v1"
  },
  {
    "id": "sandcastle-sculpt",
    "name": "Sandcastle Sculpt",
    "tagline": "Repair the wave-worn sandcastle crest.",
    "description": "Waves remove bricks from your castle. Tap empty marked bricks to repair them. Do not put sand on unmarked spaces or existing bricks. Restore the exact crest and keep it intact briefly to score.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sandcastle-sculpt/",
    "siteUrl": "https://littlejoyarcade.site/games/sandcastle-sculpt/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sandcastle-sculpt",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4bf8f",
      "to": "#31495d",
      "emoji": "🏰"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Waves remove bricks from your castle. Tap empty marked bricks to repair them. Do not put sand on unmarked spaces or existing bricks. Restore the exact crest and keep it intact briefly to score.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 8 goals before 60 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:sandcastle-sculpt:v1"
  },
  {
    "id": "ginkgo-gatehouse",
    "name": "Ginkgo Gatehouse",
    "tagline": "Raise the lock chamber and guide each boat through.",
    "description": "Open the outer gate to admit the low-water boat. Close it, raise the chamber water, then open the inner high-water gate to release the boat. Never open both gates or open against the wrong water level.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ginkgo-gatehouse/",
    "siteUrl": "https://littlejoyarcade.site/games/ginkgo-gatehouse/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ginkgo-gatehouse",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a1d5b6",
      "to": "#31495d",
      "emoji": "⛵"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Open the outer gate to admit the low-water boat. Close it, raise the chamber water, then open the inner high-water gate to release the boat. Never open both gates or open against the wrong water level.",
      "Tap the onscreen controls or numbered squares; keyboard number/arrow keys also work. Pause with Escape.",
      "Clear 7 goals before 65 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 7 goals",
    "saveKey": "lja:ginkgo-gatehouse:v1"
  },
  {
    "id": "alpine-booking-ledger",
    "name": "Alpine Booking Ledger",
    "tagline": "Give every party a room for its whole stay.",
    "description": "Rooms hold 2, 3 and 4 guests. Assign the next party one room for all indicated nights, without overlap or exceeding its capacity. Fit all five reservations.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/alpine-booking-ledger/",
    "siteUrl": "https://littlejoyarcade.site/games/alpine-booking-ledger/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/alpine-booking-ledger",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b4d3eb",
      "to": "#416575",
      "emoji": "🏔️"
    },
    "highlights": [
      "Give every party a room for its whole stay.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Rooms hold 2, 3 and 4 guests. Assign the next party one room for all indicated nights, without overlap or exceeding its capacity. Fit all five reservations.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:alpine-booking-ledger:v1"
  },
  {
    "id": "poppy-paper-mill",
    "name": "Poppy Paper Mill",
    "tagline": "Plan a stationery production run.",
    "description": "Pulping produces three fibre units; the buffer holds four, overflow is wasted. Pressing consumes two units and makes two sheets. One machine runs per hour. Meet the order before closing.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/poppy-paper-mill/",
    "siteUrl": "https://littlejoyarcade.site/games/poppy-paper-mill/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/poppy-paper-mill",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0d1a5",
      "to": "#685a48",
      "emoji": "📜"
    },
    "highlights": [
      "Plan a stationery production run.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Pulping produces three fibre units; the buffer holds four, overflow is wasted. Pressing consumes two units and makes two sheets. One machine runs per hour. Meet the order before closing.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:poppy-paper-mill:v1"
  },
  {
    "id": "pebble-reef-balance",
    "name": "Pebble Reef Balance",
    "tagline": "Keep an imaginary reef balanced for three dawns.",
    "description": "Fictional ecosystem game, not aquarium advice. At dawn algae gains the forecast sunlight, then loses one per grazer. Algae must stay 1–6. Oxygen rises one at algae 2–4, otherwise falls one. Add/remove grazers (up to three) using four permits. Finish three dawns with algae 2–4 and oxygen ≥4.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pebble-reef-balance/",
    "siteUrl": "https://littlejoyarcade.site/games/pebble-reef-balance/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pebble-reef-balance",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9fddd3",
      "to": "#3f6871",
      "emoji": "🐚"
    },
    "highlights": [
      "Keep an imaginary reef balanced for three dawns.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Fictional ecosystem game, not aquarium advice. At dawn algae gains the forecast sunlight, then loses one per grazer. Algae must stay 1–6. Oxygen rises one at algae 2–4, otherwise falls one. Add/remove grazers (up to three) using four permits. Finish three dawns with algae 2–4 and oxygen ≥4.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:pebble-reef-balance:v1"
  },
  {
    "id": "hawthorn-trellis",
    "name": "Hawthorn Trellis",
    "tagline": "Guide both vines to their marked top supports.",
    "description": "Select a vine and grow one row upward (straight or diagonally one column). No shared or broken supports. Each vine must reach its own goal. Select the other vine at any time.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/hawthorn-trellis/",
    "siteUrl": "https://littlejoyarcade.site/games/hawthorn-trellis/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hawthorn-trellis",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c9df9d",
      "to": "#4c6957",
      "emoji": "🌿"
    },
    "highlights": [
      "Guide both vines to their marked top supports.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Select a vine and grow one row upward (straight or diagonally one column). No shared or broken supports. Each vine must reach its own goal. Select the other vine at any time.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:hawthorn-trellis:v1"
  },
  {
    "id": "seashell-tide-trail",
    "name": "Seashell Tide Trail",
    "tagline": "Collect three shells and return to the basket.",
    "description": "Move one square orthogonally, or wait. Each action flips tide. Shallows marked ◇ cannot be occupied when upcoming tide is high. Gather the three shells and return to the basket within the move limit.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/seashell-tide-trail/",
    "siteUrl": "https://littlejoyarcade.site/games/seashell-tide-trail/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/seashell-tide-trail",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b5dfdd",
      "to": "#477989",
      "emoji": "🐚"
    },
    "highlights": [
      "Collect three shells and return to the basket.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Move one square orthogonally, or wait. Each action flips tide. Shallows marked ◇ cannot be occupied when upcoming tide is high. Gather the three shells and return to the basket within the move limit.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:seashell-tide-trail:v1"
  },
  {
    "id": "raspberry-counter",
    "name": "Raspberry Counter",
    "tagline": "Keep a perishable preserve counter stocked.",
    "description": "Abstract shop simulation. Make two fresh units of one flavor, starting at age three. Serve each customer two matching units (oldest first). After every action all units age one; zero ages discard. Shelf holds four units. Finish three orders in six actions.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/raspberry-counter/",
    "siteUrl": "https://littlejoyarcade.site/games/raspberry-counter/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/raspberry-counter",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#efb5c3",
      "to": "#715163",
      "emoji": "🍓"
    },
    "highlights": [
      "Keep a perishable preserve counter stocked.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Abstract shop simulation. Make two fresh units of one flavor, starting at age three. Serve each customer two matching units (oldest first). After every action all units age one; zero ages discard. Shelf holds four units. Finish three orders in six actions.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:raspberry-counter:v1"
  },
  {
    "id": "birch-backpack",
    "name": "Birch Backpack",
    "tagline": "Choose a light and comfortable woodland loadout.",
    "description": "Pack at least one water item, one food item and one warmth item. Every item lists weight and comfort stars. Reach the comfort target within the weight budget. Tap to pack/unpack.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/birch-backpack/",
    "siteUrl": "https://littlejoyarcade.site/games/birch-backpack/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/birch-backpack",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4c99e",
      "to": "#6d6551",
      "emoji": "🎒"
    },
    "highlights": [
      "Choose a light and comfortable woodland loadout.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Pack at least one water item, one food item and one warmth item. Every item lists weight and comfort stars. Reach the comfort target within the weight budget. Tap to pack/unpack.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:birch-backpack:v1"
  },
  {
    "id": "saltmarsh-boardwalk",
    "name": "Saltmarsh Boardwalk",
    "tagline": "Connect five lookouts with an efficient boardwalk.",
    "description": "Every listed connection has a timber cost. Tap to add/remove it. All lookouts must connect to Lodge directly or through others, within budget. Avoid redundant links.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/saltmarsh-boardwalk/",
    "siteUrl": "https://littlejoyarcade.site/games/saltmarsh-boardwalk/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/saltmarsh-boardwalk",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bedba7",
      "to": "#48695e",
      "emoji": "🌾"
    },
    "highlights": [
      "Connect five lookouts with an efficient boardwalk.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Every listed connection has a timber cost. Tap to add/remove it. All lookouts must connect to Lodge directly or through others, within budget. Avoid redundant links.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:saltmarsh-boardwalk:v1"
  },
  {
    "id": "dandelion-donation-baskets",
    "name": "Dandelion Donation Baskets",
    "tagline": "Share donated bundles fairly among three neighbors.",
    "description": "Every basket needs exactly six units, at least one food and one warm bundle. Assign every indivisible incoming bundle in the shown order. Retry to revise assignments.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dandelion-donation-baskets/",
    "siteUrl": "https://littlejoyarcade.site/games/dandelion-donation-baskets/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dandelion-donation-baskets",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e8d0ab",
      "to": "#6d6a50",
      "emoji": "🎁"
    },
    "highlights": [
      "Share donated bundles fairly among three neighbors.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Every basket needs exactly six units, at least one food and one warm bundle. Assign every indivisible incoming bundle in the shown order. Retry to revise assignments.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:dandelion-donation-baskets:v1"
  },
  {
    "id": "gull-harbor-dispatch",
    "name": "Gull Harbor Dispatch",
    "tagline": "Plan three tide-sensitive tugboat dockings.",
    "description": "One tug is available. Every ship lists its arrival hour, finish deadline, tow duration and start tide. Even hours low, odd high. Tow an eligible ship, advancing time by its duration; wait advances one hour. Finish all ships before deadlines.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/gull-harbor-dispatch/",
    "siteUrl": "https://littlejoyarcade.site/games/gull-harbor-dispatch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/gull-harbor-dispatch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a9d6d9",
      "to": "#466c77",
      "emoji": "⛵"
    },
    "highlights": [
      "Plan three tide-sensitive tugboat dockings.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "One tug is available. Every ship lists its arrival hour, finish deadline, tow duration and start tide. Even hours low, odd high. Tow an eligible ship, advancing time by its duration; wait advances one hour. Finish all ships before deadlines.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:gull-harbor-dispatch:v1"
  },
  {
    "id": "cedar-craft-draft",
    "name": "Cedar Craft Draft",
    "tagline": "Draft enough materials to finish three commissions.",
    "description": "Choose a material card from a rotating three-card market; its items enter your stock. Complete commissions by spending their requirements. Only five drafts are allowed. Finish all three commissions.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cedar-craft-draft/",
    "siteUrl": "https://littlejoyarcade.site/games/cedar-craft-draft/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cedar-craft-draft",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d9ca9f",
      "to": "#5d6551",
      "emoji": "🧺"
    },
    "highlights": [
      "Draft enough materials to finish three commissions.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Choose a material card from a rotating three-card market; its items enter your stock. Complete commissions by spending their requirements. Only five drafts are allowed. Finish all three commissions.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:cedar-craft-draft:v1"
  },
  {
    "id": "cypress-supply-chain",
    "name": "Cypress Supply Chain",
    "tagline": "Keep a woodland shop stocked through five days.",
    "description": "Order 0–3 units each day for delivery two days later, then serve today’s demand. Incoming shipments arrive at the beginning of a day; shelf holds five. Use the order budget and forecast to fill every day’s demand.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cypress-supply-chain/",
    "siteUrl": "https://littlejoyarcade.site/games/cypress-supply-chain/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cypress-supply-chain",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c9d9b0",
      "to": "#53665c",
      "emoji": "📦"
    },
    "highlights": [
      "Keep a woodland shop stocked through five days.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Order 0–3 units each day for delivery two days later, then serve today’s demand. Incoming shipments arrive at the beginning of a day; shelf holds five. Use the order budget and forecast to fill every day’s demand.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:cypress-supply-chain:v1"
  },
  {
    "id": "citrine-toolbench",
    "name": "Citrine Toolbench",
    "tagline": "Maintain tools and finish four miniature pieces.",
    "description": "Fictional craft game. Each piece needs minimum tool sharpness. A starts at four and loses two per cut. B starts at three and loses one. Honing restores four using one of two maintenance tokens. Each cut/hone takes one hour; finish four pieces in six hours.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/citrine-toolbench/",
    "siteUrl": "https://littlejoyarcade.site/games/citrine-toolbench/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/citrine-toolbench",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0c995",
      "to": "#68584b",
      "emoji": "🪚"
    },
    "highlights": [
      "Maintain tools and finish four miniature pieces.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Fictional craft game. Each piece needs minimum tool sharpness. A starts at four and loses two per cut. B starts at three and loses one. Honing restores four using one of two maintenance tokens. Each cut/hone takes one hour; finish four pieces in six hours.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:citrine-toolbench:v1"
  },
  {
    "id": "sunbeam-battery-house",
    "name": "Sunbeam Battery House",
    "tagline": "Plan household tasks around a tiny solar battery.",
    "description": "Each period collects forecast sun up to battery capacity five. Choose at most one optional task or skip, then pay mandatory lighting. All three tasks must finish in five periods without lights failing.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sunbeam-battery-house/",
    "siteUrl": "https://littlejoyarcade.site/games/sunbeam-battery-house/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sunbeam-battery-house",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f2d994",
      "to": "#6b674d",
      "emoji": "☀️"
    },
    "highlights": [
      "Plan household tasks around a tiny solar battery.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Each period collects forecast sun up to battery capacity five. Choose at most one optional task or skip, then pay mandatory lighting. All three tasks must finish in five periods without lights failing.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:sunbeam-battery-house:v1"
  },
  {
    "id": "lilac-festival-booths",
    "name": "Lilac Festival Booths",
    "tagline": "Place two booths within one step of every visitor group.",
    "description": "Booths cover their own square and orthogonal neighbors. Place at most two on allowed squares. Blocked stage squares cannot hold booths. Cover the target number of groups; tap a booth to remove it.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lilac-festival-booths/",
    "siteUrl": "https://littlejoyarcade.site/games/lilac-festival-booths/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lilac-festival-booths",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e8bde0",
      "to": "#695c75",
      "emoji": "🎪"
    },
    "highlights": [
      "Place two booths within one step of every visitor group.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Booths cover their own square and orthogonal neighbors. Place at most two on allowed squares. Blocked stage squares cannot hold booths. Cover the target number of groups; tap a booth to remove it.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:lilac-festival-booths:v1"
  },
  {
    "id": "rosemary-harvest-calendar",
    "name": "Rosemary Harvest Calendar",
    "tagline": "Plan five harvests around ripeness and basket limits.",
    "description": "Every tree is ripe only in its shown window. Each day allows one picking trip with the listed basket capacity. Pick an eligible tree or wait; harvest all five within their windows and daily capacity.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/rosemary-harvest-calendar/",
    "siteUrl": "https://littlejoyarcade.site/games/rosemary-harvest-calendar/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rosemary-harvest-calendar",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e8c293",
      "to": "#6a6952",
      "emoji": "🍎"
    },
    "highlights": [
      "Plan five harvests around ripeness and basket limits.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Every tree is ripe only in its shown window. Each day allows one picking trip with the listed basket capacity. Pick an eligible tree or wait; harvest all five within their windows and daily capacity.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:rosemary-harvest-calendar:v1"
  },
  {
    "id": "lilypad-pair-draft",
    "name": "Lilypad Pair Draft",
    "tagline": "Choose four adjacent lily pairs for a three-color bouquet.",
    "description": "Select one lily and then an orthogonally adjacent lily to collect the pair permanently. Four pairs are allowed. Bouquet needs at least three tulips, three daisies and two violet flowers. Plan pairs before taking them.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lilypad-pair-draft/",
    "siteUrl": "https://littlejoyarcade.site/games/lilypad-pair-draft/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lilypad-pair-draft",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bddbb0",
      "to": "#447366",
      "emoji": "🪷"
    },
    "highlights": [
      "Choose four adjacent lily pairs for a three-color bouquet.",
      "Three untimed authored challenges",
      "Local resume and optional sound and particles"
    ],
    "howToPlay": [
      "Select one lily and then an orthogonally adjacent lily to collect the pair permanently. Four pairs are allowed. Bouquet needs at least three tulips, three daisies and two violet flowers. Plan pairs before taking them.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:lilypad-pair-draft:v1"
  },
  {
    "id": "torus-tracks",
    "name": "Torus Tracks",
    "tagline": "Take a shortcut through the joined edges.",
    "description": "Navigate a board with both opposite edges joined, using a genuine toroidal maze.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/torus-tracks/",
    "siteUrl": "https://littlejoyarcade.site/games/torus-tracks/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/torus-tracks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4bc79",
      "to": "#3b6268",
      "emoji": "🛞"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The north edge connects to south, and east to west. Step past any edge to wrap around. Blocks cannot be entered; cross at least one seam before reaching the goal.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:torus-tracks:v1"
  },
  {
    "id": "mobius-ribbon",
    "name": "Möbius Ribbon",
    "tagline": "Cross the twisted seam to flip your row.",
    "description": "Find a route on a rectangular representation of a Möbius strip.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mobius-ribbon/",
    "siteUrl": "https://littlejoyarcade.site/games/mobius-ribbon/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mobius-ribbon",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d2a2c7",
      "to": "#56547a",
      "emoji": "🎗️"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The left and right edges are joined with a half twist. Crossing either side flips your row (top becomes bottom); top and bottom do not wrap. Reach the goal after crossing the seam.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:mobius-ribbon:v1"
  },
  {
    "id": "gray-code-lanterns",
    "name": "Gray Code Lanterns",
    "tagline": "Tour every binary code with single-bit flips.",
    "description": "Find Hamiltonian paths through three- and four-dimensional binary hypercubes.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/gray-code-lanterns/",
    "siteUrl": "https://littlejoyarcade.site/games/gray-code-lanterns/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/gray-code-lanterns",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a6cdb8",
      "to": "#40526b",
      "emoji": "🔢"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Tap a bit in the current binary code. Each move changes exactly one bit. You cannot revisit a code; visit every binary code once and finish on the gold code. Undo to escape a dead end.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:gray-code-lanterns:v1"
  },
  {
    "id": "remainder-clock",
    "name": "Remainder Clock",
    "tagline": "Unlock a number with three congruences.",
    "description": "Adjust a modular dial until multiple simultaneous remainder clues agree.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/remainder-clock/",
    "siteUrl": "https://littlejoyarcade.site/games/remainder-clock/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/remainder-clock",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d7c58d",
      "to": "#526774",
      "emoji": "🕰️"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Choose a number in the displayed range. A remainder is what is left after dividing by each divisor. All three modular clues must agree at once.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:remainder-clock:v1"
  },
  {
    "id": "pascal-petals",
    "name": "Pascal Petals",
    "tagline": "Grow the triangular number pattern.",
    "description": "Fill the missing entries of Pascal’s triangle using its additive recurrence.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pascal-petals/",
    "siteUrl": "https://littlejoyarcade.site/games/pascal-petals/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pascal-petals",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d8a5b9",
      "to": "#485878",
      "emoji": "🌸"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The outer edges are 1. Every inner cell is the sum of the two cells above it. Select an empty gold cell, then choose its number.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:pascal-petals:v1"
  },
  {
    "id": "mediant-marble",
    "name": "Mediant Marble",
    "tagline": "Walk the fraction tree toward an exact ratio.",
    "description": "Navigate the Stern–Brocot fraction tree using mediants and rational comparisons.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mediant-marble/",
    "siteUrl": "https://littlejoyarcade.site/games/mediant-marble/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mediant-marble",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b4c3d7",
      "to": "#59617a",
      "emoji": "🪨"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The middle fraction adds the numerators and adds the denominators of the two bounds. If it is too large, choose Lower; if too small, choose Higher. Find the target exactly.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:mediant-marble:v1"
  },
  {
    "id": "matrix-mill",
    "name": "Matrix Mill",
    "tagline": "Match rows and columns to multiply two matrices.",
    "description": "Build the product matrix from four actual row-by-column dot products.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/matrix-mill/",
    "siteUrl": "https://littlejoyarcade.site/games/matrix-mill/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/matrix-mill",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9bc9d1",
      "to": "#4d5e74",
      "emoji": "🔳"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Each result cell is a dot product: multiply the corresponding row of the first matrix with the column of the second, then add both products. Select a result cell and choose its value.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:matrix-mill:v1"
  },
  {
    "id": "sandpile-sprouts",
    "name": "Sandpile Sprouts",
    "tagline": "Watch an avalanche settle into stable piles.",
    "description": "Explore finite-grid chip-firing and the Abelian sandpile’s local toppling rule.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sandpile-sprouts/",
    "siteUrl": "https://littlejoyarcade.site/games/sandpile-sprouts/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sandpile-sprouts",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dcc082",
      "to": "#68755d",
      "emoji": "🏖️"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "A pile of four or more grains can topple. It loses four grains; each adjacent orthogonal pile gets one. Grains crossing the outer boundary leave the board. Topple until every pile is stable.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:sandpile-sprouts:v1"
  },
  {
    "id": "voronoi-valley",
    "name": "Voronoi Valley",
    "tagline": "Find which seed is closest to each tile.",
    "description": "Partition a grid into Manhattan-distance Voronoi regions and exact ties.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/voronoi-valley/",
    "siteUrl": "https://littlejoyarcade.site/games/voronoi-valley/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/voronoi-valley",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9dc38a",
      "to": "#486b69",
      "emoji": "🏞️"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Count horizontal and vertical steps to seeds A, B and C; choose the nearest. When two or more seeds are equally near, choose T (tie). Seeds are fixed in gold.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:voronoi-valley:v1"
  },
  {
    "id": "convex-courtyard",
    "name": "Convex Courtyard",
    "tagline": "Stretch a rubber band around the point cloud.",
    "description": "Find convex hull vertices using the geometry of three original point clouds.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/convex-courtyard/",
    "siteUrl": "https://littlejoyarcade.site/games/convex-courtyard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/convex-courtyard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dfb979",
      "to": "#5e566f",
      "emoji": "📍"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Imagine a rubber band around all the points. Select every corner it touches where the boundary changes direction. Do not select interior points or points in the middle of a straight edge.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:convex-courtyard:v1"
  },
  {
    "id": "molecular-mesh",
    "name": "Molecular Mesh",
    "tagline": "Join atoms with the correct bond orders.",
    "description": "Construct simplified connected molecular graphs obeying ordinary atom valences.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/molecular-mesh/",
    "siteUrl": "https://littlejoyarcade.site/games/molecular-mesh/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/molecular-mesh",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#99c9bf",
      "to": "#465a76",
      "emoji": "⚗️"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "In this simplified classroom model, H needs one bond, O two, N three and C four. Tap an edge to cycle no bond, single, double and triple. All atoms must be connected and their bond-order totals must match.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:molecular-mesh:v1"
  },
  {
    "id": "equation-beakers",
    "name": "Equation Beakers",
    "tagline": "Balance the atoms on both sides.",
    "description": "Adjust whole-molecule coefficients to satisfy conservation of each element in symbolic equations.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/equation-beakers/",
    "siteUrl": "https://littlejoyarcade.site/games/equation-beakers/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/equation-beakers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a8c9d8",
      "to": "#5d5b78",
      "emoji": "🧪"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The formula subscripts cannot change. Increase or decrease whole-molecule coefficients until every element has the same atom count on the left and right. This is a symbolic classroom puzzle, not a real chemical procedure.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:equation-beakers:v1"
  },
  {
    "id": "density-stair",
    "name": "Density Stair",
    "tagline": "Order imaginary liquids by mass per volume.",
    "description": "Sort liquid-density ratios using exact comparisons, from floating layers to sinking ones.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/density-stair/",
    "siteUrl": "https://littlejoyarcade.site/games/density-stair/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/density-stair",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c4b4dc",
      "to": "#536a79",
      "emoji": "🫗"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Density is mass divided by volume. Lighter-density liquids float above heavier ones. Swap adjacent layers until every density increases from top to bottom. Values are fictional classroom samples.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:density-stair:v1"
  },
  {
    "id": "wavefront-workshop",
    "name": "Wavefront Workshop",
    "tagline": "Add two shifted waves into an exact pattern.",
    "description": "Explore constructive and destructive wave interference with discrete periodic waveforms.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wavefront-workshop/",
    "siteUrl": "https://littlejoyarcade.site/games/wavefront-workshop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wavefront-workshop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9bc5e0",
      "to": "#5a5277",
      "emoji": "〰️"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Each button shifts one periodic source by one sample. At each position the combined wave equals the sum of the two source displacements. Match the target wave exactly.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:wavefront-workshop:v1"
  },
  {
    "id": "conditional-compass",
    "name": "Conditional Compass",
    "tagline": "Set branch probabilities to hit two chances.",
    "description": "Reconstruct a two-stage probability tree from joint and marginal event targets.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/conditional-compass/",
    "siteUrl": "https://littlejoyarcade.site/games/conditional-compass/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/conditional-compass",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e3c58b",
      "to": "#4f6674",
      "emoji": "🎯"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "A spinner first chooses branch A or B in the displayed ratio. Each branch then chooses among four equally likely tickets. Change the favorable ticket counts to hit both the joint A-and-win probability and the total win probability.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:conditional-compass:v1"
  },
  {
    "id": "line-fit-cabin",
    "name": "Line Fit Cabin",
    "tagline": "Minimize the errors of a straight line.",
    "description": "Fit integer-slope lines to original noisy observations by actual least-squares error.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/line-fit-cabin/",
    "siteUrl": "https://littlejoyarcade.site/games/line-fit-cabin/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/line-fit-cabin",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9bc9ac",
      "to": "#4c6275",
      "emoji": "📈"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Choose slope m and intercept b in y = mx + b. Vertical residuals are differences between observations and the line; square and add them. Minimize this total among the available integer values from −3 to 3.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:line-fit-cabin:v1"
  },
  {
    "id": "stable-studio",
    "name": "Stable Studio",
    "tagline": "Make partnerships no pair wants to abandon.",
    "description": "Solve stable matching instances using ranked mutual preferences and blocking-pair logic.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/stable-studio/",
    "siteUrl": "https://littlejoyarcade.site/games/stable-studio/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/stable-studio",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d4adbd",
      "to": "#536c71",
      "emoji": "🤝"
    },
    "highlights": [
      "Three original solvable challenges",
      "Touch controls, undo and local progression",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Each left and right partner lists preferences in best-to-worst order. Select a left person, then a right person. A stable matching has no pair who would both rather be matched with each other than their current partners.",
      "Solve each of the three challenges; reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:stable-studio:v1"
  },
  {
    "id": "seega-sands",
    "name": "Seega Sands",
    "tagline": "Place and surround your rival’s stones.",
    "description": "A compact 5×5 Seega match: place two stones per turn, then slide stones orthogonally. Sandwiched opponents are captured; the center is protected. Capture again with the same stone or end your turn.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/seega-sands/",
    "siteUrl": "https://littlejoyarcade.site/games/seega-sands/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/seega-sands",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b4915c",
      "to": "#23372e",
      "emoji": "🏺"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap two empty non-center cells to place stones. After placement, select your stone and its destination. Trap or capture the rival to win.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:seega-sands:v1"
  },
  {
    "id": "tiger-goat-hills",
    "name": "Tiger & Goat Hills",
    "tagline": "Four tigers versus twenty goats.",
    "description": "Traditional Bagh Chal on a 5×5 point board. Goats place all twenty before moving. Tigers can jump a goat into an empty point. Goats win by blocking the tigers; tigers win after five captures.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/tiger-goat-hills/",
    "siteUrl": "https://littlejoyarcade.site/games/tiger-goat-hills/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tiger-goat-hills",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a58546",
      "to": "#23372e",
      "emoji": "🐅"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Goats place one at a time. Tigers move or jump along marked lines. After all goats arrive, they may step.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:tiger-goat-hills:v1"
  },
  {
    "id": "alquerque-courtyard",
    "name": "Alquerque Courtyard",
    "tagline": "Jump across an ancient point board.",
    "description": "Traditional 5×5 Alquerque. Pieces move along lines in any direction; captures are compulsory and multiple jumps continue with the same piece.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/alquerque-courtyard/",
    "siteUrl": "https://littlejoyarcade.site/games/alquerque-courtyard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/alquerque-courtyard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#799274",
      "to": "#23372e",
      "emoji": "♟️"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a stone and adjacent point, or jump a rival. If a jump is available you must capture and continue jumping.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:alquerque-courtyard:v1"
  },
  {
    "id": "five-pair-pond",
    "name": "Five-Pair Pond",
    "tagline": "Make five in a row or capture five pairs.",
    "description": "A compact 9×9 Pente variant. Bracket exactly two opposing stones in a line to capture them. Five connected stones or five captured pairs wins.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/five-pair-pond/",
    "siteUrl": "https://littlejoyarcade.site/games/five-pair-pond/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/five-pair-pond",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7da0a9",
      "to": "#23372e",
      "emoji": "🔵"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap an empty square. Bracket pairs with your stones. Line up five or capture five pairs.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:five-pair-pond:v1"
  },
  {
    "id": "quatrefoil-hex",
    "name": "Quatrefoil Hex",
    "tagline": "Make four, but never three first.",
    "description": "Compact hex-grid Yavalath variant: the first player to form an unbroken line of four or more wins; forming only a line of three loses.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/quatrefoil-hex/",
    "siteUrl": "https://littlejoyarcade.site/games/quatrefoil-hex/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/quatrefoil-hex",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9a8269",
      "to": "#23372e",
      "emoji": "⬡"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a free hex. Four wins; three without four loses immediately.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:quatrefoil-hex:v1"
  },
  {
    "id": "royal-shell-run",
    "name": "Royal Shell Run",
    "tagline": "Race seven shells around an ancient track.",
    "description": "Royal Game of Ur with seven counters, four binary dice, shared central path, protected central rosette, captures and extra turns on rosettes. Exact roll to exit.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/royal-shell-run/",
    "siteUrl": "https://littlejoyarcade.site/games/royal-shell-run/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/royal-shell-run",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bd9264",
      "to": "#23372e",
      "emoji": "🐚"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Roll four marked/unmarked dice. Choose a counter or launch one. Shared-track landings capture rivals except at the central rosette.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:royal-shell-run:v1"
  },
  {
    "id": "pyramid-pebble-duel",
    "name": "Pyramid Pebble Duel",
    "tagline": "Save stones while building the summit.",
    "description": "Two-player stone pyramid strategy. Place supported balls or move an exposed own ball upward. Complete an own-color square to retrieve up to two exposed stones. Place the summit to win.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pyramid-pebble-duel/",
    "siteUrl": "https://littlejoyarcade.site/games/pyramid-pebble-duel/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pyramid-pebble-duel",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b79580",
      "to": "#23372e",
      "emoji": "🔺"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select reserve or exposed ball and a higher valid position. Four matching balls in a square allow you to retrieve up to two.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:pyramid-pebble-duel:v1"
  },
  {
    "id": "floe-foragers",
    "name": "Floe Foragers",
    "tagline": "Collect fish as the ice disappears.",
    "description": "Original hex-tile territory strategy. Slide one of two penguins any distance along unobstructed ice. The departed floe disappears and scores its fish. Most fish wins when neither can move.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/floe-foragers/",
    "siteUrl": "https://littlejoyarcade.site/games/floe-foragers/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/floe-foragers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#76a2ba",
      "to": "#23372e",
      "emoji": "🐧"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a penguin and slide in a straight hex direction. Collect the departure tile; do not cross holes or penguins.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:floe-foragers:v1"
  },
  {
    "id": "surakarta-loop",
    "name": "Surakarta Loop",
    "tagline": "Circle the corner loops to capture.",
    "description": "Traditional Surakarta: move one square in any direction. Capture by sliding orthogonally through at least one corner loop without passing another stone.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/surakarta-loop/",
    "siteUrl": "https://littlejoyarcade.site/games/surakarta-loop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/surakarta-loop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a76755",
      "to": "#23372e",
      "emoji": "🌀"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select a stone then a highlighted target. Empty adjacent steps; captures must go around a corner loop.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:surakarta-loop:v1"
  },
  {
    "id": "fanorona-fern",
    "name": "Fanorona Fern",
    "tagline": "Capture by approach or withdrawal.",
    "description": "Traditional Fanorona on a 5×9 point board. Approach or retreat from an opposing line to capture contiguous stones. Continue captures without revisiting points or repeating a direction.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fanorona-fern/",
    "siteUrl": "https://littlejoyarcade.site/games/fanorona-fern/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fanorona-fern",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#68947b",
      "to": "#23372e",
      "emoji": "🌿"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a stone and adjacent empty point. Select approach or withdrawal if both capture. Captures mandatory; further chain captures optional.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:fanorona-fern:v1"
  },
  {
    "id": "scopa-supper",
    "name": "Scopa Supper",
    "tagline": "Capture matching and summed table cards.",
    "description": "Traditional two-player Scopa with forty cards, three-card hands, same-rank priority and sum captures. Sweep the table and score cards, coins, seven of coins, and primiera; no wagering.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/scopa-supper/",
    "siteUrl": "https://littlejoyarcade.site/games/scopa-supper/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/scopa-supper",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bc8267",
      "to": "#23372e",
      "emoji": "🍝"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Pick a hand card, then capture an equal card if available or a set summing to it. Otherwise lay the card. Diamonds are coins.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:scopa-supper:v1"
  },
  {
    "id": "stock-trick-whist",
    "name": "Stock Trick Whist",
    "tagline": "Win tricks to improve your hand.",
    "description": "Two-player German Whist: follow suit and use the trump suit. The trick winner draws the visible stock card and loser takes the next. Final thirteen tricks decide the match.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/stock-trick-whist/",
    "siteUrl": "https://littlejoyarcade.site/games/stock-trick-whist/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/stock-trick-whist",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#768b9f",
      "to": "#23372e",
      "emoji": "🃏"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a legal card. Follow led suit when possible. Trump beats other suits. Early tricks select stock cards; final tricks award points.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:stock-trick-whist:v1"
  },
  {
    "id": "six-card-garden",
    "name": "Six-Card Garden",
    "tagline": "Make the lowest six-card score.",
    "description": "Two-player six-card Golf, not Golf solitaire. Two revealed cards and four hidden cards form each 2×3 tableau. Swap a draw or reveal face-down cards; equal ranks in a column cancel. No wagers.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/six-card-garden/",
    "siteUrl": "https://littlejoyarcade.site/games/six-card-garden/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/six-card-garden",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#86a477",
      "to": "#23372e",
      "emoji": "⛳"
    },
    "highlights": [
      "Local two-player and computer opponent",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Draw stock or discard. Replace a tableau card or discard a stock draw and flip a hidden card. Reveal all six to trigger the rival’s last turn.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Replayable matches",
    "saveKey": "lja:six-card-garden:v1"
  },
  {
    "id": "yukon-pines",
    "name": "Yukon Pines",
    "tagline": "Build four foundations from mixed tails.",
    "description": "Compact Yukon patience with four suits A–6. Move any exposed card and its entire tail, even mixed, to an opposite-color card one rank higher. Empty columns accept only sixes.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/yukon-pines/",
    "siteUrl": "https://littlejoyarcade.site/games/yukon-pines/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/yukon-pines",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#6f8b65",
      "to": "#23372e",
      "emoji": "🌲"
    },
    "highlights": [
      "Three solvable compact deals",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select a face-up card and column or foundation. Tails go under a card one rank higher and of opposite color. Build each suit A–6.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Three compact deals",
    "saveKey": "lja:yukon-pines:v1"
  },
  {
    "id": "monte-carlo-mosaic",
    "name": "Monte Carlo Mosaic",
    "tagline": "Pair equal neighboring ranks.",
    "description": "Compact Monte Carlo patience with a 4×4 card grid and stock. Remove equal ranks touching in any direction, consolidate gaps, then refill. Clear the full deck.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/monte-carlo-mosaic/",
    "siteUrl": "https://littlejoyarcade.site/games/monte-carlo-mosaic/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/monte-carlo-mosaic",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ac8eae",
      "to": "#23372e",
      "emoji": "🎴"
    },
    "highlights": [
      "Three solvable compact deals",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap matching ranks touching by side or corner. Consolidate slides cards in reading order and fills gaps from stock.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Three compact deals",
    "saveKey": "lja:monte-carlo-mosaic:v1"
  },
  {
    "id": "fourteen-out-orchard",
    "name": "Fourteen Out Orchard",
    "tagline": "Clear pairs in line that total fourteen.",
    "description": "Compact Fourteen Out patience: all cards face up in rows. Remove cards in the same row or column whose ranks total fourteen (ace 1, king 13).",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fourteen-out-orchard/",
    "siteUrl": "https://littlejoyarcade.site/games/fourteen-out-orchard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fourteen-out-orchard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9c9d5d",
      "to": "#23372e",
      "emoji": "🍐"
    },
    "highlights": [
      "Three solvable compact deals",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a card then one in the same row or column whose rank sum is fourteen. Remove every card.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Three compact deals",
    "saveKey": "lja:fourteen-out-orchard:v1"
  },
  {
    "id": "bisley-branches",
    "name": "Bisley Branches",
    "tagline": "Build foundations from both ends.",
    "description": "Compact Bisley patience with four suits A–6. Build each suit upward from its ace or downward from highest rank using exposed tableau cards; tableau builds down in suit.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/bisley-branches/",
    "siteUrl": "https://littlejoyarcade.site/games/bisley-branches/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bisley-branches",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7f9181",
      "to": "#23372e",
      "emoji": "🌳"
    },
    "highlights": [
      "Three solvable compact deals",
      "Touch-first controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select an exposed card, then the suit’s low or high foundation or a legal tableau. Complete both-ended foundations.",
      "Use Undo or Reset if needed.",
      "The settings gear controls optional effects."
    ],
    "levels": "Three compact deals",
    "saveKey": "lja:bisley-branches:v1"
  },
  {
    "id": "address-archive",
    "name": "Address Archive",
    "tagline": "Remember which parcel belongs at which address.",
    "description": "Remember which parcel belongs at which address. Study the parcel-to-address mapping. Hide the key, then assign each parcel an address from memory. Each address is used once. Peek again whenever you need.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/address-archive/",
    "siteUrl": "https://littlejoyarcade.site/games/address-archive/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/address-archive",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8d9e7c",
      "to": "#314a38",
      "emoji": "🏷️"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Study the parcel-to-address mapping. Hide the key, then assign each parcel an address from memory. Each address is used once. Peek again whenever you need.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:address-archive:v1"
  },
  {
    "id": "staff-steps",
    "name": "Staff Steps",
    "tagline": "Place individual notes on a treble staff.",
    "description": "Place individual notes on a treble staff. Silent notation practice: place the named pitch by moving the isolated notehead up or down. The five treble lines from bottom to top are E4, G4, B4, D5, F5. Spaces between them are F4, A4, C5, E5.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/staff-steps/",
    "siteUrl": "https://littlejoyarcade.site/games/staff-steps/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/staff-steps",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8297b5",
      "to": "#293653",
      "emoji": "♮"
    },
    "highlights": [
      "9 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Silent visual instruction, optional particle feedback"
    ],
    "howToPlay": [
      "Silent notation practice: place the named pitch by moving the isolated notehead up or down. The five treble lines from bottom to top are E4, G4, B4, D5, F5. Spaces between them are F4, A4, C5, E5.",
      "Check your work and move on when solved."
    ],
    "levels": "9 original puzzles",
    "saveKey": "lja:staff-steps:v1"
  },
  {
    "id": "measure-morsels",
    "name": "Measure Morsels",
    "tagline": "Fill a musical measure with duration tiles.",
    "description": "Fill a musical measure with duration tiles. Silent rhythm arithmetic, no melody: choose duration tiles whose combined length fills the time signature. Count in eighth-note units: eighth = 1, quarter = 2, dotted quarter = 3, half = 4, dotted half = 6, whole = 8.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/measure-morsels/",
    "siteUrl": "https://littlejoyarcade.site/games/measure-morsels/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/measure-morsels",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9a83b5",
      "to": "#3f345d",
      "emoji": "♩"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Silent visual instruction, optional particle feedback"
    ],
    "howToPlay": [
      "Silent rhythm arithmetic, no melody: choose duration tiles whose combined length fills the time signature. Count in eighth-note units: eighth = 1, quarter = 2, dotted quarter = 3, half = 4, dotted half = 6, whole = 8.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:measure-morsels:v1"
  },
  {
    "id": "carry-column",
    "name": "Carry Column",
    "tagline": "Build the sum one place at a time.",
    "description": "Build the sum one place at a time. Select each empty sum or carry box, then tap a digit. Work from the ones column leftward, including zero where there is no carry. The first result box may be zero.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/carry-column/",
    "siteUrl": "https://littlejoyarcade.site/games/carry-column/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/carry-column",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#789ca3",
      "to": "#264750",
      "emoji": "🧮"
    },
    "highlights": [
      "8 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Select each empty sum or carry box, then tap a digit. Work from the ones column leftward, including zero where there is no carry. The first result box may be zero.",
      "Check your work and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:carry-column:v1"
  },
  {
    "id": "factor-foundry",
    "name": "Factor Foundry",
    "tagline": "Dismantle a number into prime factors.",
    "description": "Dismantle a number into prime factors. Choose a prime that divides the remaining number exactly. Continue until the remaining number is one. Undo the most recent division to revise your factorization.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/factor-foundry/",
    "siteUrl": "https://littlejoyarcade.site/games/factor-foundry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/factor-foundry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b98c65",
      "to": "#56392b",
      "emoji": "⚙️"
    },
    "highlights": [
      "8 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Choose a prime that divides the remaining number exactly. Continue until the remaining number is one. Undo the most recent division to revise your factorization.",
      "Check your work and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:factor-foundry:v1"
  },
  {
    "id": "remainder-rail",
    "name": "Remainder Rail",
    "tagline": "Pack full carriages and carry the leftover parcels.",
    "description": "Pack full carriages and carry the leftover parcels. Set the number of full carriages and loose parcels. Every carriage must be full, and the remainder must be smaller than its capacity. Match the original load exactly.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/remainder-rail/",
    "siteUrl": "https://littlejoyarcade.site/games/remainder-rail/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/remainder-rail",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#87a2c0",
      "to": "#2c4562",
      "emoji": "🚃"
    },
    "highlights": [
      "8 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Set the number of full carriages and loose parcels. Every carriage must be full, and the remainder must be smaller than its capacity. Match the original load exactly.",
      "Check your work and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:remainder-rail:v1"
  },
  {
    "id": "scale-stories",
    "name": "Scale Stories",
    "tagline": "Find an unknown stone weight by balancing totals.",
    "description": "Find an unknown stone weight by balancing totals. Every mystery stone has the same whole-number weight. Change the weight until the left and right sides are equal. The known weights never change.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/scale-stories/",
    "siteUrl": "https://littlejoyarcade.site/games/scale-stories/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/scale-stories",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9aa26d",
      "to": "#3f4933",
      "emoji": "⚖️"
    },
    "highlights": [
      "8 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Every mystery stone has the same whole-number weight. Change the weight until the left and right sides are equal. The known weights never change.",
      "Check your work and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:scale-stories:v1"
  },
  {
    "id": "coordinate-cabin",
    "name": "Coordinate Cabin",
    "tagline": "Plot ordered pairs on a real coordinate grid.",
    "description": "Plot ordered pairs on a real coordinate grid. Tap the requested points in the displayed order. X changes left or right and Y changes up or down; the crossing of the axes is (0,0). Tap a selected point to remove it.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/coordinate-cabin/",
    "siteUrl": "https://littlejoyarcade.site/games/coordinate-cabin/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/coordinate-cabin",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#77a59c",
      "to": "#284843",
      "emoji": "📍"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Tap the requested points in the displayed order. X changes left or right and Y changes up or down; the crossing of the axes is (0,0). Tap a selected point to remove it.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:coordinate-cabin:v1"
  },
  {
    "id": "function-fountain",
    "name": "Function Fountain",
    "tagline": "Discover how a number machine works.",
    "description": "Discover how a number machine works. Use the input-to-output examples to discover the one working expression. Choose that rule and predict the new input’s output before checking.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/function-fountain/",
    "siteUrl": "https://littlejoyarcade.site/games/function-fountain/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/function-fountain",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#6d98bc",
      "to": "#304762",
      "emoji": "⛲"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Use the input-to-output examples to discover the one working expression. Choose that rule and predict the new input’s output before checking.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:function-fountain:v1"
  },
  {
    "id": "truth-table-teapot",
    "name": "Truth Table Teapot",
    "tagline": "Fill the four outputs of a logic gate.",
    "description": "Fill the four outputs of a logic gate. Tap each output cell to cycle ?, 0 and 1. A and B are binary inputs. AND means both, OR means at least one, XOR means exactly one, NOT flips 0 and 1.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/truth-table-teapot/",
    "siteUrl": "https://littlejoyarcade.site/games/truth-table-teapot/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/truth-table-teapot",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ba8b80",
      "to": "#563934",
      "emoji": "🫖"
    },
    "highlights": [
      "8 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Tap each output cell to cycle ?, 0 and 1. A and B are binary inputs. AND means both, OR means at least one, XOR means exactly one, NOT flips 0 and 1.",
      "Check your work and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:truth-table-teapot:v1"
  },
  {
    "id": "histogram-harbor",
    "name": "Histogram Harbor",
    "tagline": "Build a chart from raw measurements.",
    "description": "Build a chart from raw measurements. Select a measurement card, then tap the correct inclusive interval. Each assignment grows that histogram bar. Choose a card again to reassign it.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/histogram-harbor/",
    "siteUrl": "https://littlejoyarcade.site/games/histogram-harbor/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/histogram-harbor",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7faaa8",
      "to": "#28514f",
      "emoji": "📊"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Select a measurement card, then tap the correct inclusive interval. Each assignment grows that histogram bar. Choose a card again to reassign it.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:histogram-harbor:v1"
  },
  {
    "id": "median-meadow",
    "name": "Median Meadow",
    "tagline": "Repair a data set to hit two statistical targets.",
    "description": "Repair a data set to hit two statistical targets. Replace only the highlighted value. The arithmetic mean is the sum divided by the number of values. The median is the middle value after sorting. Match both targets.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/median-meadow/",
    "siteUrl": "https://littlejoyarcade.site/games/median-meadow/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/median-meadow",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a1a771",
      "to": "#4a5030",
      "emoji": "🌼"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Replace only the highlighted value. The arithmetic mean is the sum divided by the number of values. The median is the middle value after sorting. Match both targets.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:median-meadow:v1"
  },
  {
    "id": "tense-trestle",
    "name": "Tense Trestle",
    "tagline": "Choose verbs that fit each point in time.",
    "description": "Choose verbs that fit each point in time. Read the time clues and the subject. Fill both gaps with verb forms that match the sentence. Check the complete sentence.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/tense-trestle/",
    "siteUrl": "https://littlejoyarcade.site/games/tense-trestle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tense-trestle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b08ca9",
      "to": "#513853",
      "emoji": "🌉"
    },
    "highlights": [
      "7 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Read the time clues and the subject. Fill both gaps with verb forms that match the sentence. Check the complete sentence.",
      "Check your work and move on when solved."
    ],
    "levels": "7 original puzzles",
    "saveKey": "lja:tense-trestle:v1"
  },
  {
    "id": "atom-abacus",
    "name": "Atom Abacus",
    "tagline": "Read molecule formulas and count their atoms.",
    "description": "Read molecule formulas and count their atoms. Count-only chemistry practice. A subscript shows how many atoms of that element occur in one molecule; no subscript means one. Multiply each by the number of molecules shown.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/atom-abacus/",
    "siteUrl": "https://littlejoyarcade.site/games/atom-abacus/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/atom-abacus",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8398b9",
      "to": "#343e61",
      "emoji": "⚛️"
    },
    "highlights": [
      "8 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Count-only chemistry practice. A subscript shows how many atoms of that element occur in one molecule; no subscript means one. Multiply each by the number of molecules shown.",
      "Check your work and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:atom-abacus:v1"
  },
  {
    "id": "orbit-order",
    "name": "Orbit Order",
    "tagline": "Arrange planets in order from the Sun.",
    "description": "Arrange planets in order from the Sun. Tap the planet cards from closest to farthest from the Sun by their orbital order. All cards in the current puzzle must be used once. Tap a selected card to remove it.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/orbit-order/",
    "siteUrl": "https://littlejoyarcade.site/games/orbit-order/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orbit-order",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8e86bc",
      "to": "#373153",
      "emoji": "🪐"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Tap the planet cards from closest to farthest from the Sun by their orbital order. All cards in the current puzzle must be used once. Tap a selected card to remove it.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:orbit-order:v1"
  },
  {
    "id": "contour-cartographer",
    "name": "Contour Cartographer",
    "tagline": "Read elevation profiles and minimize uphill climbing.",
    "description": "Read elevation profiles and minimize uphill climbing. Each route starts and ends at the same heights. Add only increases in elevation along the route; do not subtract downhill sections. Select the route with the least total uphill climb.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/contour-cartographer/",
    "siteUrl": "https://littlejoyarcade.site/games/contour-cartographer/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/contour-cartographer",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#91a87a",
      "to": "#394935",
      "emoji": "⛰️"
    },
    "highlights": [
      "6 original learning challenges",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sound and particles"
    ],
    "howToPlay": [
      "Each route starts and ends at the same heights. Add only increases in elevation along the route; do not subtract downhill sections. Select the route with the least total uphill climb.",
      "Check your work and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:contour-cartographer:v1"
  },
  {
    "id": "cedar-bead-rails",
    "name": "Cedar Bead Rails",
    "tagline": "Slide beads along engraved rails.",
    "description": "Slide beads along engraved rails. Drag a bead along its own rail to an empty notch, never through another bead. Recreate the reference arrangement.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/cedar-bead-rails/",
    "siteUrl": "https://littlejoyarcade.site/games/cedar-bead-rails/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cedar-bead-rails",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e9c98c",
      "to": "#3c5547",
      "emoji": "🧮"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag a bead along its own rail to an empty notch, never through another bead. Recreate the reference arrangement."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:cedar-bead-rails:v1"
  },
  {
    "id": "plaster-relief-press",
    "name": "Plaster Relief Press",
    "tagline": "Raise a patterned plaster relief.",
    "description": "Raise a patterned plaster relief. Press an interior tile to raise it and four side-neighbors one level. Nothing rises above three. Match the carved height-map within the press budget.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/plaster-relief-press/",
    "siteUrl": "https://littlejoyarcade.site/games/plaster-relief-press/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/plaster-relief-press",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f2d6bc",
      "to": "#554652",
      "emoji": "🏺"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Press an interior tile to raise it and four side-neighbors one level. Nothing rises above three. Match the carved height-map within the press budget."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:plaster-relief-press:v1"
  },
  {
    "id": "maple-tool-pegboard",
    "name": "Maple Tool Pegboard",
    "tagline": "Hang chunky tool silhouettes on a marked board.",
    "description": "Hang chunky tool silhouettes on a marked board. Drag each whole tool shape from the rack to its upper-left peg. Cover only marked free pegs; fill the complete silhouette with all four fixed-orientation shapes.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/maple-tool-pegboard/",
    "siteUrl": "https://littlejoyarcade.site/games/maple-tool-pegboard/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/maple-tool-pegboard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6c097",
      "to": "#51493c",
      "emoji": "🪚"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag each whole tool shape from the rack to its upper-left peg. Cover only marked free pegs; fill the complete silhouette with all four fixed-orientation shapes."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:maple-tool-pegboard:v1"
  },
  {
    "id": "parcel-ribbon-layers",
    "name": "Parcel Ribbon Layers",
    "tagline": "Layer ribbons so crossings show the right colors.",
    "description": "Layer ribbons so crossings show the right colors. Drag a ribbon over the parcel or tap it to lay its fixed row or column. Later ribbons cover earlier ones at crossings. Use all four strips to match the reference.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/parcel-ribbon-layers/",
    "siteUrl": "https://littlejoyarcade.site/games/parcel-ribbon-layers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/parcel-ribbon-layers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6a6b9",
      "to": "#533a51",
      "emoji": "🎁"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag a ribbon over the parcel or tap it to lay its fixed row or column. Later ribbons cover earlier ones at crossings. Use all four strips to match the reference."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:parcel-ribbon-layers:v1"
  },
  {
    "id": "paper-puppet-pose",
    "name": "Paper Puppet Pose",
    "tagline": "Guide four articulated joints to an exact pose.",
    "description": "Guide four articulated joints to an exact pose. Drag a hand one link from its elbow. Dragging an elbow translates that hand with it, preserving rigid links. Joints cannot overlap the body or one another.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/paper-puppet-pose/",
    "siteUrl": "https://littlejoyarcade.site/games/paper-puppet-pose/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/paper-puppet-pose",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ead3b2",
      "to": "#474560",
      "emoji": "🎭"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag a hand one link from its elbow. Dragging an elbow translates that hand with it, preserving rigid links. Joints cannot overlap the body or one another."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:paper-puppet-pose:v1"
  },
  {
    "id": "ceramic-edge-market",
    "name": "Ceramic Edge Market",
    "tagline": "Assemble a ceramic panel with matching edges.",
    "description": "Assemble a ceramic panel with matching edges. Drag a tile from the tray into a panel space. Shared edges must match and outside edges must be ivory. Tiles cannot rotate; all six belong in the panel.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/ceramic-edge-market/",
    "siteUrl": "https://littlejoyarcade.site/games/ceramic-edge-market/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ceramic-edge-market",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a7dcd4",
      "to": "#324d60",
      "emoji": "🧱"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag a tile from the tray into a panel space. Shared edges must match and outside edges must be ivory. Tiles cannot rotate; all six belong in the panel."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:ceramic-edge-market:v1"
  },
  {
    "id": "opal-scratchboard",
    "name": "Opal Scratchboard",
    "tagline": "Scratch through lacquer layers to reveal an exact design.",
    "description": "Scratch through lacquer layers to reveal an exact design. Tap or sweep across cells to scratch one layer per pass. Each cell has two hidden layers; match the target colors. Undo if you scratch too far.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/opal-scratchboard/",
    "siteUrl": "https://littlejoyarcade.site/games/opal-scratchboard/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/opal-scratchboard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b7d9ec",
      "to": "#393d5e",
      "emoji": "🎨"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap or sweep across cells to scratch one layer per pass. Each cell has two hidden layers; match the target colors. Undo if you scratch too far."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:opal-scratchboard:v1"
  },
  {
    "id": "copper-string-chords",
    "name": "Copper String Chords",
    "tagline": "Stretch four strings between circular pegs.",
    "description": "Stretch four strings between circular pegs. Drag between two unused pegs. Pair all eight exactly once. The goal is the stated crossing count among the four straight strings.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/copper-string-chords/",
    "siteUrl": "https://littlejoyarcade.site/games/copper-string-chords/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/copper-string-chords",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0c59d",
      "to": "#4b465f",
      "emoji": "🧶"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag between two unused pegs. Pair all eight exactly once. The goal is the stated crossing count among the four straight strings."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:copper-string-chords:v1"
  },
  {
    "id": "geoboard-garden",
    "name": "Geoboard Garden",
    "tagline": "Stretch a band to make a garden enclosure.",
    "description": "Stretch a band to make a garden enclosure. Tap four distinct corners or drag between pairs. Check closes the polygon. Match the area, enclose green seeds strictly inside, and leave red seeds outside. No self-crossings.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/geoboard-garden/",
    "siteUrl": "https://littlejoyarcade.site/games/geoboard-garden/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/geoboard-garden",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c5e2a1",
      "to": "#3b594a",
      "emoji": "📐"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap four distinct corners or drag between pairs. Check closes the polygon. Match the area, enclose green seeds strictly inside, and leave red seeds outside. No self-crossings."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:geoboard-garden:v1"
  },
  {
    "id": "stained-glass-pipettes",
    "name": "Stained Glass Pipettes",
    "tagline": "Drop pigments into a luminous glass pattern.",
    "description": "Drop pigments into a luminous glass pattern. Choose an ink and tap a cell. Each drop colors that cell and its right-hand neighbor; pigments combine rather than replace. Recreate the reference within the drop budget.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/stained-glass-pipettes/",
    "siteUrl": "https://littlejoyarcade.site/games/stained-glass-pipettes/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/stained-glass-pipettes",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6c5ed",
      "to": "#40385b",
      "emoji": "🧪"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose an ink and tap a cell. Each drop colors that cell and its right-hand neighbor; pigments combine rather than replace. Recreate the reference within the drop budget."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:stained-glass-pipettes:v1"
  },
  {
    "id": "sand-ridge-rake",
    "name": "Sand Ridge Rake",
    "tagline": "Move single grains between adjacent dunes.",
    "description": "Move single grains between adjacent dunes. Drag the top of one dune to a neighboring column to transfer one grain. Sand cannot be created, removed or jumped over a column. Match the reference heights.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/sand-ridge-rake/",
    "siteUrl": "https://littlejoyarcade.site/games/sand-ridge-rake/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sand-ridge-rake",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f2d49e",
      "to": "#685246",
      "emoji": "🏖️"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag the top of one dune to a neighboring column to transfer one grain. Sand cannot be created, removed or jumped over a column. Match the reference heights."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:sand-ridge-rake:v1"
  },
  {
    "id": "lace-perforation-press",
    "name": "Lace Perforation Press",
    "tagline": "Punch overlapping shapes to form a lace motif.",
    "description": "Punch overlapping shapes to form a lace motif. Drag a punch head to its upper-left paper square, or select it then tap. The three heads make different hole shapes. Existing holes remain open; punches may overlap.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/lace-perforation-press/",
    "siteUrl": "https://littlejoyarcade.site/games/lace-perforation-press/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lace-perforation-press",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f3ddba",
      "to": "#5f4154",
      "emoji": "✂️"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag a punch head to its upper-left paper square, or select it then tap. The three heads make different hole shapes. Existing holes remain open; punches may overlap."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:lace-perforation-press:v1"
  },
  {
    "id": "tumbling-pocket-tray",
    "name": "Tumbling Pocket Tray",
    "tagline": "Tilt an entire tray of loose tokens.",
    "description": "Tilt an entire tray of loose tokens. Swipe across the tray or tap direction arrows. Every loose token slides until a wall, block or another token stops it. Match the reference pocket locations.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/tumbling-pocket-tray/",
    "siteUrl": "https://littlejoyarcade.site/games/tumbling-pocket-tray/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tumbling-pocket-tray",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c7e4e0",
      "to": "#3c5360",
      "emoji": "🪙"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Swipe across the tray or tap direction arrows. Every loose token slides until a wall, block or another token stops it. Match the reference pocket locations."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:tumbling-pocket-tray:v1"
  },
  {
    "id": "dowel-drop-workbench",
    "name": "Dowel Drop Workbench",
    "tagline": "Pull dowels to settle wooden blocks.",
    "description": "Pull dowels to settle wooden blocks. Tap a dark support peg or drag it away. Colored blocks fall until stopped by another block or remaining peg. Match the colored block positions within the pull budget.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/dowel-drop-workbench/",
    "siteUrl": "https://littlejoyarcade.site/games/dowel-drop-workbench/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dowel-drop-workbench",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7c7a1",
      "to": "#5b453e",
      "emoji": "🪵"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a dark support peg or drag it away. Colored blocks fall until stopped by another block or remaining peg. Match the colored block positions within the pull budget."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:dowel-drop-workbench:v1"
  },
  {
    "id": "two-tooth-brush-comb",
    "name": "Two-Tooth Brush Comb",
    "tagline": "Paint alternating stripes with two-color brushes.",
    "description": "Paint alternating stripes with two-color brushes. Choose either comb and drag a straight row or column stroke. Inks alternate beginning at the first peg; later strokes paint over earlier ones. Match the target within four strokes.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/two-tooth-brush-comb/",
    "siteUrl": "https://littlejoyarcade.site/games/two-tooth-brush-comb/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/two-tooth-brush-comb",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e3b6d2",
      "to": "#4b3856",
      "emoji": "🖌️"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose either comb and drag a straight row or column stroke. Inks alternate beginning at the first peg; later strokes paint over earlier ones. Match the target within four strokes."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:two-tooth-brush-comb:v1"
  },
  {
    "id": "nested-window-frames",
    "name": "Nested Window Frames",
    "tagline": "Stretch two nested rectangular window frames.",
    "description": "Stretch two nested rectangular window frames. Drag opposite corners for an outer rectangular frame, then a smaller rectangle entirely inside it. Only the border is colored. Match the reference outlines.",
    "categories": [
      "Puzzle",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/nested-window-frames/",
    "siteUrl": "https://littlejoyarcade.site/games/nested-window-frames/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/nested-window-frames",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d2e7c1",
      "to": "#3d6155",
      "emoji": "🪟"
    },
    "highlights": [
      "Three original untimed puzzles",
      "Touch drag or tap controls and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Drag opposite corners for an outer rectangular frame, then a smaller rectangle entirely inside it. Only the border is colored. Match the reference outlines."
    ],
    "levels": "3 handcrafted challenges",
    "saveKey": "lja:nested-window-frames:v1"
  },
  {
    "id": "codeword-cabinet",
    "name": "Codeword Cabinet",
    "tagline": "Decipher numbered crossword cells.",
    "description": "Each number represents one letter; entering it fills every matching cell. Use a few starter letters to decode the intersecting words.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/codeword-cabinet/",
    "siteUrl": "https://littlejoyarcade.site/games/codeword-cabinet/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/codeword-cabinet",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8f714a",
      "to": "#26372d",
      "emoji": "🔐"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a numbered cell and type its letter. Every matching number changes together.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:codeword-cabinet:v1"
  },
  {
    "id": "crossfill-cottage",
    "name": "Crossfill Cottage",
    "tagline": "Fit the word bank into crossing slots.",
    "description": "Place a finite bank of words by length and intersections, without definition clues.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/crossfill-cottage/",
    "siteUrl": "https://littlejoyarcade.site/games/crossfill-cottage/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/crossfill-cottage",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#477b68",
      "to": "#26372d",
      "emoji": "🪵"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose an empty slot, then pick a bank word that fits. Crossings must agree.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:crossfill-cottage:v1"
  },
  {
    "id": "barred-bistro",
    "name": "Barred Bistro",
    "tagline": "Follow the bars instead of dark squares.",
    "description": "Read down or across until a thick bar, then begin a fresh word. Real overlapping clues share the same grid.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/barred-bistro/",
    "siteUrl": "https://littlejoyarcade.site/games/barred-bistro/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/barred-bistro",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a06850",
      "to": "#26372d",
      "emoji": "🧱"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Thick borders end a word. Select cells and type answers using the clue list.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:barred-bistro:v1"
  },
  {
    "id": "missing-blocks",
    "name": "Missing Blocks",
    "tagline": "Find the hidden crossword skeleton.",
    "description": "A blank canvas hides both word letters and black blocks. Across and down clues are ordered without their locations.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/missing-blocks/",
    "siteUrl": "https://littlejoyarcade.site/games/missing-blocks/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/missing-blocks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#676b9f",
      "to": "#26372d",
      "emoji": "⬛"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Mark non-word cells with the block key. Fill the other cells from the clues.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:missing-blocks:v1"
  },
  {
    "id": "rebus-crossword-cafe",
    "name": "Rebus Crossword Café",
    "tagline": "Fit more than one letter in a square.",
    "description": "Some cells hold two-letter rebus tokens. Across and down entries share a multi-letter center.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/rebus-crossword-cafe/",
    "siteUrl": "https://littlejoyarcade.site/games/rebus-crossword-cafe/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rebus-crossword-cafe",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#996b92",
      "to": "#26372d",
      "emoji": "🔡"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select a cell, then tap a letter or the special two-letter token.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:rebus-crossword-cafe:v1"
  },
  {
    "id": "crossing-vowels",
    "name": "Crossing Vowels",
    "tagline": "Only the vowels are missing.",
    "description": "The consonants are fixed on an intersecting crossword. Restore the missing vowels using both sets of clues.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/crossing-vowels/",
    "siteUrl": "https://littlejoyarcade.site/games/crossing-vowels/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/crossing-vowels",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#659986",
      "to": "#26372d",
      "emoji": "🍀"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a blank and select A, E, I, O or U. Printed consonants cannot move.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:crossing-vowels:v1"
  },
  {
    "id": "word-square-studio",
    "name": "Word Square Studio",
    "tagline": "Build word squares that read both ways.",
    "description": "Each row matches the corresponding column. Choose one cell and the mirrored position changes as well.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/word-square-studio/",
    "siteUrl": "https://littlejoyarcade.site/games/word-square-studio/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-square-studio",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7980a1",
      "to": "#26372d",
      "emoji": "🔲"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Fill the upper triangle with clue letters. The lower triangle mirrors your answer.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:word-square-studio:v1"
  },
  {
    "id": "acrostic-avenue",
    "name": "Acrostic Avenue",
    "tagline": "Solve clues to reveal a secret word.",
    "description": "The first letter of every clue answer combines into one hidden word. Solve the clues to reveal the acrostic.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/acrostic-avenue/",
    "siteUrl": "https://littlejoyarcade.site/games/acrostic-avenue/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acrostic-avenue",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#6a8853",
      "to": "#26372d",
      "emoji": "📝"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Type each clue answer. Its initial is stamped into the secret word strip.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:acrostic-avenue:v1"
  },
  {
    "id": "quote-columns",
    "name": "Quote Columns",
    "tagline": "Drop letters into a tiny saying.",
    "description": "Each column has its own finite letter pool from the original message. Reassemble the original saying based on spacing and theme.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/quote-columns/",
    "siteUrl": "https://littlejoyarcade.site/games/quote-columns/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/quote-columns",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b18b54",
      "to": "#26372d",
      "emoji": "💬"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a blank, then choose a letter from its column pool. Letters are used once within each column.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:quote-columns:v1"
  },
  {
    "id": "cryptic-kettle",
    "name": "Cryptic Kettle",
    "tagline": "Untangle playful wordplay clues.",
    "description": "Anagrams, hidden words and word-piece clues brew into a clear answer. Work through the original clues.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cryptic-kettle/",
    "siteUrl": "https://littlejoyarcade.site/games/cryptic-kettle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cryptic-kettle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#936349",
      "to": "#26372d",
      "emoji": "🫖"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Find each word by following the clue’s wordplay. The small label tells you the clue type.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:cryptic-kettle:v1"
  },
  {
    "id": "two-clue-cabinet",
    "name": "Two-Clue Cabinet",
    "tagline": "One word, two very different meanings.",
    "description": "Each card presents two definitions of one word. Find the shared spelling.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/two-clue-cabinet/",
    "siteUrl": "https://littlejoyarcade.site/games/two-clue-cabinet/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/two-clue-cabinet",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#917bad",
      "to": "#26372d",
      "emoji": "🗃️"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Type one word that matches both definitions.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:two-clue-cabinet:v1"
  },
  {
    "id": "arrowword-alcove",
    "name": "Arrowword Alcove",
    "tagline": "Follow the directional crossword arrows.",
    "description": "Arrows mark each entry start, and pointing down or right identifies its clue. The clues are spatial rather than numbered in the usual way.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/arrowword-alcove/",
    "siteUrl": "https://littlejoyarcade.site/games/arrowword-alcove/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/arrowword-alcove",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#5688a1",
      "to": "#26372d",
      "emoji": "↪️"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap an arrow in a cell to read its clue and direction, then fill that entry.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:arrowword-alcove:v1"
  },
  {
    "id": "crossword-swap",
    "name": "Crossword Swap",
    "tagline": "Exchange letters until clues agree.",
    "description": "All letters are already present, but scrambled among the crossword cells. Solve by swapping two letters, never adding a new one.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/crossword-swap/",
    "siteUrl": "https://littlejoyarcade.site/games/crossword-swap/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/crossword-swap",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a9745c",
      "to": "#26372d",
      "emoji": "🔁"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select two cells to exchange their letters. Every letter is already in the grid.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:crossword-swap:v1"
  },
  {
    "id": "diagonal-word-weave",
    "name": "Diagonal Word Weave",
    "tagline": "Four clues hide a diagonal word.",
    "description": "Solve horizontal clue words and watch the highlighted diagonal spell a hidden bonus word.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/diagonal-word-weave/",
    "siteUrl": "https://littlejoyarcade.site/games/diagonal-word-weave/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/diagonal-word-weave",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#668962",
      "to": "#26372d",
      "emoji": "🪡"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Fill each across clue. The gold diagonal tiles reveal the secret word.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:diagonal-word-weave:v1"
  },
  {
    "id": "twin-crossword-tray",
    "name": "Twin Crossword Tray",
    "tagline": "Two grids share one letter tray.",
    "description": "Two independent crossing grids draw from one finite tray of letters. Deduce the clues and respect the shared inventory.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/twin-crossword-tray/",
    "siteUrl": "https://littlejoyarcade.site/games/twin-crossword-tray/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/twin-crossword-tray",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9b6e7a",
      "to": "#26372d",
      "emoji": "🧺"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a cell and a letter from the shared tray. Clearing a tile returns it to the tray.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:twin-crossword-tray:v1"
  },
  {
    "id": "spoonerism-stew",
    "name": "Spoonerism Stew",
    "tagline": "Swap initials to cook up new phrases.",
    "description": "Exchange the first consonants of two source words to produce another pair of real words.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/spoonerism-stew/",
    "siteUrl": "https://littlejoyarcade.site/games/spoonerism-stew/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/spoonerism-stew",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a47746",
      "to": "#26372d",
      "emoji": "🥣"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Swap the two starting letters, then type both new words without a space.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:spoonerism-stew:v1"
  },
  {
    "id": "mirror-word-parlor",
    "name": "Mirror Word Parlor",
    "tagline": "Find words that become other words backward.",
    "description": "A forward definition and a backward definition lead to a reversible word. The second draft reads in reverse as you type.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mirror-word-parlor/",
    "siteUrl": "https://littlejoyarcade.site/games/mirror-word-parlor/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mirror-word-parlor",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#667e9c",
      "to": "#26372d",
      "emoji": "🪞"
    },
    "highlights": [
      "Three original puzzles",
      "Untimed play with touch, hints and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Type the word for the first clue; its reverse must answer the second.",
      "Use the Hint and Undo controls if needed.",
      "Solve the puzzle to unlock the next one."
    ],
    "levels": "Three original puzzles",
    "saveKey": "lja:mirror-word-parlor:v1"
  },
  {
    "id": "fern-word-hunt",
    "name": "Fern Word Hunt",
    "tagline": "Find hidden words across all eight compass directions.",
    "description": "Find hidden words across all eight compass directions. Drag straight along letters in any direction, including diagonals and backwards. Find each listed word; lift to submit or tap endpoints then Check. Extra real words earn +10 bonus points each. Explore 66 themed boards with increasing grid sizes.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.2.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/fern-word-hunt/",
    "siteUrl": "https://littlejoyarcade.site/games/fern-word-hunt/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fern-word-hunt",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#d4f2b8",
      "to": "#1c493c",
      "emoji": "🌿"
    },
    "highlights": [
      "66 original untimed themed boards (8×8, 9×9, 10×10)",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles",
      "Earn 10 points per extra dictionary word"
    ],
    "howToPlay": [
      "Drag straight along letters in any direction, including diagonals and backwards. Find each listed word; lift to submit or tap endpoints then Check. Extra real words earn +10 bonus points each. Explore 66 themed boards with increasing grid sizes."
    ],
    "levels": "66 original themed boards",
    "saveKey": "lja:fern-word-hunt:v1"
  },
  {
    "id": "atlas-letter-trails",
    "name": "Atlas Letter Trails",
    "tagline": "Follow coordinate-and-compass clues to uncover words.",
    "description": "Follow coordinate-and-compass clues to uncover words. Every clue names a row letter and column number, a compass direction and distance. Locate that coordinate and follow the precise bearing to reveal the hidden word.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/atlas-letter-trails/",
    "siteUrl": "https://littlejoyarcade.site/games/atlas-letter-trails/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/atlas-letter-trails",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f0d898",
      "to": "#263e57",
      "emoji": "🧭"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Every clue names a row letter and column number, a compass direction and distance. Locate that coordinate and follow the precise bearing to reveal the hidden word."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:atlas-letter-trails:v1"
  },
  {
    "id": "mirror-garden-words",
    "name": "Mirror Garden Words",
    "tagline": "Match each word with its reflected twin.",
    "description": "Match each word with its reflected twin. Find a listed word on the left of the mirror line, then trace its exact reflected path on the right. Both copies are needed; opposite reading directions are expected.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/mirror-garden-words/",
    "siteUrl": "https://littlejoyarcade.site/games/mirror-garden-words/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mirror-garden-words",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#e3c1e8",
      "to": "#3b2a61",
      "emoji": "🪞"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Find a listed word on the left of the mirror line, then trace its exact reflected path on the right. Both copies are needed; opposite reading directions are expected."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:mirror-garden-words:v1"
  },
  {
    "id": "hearth-phrase-maze",
    "name": "Hearth Phrase Maze",
    "tagline": "Trace a whole phrase through a branching letter maze.",
    "description": "Trace a whole phrase through a branching letter maze. Start at the glowing entrance tile. Step up, down, left or right through letters, never through a wall, to spell the printed phrase without revisiting a tile. End at the marked door.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/hearth-phrase-maze/",
    "siteUrl": "https://littlejoyarcade.site/games/hearth-phrase-maze/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hearth-phrase-maze",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#e5b979",
      "to": "#452c38",
      "emoji": "🕯️"
    },
    "highlights": [
      "5 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Start at the glowing entrance tile. Step up, down, left or right through letters, never through a wall, to spell the printed phrase without revisiting a tile. End at the marked door."
    ],
    "levels": "5 original boards",
    "saveKey": "lja:hearth-phrase-maze:v1"
  },
  {
    "id": "knight-ink",
    "name": "Knight Ink",
    "tagline": "Spell words using only chess-knight leaps.",
    "description": "Spell words using only chess-knight leaps. Pick the starting letter, then leap two squares one way and one square sideways, just like a chess knight. Tap each letter or swipe from landing to landing; spell a listed word and Check. No square repeats within one word.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/knight-ink/",
    "siteUrl": "https://littlejoyarcade.site/games/knight-ink/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/knight-ink",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f4dfa4",
      "to": "#43345c",
      "emoji": "♞"
    },
    "highlights": [
      "5 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Pick the starting letter, then leap two squares one way and one square sideways, just like a chess knight. Tap each letter or swipe from landing to landing; spell a listed word and Check. No square repeats within one word."
    ],
    "levels": "5 original boards",
    "saveKey": "lja:knight-ink:v1"
  },
  {
    "id": "bramble-word-thicket",
    "name": "Bramble Word Thicket",
    "tagline": "Discover six unlisted dictionary words by linking neighboring tiles.",
    "description": "Discover six unlisted dictionary words by linking neighboring tiles. Build words of three or more letters using any of eight neighbors. No tile may repeat within a word. Our offline thicket dictionary accepts many common words; discover six distinct ones to finish each board. The word list stays hidden.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/bramble-word-thicket/",
    "siteUrl": "https://littlejoyarcade.site/games/bramble-word-thicket/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bramble-word-thicket",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#c7df92",
      "to": "#2d4a44",
      "emoji": "🍃"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Build words of three or more letters using any of eight neighbors. No tile may repeat within a word. Our offline thicket dictionary accepts many common words; discover six distinct ones to finish each board. The word list stays hidden."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:bramble-word-thicket:v1"
  },
  {
    "id": "word-quilt-patches",
    "name": "Word Quilt Patches",
    "tagline": "Partition every tile into a nonoverlapping word.",
    "description": "Partition every tile into a nonoverlapping word. Trace each listed word using only neighboring side-adjacent squares. A sewn word permanently occupies its tiles until you undo it. Fit all words without overlap so every patch of the quilt is covered.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/word-quilt-patches/",
    "siteUrl": "https://littlejoyarcade.site/games/word-quilt-patches/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-quilt-patches",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f3c8bc",
      "to": "#5b344c",
      "emoji": "🧵"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Trace each listed word using only neighboring side-adjacent squares. A sewn word permanently occupies its tiles until you undo it. Fit all words without overlap so every patch of the quilt is covered."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:word-quilt-patches:v1"
  },
  {
    "id": "sliding-script",
    "name": "Sliding Script",
    "tagline": "Slide letter tiles into a three-word mosaic.",
    "description": "Slide letter tiles into a three-word mosaic. Slide one neighboring tile into the empty square. Rearrange the letters until all three printed words run across their rows. The bottom-right tile intentionally stays empty; its missing letter is shown in the key.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/sliding-script/",
    "siteUrl": "https://littlejoyarcade.site/games/sliding-script/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sliding-script",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f5dcb4",
      "to": "#4a3a36",
      "emoji": "🪟"
    },
    "highlights": [
      "5 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Slide one neighboring tile into the empty square. Rearrange the letters until all three printed words run across their rows. The bottom-right tile intentionally stays empty; its missing letter is shown in the key."
    ],
    "levels": "5 original boards",
    "saveKey": "lja:sliding-script:v1"
  },
  {
    "id": "column-cadence",
    "name": "Column Cadence",
    "tagline": "Rotate letter columns to restore the horizontal words.",
    "description": "Rotate letter columns to restore the horizontal words. Tap any tile in a column to cycle the entire column down one row, bringing the bottom letter to the top. Align all columns until the words match the recipe, without moving individual letters.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/column-cadence/",
    "siteUrl": "https://littlejoyarcade.site/games/column-cadence/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/column-cadence",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#a8daed",
      "to": "#2d4460",
      "emoji": "🎛️"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Tap any tile in a column to cycle the entire column down one row, bringing the bottom letter to the top. Align all columns until the words match the recipe, without moving individual letters."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:column-cadence:v1"
  },
  {
    "id": "cross-letter-swap",
    "name": "Cross Letter Swap",
    "tagline": "Swap adjacent letters to assemble rows, without a blank.",
    "description": "Swap adjacent letters to assemble rows, without a blank. Tap a letter and then one of its four side-neighbors to exchange the two. Every tile remains on the board. Use adjacent swaps to restore all printed words. A wrong or distant tap merely selects a new tile.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/cross-letter-swap/",
    "siteUrl": "https://littlejoyarcade.site/games/cross-letter-swap/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cross-letter-swap",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f0d2ad",
      "to": "#5c453b",
      "emoji": "🔀"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Tap a letter and then one of its four side-neighbors to exchange the two. Every tile remains on the board. Use adjacent swaps to restore all printed words. A wrong or distant tap merely selects a new tile."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:cross-letter-swap:v1"
  },
  {
    "id": "word-crate-fits",
    "name": "Word Crate Fits",
    "tagline": "Fit all uneven printed letter crates into word-sized slots.",
    "description": "Fit all uneven printed letter crates into word-sized slots. Choose a chunk from the rack; it must fit the next empty row slot without crossing a row boundary. Chunks stay whole. Fill every letter space in order to assemble the target words. Undo a crate to revise.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/word-crate-fits/",
    "siteUrl": "https://littlejoyarcade.site/games/word-crate-fits/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-crate-fits",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#e8b987",
      "to": "#584033",
      "emoji": "📦"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Choose a chunk from the rack; it must fit the next empty row slot without crossing a row boundary. Chunks stay whole. Fill every letter space in order to assemble the target words. Undo a crate to revise."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:word-crate-fits:v1"
  },
  {
    "id": "turning-ink-blocks",
    "name": "Turning Ink Blocks",
    "tagline": "Rotate 2×2 blocks to recover the printed words.",
    "description": "Rotate 2×2 blocks to recover the printed words. Tap the top-left tile of any adjacent 2×2 block. The four letters rotate clockwise; overlapping turns let you untangle the board. The final rows must exactly match the word key.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/turning-ink-blocks/",
    "siteUrl": "https://littlejoyarcade.site/games/turning-ink-blocks/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/turning-ink-blocks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#ddc2f0",
      "to": "#42375e",
      "emoji": "🧩"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Tap the top-left tile of any adjacent 2×2 block. The four letters rotate clockwise; overlapping turns let you untangle the board. The final rows must exactly match the word key."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:turning-ink-blocks:v1"
  },
  {
    "id": "letter-beacon-grid",
    "name": "Letter Beacon Grid",
    "tagline": "Deduce one hidden word using row choices and column totals.",
    "description": "Deduce one hidden word using row choices and column totals. Select exactly one letter in each row. Read marked letters from top to bottom to answer the clue. The number above each column tells how many selections belong there. All column totals and the hidden word must agree.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/letter-beacon-grid/",
    "siteUrl": "https://littlejoyarcade.site/games/letter-beacon-grid/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/letter-beacon-grid",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f5d889",
      "to": "#3a455e",
      "emoji": "🔦"
    },
    "highlights": [
      "5 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Select exactly one letter in each row. Read marked letters from top to bottom to answer the clue. The number above each column tells how many selections belong there. All column totals and the hidden word must agree."
    ],
    "levels": "5 original boards",
    "saveKey": "lja:letter-beacon-grid:v1"
  },
  {
    "id": "phrase-sieve",
    "name": "Phrase Sieve",
    "tagline": "Filter extra letters from a hidden phrase in reading order.",
    "description": "Filter extra letters from a hidden phrase in reading order. The printed phrase is buried inside a line of extra letters. Tap only the intruding letters to cross them out. Read survivors left to right, top to bottom, then Check. Order cannot change; multiple correct filters count.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/phrase-sieve/",
    "siteUrl": "https://littlejoyarcade.site/games/phrase-sieve/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/phrase-sieve",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f7c999",
      "to": "#4e3c48",
      "emoji": "🥄"
    },
    "highlights": [
      "5 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "The printed phrase is buried inside a line of extra letters. Tap only the intruding letters to cross them out. Read survivors left to right, top to bottom, then Check. Order cannot change; multiple correct filters count."
    ],
    "levels": "5 original boards",
    "saveKey": "lja:phrase-sieve:v1"
  },
  {
    "id": "stencil-secrets",
    "name": "Stencil Secrets",
    "tagline": "Slide and rotate a numbered letter stencil to decode a clue.",
    "description": "Slide and rotate a numbered letter stencil to decode a clue. A three-by-three stencil has numbered holes. Rotate it, then tap the upper-left corner of a three-by-three window. Read letters in hole-number order. Find the position and orientation whose hidden word answers the clue.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/stencil-secrets/",
    "siteUrl": "https://littlejoyarcade.site/games/stencil-secrets/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/stencil-secrets",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#cbdcea",
      "to": "#2c4c5b",
      "emoji": "🔍"
    },
    "highlights": [
      "5 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "A three-by-three stencil has numbered holes. Rotate it, then tap the upper-left corner of a three-by-three window. Read letters in hole-number order. Find the position and orientation whose hidden word answers the clue."
    ],
    "levels": "5 original boards",
    "saveKey": "lja:stencil-secrets:v1"
  },
  {
    "id": "letter-stackhouse",
    "name": "Letter Stackhouse",
    "tagline": "Unstack letters in the precise order needed to spell three words.",
    "description": "Unstack letters in the precise order needed to spell three words. Only the front tile of each of the three stacks is accessible. Choose a front letter matching the next required letter of the word key. Look ahead when duplicate letters are available: the wrong stack order may block progress, so undo freely.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/letter-stackhouse/",
    "siteUrl": "https://littlejoyarcade.site/games/letter-stackhouse/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/letter-stackhouse",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#d8d8a5",
      "to": "#3c5140",
      "emoji": "🏗️"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Only the front tile of each of the three stacks is accessible. Choose a front letter matching the next required letter of the word key. Look ahead when duplicate letters are available: the wrong stack order may block progress, so undo freely."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:letter-stackhouse:v1"
  },
  {
    "id": "acrostic-elevator",
    "name": "Acrostic Elevator",
    "tagline": "Rearrange whole word rows so their initials form the clue answer.",
    "description": "Rearrange whole word rows so their initials form the clue answer. Swap any two whole word rows by tapping a letter in each. Read the first letter of each row from top to bottom. Arrange the rows until those initials spell the acrostic answer. Every word row moves as one piece.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/acrostic-elevator/",
    "siteUrl": "https://littlejoyarcade.site/games/acrostic-elevator/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acrostic-elevator",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "bundled": true,
    "cover": {
      "from": "#f7dd99",
      "to": "#45425b",
      "emoji": "🛗"
    },
    "highlights": [
      "4 original untimed boards",
      "Phone touch and desktop keyboard or click",
      "Local saves, hints and optional sound/particles"
    ],
    "howToPlay": [
      "Swap any two whole word rows by tapping a letter in each. Read the first letter of each row from top to bottom. Arrange the rows until those initials spell the acrostic answer. Every word row moves as one piece."
    ],
    "levels": "4 original boards",
    "saveKey": "lja:acrostic-elevator:v1"
  },
  {
    "id": "homophone-hollow",
    "name": "Homophone Hollow",
    "tagline": "Sound alike, spell differently.",
    "description": "Sound alike, spell differently. Fill both blanks with the correct sound-alike words. Read the whole sentence carefully.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/homophone-hollow/",
    "siteUrl": "https://littlejoyarcade.site/games/homophone-hollow/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/homophone-hollow",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#658d79",
      "to": "#243b34",
      "emoji": "🌳"
    },
    "highlights": [
      "8 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Fill both blanks with the correct sound-alike words. Read the whole sentence carefully.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:homophone-hollow:v1"
  },
  {
    "id": "analogy-atelier",
    "name": "Analogy Atelier",
    "tagline": "Complete the relationship, not just the word.",
    "description": "Complete the relationship, not just the word. Read the top pair. Choose a word that relates to the bottom word in exactly the same way.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/analogy-atelier/",
    "siteUrl": "https://littlejoyarcade.site/games/analogy-atelier/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/analogy-atelier",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7789bd",
      "to": "#292f50",
      "emoji": "🖼️"
    },
    "highlights": [
      "8 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Read the top pair. Choose a word that relates to the bottom word in exactly the same way.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:analogy-atelier:v1"
  },
  {
    "id": "rebus-room",
    "name": "Rebus Room",
    "tagline": "Read the picture, solve the phrase.",
    "description": "Read the picture, solve the phrase. Look at the position, repetition or decoration of the displayed words. Choose the phrase it represents.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/rebus-room/",
    "siteUrl": "https://littlejoyarcade.site/games/rebus-room/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rebus-room",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bf8056",
      "to": "#4b2d36",
      "emoji": "🪟"
    },
    "highlights": [
      "8 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Look at the position, repetition or decoration of the displayed words. Choose the phrase it represents.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "8 original puzzles",
    "saveKey": "lja:rebus-room:v1"
  },
  {
    "id": "domino-dialogue",
    "name": "Domino Dialogue",
    "tagline": "Link overlapping words into a chain.",
    "description": "Link overlapping words into a chain. Use every domino once. Each word must begin with the final two letters of the preceding word.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/domino-dialogue/",
    "siteUrl": "https://littlejoyarcade.site/games/domino-dialogue/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/domino-dialogue",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#628aaf",
      "to": "#23394a",
      "emoji": "🁢"
    },
    "highlights": [
      "5 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Use every domino once. Each word must begin with the final two letters of the preceding word.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "5 original puzzles",
    "saveKey": "lja:domino-dialogue:v1"
  },
  {
    "id": "pyramid-pages",
    "name": "Pyramid Pages",
    "tagline": "Grow a tiny word into a larger word.",
    "description": "Grow a tiny word into a larger word. Start at the bottom. Pick the next word that keeps every earlier letter and adds exactly one new letter. Rearranging is allowed.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pyramid-pages/",
    "siteUrl": "https://littlejoyarcade.site/games/pyramid-pages/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pyramid-pages",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9e8bb8",
      "to": "#3f3055",
      "emoji": "📚"
    },
    "highlights": [
      "5 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Start at the bottom. Pick the next word that keeps every earlier letter and adds exactly one new letter. Rearranging is allowed.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "5 original puzzles",
    "saveKey": "lja:pyramid-pages:v1"
  },
  {
    "id": "plural-press",
    "name": "Plural Press",
    "tagline": "Print the correct irregular plural.",
    "description": "Print the correct irregular plural. Type the plural form using the letter keys. These words do not all form plurals by adding S.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/plural-press/",
    "siteUrl": "https://littlejoyarcade.site/games/plural-press/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/plural-press",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9d8061",
      "to": "#4b3427",
      "emoji": "📰"
    },
    "highlights": [
      "10 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Type the plural form using the letter keys. These words do not all form plurals by adding S.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "10 original puzzles",
    "saveKey": "lja:plural-press:v1"
  },
  {
    "id": "pangram-pantry",
    "name": "Pangram Pantry",
    "tagline": "Cover every letter without overspending.",
    "description": "Cover every letter without overspending. Select words to cover all 26 alphabet letters. Each word costs one token; finish within the displayed budget.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pangram-pantry/",
    "siteUrl": "https://littlejoyarcade.site/games/pangram-pantry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pangram-pantry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#83a270",
      "to": "#354631",
      "emoji": "🥣"
    },
    "highlights": [
      "4 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Select words to cover all 26 alphabet letters. Each word costs one token; finish within the displayed budget.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "4 original puzzles",
    "saveKey": "lja:pangram-pantry:v1"
  },
  {
    "id": "word-weights",
    "name": "Word Weights",
    "tagline": "Balance words by their alphabet values.",
    "description": "Balance words by their alphabet values. Letters weigh their alphabet position (A=1, Z=26). Select exactly the stated number of words whose combined weight equals the target.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/word-weights/",
    "siteUrl": "https://littlejoyarcade.site/games/word-weights/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-weights",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#77a59f",
      "to": "#274545",
      "emoji": "⚖️"
    },
    "highlights": [
      "4 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Letters weigh their alphabet position (A=1, Z=26). Select exactly the stated number of words whose combined weight equals the target.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "4 original puzzles",
    "saveKey": "lja:word-weights:v1"
  },
  {
    "id": "alliteration-alley",
    "name": "Alliteration Alley",
    "tagline": "Build sentences with a repeating first sound.",
    "description": "Build sentences with a repeating first sound. Choose one word per blank. Each chosen word must start with the specified sound and fit the sentence.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/alliteration-alley/",
    "siteUrl": "https://littlejoyarcade.site/games/alliteration-alley/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/alliteration-alley",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#be817b",
      "to": "#4d2d3b",
      "emoji": "🎙️"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Choose one word per blank. Each chosen word must start with the specified sound and fit the sentence.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:alliteration-alley:v1"
  },
  {
    "id": "contronym-court",
    "name": "Contronym Court",
    "tagline": "Find one word with two opposing meanings.",
    "description": "Find one word with two opposing meanings. Both witness statements contain a blank. Choose the single word that completes both, with opposite meanings in the contexts.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/contronym-court/",
    "siteUrl": "https://littlejoyarcade.site/games/contronym-court/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/contronym-court",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8b91ac",
      "to": "#35384d",
      "emoji": "⚖️"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Both witness statements contain a blank. Choose the single word that completes both, with opposite meanings in the contexts.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:contronym-court:v1"
  },
  {
    "id": "portmanteau-pier",
    "name": "Portmanteau Pier",
    "tagline": "Splice two words into one familiar blend.",
    "description": "Splice two words into one familiar blend. Move the seam by choosing a prefix of the first word and a suffix of the second. Join them to make the blended word described.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/portmanteau-pier/",
    "siteUrl": "https://littlejoyarcade.site/games/portmanteau-pier/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/portmanteau-pier",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#69abb0",
      "to": "#23505a",
      "emoji": "⚓"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Move the seam by choosing a prefix of the first word and a suffix of the second. Join them to make the blended word described.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:portmanteau-pier:v1"
  },
  {
    "id": "collocation-cottage",
    "name": "Collocation Cottage",
    "tagline": "One word belongs with all three phrases.",
    "description": "One word belongs with all three phrases. Choose a single word that naturally completes all three phrases.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/collocation-cottage/",
    "siteUrl": "https://littlejoyarcade.site/games/collocation-cottage/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/collocation-cottage",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a2a566",
      "to": "#43432d",
      "emoji": "🏡"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Choose a single word that naturally completes all three phrases.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:collocation-cottage:v1"
  },
  {
    "id": "punctuation-parlor",
    "name": "Punctuation Parlor",
    "tagline": "Place the marks that make meaning.",
    "description": "Place the marks that make meaning. Choose punctuation for each marked spot. Read the sentence aloud in your mind, then check the complete text.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/punctuation-parlor/",
    "siteUrl": "https://littlejoyarcade.site/games/punctuation-parlor/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/punctuation-parlor",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#aa82a4",
      "to": "#432a46",
      "emoji": "🪶"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Choose punctuation for each marked spot. Read the sentence aloud in your mind, then check the complete text.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:punctuation-parlor:v1"
  },
  {
    "id": "acronym-assembly",
    "name": "Acronym Assembly",
    "tagline": "Unpack a short code one initial at a time.",
    "description": "Unpack a short code one initial at a time. Fill each initial-letter slot with the word that creates the familiar expansion. Every choice starts with the right letter, so meaning matters.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/acronym-assembly/",
    "siteUrl": "https://littlejoyarcade.site/games/acronym-assembly/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acronym-assembly",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7e9bba",
      "to": "#2c3e5c",
      "emoji": "🧰"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Fill each initial-letter slot with the word that creates the familiar expansion. Every choice starts with the right letter, so meaning matters.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:acronym-assembly:v1"
  },
  {
    "id": "palindrome-pavilion",
    "name": "Palindrome Pavilion",
    "tagline": "Complete words that read the same backward.",
    "description": "Complete words that read the same backward. Choose the missing center or mirror segment. The complete word must read the same from either direction, and fit its clue.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/palindrome-pavilion/",
    "siteUrl": "https://littlejoyarcade.site/games/palindrome-pavilion/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/palindrome-pavilion",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7e92bc",
      "to": "#293752",
      "emoji": "🪞"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Choose the missing center or mirror segment. The complete word must read the same from either direction, and fit its clue.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:palindrome-pavilion:v1"
  },
  {
    "id": "lipogram-lodge",
    "name": "Lipogram Lodge",
    "tagline": "Keep the meaning; lose the forbidden letter.",
    "description": "Keep the meaning; lose the forbidden letter. Build a replacement sentence. Preserve its meaning while avoiding the banned letter in every selected word.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/lipogram-lodge/",
    "siteUrl": "https://littlejoyarcade.site/games/lipogram-lodge/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lipogram-lodge",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a6a170",
      "to": "#48412f",
      "emoji": "📝"
    },
    "highlights": [
      "5 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Build a replacement sentence. Preserve its meaning while avoiding the banned letter in every selected word.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "5 original puzzles",
    "saveKey": "lja:lipogram-lodge:v1"
  },
  {
    "id": "connotation-compass",
    "name": "Connotation Compass",
    "tagline": "Arrange words from mild to extreme.",
    "description": "Arrange words from mild to extreme. Tap adjectives in order of increasing intensity. They describe degrees of the same idea, not alphabetical order.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/connotation-compass/",
    "siteUrl": "https://littlejoyarcade.site/games/connotation-compass/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/connotation-compass",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8ba384",
      "to": "#354836",
      "emoji": "🧭"
    },
    "highlights": [
      "6 handcrafted word puzzles",
      "Mobile-friendly touch and keyboard play",
      "Local progress, optional sounds and particles"
    ],
    "howToPlay": [
      "Tap adjectives in order of increasing intensity. They describe degrees of the same idea, not alphabetical order.",
      "Check your puzzle and move on when solved."
    ],
    "levels": "6 original puzzles",
    "saveKey": "lja:connotation-compass:v1"
  },
  {
    "id": "copper-net",
    "name": "Copper Net",
    "tagline": "Turn the wires and light every junction.",
    "description": "Rotate copper tiles to build one sealed network from its source.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/copper-net/",
    "siteUrl": "https://littlejoyarcade.site/games/copper-net/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/copper-net",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d89062",
      "to": "#294356",
      "emoji": "⚡"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Tap a pipe to turn it clockwise. The top-left tile is the source. Light the entire network with no open ends.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:copper-net:v1"
  },
  {
    "id": "ring-orchard",
    "name": "Ring Orchard",
    "tagline": "Align three linked rings.",
    "description": "Turn concentric symbol rings, accounting for the middle ring’s reverse coupling.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ring-orchard/",
    "siteUrl": "https://littlejoyarcade.site/games/ring-orchard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ring-orchard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a9a667",
      "to": "#224f48",
      "emoji": "🌀"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Each ring turns a quarter turn. Turning the middle ring also turns the outer ring backward.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:ring-orchard:v1"
  },
  {
    "id": "voxel-mill",
    "name": "Voxel Mill",
    "tagline": "Build from three different views.",
    "description": "Reconstruct tiny cube towers using front, side and top projection clues.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/voxel-mill/",
    "siteUrl": "https://littlejoyarcade.site/games/voxel-mill/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/voxel-mill",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#80c4d8",
      "to": "#28505b",
      "emoji": "🧊"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Tap a floor tile to cycle stack height 0 → 1 → 2. Match the three projections and the total number of cubes.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:voxel-mill:v1"
  },
  {
    "id": "hole-punch-studio",
    "name": "Hole Punch Studio",
    "tagline": "Unfold the paper in your mind.",
    "description": "Predict the holes revealed by unfolding punched paper along one or two axes.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/hole-punch-studio/",
    "siteUrl": "https://littlejoyarcade.site/games/hole-punch-studio/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hole-punch-studio",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6b98c",
      "to": "#5d3c58",
      "emoji": "🗒️"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The folded packet contains the marked punches. Unfold across the listed axes, then tap all resulting holes in the large sheet.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:hole-punch-studio:v1"
  },
  {
    "id": "affine-atelier",
    "name": "Affine Atelier",
    "tagline": "Transform a constellation on a coordinate grid.",
    "description": "Reflect, translate and rotate marked points about an illustrated coordinate system.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/affine-atelier/",
    "siteUrl": "https://littlejoyarcade.site/games/affine-atelier/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/affine-atelier",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#99c7a6",
      "to": "#3b4874",
      "emoji": "📐"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Reflect in the vertical y-axis. Coordinates range from −2 to +2. The small dots show the original points; tap the transformed positions.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:affine-atelier:v1"
  },
  {
    "id": "life-in-a-loam",
    "name": "Life in a Loam",
    "tagline": "Predict a meadow’s next generation.",
    "description": "Apply the classic cellular automaton birth and survival rules to three original patterns.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/life-in-a-loam/",
    "siteUrl": "https://littlejoyarcade.site/games/life-in-a-loam/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/life-in-a-loam",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#aad47b",
      "to": "#386b59",
      "emoji": "🌱"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Eight neighbors count. A live cell survives with 2 or 3 neighbors. A dead cell becomes live with exactly 3. Mark the next generation, not the current one.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:life-in-a-loam:v1"
  },
  {
    "id": "stencil-stack",
    "name": "Stencil Stack",
    "tagline": "Layer two masks with Boolean rules.",
    "description": "Use OR, AND and exclusive-OR operations to reconstruct a mask.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/stencil-stack/",
    "siteUrl": "https://littlejoyarcade.site/games/stencil-stack/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/stencil-stack",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bd99d8",
      "to": "#484873",
      "emoji": "🎨"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Paint a tile if either stencil covers it.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:stencil-stack:v1"
  },
  {
    "id": "area-architect",
    "name": "Area Architect",
    "tagline": "Match the area and the border length.",
    "description": "Design rectangles meeting two simultaneous geometric constraints.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/area-architect/",
    "siteUrl": "https://littlejoyarcade.site/games/area-architect/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/area-architect",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ddc68a",
      "to": "#766040",
      "emoji": "📏"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Use width and height controls. Area is width × height; perimeter is twice their sum. Any orientation meeting both targets counts.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:area-architect:v1"
  },
  {
    "id": "compass-bisector",
    "name": "Compass Bisector",
    "tagline": "Split an angle into two equal parts.",
    "description": "Rotate a compass ray until it bisects the illustrated angle exactly.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/compass-bisector/",
    "siteUrl": "https://littlejoyarcade.site/games/compass-bisector/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/compass-bisector",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#94c7c5",
      "to": "#3b586b",
      "emoji": "🧭"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Rotate the yellow ray in 15° steps until it divides the two green rays into equal angles.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:compass-bisector:v1"
  },
  {
    "id": "corner-cut",
    "name": "Corner Cut",
    "tagline": "Cut a piece with exactly the requested area.",
    "description": "Select two boundary pegs to partition rectangular sheets by geometric area.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/corner-cut/",
    "siteUrl": "https://littlejoyarcade.site/games/corner-cut/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/corner-cut",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e0a375",
      "to": "#5b536f",
      "emoji": "✂️"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Tap two labeled boundary pegs to draw a straight chord. The highlighted clockwise corner chain and chord enclose an area. Match the target, with a nonzero cut.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:corner-cut:v1"
  },
  {
    "id": "mirror-ray-lab",
    "name": "Mirror Ray Lab",
    "tagline": "Redirect a beam to the glowing exit.",
    "description": "Rotate mirrors to route a light ray with actual orthogonal reflections.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mirror-ray-lab/",
    "siteUrl": "https://littlejoyarcade.site/games/mirror-ray-lab/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mirror-ray-lab",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffd77e",
      "to": "#49537f",
      "emoji": "🔆"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Tap / or \\ mirrors to rotate them. The light reflects 90° at each mirror; guide it to the gold exit, not the wrong edge.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:mirror-ray-lab:v1"
  },
  {
    "id": "color-channels",
    "name": "Color Channels",
    "tagline": "Compose target colors from red, green and blue light.",
    "description": "Toggle additive color channels to recreate a row of digital pixels.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/color-channels/",
    "siteUrl": "https://littlejoyarcade.site/games/color-channels/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/color-channels",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#cb9cd6",
      "to": "#3c5d7c",
      "emoji": "🌈"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Red + green = yellow, red + blue = magenta, green + blue = cyan, all three = white. Toggle individual channels for each pixel.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:color-channels:v1"
  },
  {
    "id": "rotation-orchard",
    "name": "Rotation Orchard",
    "tagline": "Rotate overlapping blocks of four tiles.",
    "description": "Restore colored-symbol patterns by clockwise rotations of 2×2 plaquettes.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/rotation-orchard/",
    "siteUrl": "https://littlejoyarcade.site/games/rotation-orchard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rotation-orchard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#98b9d1",
      "to": "#5a5076",
      "emoji": "🔄"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Tap a numbered rotation control to rotate its 2×2 square clockwise. The control numbers match the group’s top-left cell.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:rotation-orchard:v1"
  },
  {
    "id": "weft-workshop",
    "name": "Weft Workshop",
    "tagline": "Alternate the ribbon crossings.",
    "description": "Solve over-under patterns on woven thread networks with fixed clues.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/weft-workshop/",
    "siteUrl": "https://littlejoyarcade.site/games/weft-workshop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/weft-workshop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e1a3c2",
      "to": "#6e4b72",
      "emoji": "🧶"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "At each marked intersection, tap to switch which ribbon goes over. Along each row and column, neighboring active intersections must alternate. Gold clues cannot be changed.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:weft-workshop:v1"
  },
  {
    "id": "cogline-studio",
    "name": "Cogline Studio",
    "tagline": "Set the alternating directions of a meshed gear train.",
    "description": "Propagate rotation direction through three orthogonally coupled gear networks.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cogline-studio/",
    "siteUrl": "https://littlejoyarcade.site/games/cogline-studio/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cogline-studio",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dbb179",
      "to": "#52757c",
      "emoji": "⚙️"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Touching gears must turn in opposite directions. The golden driving gear is locked clockwise. Tap each other gear to reverse its direction.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:cogline-studio:v1"
  },
  {
    "id": "die-roll-studio",
    "name": "Die Roll Studio",
    "tagline": "Roll the cube to reveal the target faces.",
    "description": "Match target die orientations by physically rotating the six faces.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/die-roll-studio/",
    "siteUrl": "https://littlejoyarcade.site/games/die-roll-studio/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/die-roll-studio",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4ca88",
      "to": "#586e74",
      "emoji": "🎲"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "Roll north, south, east or west. Faces move in 3D; match all three visible faces of the target die.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:die-roll-studio:v1"
  },
  {
    "id": "lantern-block-roll",
    "name": "Lantern Block Roll",
    "tagline": "Roll a two-square block toward its standing target.",
    "description": "Navigate a rolling 1×1×2 lantern around gaps and stand upright on the goal.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lantern-block-roll/",
    "siteUrl": "https://littlejoyarcade.site/games/lantern-block-roll/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lantern-block-roll",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e5bb75",
      "to": "#4a5967",
      "emoji": "🧱"
    },
    "highlights": [
      "Three original solvable puzzles",
      "Touch controls, undo and local progress",
      "Optional Arcade sound effects and particles"
    ],
    "howToPlay": [
      "The lantern occupies one square when upright, or two adjacent squares when lying down. Roll without crossing gaps and stand upright on the golden target.",
      "Solve all three puzzles. Reset or undo anytime."
    ],
    "levels": "3 puzzles",
    "saveKey": "lja:lantern-block-roll:v1"
  },
  {
    "id": "clover-cups",
    "name": "Clover Cups",
    "tagline": "Follow the acorn through the cup swaps.",
    "description": "Remember which cup holds the acorn. Two cups flash and swap positions each time. Follow the acorn through every swap, then choose its final cup. No peeking until the cups stop!",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/clover-cups/",
    "siteUrl": "https://littlejoyarcade.site/games/clover-cups/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clover-cups",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ebc887",
      "to": "#31495d",
      "emoji": "🥤"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Remember which cup holds the acorn. Two cups flash and swap positions each time. Follow the acorn through every swap, then choose its final cup. No peeking until the cups stop!",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 6 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 6 goals",
    "saveKey": "lja:clover-cups:v1"
  },
  {
    "id": "citrus-sweep",
    "name": "Citrus Sweep",
    "tagline": "Sweep ripe fruit, leave the little leaves.",
    "description": "Swipe your finger across ripe citrus to collect it. You can tap individual fruit too. Leaves cost a heart, so plan a careful route. New trays arrive as soon as all ripe fruit is collected.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/citrus-sweep/",
    "siteUrl": "https://littlejoyarcade.site/games/citrus-sweep/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/citrus-sweep",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f9b764",
      "to": "#31495d",
      "emoji": "🍋"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Swipe your finger across ripe citrus to collect it. You can tap individual fruit too. Leaves cost a heart, so plan a careful route. New trays arrive as soon as all ripe fruit is collected.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 24 goals before 52 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 24 goals",
    "saveKey": "lja:citrus-sweep:v1"
  },
  {
    "id": "penguin-pass",
    "name": "Penguin Pass",
    "tagline": "Thread the pass past the drifting defender.",
    "description": "Your penguin teammate slides across three lanes while a seal blocks different lanes. Pass only toward the teammate’s lane when the seal is elsewhere. Wait for a clear opening; every bad pass costs a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/penguin-pass/",
    "siteUrl": "https://littlejoyarcade.site/games/penguin-pass/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/penguin-pass",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9de6ef",
      "to": "#31495d",
      "emoji": "🐧"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Your penguin teammate slides across three lanes while a seal blocks different lanes. Pass only toward the teammate’s lane when the seal is elsewhere. Wait for a clear opening; every bad pass costs a heart.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 45 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:penguin-pass:v1"
  },
  {
    "id": "porcelain-spin",
    "name": "Porcelain Spin",
    "tagline": "Keep all three fragile plates spinning.",
    "description": "Three plates slow at different rates. Tap a plate to spin it up, but the spinning hand needs a moment to recover. Keep all three off the floor long enough to complete the show.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/porcelain-spin/",
    "siteUrl": "https://littlejoyarcade.site/games/porcelain-spin/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/porcelain-spin",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f7d9a9",
      "to": "#31495d",
      "emoji": "🍽"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Three plates slow at different rates. Tap a plate to spin it up, but the spinning hand needs a moment to recover. Keep all three off the floor long enough to complete the show.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 36 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:porcelain-spin:v1"
  },
  {
    "id": "apricot-aperture",
    "name": "Apricot Aperture",
    "tagline": "Fit the gate to the approaching fruit.",
    "description": "Fruit rolls toward a sorting gate. Set the smallest opening that will let the fruit through. A too-small opening jams; a too-large opening admits unwanted leaves. Set the gate before the fruit reaches it.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/apricot-aperture/",
    "siteUrl": "https://littlejoyarcade.site/games/apricot-aperture/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/apricot-aperture",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffc384",
      "to": "#31495d",
      "emoji": "🍑"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Fruit rolls toward a sorting gate. Set the smallest opening that will let the fruit through. A too-small opening jams; a too-large opening admits unwanted leaves. Set the gate before the fruit reaches it.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 44 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:apricot-aperture:v1"
  },
  {
    "id": "cardinal-chase",
    "name": "Cardinal Chase",
    "tagline": "Gather berries before the crow catches up.",
    "description": "Guide the cardinal through the winding shrub maze. Gather berries while a clever crow follows the shortest path to you. You are quicker than the crow; never run onto it or let it corner you.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cardinal-chase/",
    "siteUrl": "https://littlejoyarcade.site/games/cardinal-chase/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cardinal-chase",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ec938e",
      "to": "#31495d",
      "emoji": "🐦"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Guide the cardinal through the winding shrub maze. Gather berries while a clever crow follows the shortest path to you. You are quicker than the crow; never run onto it or let it corner you.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:cardinal-chase:v1"
  },
  {
    "id": "candle-quencher",
    "name": "Candle Quencher",
    "tagline": "Cool the birthday candles before they relight.",
    "description": "Tap each glowing candle to put it out. Neighboring candles relight at regular intervals while any flame remains. Clear the whole cake before eight are lit at once!",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/candle-quencher/",
    "siteUrl": "https://littlejoyarcade.site/games/candle-quencher/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/candle-quencher",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f5bba5",
      "to": "#31495d",
      "emoji": "🎂"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Tap each glowing candle to put it out. Neighboring candles relight at regular intervals while any flame remains. Clear the whole cake before eight are lit at once!",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 50 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:candle-quencher:v1"
  },
  {
    "id": "frosted-footrace",
    "name": "Frosted Footrace",
    "tagline": "Pace your snowy run against a rival.",
    "description": "Change your pace at any time. Sprinting is fastest but drains stamina; walking restores it and jogging slowly rebuilds it. Beat the rival to the flag without exhausting yourself.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/frosted-footrace/",
    "siteUrl": "https://littlejoyarcade.site/games/frosted-footrace/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/frosted-footrace",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b8dcef",
      "to": "#31495d",
      "emoji": "🏃"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Change your pace at any time. Sprinting is fastest but drains stamina; walking restores it and jogging slowly rebuilds it. Beat the rival to the flag without exhausting yourself.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 4 goals before 65 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 4 goals",
    "saveKey": "lja:frosted-footrace:v1"
  },
  {
    "id": "petal-panorama",
    "name": "Petal Panorama",
    "tagline": "Spot the one flower that changed.",
    "description": "Study six little garden objects. A short curtain hides them, then one changes. Tap the changed square before the time runs out. The other five stay exactly where they were.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/petal-panorama/",
    "siteUrl": "https://littlejoyarcade.site/games/petal-panorama/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/petal-panorama",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eeb9dd",
      "to": "#31495d",
      "emoji": "🌷"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Study six little garden objects. A short curtain hides them, then one changes. Tap the changed square before the time runs out. The other five stay exactly where they were.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 54 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:petal-panorama:v1"
  },
  {
    "id": "dewdrop-duel",
    "name": "Dewdrop Duel",
    "tagline": "Cancel the ripple before it reaches the bank.",
    "description": "An incoming ripple displaces the center of the pond up or down. Add a positive or negative counterpulse of one or two units. Bring the net wave exactly to zero within three pulses before it reaches the bank.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dewdrop-duel/",
    "siteUrl": "https://littlejoyarcade.site/games/dewdrop-duel/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dewdrop-duel",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a7def0",
      "to": "#31495d",
      "emoji": "💧"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "An incoming ripple displaces the center of the pond up or down. Add a positive or negative counterpulse of one or two units. Bring the net wave exactly to zero within three pulses before it reaches the bank.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 54 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:dewdrop-duel:v1"
  },
  {
    "id": "meringue-mixer",
    "name": "Meringue Mixer",
    "tagline": "Move the whisk and smooth each section.",
    "description": "Rotate your whisk left or right around the mixing bowl. Whisk a rough section to remove one lump. Do not whisk a smooth section again; the batter will overmix. Smooth every section before the timer runs out.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/meringue-mixer/",
    "siteUrl": "https://littlejoyarcade.site/games/meringue-mixer/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/meringue-mixer",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0d8b9",
      "to": "#31495d",
      "emoji": "🥣"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Rotate your whisk left or right around the mixing bowl. Whisk a rough section to remove one lump. Do not whisk a smooth section again; the batter will overmix. Smooth every section before the timer runs out.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 5 goals before 65 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 5 goals",
    "saveKey": "lja:meringue-mixer:v1"
  },
  {
    "id": "daisy-doubletake",
    "name": "Daisy Doubletake",
    "tagline": "Watch two flower streams at once.",
    "description": "Look for the target symbol in either of the two changing streams. Tap its side while that exact symbol is visible. Both streams change at different speeds, so keep an eye on both.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/daisy-doubletake/",
    "siteUrl": "https://littlejoyarcade.site/games/daisy-doubletake/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/daisy-doubletake",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f5c78a",
      "to": "#31495d",
      "emoji": "🌼"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Look for the target symbol in either of the two changing streams. Tap its side while that exact symbol is visible. Both streams change at different speeds, so keep an eye on both.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 52 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:daisy-doubletake:v1"
  },
  {
    "id": "gearshift-grove",
    "name": "Gearshift Grove",
    "tagline": "Shift at the right moment as the little cart speeds up.",
    "description": "The cart accelerates automatically. Shift up just before the RPM marker reaches the red zone. Shift down if you bog down in a high gear. A hot motor stalls, so watch both RPM and temperature.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/gearshift-grove/",
    "siteUrl": "https://littlejoyarcade.site/games/gearshift-grove/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/gearshift-grove",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c8db9e",
      "to": "#31495d",
      "emoji": "🚙"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "The cart accelerates automatically. Shift up just before the RPM marker reaches the red zone. Shift down if you bog down in a high gear. A hot motor stalls, so watch both RPM and temperature.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 50 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:gearshift-grove:v1"
  },
  {
    "id": "willow-whirl",
    "name": "Willow Whirl",
    "tagline": "Nudge a spinning top back to balance.",
    "description": "The spinning top drifts and tips as a changing breeze pushes it. Give short nudges opposite its motion to bring it back toward the center. Momentum matters: large tilts topple the top.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/willow-whirl/",
    "siteUrl": "https://littlejoyarcade.site/games/willow-whirl/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/willow-whirl",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#cfb5f4",
      "to": "#31495d",
      "emoji": "🌀"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "The spinning top drifts and tips as a changing breeze pushes it. Give short nudges opposite its motion to bring it back toward the center. Momentum matters: large tilts topple the top.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 9 goals before 38 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 9 goals",
    "saveKey": "lja:willow-whirl:v1"
  },
  {
    "id": "crane-counter",
    "name": "Crane Counter",
    "tagline": "Keep a running count of cranes boarding the tram.",
    "description": "Remember the starting passenger count. Cranes board and leave one group at a time, but the total is hidden. When the tram departs, pick the correct number of passengers still aboard.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/crane-counter/",
    "siteUrl": "https://littlejoyarcade.site/games/crane-counter/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/crane-counter",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d5c8fa",
      "to": "#31495d",
      "emoji": "🚋"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Remember the starting passenger count. Cranes board and leave one group at a time, but the total is hidden. When the tram departs, pick the correct number of passengers still aboard.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 7 goals before 63 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 7 goals",
    "saveKey": "lja:crane-counter:v1"
  },
  {
    "id": "snowflake-sifter",
    "name": "Snowflake Sifter",
    "tagline": "Classify a real mirror-symmetric snowflake.",
    "description": "Each snowflake forms a five-by-five tile pattern. Decide if its left and right halves mirror, its top and bottom halves mirror, both, or neither. Choose the true reflection rule before the timer ends.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/snowflake-sifter/",
    "siteUrl": "https://littlejoyarcade.site/games/snowflake-sifter/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/snowflake-sifter",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b1e3ff",
      "to": "#31495d",
      "emoji": "❄"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Each snowflake forms a five-by-five tile pattern. Decide if its left and right halves mirror, its top and bottom halves mirror, both, or neither. Choose the true reflection rule before the timer ends.",
      "Tap the onscreen choices or marked squares; use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 54 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:snowflake-sifter:v1"
  },
  {
    "id": "butterfly-stopover",
    "name": "Butterfly Stopover",
    "tagline": "Plant a nectar garden for three butterfly flights.",
    "description": "Four plots. Daisy blooms in spring and summer, clover in summer and fall, aster in spring and fall. Choose any flowers (tap a plot to cycle). Each season must meet its nectar target. Flower stock limits each species to two. Release the migration when ready.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/butterfly-stopover/",
    "siteUrl": "https://littlejoyarcade.site/games/butterfly-stopover/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/butterfly-stopover",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f7de9e",
      "to": "#3f6856",
      "emoji": "🦋"
    },
    "highlights": [
      "Plant a nectar garden for three butterfly flights.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Four plots. Daisy blooms in spring and summer, clover in summer and fall, aster in spring and fall. Choose any flowers (tap a plot to cycle). Each season must meet its nectar target. Flower stock limits each species to two. Release the migration when ready.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:butterfly-stopover:v1"
  },
  {
    "id": "cobble-commons",
    "name": "Cobble Commons",
    "tagline": "Plan a walkable tiny village.",
    "description": "Two fixed road tiles border the commons. Cycle other plots through home, park, shop and empty. Place exactly three homes, two parks and one shop. Every home must border a park, and the shop must border a road. Orthogonal neighbors only.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cobble-commons/",
    "siteUrl": "https://littlejoyarcade.site/games/cobble-commons/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cobble-commons",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b9e0c8",
      "to": "#515c64",
      "emoji": "🏡"
    },
    "highlights": [
      "Plan a walkable tiny village.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Two fixed road tiles border the commons. Cycle other plots through home, park, shop and empty. Place exactly three homes, two parks and one shop. Every home must border a park, and the shop must border a road. Orthogonal neighbors only.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:cobble-commons:v1"
  },
  {
    "id": "juniper-exchange",
    "name": "Juniper Exchange",
    "tagline": "Trade gifts to fill the community basket.",
    "description": "Each stall offers one trade. Spend the left items to receive the right items. Each offer can be used once. Collect at least the target amounts; surplus is fine. There is no money or betting.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/juniper-exchange/",
    "siteUrl": "https://littlejoyarcade.site/games/juniper-exchange/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/juniper-exchange",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eed29e",
      "to": "#63574d",
      "emoji": "🧺"
    },
    "highlights": [
      "Trade gifts to fill the community basket.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Each stall offers one trade. Spend the left items to receive the right items. Each offer can be used once. Collect at least the target amounts; surplus is fine. There is no money or betting.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:juniper-exchange:v1"
  },
  {
    "id": "mushroom-circle",
    "name": "Mushroom Circle",
    "tagline": "Let friendly mushroom spores spread across the woodland.",
    "description": "A numbered ring of seven logs (1 neighbors 7) starts with a single colony. Water a dry log, then advance a dawn. Colonies spread into moist neighboring logs, which then dry. Grow mushrooms on each of the three marked logs in at most four dawns, with six water drops. Other logs can act as bridges.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mushroom-circle/",
    "siteUrl": "https://littlejoyarcade.site/games/mushroom-circle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mushroom-circle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#edb69e",
      "to": "#546151",
      "emoji": "🍄"
    },
    "highlights": [
      "Let friendly mushroom spores spread across the woodland.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "A numbered ring of seven logs (1 neighbors 7) starts with a single colony. Water a dry log, then advance a dawn. Colonies spread into moist neighboring logs, which then dry. Grow mushrooms on each of the three marked logs in at most four dawns, with six water drops. Other logs can act as bridges.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:mushroom-circle:v1"
  },
  {
    "id": "silver-beadworks",
    "name": "Silver Beadworks",
    "tagline": "Thread a seven-bead keepsake with perfect symmetry.",
    "description": "Use the exact seven-bead inventory. The necklace must be symmetrical from left and right, and no two neighboring beads may match. Add beads in order; undo the last bead any time. Test the clasp when complete.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/silver-beadworks/",
    "siteUrl": "https://littlejoyarcade.site/games/silver-beadworks/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/silver-beadworks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d9c5f3",
      "to": "#564d71",
      "emoji": "📿"
    },
    "highlights": [
      "Thread a seven-bead keepsake with perfect symmetry.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Use the exact seven-bead inventory. The necklace must be symmetrical from left and right, and no two neighboring beads may match. Add beads in order; undo the last bead any time. Test the clasp when complete.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:silver-beadworks:v1"
  },
  {
    "id": "aspen-tilewright",
    "name": "Aspen Tilewright",
    "tagline": "Rotate four ceramic tiles to assemble a little fountain panel.",
    "description": "Every tile has four symbols, one per edge. Tap to rotate clockwise. Match all edges touching another tile; all outer edges must show the blank dot. Once aligned, fire the panel.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/aspen-tilewright/",
    "siteUrl": "https://littlejoyarcade.site/games/aspen-tilewright/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/aspen-tilewright",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9fe0dc",
      "to": "#395a62",
      "emoji": "🧩"
    },
    "highlights": [
      "Rotate four ceramic tiles to assemble a little fountain panel.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Every tile has four symbols, one per edge. Tap to rotate clockwise. Match all edges touching another tile; all outer edges must show the blank dot. Once aligned, fire the panel.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:aspen-tilewright:v1"
  },
  {
    "id": "foxglove-workshop",
    "name": "Foxglove Workshop",
    "tagline": "Coordinate two craftspeople to complete a commission.",
    "description": "Fox works at bench A; owl at bench B. Each job takes marked hours and can start only after its listed dependencies. Assign any available job to its free worker, then advance one hour. Complete all four jobs in four hours.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/foxglove-workshop/",
    "siteUrl": "https://littlejoyarcade.site/games/foxglove-workshop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/foxglove-workshop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e3bd89",
      "to": "#63514d",
      "emoji": "🛠️"
    },
    "highlights": [
      "Coordinate two craftspeople to complete a commission.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Fox works at bench A; owl at bench B. Each job takes marked hours and can start only after its listed dependencies. Assign any available job to its free worker, then advance one hour. Complete all four jobs in four hours.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:foxglove-workshop:v1"
  },
  {
    "id": "cedar-seed-archive",
    "name": "Cedar Seed Archive",
    "tagline": "Safely store fresh seeds until the planting dates.",
    "description": "Each seed has a pickup day and starts fresh. Cold storage has only one slot. Warm seeds lose one freshness per dawn; chilled seeds never decay. Move a packet into the cooler (previous returns to shelf), then advance. Seeds are delivered automatically on their day and must have freshness at least one.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cedar-seed-archive/",
    "siteUrl": "https://littlejoyarcade.site/games/cedar-seed-archive/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cedar-seed-archive",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bed29b",
      "to": "#4c6456",
      "emoji": "🌱"
    },
    "highlights": [
      "Safely store fresh seeds until the planting dates.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Each seed has a pickup day and starts fresh. Cold storage has only one slot. Warm seeds lose one freshness per dawn; chilled seeds never decay. Move a packet into the cooler (previous returns to shelf), then advance. Seeds are delivered automatically on their day and must have freshness at least one.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:cedar-seed-archive:v1"
  },
  {
    "id": "wildflower-gift-circle",
    "name": "Wildflower Gift Circle",
    "tagline": "Arrange one friendly circle of gift-giving.",
    "description": "Each animal has a short list of friends it can give to. Cycle each giver through its choices. Every animal must receive exactly one gift, and all four must be in one continuous circle (not separate pairs).",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wildflower-gift-circle/",
    "siteUrl": "https://littlejoyarcade.site/games/wildflower-gift-circle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wildflower-gift-circle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0c2ce",
      "to": "#65556d",
      "emoji": "🎁"
    },
    "highlights": [
      "Arrange one friendly circle of gift-giving.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Each animal has a short list of friends it can give to. Cycle each giver through its choices. Every animal must receive exactly one gift, and all four must be in one continuous circle (not separate pairs).",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:wildflower-gift-circle:v1"
  },
  {
    "id": "maple-card-ladders",
    "name": "Maple Card Ladders",
    "tagline": "Leave room to place six maple cards in order.",
    "description": "Cards arrive one at a time from the visible deck. Place the next card into any empty slot. The values left to right must always increase, ignoring empty slots. All six must fit. Plan gaps carefully; you cannot move placed cards.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/maple-card-ladders/",
    "siteUrl": "https://littlejoyarcade.site/games/maple-card-ladders/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/maple-card-ladders",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f7c58c",
      "to": "#65584c",
      "emoji": "🃏"
    },
    "highlights": [
      "Leave room to place six maple cards in order.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Cards arrive one at a time from the visible deck. Place the next card into any empty slot. The values left to right must always increase, ignoring empty slots. All six must fit. Plan gaps carefully; you cannot move placed cards.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:maple-card-ladders:v1"
  },
  {
    "id": "pinecone-pyramid",
    "name": "Pinecone Pyramid",
    "tagline": "Build a four-corner pinecone pyramid with a limited basket.",
    "description": "Fill the four middle spaces, then the crown. Every middle cone requires its four base supports. Crown requires all four middle cones. Tap empty spaces to place from basket. Tap an occupied cone to return it, but only if nothing rests on it. Four base cones already lie in place.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pinecone-pyramid/",
    "siteUrl": "https://littlejoyarcade.site/games/pinecone-pyramid/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pinecone-pyramid",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e3be92",
      "to": "#5b543e",
      "emoji": "🌰"
    },
    "highlights": [
      "Build a four-corner pinecone pyramid with a limited basket.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Fill the four middle spaces, then the crown. Every middle cone requires its four base supports. Crown requires all four middle cones. Tap empty spaces to place from basket. Tap an occupied cone to return it, but only if nothing rests on it. Four base cones already lie in place.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:pinecone-pyramid:v1"
  },
  {
    "id": "daisy-fan-patience",
    "name": "Daisy Fan Patience",
    "tagline": "Build two little flower foundations from three fans.",
    "description": "Only each fan’s top (rightmost) card can be moved. Send daisy and blossom cards to their own foundations in ascending rank 1–4. If blocked, a single redeal gathers and returns remaining cards in a new layout. All eight cards must reach the foundations.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/daisy-fan-patience/",
    "siteUrl": "https://littlejoyarcade.site/games/daisy-fan-patience/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/daisy-fan-patience",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eedc9f",
      "to": "#5a6b59",
      "emoji": "🌼"
    },
    "highlights": [
      "Build two little flower foundations from three fans.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Only each fan’s top (rightmost) card can be moved. Send daisy and blossom cards to their own foundations in ascending rank 1–4. If blocked, a single redeal gathers and returns remaining cards in a new layout. All eight cards must reach the foundations.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:daisy-fan-patience:v1"
  },
  {
    "id": "canopy-printmaker",
    "name": "Canopy Printmaker",
    "tagline": "Layer transparent ink stencils to recreate a color print.",
    "description": "A yellow ink stencil adds yellow to marked cells; blue adds blue. Overlap makes green. Stencil numbers mark cells 1–9, row by row from top left. Select exactly the stencils that recreate the target panel. Each stencil can apply once; reset to remove ink.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/canopy-printmaker/",
    "siteUrl": "https://littlejoyarcade.site/games/canopy-printmaker/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/canopy-printmaker",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b7d5b0",
      "to": "#59605b",
      "emoji": "🎨"
    },
    "highlights": [
      "Layer transparent ink stencils to recreate a color print.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "A yellow ink stencil adds yellow to marked cells; blue adds blue. Overlap makes green. Stencil numbers mark cells 1–9, row by row from top left. Select exactly the stencils that recreate the target panel. Each stencil can apply once; reset to remove ink.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:canopy-printmaker:v1"
  },
  {
    "id": "meadow-easels",
    "name": "Meadow Easels",
    "tagline": "Paint all six small canvases without smudging their neighbors.",
    "description": "The easels form two rows of three. Paint a blank canvas; it becomes wet. Wet canvases must not touch orthogonally or they smear. Wait one drying cycle to dry all current paintings. Finish all six in three drying cycles.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/meadow-easels/",
    "siteUrl": "https://littlejoyarcade.site/games/meadow-easels/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/meadow-easels",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e8bfc7",
      "to": "#59676a",
      "emoji": "🖼️"
    },
    "highlights": [
      "Paint all six small canvases without smudging their neighbors.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "The easels form two rows of three. Paint a blank canvas; it becomes wet. Wet canvases must not touch orthogonally or they smear. Wait one drying cycle to dry all current paintings. Finish all six in three drying cycles.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:meadow-easels:v1"
  },
  {
    "id": "windbreak-walk",
    "name": "Windbreak Walk",
    "tagline": "Place screens to shield a tiny garden from two wind directions.",
    "description": "Two precious plants are marked 🌱. Place at most four wind screens (tap empty spaces to toggle). A plant is sheltered in a wind direction if any screen is directly upwind in its row or column. Test against both forecast winds; no screen can replace a plant.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/windbreak-walk/",
    "siteUrl": "https://littlejoyarcade.site/games/windbreak-walk/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/windbreak-walk",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d3dfa3",
      "to": "#586f63",
      "emoji": "🌾"
    },
    "highlights": [
      "Place screens to shield a tiny garden from two wind directions.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Two precious plants are marked 🌱. Place at most four wind screens (tap empty spaces to toggle). A plant is sheltered in a wind direction if any screen is directly upwind in its row or column. Test against both forecast winds; no screen can replace a plant.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:windbreak-walk:v1"
  },
  {
    "id": "ginkgo-trail-race",
    "name": "Ginkgo Trail Race",
    "tagline": "Choose stepping cards to race a friendly forest runner.",
    "description": "Your hand holds three step cards. Play one to move forward, then draw the next card. Entering mud ends your move early; landing on a springstone gives two bonus steps. Your rival runs two spaces each turn. Reach the finish at space 13 before the rival.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ginkgo-trail-race/",
    "siteUrl": "https://littlejoyarcade.site/games/ginkgo-trail-race/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ginkgo-trail-race",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f1ce83",
      "to": "#6a644d",
      "emoji": "🍂"
    },
    "highlights": [
      "Choose stepping cards to race a friendly forest runner.",
      "Three untimed scenarios with original gameplay",
      "Local progress and optional sound and particles"
    ],
    "howToPlay": [
      "Your hand holds three step cards. Play one to move forward, then draw the next card. Entering mud ends your move early; landing on a springstone gives two bonus steps. Your rival runs two spaces each turn. Reach the finish at space 13 before the rival.",
      "Tap controls or use Tab/Enter. Retry any round."
    ],
    "levels": "Three rounds",
    "saveKey": "lja:ginkgo-trail-race:v1"
  },
{
  "id": "letter-ladle",
  "name": "Letter Ladle",
  "tagline": "Swipe letters into cozy crossword soup.",
  "description": "Stir a bowl of floating alphabet noodles and connect letters to fill original crossword recipes. Play 24 untimed puzzles, find bonus words, stir the bowl, or uncover a hint.",
  "categories": [
    "Puzzle",
    "Brain Training",
    "Relaxing"
  ],
  "runtime": "DOM 2D",
  "version": "1.0.1",
  "updated": "2026-12-25",
  "status": "live",
  "bundled": true,
  "featured": false,
  "playUrl": "https://littlejoyarcade.site/games/letter-ladle/",
  "siteUrl": "https://littlejoyarcade.site/games/letter-ladle/",
  "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/letter-ladle",
  "releasesUrl": "",
  "downloads": [],
  "cover": {
    "from": "#b97b42",
    "to": "#4e3028",
    "emoji": "🍲"
  },
  "highlights": [
    "24 connected crossword recipes",
    "Swipe or tap floating letters, keyboard supported",
    "Bonus words, hints, mixing, saved progression",
    "Optional sound and particle effects"
  ],
  "howToPlay": [
    "Swipe across letters and lift to submit a word, or tap letters and press Serve.",
    "Complete all crossword words. Each noodle can be used once per word.",
    "Mix the letters or reveal a clue. Find bonus menu words for fun."
  ],
  "levels": "24 original recipes",
  "saveKey": "lja:letter-ladle:v1"
},
{
  "id": "word-grove",
  "name": "Word Grove",
  "tagline": "Six guesses. One hidden five-letter word.",
  "description": "A cozy original daily word-guessing puzzle: discover the secret word using position and letter clues, build a daily streak, and enjoy unlimited practice without a timer.",
  "categories": [
    "Puzzle",
    "Brain Training",
    "Relaxing"
  ],
  "runtime": "DOM 2D",
  "version": "1.0.0",
  "updated": "2026-12-25",
  "status": "live",
  "featured": false,
  "playUrl": "https://littlejoyarcade.site/games/word-grove/",
  "siteUrl": "https://littlejoyarcade.site/games/word-grove/",
  "bundled": true,
  "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-grove",
  "releasesUrl": "",
  "downloads": [],
  "cover": {
    "from": "#3e7455",
    "to": "#18372e",
    "emoji": "🔤"
  },
  "highlights": [
    "Shared daily puzzle and unlimited practice",
    "Six guesses with accurate repeated-letter clues",
    "Local streaks, statistics, spoiler-free sharing",
    "Touch and physical keyboard, optional effects"
  ],
  "howToPlay": [
    "Enter a five-letter word using the keyboard.",
    "Green means the letter is correct; gold means it belongs elsewhere; gray means it is not available.",
    "Find the word in six guesses. Try a new practice word anytime after finishing."
  ],
  "levels": "Daily puzzle and unlimited practice",
  "saveKey": "lja:word-grove:v1"
},
  {
    "id": "twin-fireflies",
    "name": "Twin Fireflies",
    "tagline": "Two lanterns, one mirrored dance.",
    "description": "Move the gold firefly with arrows. Its mint twin moves in the opposite direction. Line both up with their matching rings; eight pairs to clear.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/twin-fireflies/",
    "siteUrl": "https://littlejoyarcade.site/games/twin-fireflies/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/twin-fireflies",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f7ca76",
      "to": "#31495d",
      "emoji": "✨"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Move the gold firefly with arrows. Its mint twin moves in the opposite direction. Line both up with their matching rings; eight pairs to clear.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:twin-fireflies:v1"
  },
  {
    "id": "echo-steps",
    "name": "Echo Steps",
    "tagline": "Outrun your own shadow.",
    "description": "Move through the meadow in four directions. Your previous two footprints become ghost traps. Collect each moonstone without stepping backward onto a ghost.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/echo-steps/",
    "siteUrl": "https://littlejoyarcade.site/games/echo-steps/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/echo-steps",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9eb4ff",
      "to": "#31495d",
      "emoji": "👣"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Move through the meadow in four directions. Your previous two footprints become ghost traps. Collect each moonstone without stepping backward onto a ghost.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 60 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:echo-steps:v1"
  },
  {
    "id": "double-dutch-daisies",
    "name": "Double Dutch Daisies",
    "tagline": "Jump the crossing ropes.",
    "description": "Wait until the rope reaches the highlighted jump band, then tap Jump. The two ropes alternate their speed. Air time is short, so jumping too early can miss.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/double-dutch-daisies/",
    "siteUrl": "https://littlejoyarcade.site/games/double-dutch-daisies/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/double-dutch-daisies",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f3acda",
      "to": "#31495d",
      "emoji": "🌼"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Wait until the rope reaches the highlighted jump band, then tap Jump. The two ropes alternate their speed. Air time is short, so jumping too early can miss.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 45 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:double-dutch-daisies:v1"
  },
  {
    "id": "hush-hops",
    "name": "Hush Hops",
    "tagline": "Dash in shade, freeze in light.",
    "description": "Cross the stage one hop at a time. Hop whenever the curtain is dark. The watchful lantern lights at changing intervals; a hop in the light loses a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/hush-hops/",
    "siteUrl": "https://littlejoyarcade.site/games/hush-hops/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hush-hops",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ad9ae7",
      "to": "#31495d",
      "emoji": "🐇"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Cross the stage one hop at a time. Hop whenever the curtain is dark. The watchful lantern lights at changing intervals; a hop in the light loses a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 18 goals before 48 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 18 goals",
    "saveKey": "lja:hush-hops:v1"
  },
  {
    "id": "saffron-sprint",
    "name": "Saffron Sprint",
    "tagline": "Wait for green, then launch instantly.",
    "description": "Start each sprint only on the green signal. Amber flashes are false starts. React within the short green window to finish the sprint; launching early or missing the green loses a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/saffron-sprint/",
    "siteUrl": "https://littlejoyarcade.site/games/saffron-sprint/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/saffron-sprint",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f5cb79",
      "to": "#31495d",
      "emoji": "🏁"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Start each sprint only on the green signal. Amber flashes are false starts. React within the short green window to finish the sprint; launching early or missing the green loses a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 50 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:saffron-sprint:v1"
  },
  {
    "id": "starlock-scope",
    "name": "Starlock Scope",
    "tagline": "Keep the star in focus.",
    "description": "Move your telescope scope with arrows. Keep its ring centered on the moving star for a full second to lock it. The star jumps to a new quadrant after each lock.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/starlock-scope/",
    "siteUrl": "https://littlejoyarcade.site/games/starlock-scope/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/starlock-scope",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b7caff",
      "to": "#31495d",
      "emoji": "🔭"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Move your telescope scope with arrows. Keep its ring centered on the moving star for a full second to lock it. The star jumps to a new quadrant after each lock.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 50 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:starlock-scope:v1"
  },
  {
    "id": "clover-crossing",
    "name": "Clover Crossing",
    "tagline": "Cross four busy trails.",
    "description": "Use arrows to step across shifting petal carts. The gold end row is safe. Wait for each lane to open; cars move even while you wait. Make four crossings.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/clover-crossing/",
    "siteUrl": "https://littlejoyarcade.site/games/clover-crossing/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clover-crossing",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9edcc0",
      "to": "#31495d",
      "emoji": "🍀"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Use arrows to step across shifting petal carts. The gold end row is safe. Wait for each lane to open; cars move even while you wait. Make four crossings.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 4 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 4 goals",
    "saveKey": "lja:clover-crossing:v1"
  },
  {
    "id": "marmot-morse",
    "name": "Marmot Morse",
    "tagline": "Send each little telegram.",
    "description": "Each telegram shows its Morse pattern. Tap DOT or DASH in order before the timer runs out. A wrong signal resets that telegram, and costs a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/marmot-morse/",
    "siteUrl": "https://littlejoyarcade.site/games/marmot-morse/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/marmot-morse",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f3c97a",
      "to": "#31495d",
      "emoji": "📨"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Each telegram shows its Morse pattern. Tap DOT or DASH in order before the timer runs out. A wrong signal resets that telegram, and costs a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:marmot-morse:v1"
  },
  {
    "id": "ribbon-relay",
    "name": "Ribbon Relay",
    "tagline": "Catch the traveling arrows in the beat zone.",
    "description": "An arrow slides across the ribbon. Press its matching direction only when it reaches the highlighted gold beat zone. Too early, too late or wrong direction costs a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ribbon-relay/",
    "siteUrl": "https://littlejoyarcade.site/games/ribbon-relay/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ribbon-relay",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ea97b7",
      "to": "#31495d",
      "emoji": "🎀"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "An arrow slides across the ribbon. Press its matching direction only when it reaches the highlighted gold beat zone. Too early, too late or wrong direction costs a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 45 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:ribbon-relay:v1"
  },
  {
    "id": "raven-recall",
    "name": "Raven Recall",
    "tagline": "Was that the same symbol two cards ago?",
    "description": "Watch symbols one at a time. Say SAME only if the current symbol matches exactly two cards earlier. The first two cards establish your memory; answer quickly after that.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/raven-recall/",
    "siteUrl": "https://littlejoyarcade.site/games/raven-recall/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/raven-recall",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a99fe9",
      "to": "#31495d",
      "emoji": "🐦‍⬛"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Watch symbols one at a time. Say SAME only if the current symbol matches exactly two cards earlier. The first two cards establish your memory; answer quickly after that.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 48 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:raven-recall:v1"
  },
  {
    "id": "daffodil-pinpoint",
    "name": "Daffodil Pinpoint",
    "tagline": "Lock two moving axes to reach the flower.",
    "description": "The glowing scan line sweeps left to right. Tap LOCK when it passes the flower column. Then lock the sweeping row when it passes the flower. Both axes must be correct, so timing matters twice.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/daffodil-pinpoint/",
    "siteUrl": "https://littlejoyarcade.site/games/daffodil-pinpoint/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/daffodil-pinpoint",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f4db75",
      "to": "#31495d",
      "emoji": "🌼"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "The glowing scan line sweeps left to right. Tap LOCK when it passes the flower column. Then lock the sweeping row when it passes the flower. Both axes must be correct, so timing matters twice.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 8 goals before 60 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 8 goals",
    "saveKey": "lja:daffodil-pinpoint:v1"
  },
  {
    "id": "acorn-alley",
    "name": "Acorn Alley",
    "tagline": "Grow a winding squirrel trail.",
    "description": "Guide the trail with four arrows. Collect acorns to grow longer. Never reverse into your tail, touch the wall or collide with your body. Ten acorns clear the round.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/acorn-alley/",
    "siteUrl": "https://littlejoyarcade.site/games/acorn-alley/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acorn-alley",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6ad79",
      "to": "#31495d",
      "emoji": "🌰"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Guide the trail with four arrows. Collect acorns to grow longer. Never reverse into your tail, touch the wall or collide with your body. Ten acorns clear the round.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 10 goals before 65 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 10 goals",
    "saveKey": "lja:acorn-alley:v1"
  },
  {
    "id": "pinecone-platform",
    "name": "Pinecone Platform",
    "tagline": "Leap the floating forest stairs.",
    "description": "Each platform rises one row per beat. Choose LEFT, STAY or RIGHT to land on the next platform. You can shift only one column per jump. Miss a platform and you lose a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pinecone-platform/",
    "siteUrl": "https://littlejoyarcade.site/games/pinecone-platform/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pinecone-platform",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c6ab83",
      "to": "#31495d",
      "emoji": "🌲"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Each platform rises one row per beat. Choose LEFT, STAY or RIGHT to land on the next platform. You can shift only one column per jump. Miss a platform and you lose a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 14 goals before 48 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 14 goals",
    "saveKey": "lja:pinecone-platform:v1"
  },
  {
    "id": "wren-whirl",
    "name": "Wren Whirl",
    "tagline": "Turn to the right compass heading.",
    "description": "A wren points in a compass direction. Rotate a quarter turn left or right to line up with the goal heading. Finish twelve rapidly; timeouts cost a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wren-whirl/",
    "siteUrl": "https://littlejoyarcade.site/games/wren-whirl/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wren-whirl",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bad3a2",
      "to": "#31495d",
      "emoji": "🧭"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "A wren points in a compass direction. Rotate a quarter turn left or right to line up with the goal heading. Finish twelve rapidly; timeouts cost a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 55 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:wren-whirl:v1"
  },
  {
    "id": "cloud-hopscotch",
    "name": "Cloud Hopscotch",
    "tagline": "Land with the correct feet.",
    "description": "A hopscotch row shows a left tile, right tile, or two tiles. Choose the matching feet while the row is gold. Each row advances automatically. Clear fourteen rows.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cloud-hopscotch/",
    "siteUrl": "https://littlejoyarcade.site/games/cloud-hopscotch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cloud-hopscotch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a6dce8",
      "to": "#31495d",
      "emoji": "☁️"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "A hopscotch row shows a left tile, right tile, or two tiles. Choose the matching feet while the row is gold. Each row advances automatically. Clear fourteen rows.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 14 goals before 45 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 14 goals",
    "saveKey": "lja:cloud-hopscotch:v1"
  },
  {
    "id": "dandelion-dispatch",
    "name": "Dandelion Dispatch",
    "tagline": "Send wishes before they scatter.",
    "description": "Three wish envelopes are drifting toward the wind. Send the highest-star envelope, but watch the shrinking timers: a vanished envelope costs a heart. Each send briefly locks the desk.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dandelion-dispatch/",
    "siteUrl": "https://littlejoyarcade.site/games/dandelion-dispatch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dandelion-dispatch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f1d6a9",
      "to": "#31495d",
      "emoji": "💌"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "Three wish envelopes are drifting toward the wind. Send the highest-star envelope, but watch the shrinking timers: a vanished envelope costs a heart. Each send briefly locks the desk.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 18 goals before 45 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 18 goals",
    "saveKey": "lja:dandelion-dispatch:v1"
  },
  {
    "id": "silk-circuit",
    "name": "Silk Circuit",
    "tagline": "Read the bend from the runner’s point of view.",
    "description": "The runner enters a corner pointing along one arrow. Choose relative LEFT or RIGHT to take the highlighted exit. Missed or wrong turns cost a heart.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/silk-circuit/",
    "siteUrl": "https://littlejoyarcade.site/games/silk-circuit/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/silk-circuit",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b4d0ee",
      "to": "#31495d",
      "emoji": "🧵"
    },
    "highlights": [
      "A distinct timed skill challenge",
      "Independent optional sound and particle settings",
      "Touch and keyboard, local high scores"
    ],
    "howToPlay": [
      "The runner enters a corner pointing along one arrow. Choose relative LEFT or RIGHT to take the highlighted exit. Missed or wrong turns cost a heart.",
      "Tap the onscreen choices or use number/arrow keys. Pause with Escape.",
      "Clear 12 goals before 42 seconds and keep at least one heart."
    ],
    "levels": "Timed skill round · 12 goals",
    "saveKey": "lja:silk-circuit:v1"
  },
  {
    "id": "hydraulic-harvest",
    "name": "Hydraulic Harvest",
    "tagline": "Lift the crate with the right piston pair.",
    "description": "Choose piston areas and hand-pump travel to raise a farm crate. Pressure is transmitted through oil, exchanging force for travel.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/hydraulic-harvest/",
    "siteUrl": "https://littlejoyarcade.site/games/hydraulic-harvest/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hydraulic-harvest",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e9cc89",
      "to": "#436c59",
      "emoji": "🌾"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Force scales with piston area; output travel scales inversely. Pump force is fixed at 40 N. Match both lifting force and height.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:hydraulic-harvest:v1"
  },
  {
    "id": "capillary-conservatory",
    "name": "Capillary Conservatory",
    "tagline": "Raise water in a tiny garden wick.",
    "description": "Change tube bore and liquid properties, then watch liquid climb against gravity. Narrow tubes can pull water higher, but carry less volume.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/capillary-conservatory/",
    "siteUrl": "https://littlejoyarcade.site/games/capillary-conservatory/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/capillary-conservatory",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#99dfb1",
      "to": "#316a82",
      "emoji": "🌿"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Rise is proportional to surface tension and wetting factor, and inversely proportional to tube radius. Volume rises with tube area. Match both.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:capillary-conservatory:v1"
  },
  {
    "id": "insulation-inn",
    "name": "Insulation Inn",
    "tagline": "Keep the room warm without waste.",
    "description": "Arrange two layers of insulation in a little cabin model. Run a temperature test and compare heat loss with material thickness.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/insulation-inn/",
    "siteUrl": "https://littlejoyarcade.site/games/insulation-inn/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/insulation-inn",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffc789",
      "to": "#5d453a",
      "emoji": "🏠"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Heat loss = temperature difference divided by summed thermal resistance. Each layer thickness divided by its conductivity adds resistance.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:insulation-inn:v1"
  },
  {
    "id": "resonance-ribbons",
    "name": "Resonance Ribbons",
    "tagline": "Tune a silent vibrating ribbon.",
    "description": "Explore standing waves in a stretched ribbon. Adjust its length, tension and linear mass to match the target fundamental frequency and wave speed. No audio plays the tone.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/resonance-ribbons/",
    "siteUrl": "https://littlejoyarcade.site/games/resonance-ribbons/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/resonance-ribbons",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c6adff",
      "to": "#53487c",
      "emoji": "🎗️"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Wave speed = √(tension / linear mass); fundamental frequency = speed / (2 × length). The visual wave is slowed for viewing.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:resonance-ribbons:v1"
  },
  {
    "id": "lensless-lighthouse",
    "name": "Lensless Lighthouse",
    "tagline": "Bend light through a transparent prism.",
    "description": "Choose the prism angle and glass index to bend a beam into the marked receiver without oversteering. A second measured angle must also match.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lensless-lighthouse/",
    "siteUrl": "https://littlejoyarcade.site/games/lensless-lighthouse/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lensless-lighthouse",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c5ffdc",
      "to": "#5378a6",
      "emoji": "🌈"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "At each surface use Snell’s law. Incidence is fixed at 30°, except in later experiments. Total internal reflection cannot reach the receiver.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:lensless-lighthouse:v1"
  },
  {
    "id": "induction-island",
    "name": "Induction Island",
    "tagline": "Wind a generator for the right output.",
    "description": "Turn a magnet past a hand-wound coil and compare ideal alternating peak voltage to the cycle rate. The scope is visual only.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/induction-island/",
    "siteUrl": "https://littlejoyarcade.site/games/induction-island/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/induction-island",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0ab8d",
      "to": "#355a77",
      "emoji": "🧲"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Peak EMF = turns × area × field × angular speed. Cycle rate = rotations per second. Larger coils increase the voltage without increasing speed.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:induction-island:v1"
  },
  {
    "id": "ohm-orchard",
    "name": "Ohm Orchard",
    "tagline": "Balance two branches on a safe virtual circuit.",
    "description": "Set two resistors and battery voltage; watch current split between two parallel branches. Match branch current and total current.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ohm-orchard/",
    "siteUrl": "https://littlejoyarcade.site/games/ohm-orchard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ohm-orchard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eff28a",
      "to": "#35634b",
      "emoji": "⚡"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Branch current = voltage / resistance. The battery supplies the sum of both currents. Current is shown in milliamps for this virtual low-voltage model.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:ohm-orchard:v1"
  },
  {
    "id": "cantilever-cottage",
    "name": "Cantilever Cottage",
    "tagline": "Build a tiny shelf that will not droop.",
    "description": "Choose shelf length, beam stiffness and the load on its tip. Watch the beam bend in an ideal cantilever test.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cantilever-cottage/",
    "siteUrl": "https://littlejoyarcade.site/games/cantilever-cottage/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cantilever-cottage",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eec39a",
      "to": "#806750",
      "emoji": "🏗️"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Deflection scales with load × length³ / stiffness. Root bending moment scales with load × length. The challenge is to match both, not merely make the stiffest shelf.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:cantilever-cottage:v1"
  },
  {
    "id": "spring-nest",
    "name": "Spring Nest",
    "tagline": "Arrange two springs for a delicate package.",
    "description": "Choose two spring constants and whether they connect end-to-end or side by side. Press the same weight down and see the compression.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/spring-nest/",
    "siteUrl": "https://littlejoyarcade.site/games/spring-nest/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/spring-nest",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f4c4a7",
      "to": "#596b6f",
      "emoji": "🪺"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Series springs have reciprocal combined stiffness; parallel stiffness is their sum. Compression is force divided by combined stiffness.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:spring-nest:v1"
  },
  {
    "id": "flywheel-foundry",
    "name": "Flywheel Foundry",
    "tagline": "Store the specified energy in a turning disk.",
    "description": "Choose flywheel mass, radius and rotation rate. Run a visual energy-storage trial and match both stored energy and angular momentum.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/flywheel-foundry/",
    "siteUrl": "https://littlejoyarcade.site/games/flywheel-foundry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/flywheel-foundry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#edba8e",
      "to": "#5d536c",
      "emoji": "🛞"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "For a solid disk, inertia = mass × radius² / 2. Energy = inertia × angular speed² / 2. Momentum = inertia × angular speed.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:flywheel-foundry:v1"
  },
  {
    "id": "buoyancy-barge",
    "name": "Buoyancy Barge",
    "tagline": "Load a floating rectangular barge.",
    "description": "Choose deck size and parcel mass, then place the barge in liquids of different density. Match both draft depth and freeboard.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/buoyancy-barge/",
    "siteUrl": "https://littlejoyarcade.site/games/buoyancy-barge/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/buoyancy-barge",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a7dff4",
      "to": "#416991",
      "emoji": "⛵"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Floating displaced mass equals total mass. For this rectangular model, draft = total mass / (fluid density × length × width). Hull depth is 0.5 m.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:buoyancy-barge:v1"
  },
  {
    "id": "venturi-village",
    "name": "Venturi Village",
    "tagline": "Design the throat of a water channel.",
    "description": "Adjust inlet width, throat width and inlet speed. Run an ideal incompressible flow trial and observe the change in speed and pressure at the narrow section.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/venturi-village/",
    "siteUrl": "https://littlejoyarcade.site/games/venturi-village/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/venturi-village",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9de3d4",
      "to": "#346c8b",
      "emoji": "🌊"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Continuity gives throat speed = inlet speed × area ratio. Bernoulli gives pressure drop = ½ density × (throat speed² − inlet speed²). Water density is 1,000 kg/m³.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:venturi-village:v1"
  },
  {
    "id": "mixing-marsh",
    "name": "Mixing Marsh",
    "tagline": "Make an exact water sample by mixing two jars.",
    "description": "Choose both water volumes and the warm-water temperature. Stir the virtual jars and match final volume and temperature, assuming no heat loss.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mixing-marsh/",
    "siteUrl": "https://littlejoyarcade.site/games/mixing-marsh/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mixing-marsh",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f9cda0",
      "to": "#4e85aa",
      "emoji": "🫙"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Equal-density water has weighted-average temperature. Add both volumes and weight each temperature by its own volume. Cold jar stays at 12°C.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:mixing-marsh:v1"
  },
  {
    "id": "shadow-sundial",
    "name": "Shadow Sundial",
    "tagline": "Set a sundial mast in a little courtyard.",
    "description": "Choose a mast height and sun elevation, then watch its shadow travel across paving. Match shadow length and sun-ray angle on a projection card.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/shadow-sundial/",
    "siteUrl": "https://littlejoyarcade.site/games/shadow-sundial/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/shadow-sundial",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffe39d",
      "to": "#6a7555",
      "emoji": "☀️"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Horizontal shadow length = mast height / tangent(sun elevation). The shadow bearing is opposite the sun bearing.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:shadow-sundial:v1"
  },
  {
    "id": "diffraction-dock",
    "name": "Diffraction Dock",
    "tagline": "Space stripes on an optical screen.",
    "description": "Set a virtual wavelength, grating line spacing and screen distance. Observe a first-order light pattern on a distant screen. Match its angle and stripe spacing.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/diffraction-dock/",
    "siteUrl": "https://littlejoyarcade.site/games/diffraction-dock/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/diffraction-dock",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bcaffc",
      "to": "#4e497a",
      "emoji": "🔭"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "A grating gives sin(angle) = wavelength / line spacing. The first stripe appears at distance × tangent(angle). Wavelengths are in nanometres, grating spacing in micrometres.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:diffraction-dock:v1"
  },
  {
    "id": "belt-drive-barn",
    "name": "Belt Drive Barn",
    "tagline": "Set two pulleys for a millstone.",
    "description": "Connect driver and driven pulleys with a belt. Choose diameters and input speed, then compare output rotation and ideal torque multiplication.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/belt-drive-barn/",
    "siteUrl": "https://littlejoyarcade.site/games/belt-drive-barn/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/belt-drive-barn",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7bc93",
      "to": "#5b6868",
      "emoji": "⚙️"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Belt speed is equal on both pulleys. Output rpm = input rpm × driver diameter / driven diameter. Torque multiplication is the inverse speed ratio.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:belt-drive-barn:v1"
  },
  {
    "id": "wheel-track-workshop",
    "name": "Wheel Track Workshop",
    "tagline": "Choose a wheelbase for a tight test turn.",
    "description": "Set the wheelbase, steering angle and speed of a little four-wheel trolley. Run an ideal bicycle-model turning trial and match its radius and turn rate.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wheel-track-workshop/",
    "siteUrl": "https://littlejoyarcade.site/games/wheel-track-workshop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wheel-track-workshop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a9d8f1",
      "to": "#5d6874",
      "emoji": "🚲"
    },
    "highlights": [
      "Animated virtual lab with two measured targets",
      "Three distinct experiments and unlimited retries",
      "Optional sound and particles; local progress"
    ],
    "howToPlay": [
      "Turning radius = wheelbase / tangent(steering angle). Angular turn rate = speed / radius. This is a low-speed visual model, not driving instruction.",
      "Use the plus or minus buttons to change the physical setup. Tap Run test and compare your measured readings against the targets.",
      "Pass both tolerances, then proceed to the next lab."
    ],
    "levels": "3 engineering experiments",
    "saveKey": "lja:wheel-track-workshop:v1"
  },
  {
    "id": "pearl-dot-latin",
    "name": "Pearl Dot Latin",
    "tagline": "Read white and black pearl clues.",
    "description": "Tap a tile to cycle 1–4 (then blank). Every row and column uses 1–4 once. A white pearl ○ means consecutive digits; a black pearl ● means one digit is double the other. Arrows point to the neighbor. Unmarked edges are unrestricted.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pearl-dot-latin/",
    "siteUrl": "https://littlejoyarcade.site/games/pearl-dot-latin/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pearl-dot-latin",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#86dfc4",
      "to": "#14383d",
      "emoji": "🫧"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a tile to cycle 1–4 (then blank). Every row and column uses 1–4 once. A white pearl ○ means consecutive digits; a black pearl ● means one digit is double the other. Arrows point to the neighbor. Unmarked edges are unrestricted.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:pearl-dot-latin:v1"
  },
  {
    "id": "roman-sum-latin",
    "name": "Roman Sum Latin",
    "tagline": "Balance neighboring digits along Roman marks.",
    "description": "Tap each tile to cycle digits 1–4, then blank. Each row and column uses every digit exactly once. V arrows mean the pair sums to 5; VII arrows mean the pair sums to 7. Unmarked edges are free.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/roman-sum-latin/",
    "siteUrl": "https://littlejoyarcade.site/games/roman-sum-latin/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/roman-sum-latin",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f5ae8f",
      "to": "#482e3c",
      "emoji": "Ⅴ"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap each tile to cycle digits 1–4, then blank. Each row and column uses every digit exactly once. V arrows mean the pair sums to 5; VII arrows mean the pair sums to 7. Unmarked edges are free.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:roman-sum-latin:v1"
  },
  {
    "id": "ribbon-ranks",
    "name": "Ribbon Ranks",
    "tagline": "Make every ribbon an unbroken sequence.",
    "description": "Tap tiles to cycle 1–4. Each row and column contains all four digits. Every colored ribbon contains distinct consecutive digits in any order; a one-square ribbon has no extra restriction.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ribbon-ranks/",
    "siteUrl": "https://littlejoyarcade.site/games/ribbon-ranks/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ribbon-ranks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#baa3fc",
      "to": "#302a56",
      "emoji": "🎗️"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap tiles to cycle 1–4. Each row and column contains all four digits. Every colored ribbon contains distinct consecutive digits in any order; a one-square ribbon has no extra restriction.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:ribbon-ranks:v1"
  },
  {
    "id": "weighted-weave",
    "name": "Weighted Weave",
    "tagline": "Match weighted row and column totals.",
    "description": "A dark square adds its column number to its row total, and its row number to its column total. Rows and columns are numbered 1–4. Tap squares to match every target total; ordinary cell counts are not enough.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/weighted-weave/",
    "siteUrl": "https://littlejoyarcade.site/games/weighted-weave/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/weighted-weave",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a5dba4",
      "to": "#263e34",
      "emoji": "🧮"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "A dark square adds its column number to its row total, and its row number to its column total. Rows and columns are numbered 1–4. Tap squares to match every target total; ordinary cell counts are not enough.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:weighted-weave:v1"
  },
  {
    "id": "crystal-cavern",
    "name": "Crystal Cavern",
    "tagline": "Carve a connected illuminated cave.",
    "description": "Numbered squares stay clear and count all clear squares visible in four straight directions, including themselves. Clear squares must form one connected cave. Every dark rock cluster must reach an outer edge (no isolated rock inside).",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/crystal-cavern/",
    "siteUrl": "https://littlejoyarcade.site/games/crystal-cavern/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/crystal-cavern",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e5b9ed",
      "to": "#432c56",
      "emoji": "💎"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Numbered squares stay clear and count all clear squares visible in four straight directions, including themselves. Clear squares must form one connected cave. Every dark rock cluster must reach an outer edge (no isolated rock inside).",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:crystal-cavern:v1"
  },
  {
    "id": "diagonal-archipelago",
    "name": "Diagonal Archipelago",
    "tagline": "Build islands that touch only at corners.",
    "description": "Dark islands cannot touch by a side; they connect only diagonally. Each numbered cell must be shaded and belong to a diagonal island of exactly its printed size. Every island holds exactly one number. No 2×2 group of clear water is allowed.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/diagonal-archipelago/",
    "siteUrl": "https://littlejoyarcade.site/games/diagonal-archipelago/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/diagonal-archipelago",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7fcaee",
      "to": "#213748",
      "emoji": "🏝️"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Dark islands cannot touch by a side; they connect only diagonally. Each numbered cell must be shaded and belong to a diagonal island of exactly its printed size. Every island holds exactly one number. No 2×2 group of clear water is allowed.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:diagonal-archipelago:v1"
  },
  {
    "id": "room-island-gardens",
    "name": "Room Island Gardens",
    "tagline": "Grow one island inside each colored room.",
    "description": "Every colored room contains exactly the indicated number of dark cells. Its dark cells must form one side-connected island (zero means empty). Dark cells from different rooms must not touch by a side.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/room-island-gardens/",
    "siteUrl": "https://littlejoyarcade.site/games/room-island-gardens/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/room-island-gardens",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7c87d",
      "to": "#3f352c",
      "emoji": "🌿"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Every colored room contains exactly the indicated number of dark cells. Its dark cells must form one side-connected island (zero means empty). Dark cells from different rooms must not touch by a side.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:room-island-gardens:v1"
  },
  {
    "id": "polar-domino-tray",
    "name": "Polar Domino Tray",
    "tagline": "Match positive and negative magnet totals.",
    "description": "Tap either half of each colored domino to cycle neutral → +/− → −/+ → neutral. Equal poles cannot touch by a side. Each margin gives the target number of plus and minus poles.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/polar-domino-tray/",
    "siteUrl": "https://littlejoyarcade.site/games/polar-domino-tray/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/polar-domino-tray",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#86dfc4",
      "to": "#14383d",
      "emoji": "🧲"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap either half of each colored domino to cycle neutral → +/− → −/+ → neutral. Equal poles cannot touch by a side. Each margin gives the target number of plus and minus poles.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:polar-domino-tray:v1"
  },
  {
    "id": "tetra-patch",
    "name": "Tetra Patch",
    "tagline": "Paint a connected chain of tetrominoes.",
    "description": "Shade exactly four squares in every colored room. Each group is a connected tetromino, not a 2×2 square. All shaded tiles form one connected shape. Adjacent rooms cannot use the same tetromino shape, even if rotated or reflected.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/tetra-patch/",
    "siteUrl": "https://littlejoyarcade.site/games/tetra-patch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tetra-patch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f5ae8f",
      "to": "#482e3c",
      "emoji": "🟪"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Shade exactly four squares in every colored room. Each group is a connected tetromino, not a 2×2 square. All shaded tiles form one connected shape. Adjacent rooms cannot use the same tetromino shape, even if rotated or reflected.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:tetra-patch:v1"
  },
  {
    "id": "number-garden-beds",
    "name": "Number Garden Beds",
    "tagline": "Grow numbered areas of exactly their digit.",
    "description": "Tap a square to cycle 1–5 (and blank). Side-connected squares of equal digits must form groups whose sizes equal that digit. The outlined clue squares are fixed. Separate groups of the same number may not meet by a side.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/number-garden-beds/",
    "siteUrl": "https://littlejoyarcade.site/games/number-garden-beds/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/number-garden-beds",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#baa3fc",
      "to": "#302a56",
      "emoji": "🌱"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a square to cycle 1–5 (and blank). Side-connected squares of equal digits must form groups whose sizes equal that digit. The outlined clue squares are fixed. Separate groups of the same number may not meet by a side.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:number-garden-beds:v1"
  },
  {
    "id": "cloud-bank-mosaic",
    "name": "Cloud Bank Mosaic",
    "tagline": "Find rectangular clouds behind the count clues.",
    "description": "Shade rectangles at least two cells wide and two cells tall. Clouds cannot touch each other even at corners. The margin numbers give dark-cell totals for each row and column.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cloud-bank-mosaic/",
    "siteUrl": "https://littlejoyarcade.site/games/cloud-bank-mosaic/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cloud-bank-mosaic",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a5dba4",
      "to": "#263e34",
      "emoji": "☁️"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Shade rectangles at least two cells wide and two cells tall. Clouds cannot touch each other even at corners. The margin numbers give dark-cell totals for each row and column.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:cloud-bank-mosaic:v1"
  },
  {
    "id": "reed-bar-rooms",
    "name": "Reed Bar Rooms",
    "tagline": "Separate clear rectangular rooms with straight reeds.",
    "description": "Dark squares form straight horizontal or vertical bars. Each side-connected clear region must be a rectangle, contain exactly one printed number, and have that many cells. Numbers cannot be shaded.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/reed-bar-rooms/",
    "siteUrl": "https://littlejoyarcade.site/games/reed-bar-rooms/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/reed-bar-rooms",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e5b9ed",
      "to": "#432c56",
      "emoji": "🍃"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Dark squares form straight horizontal or vertical bars. Each side-connected clear region must be a rectangle, contain exactly one printed number, and have that many cells. Numbers cannot be shaded.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:reed-bar-rooms:v1"
  },
  {
    "id": "context-corners",
    "name": "Context Corners",
    "tagline": "Read the same clue two different ways.",
    "description": "A number on a clear cell counts dark neighbors sharing a side. A number on a dark cell counts dark diagonal neighbors instead. Dark cells may never share a side. You may shade numbered cells as well as blank cells.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/context-corners/",
    "siteUrl": "https://littlejoyarcade.site/games/context-corners/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/context-corners",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7fcaee",
      "to": "#213748",
      "emoji": "◈"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "A number on a clear cell counts dark neighbors sharing a side. A number on a dark cell counts dark diagonal neighbors instead. Dark cells may never share a side. You may shade numbered cells as well as blank cells.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:context-corners:v1"
  },
  {
    "id": "honest-signposts",
    "name": "Honest Signposts",
    "tagline": "Shade unreliable signposts to leave truthful rays.",
    "description": "An unshaded signpost tells how many shaded cells lie in its arrow direction all the way to the edge. Shaded signposts may lie. No dark squares share a side, and all clear cells stay side-connected.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/honest-signposts/",
    "siteUrl": "https://littlejoyarcade.site/games/honest-signposts/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/honest-signposts",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7c87d",
      "to": "#3f352c",
      "emoji": "🪧"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "An unshaded signpost tells how many shaded cells lie in its arrow direction all the way to the edge. Shaded signposts may lie. No dark squares share a side, and all clear cells stay side-connected.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:honest-signposts:v1"
  },
  {
    "id": "chocolate-room-box",
    "name": "Chocolate Room Box",
    "tagline": "Fit rectangular chocolates around room totals.",
    "description": "Shade squares so each colored room contains the given total. Every side-connected dark shape must be a full rectangle (a single square or a straight bar is allowed). Rectangles can cross colored room boundaries.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/chocolate-room-box/",
    "siteUrl": "https://littlejoyarcade.site/games/chocolate-room-box/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/chocolate-room-box",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#86dfc4",
      "to": "#14383d",
      "emoji": "🍫"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Shade squares so each colored room contains the given total. Every side-connected dark shape must be a full rectangle (a single square or a straight bar is allowed). Rectangles can cross colored room boundaries.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:chocolate-room-box:v1"
  },
  {
    "id": "slant-constellations",
    "name": "Slant Constellations",
    "tagline": "Draw diagonals without closing any loop.",
    "description": "Tap each square to cycle backslash, slash, empty. A small number at each grid vertex counts lines touching it. Match every number, fill all squares, and never form a closed loop of connected diagonals.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/slant-constellations/",
    "siteUrl": "https://littlejoyarcade.site/games/slant-constellations/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/slant-constellations",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f5ae8f",
      "to": "#482e3c",
      "emoji": "✴️"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap each square to cycle backslash, slash, empty. A small number at each grid vertex counts lines touching it. Match every number, fill all squares, and never form a closed loop of connected diagonals.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:slant-constellations:v1"
  },
  {
    "id": "four-wind-plazas",
    "name": "Four Wind Plazas",
    "tagline": "Extend four straight rays from each plaza.",
    "description": "Tap a numbered plaza then tap the farthest square of a straight ray from it. Rays cannot cross or pass another plaza. Tap an occupied square to remove that ray. Cover every blank tile, giving every plaza exactly its printed number of cells.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/four-wind-plazas/",
    "siteUrl": "https://littlejoyarcade.site/games/four-wind-plazas/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/four-wind-plazas",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#baa3fc",
      "to": "#302a56",
      "emoji": "🧭"
    },
    "highlights": [
      "Four tested solvable boards; any valid solution is accepted",
      "Touch and keyboard, undo and local progress",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a numbered plaza then tap the farthest square of a straight ray from it. Rays cannot cross or pass another plaza. Tap an occupied square to remove that ray. Cover every blank tile, giving every plaza exactly its printed number of cells.",
      "Choose any level, undo or restart freely. The rules menu explains all constraints."
    ],
    "levels": "4 puzzles",
    "saveKey": "lja:four-wind-plazas:v1"
  },
  {
    "id": "willow-breakthrough",
    "name": "Willow Breakthrough",
    "tagline": "Race your white stones to the far shore.",
    "description": "Move one stone forward or diagonally forward to an empty square. Diagonal moves may also capture. Reach the far row or take every rival stone to win.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/willow-breakthrough/",
    "siteUrl": "https://littlejoyarcade.site/games/willow-breakthrough/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/willow-breakthrough",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#537a52",
      "to": "#152a28",
      "emoji": "🌿"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Move one stone forward or diagonally forward to an empty square. Diagonal moves may also capture. Reach the far row or take every rival stone to win.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:willow-breakthrough:v1"
  },
  {
    "id": "constellation-lines",
    "name": "Constellation Lines",
    "tagline": "Link every star into one connected constellation.",
    "description": "Move along a straight line exactly as far as the number of pieces on the entire line. Jump friendly pieces, never enemy pieces; land on empty squares or capture the enemy. Connect your own pieces in one group, including diagonal contact.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/constellation-lines/",
    "siteUrl": "https://littlejoyarcade.site/games/constellation-lines/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/constellation-lines",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#665797",
      "to": "#171b41",
      "emoji": "✨"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Move along a straight line exactly as far as the number of pieces on the entire line. Jump friendly pieces, never enemy pieces; land on empty squares or capture the enemy. Connect your own pieces in one group, including diagonal contact.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:constellation-lines:v1"
  },
  {
    "id": "lava-konane",
    "name": "Lava Konane",
    "tagline": "Leap over an opposing stone on a lava-rock board.",
    "description": "Mini single-jump konane: choose one stone, jump an adjacent enemy horizontally or vertically into a vacant landing square, and remove that enemy. A player with no jump loses.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lava-konane/",
    "siteUrl": "https://littlejoyarcade.site/games/lava-konane/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lava-konane",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b16039",
      "to": "#331c20",
      "emoji": "🌋"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Mini single-jump konane: choose one stone, jump an adjacent enemy horizontally or vertically into a vacant landing square, and remove that enemy. A player with no jump loses.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:lava-konane:v1"
  },
  {
    "id": "ivy-amazons",
    "name": "Ivy Amazons",
    "tagline": "Close pathways with ivy, not arrows.",
    "description": "Slide your queen any distance in a straight line, then choose another straight-line empty square to plant an impassable ivy marker. Both actions make one turn. Trap the other queen to win.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ivy-amazons/",
    "siteUrl": "https://littlejoyarcade.site/games/ivy-amazons/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ivy-amazons",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#49785b",
      "to": "#1d302b",
      "emoji": "🏹"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Slide your queen any distance in a straight line, then choose another straight-line empty square to plant an impassable ivy marker. Both actions make one turn. Trap the other queen to win.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:ivy-amazons:v1"
  },
  {
    "id": "island-isolation",
    "name": "Island Isolation",
    "tagline": "Hop between islands and sink one behind you.",
    "description": "Step your explorer to an adjacent unoccupied square (diagonals allowed). Then sink any unoccupied square. Traps are permanent. You win if the other explorer has no move.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/island-isolation/",
    "siteUrl": "https://littlejoyarcade.site/games/island-isolation/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/island-isolation",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#357e8f",
      "to": "#112c42",
      "emoji": "🏝️"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Step your explorer to an adjacent unoccupied square (diagonals allowed). Then sink any unoccupied square. Traps are permanent. You win if the other explorer has no move.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:island-isolation:v1"
  },
  {
    "id": "moss-ataxx",
    "name": "Moss Ataxx",
    "tagline": "Spread little moss colonies across the clearing.",
    "description": "Move to a vacant square one or two steps away in any direction (including diagonals). A one-step move clones your colony; a two-step move jumps. Adjacent opposing colonies become yours. Most colonies wins when the board fills or neither side can move.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/moss-ataxx/",
    "siteUrl": "https://littlejoyarcade.site/games/moss-ataxx/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moss-ataxx",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#6b8553",
      "to": "#23392a",
      "emoji": "🍃"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Move to a vacant square one or two steps away in any direction (including diagonals). A one-step move clones your colony; a two-step move jumps. Adjacent opposing colonies become yours. Most colonies wins when the board fills or neither side can move.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:moss-ataxx:v1"
  },
  {
    "id": "garden-wallrace",
    "name": "Garden Wallrace",
    "tagline": "Cross the garden first while arranging hedges.",
    "description": "Move your gardener one empty neighboring square up/down/left/right, or place one hedge between adjacent squares. Hedges block both players and may never cut off all paths to the goal. Reach the opposite edge first. Each gardener has three hedges.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/garden-wallrace/",
    "siteUrl": "https://littlejoyarcade.site/games/garden-wallrace/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/garden-wallrace",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7b8d54",
      "to": "#29332b",
      "emoji": "🪴"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Move your gardener one empty neighboring square up/down/left/right, or place one hedge between adjacent squares. Hedges block both players and may never cut off all paths to the goal. Reach the opposite edge first. Each gardener has three hedges.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:garden-wallrace:v1"
  },
  {
    "id": "four-suns-teeko",
    "name": "Four Suns Teeko",
    "tagline": "Make a line or a small sun-square.",
    "description": "Take turns placing four pieces each. Then slide one piece one step in any direction. A straight line of four or a 2×2 square of your pieces wins.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/four-suns-teeko/",
    "siteUrl": "https://littlejoyarcade.site/games/four-suns-teeko/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/four-suns-teeko",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b0893f",
      "to": "#45324a",
      "emoji": "☀️"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Take turns placing four pieces each. Then slide one piece one step in any direction. A straight line of four or a 2×2 square of your pieces wins.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:four-suns-teeko:v1"
  },
  {
    "id": "fern-mu-torere",
    "name": "Fern Mu Torere",
    "tagline": "Slide around an eight-pointed fern star.",
    "description": "Inspired by the Māori game mū tōrere: four stones each occupy the eight outer points. Move along the outer ring into an empty neighbor, or into the center only from a point next to an enemy. The center can exit to the vacant outer point. Block the rival completely.",
    "categories": [
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fern-mu-torere/",
    "siteUrl": "https://littlejoyarcade.site/games/fern-mu-torere/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fern-mu-torere",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#477878",
      "to": "#203b36",
      "emoji": "🌿"
    },
    "highlights": [
      "Solo opponent or local two-player match",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Inspired by the Māori game mū tōrere: four stones each occupy the eight outer points. Move along the outer ring into an empty neighbor, or into the center only from a point next to an enemy. The center can exit to the vacant outer point. Block the rival completely.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "Replayable full matches",
    "saveKey": "lja:fern-mu-torere:v1"
  },
  {
    "id": "acorn-aces-up",
    "name": "Acorn Aces Up",
    "tagline": "Clear every card except the four aces.",
    "description": "Compact Aces Up uses 24 cards ranked A (high), 6 through 2. Deal four cards, one to each pile. Discard an exposed card if a higher card of its suit is exposed elsewhere. Move any exposed card to an empty pile. Leave just four aces.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/acorn-aces-up/",
    "siteUrl": "https://littlejoyarcade.site/games/acorn-aces-up/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acorn-aces-up",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#97683f",
      "to": "#382b27",
      "emoji": "🌰"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Compact Aces Up uses 24 cards ranked A (high), 6 through 2. Deal four cards, one to each pile. Discard an exposed card if a higher card of its suit is exposed elsewhere. Move any exposed card to an empty pile. Leave just four aces.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:acorn-aces-up:v1"
  },
  {
    "id": "clockwork-calculation",
    "name": "Clockwork Calculation",
    "tagline": "Build four foundations with different step patterns.",
    "description": "Mini Calculation uses ranks A–7. Foundations begin A,2,3,4 and advance by 1,2,3,4 respectively, wrapping after 7. Send the next stock card straight to its foundation or park it in one of four waste piles. Only exposed waste cards can go to a foundation.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/clockwork-calculation/",
    "siteUrl": "https://littlejoyarcade.site/games/clockwork-calculation/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clockwork-calculation",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8f7358",
      "to": "#352d38",
      "emoji": "🧮"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Mini Calculation uses ranks A–7. Foundations begin A,2,3,4 and advance by 1,2,3,4 respectively, wrapping after 7. Send the next stock card straight to its foundation or park it in one of four waste piles. Only exposed waste cards can go to a foundation.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:clockwork-calculation:v1"
  },
  {
    "id": "silver-spiderette",
    "name": "Silver Spiderette",
    "tagline": "Join descending webs into complete suits.",
    "description": "Compact single-suit Spiderette uses two sets of A–6. Slide any descending tail to a card one rank higher or to an empty column. A complete 6-to-A sequence is swept away automatically. Clear both sequences.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/silver-spiderette/",
    "siteUrl": "https://littlejoyarcade.site/games/silver-spiderette/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/silver-spiderette",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#687782",
      "to": "#223447",
      "emoji": "🕸️"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Compact single-suit Spiderette uses two sets of A–6. Slide any descending tail to a card one rank higher or to an empty column. A complete 6-to-A sequence is swept away automatically. Clear both sequences.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:silver-spiderette:v1"
  },
  {
    "id": "desert-scorpion-cards",
    "name": "Desert Scorpion Cards",
    "tagline": "Unwind tangled suits into descending rows.",
    "description": "Mini Scorpion uses two suits A–6. Select any card and move its entire tail (even a mixed tail). Match the same suit one rank lower onto the exposed destination. Only a 6 may fill an empty column. Sweep a full suited 6-to-A sequence.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/desert-scorpion-cards/",
    "siteUrl": "https://littlejoyarcade.site/games/desert-scorpion-cards/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/desert-scorpion-cards",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a77951",
      "to": "#453129",
      "emoji": "🦂"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Mini Scorpion uses two suits A–6. Select any card and move its entire tail (even a mixed tail). Match the same suit one rank lower onto the exposed destination. Only a 6 may fill an empty column. Sweep a full suited 6-to-A sequence.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:desert-scorpion-cards:v1"
  },
  {
    "id": "ribbon-gaps",
    "name": "Ribbon Gaps",
    "tagline": "Slide each suit into its correct ascending ribbon.",
    "description": "Arrange the four rows into suits, each 2–6 with an empty space at the end. A gap at the start accepts any 2. Any other gap accepts only the next rank of the suit immediately to its left. Tap a card, then a permitted gap.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ribbon-gaps/",
    "siteUrl": "https://littlejoyarcade.site/games/ribbon-gaps/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ribbon-gaps",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#906b8c",
      "to": "#332b47",
      "emoji": "🎗️"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Arrange the four rows into suits, each 2–6 with an empty space at the end. A gap at the start accepts any 2. Any other gap accepts only the next rank of the suit immediately to its left. Tap a card, then a permitted gap.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:ribbon-gaps:v1"
  },
  {
    "id": "orchard-canfield",
    "name": "Orchard Canfield",
    "tagline": "Build suited foundations from the seeded rank.",
    "description": "Compact Canfield: four A–6 foundations start from rank 3, continue ascending and wrap after 6. Columns accept the opposite color one lower (A wraps below 6). You may draw from stock or play the exposed reserve card. Move one card at a time to complete all foundations.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/orchard-canfield/",
    "siteUrl": "https://littlejoyarcade.site/games/orchard-canfield/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchard-canfield",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a07f35",
      "to": "#334f42",
      "emoji": "🍐"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Compact Canfield: four A–6 foundations start from rank 3, continue ascending and wrap after 6. Columns accept the opposite color one lower (A wraps below 6). You may draw from stock or play the exposed reserve card. Move one card at a time to complete all foundations.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:orchard-canfield:v1"
  },
  {
    "id": "cedar-forty-thieves",
    "name": "Cedar Forty Thieves",
    "tagline": "Sort a compact stock into four suited foundations.",
    "description": "Mini Forty Thieves uses eight columns and ranks A–6. Move one exposed card to a same-suit card one rank higher or an empty column. Build each foundation from its ace upward. Draw one stock card into the waste as needed.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cedar-forty-thieves/",
    "siteUrl": "https://littlejoyarcade.site/games/cedar-forty-thieves/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cedar-forty-thieves",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#73604a",
      "to": "#2e3a32",
      "emoji": "🏺"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Mini Forty Thieves uses eight columns and ranks A–6. Move one exposed card to a same-suit card one rank higher or an empty column. Build each foundation from its ace upward. Draw one stock card into the waste as needed.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:cedar-forty-thieves:v1"
  },
  {
    "id": "castle-courtyard",
    "name": "Castle Courtyard",
    "tagline": "Free the courtyard cards without a stock pile.",
    "description": "Mini Beleaguered Castle uses four aces already on foundations and twenty remaining cards in eight columns. Move only the exposed card, one at a time, onto a card one rank higher regardless of suit, or an empty space. Build the four foundations by suit from ace to 6.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/castle-courtyard/",
    "siteUrl": "https://littlejoyarcade.site/games/castle-courtyard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/castle-courtyard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7792a5",
      "to": "#293849",
      "emoji": "🏰"
    },
    "highlights": [
      "Solvable compact solitaire deal",
      "Optional sound and particles",
      "Local progress saves"
    ],
    "howToPlay": [
      "Mini Beleaguered Castle uses four aces already on foundations and twenty remaining cards in eight columns. Move only the exposed card, one at a time, onto a card one rank higher regardless of suit, or an empty space. Build the four foundations by suit from ace to 6.",
      "Select a legal piece or card, then its destination.",
      "Use Undo or Replay to continue practicing."
    ],
    "levels": "One compact challenge deal",
    "saveKey": "lja:castle-courtyard:v1"
  },
  {
    "id": "dandelion-laundry",
    "name": "Dandelion Laundry",
    "tagline": "Restore both garments without shrinking them.",
    "description": "Select one garment. Gentle wash removes one stain and never damages fabric. Warm removes two, but delicate fabrics cannot tolerate it. Soak removes three stains from cotton, but consumes two water units. You have enough water to restore both.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dandelion-laundry/",
    "siteUrl": "https://littlejoyarcade.site/games/dandelion-laundry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dandelion-laundry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#9ed7df",
      "to": "#324d59",
      "emoji": "🫧"
    },
    "highlights": [
      "Restore both garments without shrinking them.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Select one garment. Gentle wash removes one stain and never damages fabric. Warm removes two, but delicate fabrics cannot tolerate it. Soak removes three stains from cotton, but consumes two water units. You have enough water to restore both.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:dandelion-laundry:v1"
  },
  {
    "id": "silverleaf-darkroom",
    "name": "Silverleaf Darkroom",
    "tagline": "Make a balanced photo proof.",
    "description": "The negative has a target exposure and contrast. Light adds one exposure, Double adds two. Developer raises contrast by one. You can test a print using one sheet; testing resets exposure and development if it misses. Aim at both targets. Three sheets are available.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/silverleaf-darkroom/",
    "siteUrl": "https://littlejoyarcade.site/games/silverleaf-darkroom/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/silverleaf-darkroom",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c1dfb2",
      "to": "#423a4b",
      "emoji": "📷"
    },
    "highlights": [
      "Make a balanced photo proof.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "The negative has a target exposure and contrast. Light adds one exposure, Double adds two. Developer raises contrast by one. You can test a print using one sheet; testing resets exposure and development if it misses. Aim at both targets. Three sheets are available.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:silverleaf-darkroom:v1"
  },
  {
    "id": "amber-apiary",
    "name": "Amber Apiary",
    "tagline": "Harvest enough honey without disturbing the brood.",
    "description": "Inspect three honey frames. A frame must contain at least two honey units after harvesting. Extract one unit at a time; calm the hive with a rest after every two extractions. Supply the requested honey and preserve all reserves.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/amber-apiary/",
    "siteUrl": "https://littlejoyarcade.site/games/amber-apiary/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/amber-apiary",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f7c777",
      "to": "#564629",
      "emoji": "🍯"
    },
    "highlights": [
      "Harvest enough honey without disturbing the brood.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Inspect three honey frames. A frame must contain at least two honey units after harvesting. Extract one unit at a time; calm the hive with a rest after every two extractions. Supply the requested honey and preserve all reserves.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:amber-apiary:v1"
  },
  {
    "id": "celadon-kiln",
    "name": "Celadon Kiln",
    "tagline": "Fire one glazed cup without cracking it.",
    "description": "Bring the kiln to the marked temperature. Gentle heat raises 1, strong heat raises 2. Holding at the mark cures one layer; cure every layer before cooling. Open the door only at zero. A fast cooling step is safe below half the firing temperature.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/celadon-kiln/",
    "siteUrl": "https://littlejoyarcade.site/games/celadon-kiln/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/celadon-kiln",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b4e2c5",
      "to": "#3b5363",
      "emoji": "🏺"
    },
    "highlights": [
      "Fire one glazed cup without cracking it.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Bring the kiln to the marked temperature. Gentle heat raises 1, strong heat raises 2. Holding at the mark cures one layer; cure every layer before cooling. Open the door only at zero. A fast cooling step is safe below half the firing temperature.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:celadon-kiln:v1"
  },
  {
    "id": "fernpress-studio",
    "name": "Fernpress Studio",
    "tagline": "Preserve two leaves without bruising.",
    "description": "Each press day removes one moisture from each leaf if its blotter is fresh. Blotters become saturated after two days. Replace them before pressing again. Heavy press dries twice as fast, but bruises the delicate fern. Four blotter sets are available.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fernpress-studio/",
    "siteUrl": "https://littlejoyarcade.site/games/fernpress-studio/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fernpress-studio",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b9d593",
      "to": "#42584b",
      "emoji": "🌿"
    },
    "highlights": [
      "Preserve two leaves without bruising.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Each press day removes one moisture from each leaf if its blotter is fresh. Blotters become saturated after two days. Replace them before pressing again. Heavy press dries twice as fast, but bruises the delicate fern. Four blotter sets are available.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:fernpress-studio:v1"
  },
  {
    "id": "willow-repair-shop",
    "name": "Willow Repair Shop",
    "tagline": "Diagnose and repair three woodland tools.",
    "description": "Inspect the current item before choosing a repair. Tighten loose hinges, oil dry wheels, and replace broken clips. Test after repairing. You have one spare clip and two oil drops. A wrong repair costs the service; complete all three.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/willow-repair-shop/",
    "siteUrl": "https://littlejoyarcade.site/games/willow-repair-shop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/willow-repair-shop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e8b98a",
      "to": "#4a4758",
      "emoji": "🛠️"
    },
    "highlights": [
      "Diagnose and repair three woodland tools.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Inspect the current item before choosing a repair. Tighten loose hinges, oil dry wheels, and replace broken clips. Test after repairing. You have one spare clip and two oil drops. A wrong repair costs the service; complete all three.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:willow-repair-shop:v1"
  },
  {
    "id": "clover-creamery",
    "name": "Clover Creamery",
    "tagline": "Prepare a virtual cheese wheel to order.",
    "description": "This is a fictional factory simulation. Each batch starts warm and liquid. Stir to make the mix even, culture until the firmness mark, and strain until whey reaches the target. Culturing before stirring or straining before firm curds spoils the batch. Finish at both marks.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/clover-creamery/",
    "siteUrl": "https://littlejoyarcade.site/games/clover-creamery/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clover-creamery",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f7d79a",
      "to": "#695343",
      "emoji": "🧀"
    },
    "highlights": [
      "Prepare a virtual cheese wheel to order.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "This is a fictional factory simulation. Each batch starts warm and liquid. Stir to make the mix even, culture until the firmness mark, and strain until whey reaches the target. Culturing before stirring or straining before firm curds spoils the batch. Finish at both marks.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:clover-creamery:v1"
  },
  {
    "id": "letterpress-lane",
    "name": "Letterpress Lane",
    "tagline": "Align the press and print a crisp greeting.",
    "description": "Center the plate using horizontal and vertical adjustment. The crosshair must read 0,0. Add ink to the commission mark; wash resets ink only. Print when aligned and ink is right. Each bad proof uses a sheet; three are available.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/letterpress-lane/",
    "siteUrl": "https://littlejoyarcade.site/games/letterpress-lane/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/letterpress-lane",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eab8c2",
      "to": "#584555",
      "emoji": "💌"
    },
    "highlights": [
      "Align the press and print a crisp greeting.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Center the plate using horizontal and vertical adjustment. The crosshair must read 0,0. Add ink to the commission mark; wash resets ink only. Print when aligned and ink is right. Each bad proof uses a sheet; three are available.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:letterpress-lane:v1"
  },
  {
    "id": "noodle-nook",
    "name": "Noodle Nook",
    "tagline": "Make one warm bowl with perfectly tender noodles.",
    "description": "The bowl needs the shown seasoning and doneness. Season adds one spice but cools broth by one. Heat adds two heat units. Cook adds one doneness and one heat. Serve while heat is 4–6. Never boil above six or overcook the noodles.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/noodle-nook/",
    "siteUrl": "https://littlejoyarcade.site/games/noodle-nook/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/noodle-nook",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0ba79",
      "to": "#5f4548",
      "emoji": "🍜"
    },
    "highlights": [
      "Make one warm bowl with perfectly tender noodles.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "The bowl needs the shown seasoning and doneness. Season adds one spice but cools broth by one. Heat adds two heat units. Cook adds one doneness and one heat. Serve while heat is 4–6. Never boil above six or overcook the noodles.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:noodle-nook:v1"
  },
  {
    "id": "velvet-millinery",
    "name": "Velvet Millinery",
    "tagline": "Make a made-to-measure hat.",
    "description": "The commission has a brim width and crown height. Each brim strip or crown fold uses one fabric unit. A ribbon uses two. Fit the exact size and add a ribbon; once cut, fabric cannot be restored. Deliver within the fabric allowance.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/velvet-millinery/",
    "siteUrl": "https://littlejoyarcade.site/games/velvet-millinery/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/velvet-millinery",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c8b5ec",
      "to": "#534053",
      "emoji": "🎩"
    },
    "highlights": [
      "Make a made-to-measure hat.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "The commission has a brim width and crown height. Each brim strip or crown fold uses one fabric unit. A ribbon uses two. Fit the exact size and add a ribbon; once cut, fabric cannot be restored. Deliver within the fabric allowance.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:velvet-millinery:v1"
  },
  {
    "id": "snowmelt-lodge",
    "name": "Snowmelt Lodge",
    "tagline": "Keep both guest rooms cozy through the night.",
    "description": "Each night step cools uninsulated rooms by two and insulated rooms by one. A fuel log warms both rooms by two before the next step. Install insulation separately. Reach night three with both rooms at least 3 and use at most the supplied logs.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/snowmelt-lodge/",
    "siteUrl": "https://littlejoyarcade.site/games/snowmelt-lodge/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/snowmelt-lodge",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c2e4fb",
      "to": "#3c4d69",
      "emoji": "🏔️"
    },
    "highlights": [
      "Keep both guest rooms cozy through the night.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Each night step cools uninsulated rooms by two and insulated rooms by one. A fuel log warms both rooms by two before the next step. Install insulation separately. Reach night three with both rooms at least 3 and use at most the supplied logs.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:snowmelt-lodge:v1"
  },
  {
    "id": "stargazer-observatory",
    "name": "Stargazer Observatory",
    "tagline": "Collect two exposures of both celestial targets.",
    "description": "A four-slot night has different cloud openings. In each slot choose one visible target to photograph; its exposure increases by one. Each target requires two exposures. Check all four forecast slots and choose carefully. A cloudy target wastes the slot.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/stargazer-observatory/",
    "siteUrl": "https://littlejoyarcade.site/games/stargazer-observatory/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/stargazer-observatory",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b2b6f2",
      "to": "#343b63",
      "emoji": "🔭"
    },
    "highlights": [
      "Collect two exposures of both celestial targets.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "A four-slot night has different cloud openings. In each slot choose one visible target to photograph; its exposure increases by one. Each target requires two exposures. Check all four forecast slots and choose carefully. A cloudy target wastes the slot.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:stargazer-observatory:v1"
  },
  {
    "id": "wool-and-whorl",
    "name": "Wool & Whorl",
    "tagline": "Spin a consistent length of yarn.",
    "description": "Drafting adds one length but lowers tension by one. Twist adds one twist and raises tension by one. Tighten or loosen adjust tension alone. Wind exactly the required length and twists with tension at two. Tension outside 0–4 snaps the thread.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wool-and-whorl/",
    "siteUrl": "https://littlejoyarcade.site/games/wool-and-whorl/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wool-and-whorl",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#edc3d1",
      "to": "#594050",
      "emoji": "🧶"
    },
    "highlights": [
      "Spin a consistent length of yarn.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Drafting adds one length but lowers tension by one. Twist adds one twist and raises tension by one. Tighten or loosen adjust tension alone. Wind exactly the required length and twists with tension at two. Tension outside 0–4 snaps the thread.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:wool-and-whorl:v1"
  },
  {
    "id": "tidepool-steward",
    "name": "Tidepool Steward",
    "tagline": "Clean the shore and keep tidepool creatures safe.",
    "description": "Over five tide slots, remove one floating litter at high tide or one sandy litter at low tide. Avoid entering pools when the tide is wrong (wastes a slot). Rest if no useful job is available. Clear three sandy and two floating pieces.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/tidepool-steward/",
    "siteUrl": "https://littlejoyarcade.site/games/tidepool-steward/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tidepool-steward",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a8d9c7",
      "to": "#315865",
      "emoji": "🐚"
    },
    "highlights": [
      "Clean the shore and keep tidepool creatures safe.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Over five tide slots, remove one floating litter at high tide or one sandy litter at low tide. Avoid entering pools when the tide is wrong (wastes a slot). Rest if no useful job is available. Clear three sandy and two floating pieces.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:tidepool-steward:v1"
  },
  {
    "id": "coralarium-waterkeeper",
    "name": "Coralarium Waterkeeper",
    "tagline": "Balance the reef nursery water.",
    "description": "Use fresh exchange to lower salinity by one and raise oxygen by one. Salt exchange raises salinity by one and lowers oxygen by one. Aerate increases oxygen by two. Rest lowers oxygen by one. Finish at exact target salinity and oxygen within the displayed range.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/coralarium-waterkeeper/",
    "siteUrl": "https://littlejoyarcade.site/games/coralarium-waterkeeper/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/coralarium-waterkeeper",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8ee4df",
      "to": "#36646a",
      "emoji": "🐠"
    },
    "highlights": [
      "Balance the reef nursery water.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Use fresh exchange to lower salinity by one and raise oxygen by one. Salt exchange raises salinity by one and lowers oxygen by one. Aerate increases oxygen by two. Rest lowers oxygen by one. Finish at exact target salinity and oxygen within the displayed range.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:coralarium-waterkeeper:v1"
  },
  {
    "id": "rosehip-pantry",
    "name": "Rosehip Pantry",
    "tagline": "Pack three jars without mixing labels.",
    "description": "Choose a jar and fill scoops until it meets the marked capacity. Seal exactly full jars to complete the order. Unsealed jars can be emptied, but waste one scoop of fruit. You have the sum of capacities plus one spare scoop.",
    "categories": [
      "Relaxing",
      "Casual",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/rosehip-pantry/",
    "siteUrl": "https://littlejoyarcade.site/games/rosehip-pantry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rosehip-pantry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7ad88",
      "to": "#674b51",
      "emoji": "🫙"
    },
    "highlights": [
      "Pack three jars without mixing labels.",
      "Three distinct rounds with no timer",
      "Local progress and optional sound/particle effects"
    ],
    "howToPlay": [
      "Choose a jar and fill scoops until it meets the marked capacity. Seal exactly full jars to complete the order. Unsealed jars can be emptied, but waste one scoop of fruit. You have the sum of capacities plus one spare scoop.",
      "Tap the controls or use Tab and Enter. Restart any round with Retry."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:rosehip-pantry:v1"
  },
  {
    "id": "reverse-receipt",
    "name": "Reverse Receipt",
    "tagline": "Remember a receipt backwards.",
    "description": "Remember a receipt backwards. Study the numbers, then hide the receipt and enter them in reverse order using the number pad. Replay a receipt whenever you like.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/reverse-receipt/",
    "siteUrl": "https://littlejoyarcade.site/games/reverse-receipt/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/reverse-receipt",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a76d35",
      "to": "#523322",
      "emoji": "🧾"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Study the numbers, then hide the receipt and enter them in reverse order using the number pad. Replay a receipt whenever you like.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:reverse-receipt:v1"
  },
  {
    "id": "gallery-recall",
    "name": "Gallery Recall",
    "tagline": "Remember the details of a tiny gallery.",
    "description": "Remember the details of a tiny gallery. Study six displayed curios in two rows. When ready, hide the gallery and answer the question from memory. No timer; replay each exhibit.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/gallery-recall/",
    "siteUrl": "https://littlejoyarcade.site/games/gallery-recall/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/gallery-recall",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#765faa",
      "to": "#35294b",
      "emoji": "🖼️"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Study six displayed curios in two rows. When ready, hide the gallery and answer the question from memory. No timer; replay each exhibit.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:gallery-recall:v1"
  },
  {
    "id": "constellation-census",
    "name": "Constellation Census",
    "tagline": "Count only the exact color-and-shape targets.",
    "description": "Count only the exact color-and-shape targets. Scan the markers and count only those matching both the requested shape and color. The color names and shape symbols are written on each marker.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/constellation-census/",
    "siteUrl": "https://littlejoyarcade.site/games/constellation-census/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/constellation-census",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#537ab8",
      "to": "#263e65",
      "emoji": "✨"
    },
    "highlights": [
      "5 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Scan the markers and count only those matching both the requested shape and color. The color names and shape symbols are written on each marker.",
      "Retry any round or move on after solving it."
    ],
    "levels": "5 rounds",
    "saveKey": "lja:constellation-census:v1"
  },
  {
    "id": "rhyme-roost",
    "name": "Rhyme Roost",
    "tagline": "Catch every word that rhymes with the call.",
    "description": "Catch every word that rhymes with the call. Select every word with the same ending sound as the call word, then check the group. Rhyming depends on pronunciation, not spelling.",
    "categories": [
      "Brain Training",
      "Casual",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/rhyme-roost/",
    "siteUrl": "https://littlejoyarcade.site/games/rhyme-roost/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rhyme-roost",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#44815f",
      "to": "#254335",
      "emoji": "🪶"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Select every word with the same ending sound as the call word, then check the group. Rhyming depends on pronunciation, not spelling.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:rhyme-roost:v1"
  },
  {
    "id": "root-workshop",
    "name": "Root Workshop",
    "tagline": "Attach meaningful prefixes and suffixes.",
    "description": "Attach meaningful prefixes and suffixes. Tap word pieces in order to build the word that fits the definition. Each piece can be used once. Tap a selected piece to remove it, or clear the builder.",
    "categories": [
      "Brain Training",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/root-workshop/",
    "siteUrl": "https://littlejoyarcade.site/games/root-workshop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/root-workshop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a76d35",
      "to": "#523322",
      "emoji": "🔧"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Tap word pieces in order to build the word that fits the definition. Each piece can be used once. Tap a selected piece to remove it, or clear the builder.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:root-workshop:v1"
  },
  {
    "id": "proofreader-pocket",
    "name": "Proofreader Pocket",
    "tagline": "Spot a typo and repair it.",
    "description": "Spot a typo and repair it. Tap the misspelled word in each original sentence. Then choose the correct spelling. Both stages must be right before you can advance.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/proofreader-pocket/",
    "siteUrl": "https://littlejoyarcade.site/games/proofreader-pocket/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/proofreader-pocket",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ae577d",
      "to": "#532a49",
      "emoji": "✍️"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Tap the misspelled word in each original sentence. Then choose the correct spelling. Both stages must be right before you can advance.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:proofreader-pocket:v1"
  },
  {
    "id": "opposite-postcards",
    "name": "Opposite Postcards",
    "tagline": "Pair words with their semantic opposites.",
    "description": "Pair words with their semantic opposites. Tap a left-hand word, then its opposite on the right. Correct pairs are stamped and removed from the matching pool. Match every pair.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/opposite-postcards/",
    "siteUrl": "https://littlejoyarcade.site/games/opposite-postcards/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/opposite-postcards",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#297d89",
      "to": "#183943",
      "emoji": "↔️"
    },
    "highlights": [
      "5 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Tap a left-hand word, then its opposite on the right. Correct pairs are stamped and removed from the matching pool. Match every pair.",
      "Retry any round or move on after solving it."
    ],
    "levels": "5 rounds",
    "saveKey": "lja:opposite-postcards:v1"
  },
  {
    "id": "dictionary-drift",
    "name": "Dictionary Drift",
    "tagline": "Put words in dictionary order.",
    "description": "Put words in dictionary order. Arrange each group of words from A to Z. When words share letters, compare the next differing letter; shorter complete words come first.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dictionary-drift/",
    "siteUrl": "https://littlejoyarcade.site/games/dictionary-drift/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dictionary-drift",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#537ab8",
      "to": "#263e65",
      "emoji": "📖"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Arrange each group of words from A to Z. When words share letters, compare the next differing letter; shorter complete words come first.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:dictionary-drift:v1"
  },
  {
    "id": "sentence-switch",
    "name": "Sentence Switch",
    "tagline": "Rebuild mixed-up sentences.",
    "description": "Rebuild mixed-up sentences. Use every word tile to build the natural sentence. The capitalized word starts it and punctuation marks its ending. Tap a selected token to remove it and try again.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sentence-switch/",
    "siteUrl": "https://littlejoyarcade.site/games/sentence-switch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sentence-switch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ae577d",
      "to": "#532a49",
      "emoji": "📝"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Use every word tile to build the natural sentence. The capitalized word starts it and punctuation marks its ending. Tap a selected token to remove it and try again.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:sentence-switch:v1"
  },
  {
    "id": "change-counter",
    "name": "Change Counter",
    "tagline": "Make exact change with a small coin tray.",
    "description": "Make exact change with a small coin tray. Find the change due, then choose exactly the requested number of coins. Each shown coin can be used once. Any correct selection with the exact count and total is accepted.",
    "categories": [
      "Brain Training",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/change-counter/",
    "siteUrl": "https://littlejoyarcade.site/games/change-counter/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/change-counter",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a76d35",
      "to": "#523322",
      "emoji": "🪙"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Find the change due, then choose exactly the requested number of coins. Each shown coin can be used once. Any correct selection with the exact count and total is accepted.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:change-counter:v1"
  },
  {
    "id": "prime-parade",
    "name": "Prime Parade",
    "tagline": "Spot every prime among composite numbers.",
    "description": "Spot every prime among composite numbers. Select numbers with exactly two positive factors, one and themselves. The number 1 is not prime. Check your group and revise if needed.",
    "categories": [
      "Brain Training",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/prime-parade/",
    "siteUrl": "https://littlejoyarcade.site/games/prime-parade/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/prime-parade",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#44815f",
      "to": "#254335",
      "emoji": "🔢"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Select numbers with exactly two positive factors, one and themselves. The number 1 is not prime. Check your group and revise if needed.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:prime-parade:v1"
  },
  {
    "id": "roman-relay",
    "name": "Roman Relay",
    "tagline": "Build a canonical Roman numeral from symbols.",
    "description": "Build a canonical Roman numeral from symbols. Tap symbols repeatedly to construct the standard Roman numeral. I, V, X, L, C, D, M represent 1, 5, 10, 50, 100, 500, 1000. Four uses IV, nine uses IX, and larger places follow the same rule.",
    "categories": [
      "Brain Training",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/roman-relay/",
    "siteUrl": "https://littlejoyarcade.site/games/roman-relay/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/roman-relay",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#765faa",
      "to": "#35294b",
      "emoji": "🏛️"
    },
    "highlights": [
      "7 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Tap symbols repeatedly to construct the standard Roman numeral. I, V, X, L, C, D, M represent 1, 5, 10, 50, 100, 500, 1000. Four uses IV, nine uses IX, and larger places follow the same rule.",
      "Retry any round or move on after solving it."
    ],
    "levels": "7 rounds",
    "saveKey": "lja:roman-relay:v1"
  },
  {
    "id": "estimation-station",
    "name": "Estimation Station",
    "tagline": "Choose the nearest sensible estimate.",
    "description": "Choose the nearest sensible estimate. Round the numbers mentally and select the offered value closest to the exact calculation. There is no timer; accuracy beats speed.",
    "categories": [
      "Brain Training",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/estimation-station/",
    "siteUrl": "https://littlejoyarcade.site/games/estimation-station/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/estimation-station",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#537ab8",
      "to": "#263e65",
      "emoji": "🎯"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Round the numbers mentally and select the offered value closest to the exact calculation. There is no timer; accuracy beats speed.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:estimation-station:v1"
  },
  {
    "id": "unit-harbor",
    "name": "Unit Harbor",
    "tagline": "Find the same measurement in another unit.",
    "description": "Find the same measurement in another unit. Match lengths, durations, volumes and masses to an exactly equivalent measurement in a different unit. Check the unit labels before answering.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/unit-harbor/",
    "siteUrl": "https://littlejoyarcade.site/games/unit-harbor/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/unit-harbor",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#297d89",
      "to": "#183943",
      "emoji": "📏"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Match lengths, durations, volumes and masses to an exactly equivalent measurement in a different unit. Check the unit labels before answering.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:unit-harbor:v1"
  },
  {
    "id": "dice-census",
    "name": "Dice Census",
    "tagline": "Count the outcomes for a pair of dice.",
    "description": "Count the outcomes for a pair of dice. Two fair six-sided dice have 36 equally likely ordered outcomes. Count outcomes meeting the stated condition in the dice chart and choose the correct number.",
    "categories": [
      "Brain Training",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dice-census/",
    "siteUrl": "https://littlejoyarcade.site/games/dice-census/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dice-census",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ae577d",
      "to": "#532a49",
      "emoji": "🎲"
    },
    "highlights": [
      "6 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Two fair six-sided dice have 36 equally likely ordered outcomes. Count outcomes meeting the stated condition in the dice chart and choose the correct number.",
      "Retry any round or move on after solving it."
    ],
    "levels": "6 rounds",
    "saveKey": "lja:dice-census:v1"
  },
  {
    "id": "ink-interference",
    "name": "Ink Interference",
    "tagline": "Choose the ink color, not the printed word.",
    "description": "Choose the ink color, not the printed word. Ignore the meaning of the big printed color name. Choose the color of the ink used to draw the letters. There is no timer; keep your attention on the visible color.",
    "categories": [
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ink-interference/",
    "siteUrl": "https://littlejoyarcade.site/games/ink-interference/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ink-interference",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#765faa",
      "to": "#35294b",
      "emoji": "🖍️"
    },
    "highlights": [
      "8 handcrafted rounds",
      "Untimed touch and keyboard play with local progress",
      "Optional sounds and particles"
    ],
    "howToPlay": [
      "Ignore the meaning of the big printed color name. Choose the color of the ink used to draw the letters. There is no timer; keep your attention on the visible color.",
      "Retry any round or move on after solving it."
    ],
    "levels": "8 rounds",
    "saveKey": "lja:ink-interference:v1"
  },
  {
    "id": "bramble-bobsled",
    "name": "Bramble Bobsled",
    "tagline": "Thread a frosty forest slalom.",
    "description": "Steer your sled through the open gates. Miss three and the run ends.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/bramble-bobsled/",
    "siteUrl": "https://littlejoyarcade.site/games/bramble-bobsled/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bramble-bobsled",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#315f80",
      "to": "#132e48",
      "emoji": "🛷"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Steer your sled through the open gates. Miss three and the run ends.",
      "Drag left/right • Arrow keys",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:bramble-bobsled:v1"
  },
  {
    "id": "glacier-paddles",
    "name": "Glacier Paddles",
    "tagline": "Win the rally on a luminous ice court.",
    "description": "Slide your paddle and send the puck past the top defender. First to four!",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/glacier-paddles/",
    "siteUrl": "https://littlejoyarcade.site/games/glacier-paddles/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/glacier-paddles",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#234a65",
      "to": "#17233c",
      "emoji": "🏓"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Slide your paddle and send the puck past the top defender. First to four!",
      "Drag paddle • Arrow keys",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:glacier-paddles:v1"
  },
  {
    "id": "pumpkin-pinball",
    "name": "Pumpkin Pinball",
    "tagline": "Bounce into the glowing harvest bumpers.",
    "description": "Tap either side to flick the corresponding flipper. Light ten bumpers before losing three pumpkins.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pumpkin-pinball/",
    "siteUrl": "https://littlejoyarcade.site/games/pumpkin-pinball/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pumpkin-pinball",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#643d54",
      "to": "#231e40",
      "emoji": "🎃"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap either side to flick the corresponding flipper. Light ten bumpers before losing three pumpkins.",
      "Tap left/right flippers • ← / →",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:pumpkin-pinball:v1"
  },
  {
    "id": "canoe-cadence",
    "name": "Canoe Cadence",
    "tagline": "Find your rhythm on the winding river.",
    "description": "Alternate left and right strokes. Keep the canoe centered in the moving river gates.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/canoe-cadence/",
    "siteUrl": "https://littlejoyarcade.site/games/canoe-cadence/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/canoe-cadence",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#14585f",
      "to": "#193c4b",
      "emoji": "🛶"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Alternate left and right strokes. Keep the canoe centered in the moving river gates.",
      "Tap alternate sides • ← / →",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:canoe-cadence:v1"
  },
  {
    "id": "icy-reel",
    "name": "Icy Reel",
    "tagline": "Bring the glittering fish safely to the surface.",
    "description": "Wait for the float to bob, then hold to reel. Release when tension gets high to land four fish.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/icy-reel/",
    "siteUrl": "https://littlejoyarcade.site/games/icy-reel/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/icy-reel",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#28617e",
      "to": "#26415e",
      "emoji": "🎣"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Wait for the float to bob, then hold to reel. Release when tension gets high to land four fish.",
      "Hold to reel • Release tension • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:icy-reel:v1"
  },
  {
    "id": "kettle-keeper",
    "name": "Kettle Keeper",
    "tagline": "Brew at just the right temperature.",
    "description": "Keep the needle in the golden band long enough to brew. Overheating spoils the cup.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/kettle-keeper/",
    "siteUrl": "https://littlejoyarcade.site/games/kettle-keeper/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/kettle-keeper",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#733f5e",
      "to": "#3c264a",
      "emoji": "🫖"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Keep the needle in the golden band long enough to brew. Overheating spoils the cup.",
      "Hold to heat • Release to cool • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:kettle-keeper:v1"
  },
  {
    "id": "thimble-thread",
    "name": "Thimble Thread",
    "tagline": "Sew a continuous ribbon along the pattern.",
    "description": "Start at the lit dot and hold while tracing numbered holes in order. Three patterns complete the sampler.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/thimble-thread/",
    "siteUrl": "https://littlejoyarcade.site/games/thimble-thread/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/thimble-thread",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#3d586e",
      "to": "#24414d",
      "emoji": "🪡"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Start at the lit dot and hold while tracing numbered holes in order. Three patterns complete the sampler.",
      "Drag through dots in order • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:thimble-thread:v1"
  },
  {
    "id": "cargo-chute",
    "name": "Cargo Chute",
    "tagline": "Drop supply parcels into island baskets.",
    "description": "A plane crosses overhead. Drop parcels early enough to land in the moving basket.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cargo-chute/",
    "siteUrl": "https://littlejoyarcade.site/games/cargo-chute/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cargo-chute",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#3d7493",
      "to": "#384762",
      "emoji": "📦"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "A plane crosses overhead. Drop parcels early enough to land in the moving basket.",
      "Tap to release • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:cargo-chute:v1"
  },
  {
    "id": "skate-pump",
    "name": "Skate Pump",
    "tagline": "Build momentum through a rolling skate park.",
    "description": "Crouch on downhill sections, stand uphill. Pass ten flags fast enough without running out of momentum.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/skate-pump/",
    "siteUrl": "https://littlejoyarcade.site/games/skate-pump/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/skate-pump",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#5b5a80",
      "to": "#263c5a",
      "emoji": "🛹"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Crouch on downhill sections, stand uphill. Pass ten flags fast enough without running out of momentum.",
      "Hold downhill • Release uphill • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:skate-pump:v1"
  },
  {
    "id": "moonlight-moth",
    "name": "Moonlight Moth",
    "tagline": "Gather moon blossoms away from wandering lights.",
    "description": "Guide the moth to moonflowers. Keep away from the wandering beams of light.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/moonlight-moth/",
    "siteUrl": "https://littlejoyarcade.site/games/moonlight-moth/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moonlight-moth",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#243b5e",
      "to": "#1d2648",
      "emoji": "🦋"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Guide the moth to moonflowers. Keep away from the wandering beams of light.",
      "Drag to steer • WASD / arrows",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:moonlight-moth:v1"
  },
  {
    "id": "seagrass-sonar",
    "name": "Seagrass Sonar",
    "tagline": "Find lost pearls with echo pulses.",
    "description": "Tap the seabed to send a sonar pulse. The arrow and distance guide you to each hidden pearl.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/seagrass-sonar/",
    "siteUrl": "https://littlejoyarcade.site/games/seagrass-sonar/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/seagrass-sonar",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#1c687a",
      "to": "#17354c",
      "emoji": "🐚"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap the seabed to send a sonar pulse. The arrow and distance guide you to each hidden pearl.",
      "Tap to ping / tap pearl marker • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:seagrass-sonar:v1"
  },
  {
    "id": "cable-brake",
    "name": "Cable Brake",
    "tagline": "Stop a descending cable car on each platform.",
    "description": "Let the cable car roll, then brake on the lit platform without overshooting.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cable-brake/",
    "siteUrl": "https://littlejoyarcade.site/games/cable-brake/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cable-brake",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#687b85",
      "to": "#263c52",
      "emoji": "🚠"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Let the cable car roll, then brake on the lit platform without overshooting.",
      "Hold brake • Release to roll • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:cable-brake:v1"
  },
  {
    "id": "wisp-warden",
    "name": "Wisp Warden",
    "tagline": "Herd wandering lantern spirits with a gentle fan.",
    "description": "Hold your fan behind each wandering wisp and guide it into the glowing garden gate.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/wisp-warden/",
    "siteUrl": "https://littlejoyarcade.site/games/wisp-warden/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wisp-warden",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#344266",
      "to": "#214c55",
      "emoji": "🌬️"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Hold your fan behind each wandering wisp and guide it into the glowing garden gate.",
      "Hold near spirits to blow • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:wisp-warden:v1"
  },
  {
    "id": "chameleon-canopy",
    "name": "Chameleon Canopy",
    "tagline": "Blend in before the forest watcher arrives.",
    "description": "Match the leaf pattern with the corresponding color circle before the watcher passes.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/chameleon-canopy/",
    "siteUrl": "https://littlejoyarcade.site/games/chameleon-canopy/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/chameleon-canopy",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#426a64",
      "to": "#213f4b",
      "emoji": "🦎"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Match the leaf pattern with the corresponding color circle before the watcher passes.",
      "Tap the matching tile • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:chameleon-canopy:v1"
  },
  {
    "id": "cobblestone-clamber",
    "name": "Cobblestone Clamber",
    "tagline": "Climb the twisting wall one handhold at a time.",
    "description": "Tap a reachable highlighted hold. Alternate hands as you climb; skipping the next hold costs a chance.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cobblestone-clamber/",
    "siteUrl": "https://littlejoyarcade.site/games/cobblestone-clamber/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cobblestone-clamber",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#886e81",
      "to": "#374153",
      "emoji": "🧗"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a reachable highlighted hold. Alternate hands as you climb; skipping the next hold costs a chance.",
      "Tap next flashing hold • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:cobblestone-clamber:v1"
  },
  {
    "id": "orchard-elevator",
    "name": "Orchard Elevator",
    "tagline": "Deliver fruit crates to their marked floors.",
    "description": "Pick up the waiting crate at its source floor, then send the elevator to its marked destination.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/orchard-elevator/",
    "siteUrl": "https://littlejoyarcade.site/games/orchard-elevator/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchard-elevator",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#4c7369",
      "to": "#243c50",
      "emoji": "🛗"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Pick up the waiting crate at its source floor, then send the elevator to its marked destination.",
      "Tap a floor • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:orchard-elevator:v1"
  },
  {
    "id": "aurora-umbra",
    "name": "Aurora Umbra",
    "tagline": "Align the moon to make a perfect eclipse.",
    "description": "Move the dark moon precisely over the wandering sun. Hold perfect alignment until the corona shines.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/aurora-umbra/",
    "siteUrl": "https://littlejoyarcade.site/games/aurora-umbra/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/aurora-umbra",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#303a67",
      "to": "#221b43",
      "emoji": "🌘"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Move the dark moon precisely over the wandering sun. Hold perfect alignment until the corona shines.",
      "Drag moon into alignment • Arrows",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:aurora-umbra:v1"
  },
  {
    "id": "geyser-garden",
    "name": "Geyser Garden",
    "tagline": "Keep the pressure in three fountains under control.",
    "description": "Release each fountain when pressure reaches green. Too early wastes a turn; too high loses a chance.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/geyser-garden/",
    "siteUrl": "https://littlejoyarcade.site/games/geyser-garden/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/geyser-garden",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#2c657c",
      "to": "#27434e",
      "emoji": "⛲"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Release each fountain when pressure reaches green. Too early wastes a turn; too high loses a chance.",
      "Tap a valve in its green band • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:geyser-garden:v1"
  },
  {
    "id": "tea-toss",
    "name": "Tea Toss",
    "tagline": "Pull back and toss tea sachets into cozy mugs.",
    "description": "Hold, drag down and away from the target, then release. Land a sachet inside the mug.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/tea-toss/",
    "siteUrl": "https://littlejoyarcade.site/games/tea-toss/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tea-toss",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#704d59",
      "to": "#3c304f",
      "emoji": "☕"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Hold, drag down and away from the target, then release. Land a sachet inside the mug.",
      "Pull back then release • Arrows + hold Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:tea-toss:v1"
  },
  {
    "id": "snail-switchback",
    "name": "Snail Switchback",
    "tagline": "Switch the walking trail at just the right moment.",
    "description": "The snail moves forward on two paths. Switch lanes before a mushroom blocks the trail.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/snail-switchback/",
    "siteUrl": "https://littlejoyarcade.site/games/snail-switchback/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/snail-switchback",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#557765",
      "to": "#294a50",
      "emoji": "🐌"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "The snail moves forward on two paths. Switch lanes before a mushroom blocks the trail.",
      "Tap to switch trail • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:snail-switchback:v1"
  },
  {
    "id": "jellyfish-jet",
    "name": "Jellyfish Jet",
    "tagline": "Bounce through the reef on tiny water jets.",
    "description": "Tap behind the jellyfish to push it away from that point. Coast to glowing plankton; avoid the two coral heads.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/jellyfish-jet/",
    "siteUrl": "https://littlejoyarcade.site/games/jellyfish-jet/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/jellyfish-jet",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#34597c",
      "to": "#18324b",
      "emoji": "🪼"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap behind the jellyfish to push it away from that point. Coast to glowing plankton; avoid the two coral heads.",
      "Tap behind the jellyfish to jet • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:jellyfish-jet:v1"
  },
  {
    "id": "night-relay",
    "name": "Night Relay",
    "tagline": "Pass the baton as the runners overlap.",
    "description": "Watch the two moving runners. Pass the baton only inside the transfer zone when they overlap.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/night-relay/",
    "siteUrl": "https://littlejoyarcade.site/games/night-relay/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/night-relay",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#424269",
      "to": "#263e56",
      "emoji": "🏃"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Watch the two moving runners. Pass the baton only inside the transfer zone when they overlap.",
      "Tap when the markers meet • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:night-relay:v1"
  },
  {
    "id": "sprout-sprinkler",
    "name": "Sprout Sprinkler",
    "tagline": "Water three thirsty seedlings before they dry out.",
    "description": "Hold the sprinkler above a plant until it blooms. Cycle through the plants so none dries out.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sprout-sprinkler/",
    "siteUrl": "https://littlejoyarcade.site/games/sprout-sprinkler/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sprout-sprinkler",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#406a64",
      "to": "#244456",
      "emoji": "🌱"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Hold the sprinkler above a plant until it blooms. Cycle through the plants so none dries out.",
      "Hold over a plant to spray • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:sprout-sprinkler:v1"
  },
  {
    "id": "harbor-semaphore",
    "name": "Harbor Semaphore",
    "tagline": "Signal arriving boats into the correct berth.",
    "description": "Boats queue with a flag symbol. Match the next boat to its harbor signal before the queue overflows.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/harbor-semaphore/",
    "siteUrl": "https://littlejoyarcade.site/games/harbor-semaphore/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/harbor-semaphore",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#3c7281",
      "to": "#253c55",
      "emoji": "⛵"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Boats queue with a flag symbol. Match the next boat to its harbor signal before the queue overflows.",
      "Tap matching flag • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:harbor-semaphore:v1"
  },
  {
    "id": "marshmallow-flip",
    "name": "Marshmallow Flip",
    "tagline": "Toast both sides of a campfire treat.",
    "description": "Hold to lift from the heat, tap briefly to flip sides. Toast both sides golden without burning.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/marshmallow-flip/",
    "siteUrl": "https://littlejoyarcade.site/games/marshmallow-flip/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/marshmallow-flip",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#784f5b",
      "to": "#2a344c",
      "emoji": "🍡"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Hold to lift from the heat, tap briefly to flip sides. Toast both sides golden without burning.",
      "Tap to flip • Hold to lift • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:marshmallow-flip:v1"
  },
  {
    "id": "loft-luggage",
    "name": "Loft Luggage",
    "tagline": "Sort skylift luggage onto the correct belts.",
    "description": "A suitcase enters the conveyor. Tap its matching destination belt to route it before the gate.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/loft-luggage/",
    "siteUrl": "https://littlejoyarcade.site/games/loft-luggage/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/loft-luggage",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#576d89",
      "to": "#283b55",
      "emoji": "🧳"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "A suitcase enters the conveyor. Tap its matching destination belt to route it before the gate.",
      "Tap a luggage belt • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:loft-luggage:v1"
  },
  {
    "id": "puffin-dive",
    "name": "Puffin Dive",
    "tagline": "Dive from the waves to scoop glimmering fish.",
    "description": "Dive for fish as they pass underneath. Return to the surface frequently to refill your breath.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/puffin-dive/",
    "siteUrl": "https://littlejoyarcade.site/games/puffin-dive/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/puffin-dive",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#386d8c",
      "to": "#1d4052",
      "emoji": "🐧"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Dive for fish as they pass underneath. Return to the surface frequently to refill your breath.",
      "Hold to dive • Release to rise • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:puffin-dive:v1"
  },
  {
    "id": "reef-current",
    "name": "Reef Current",
    "tagline": "Bring sea stars safely back to the tidepool.",
    "description": "Dive to collect a sea star, then surface at the yellow float to bank it. Watch your air supply.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/reef-current/",
    "siteUrl": "https://littlejoyarcade.site/games/reef-current/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/reef-current",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#2c6483",
      "to": "#193a52",
      "emoji": "🤿"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Dive to collect a sea star, then surface at the yellow float to bank it. Watch your air supply.",
      "Drag to swim • WASD / arrows",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:reef-current:v1"
  },
  {
    "id": "pinecone-parry",
    "name": "Pinecone Parry",
    "tagline": "Spin a leaf shield to protect the woodland nest.",
    "description": "Move the shield around the central nest to block incoming pinecones from all directions.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pinecone-parry/",
    "siteUrl": "https://littlejoyarcade.site/games/pinecone-parry/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pinecone-parry",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#506859",
      "to": "#253f4d",
      "emoji": "🛡️"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Move the shield around the central nest to block incoming pinecones from all directions.",
      "Drag around nest • ← / →",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:pinecone-parry:v1"
  },
  {
    "id": "puddle-painter",
    "name": "Puddle Painter",
    "tagline": "Sweep color across a rain-spotted window.",
    "description": "Paint every dry spot by moving the brush across it. Avoid the darker puddles. Three murals to finish.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/puddle-painter/",
    "siteUrl": "https://littlejoyarcade.site/games/puddle-painter/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/puddle-painter",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#596d86",
      "to": "#37435d",
      "emoji": "🖌️"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Paint every dry spot by moving the brush across it. Avoid the darker puddles. Three murals to finish.",
      "Drag over the colored spots • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:puddle-painter:v1"
  },
  {
    "id": "hedgehog-huddle",
    "name": "Hedgehog Huddle",
    "tagline": "Curl under logs, hop over prickly stones.",
    "description": "Hold to curl under low logs. Release to hop over stones. Watch the approaching shapes.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/hedgehog-huddle/",
    "siteUrl": "https://littlejoyarcade.site/games/hedgehog-huddle/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hedgehog-huddle",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#5c7a61",
      "to": "#384f53",
      "emoji": "🦔"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Hold to curl under low logs. Release to hop over stones. Watch the approaching shapes.",
      "Hold to curl • Release to stand/hop • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:hedgehog-huddle:v1"
  },
  {
    "id": "cottage-clippers",
    "name": "Cottage Clippers",
    "tagline": "Prune stray vines while preserving the buds.",
    "description": "Trim only the large green leaves. Pink buds must be left alone, and wilted leaves cost chances.",
    "categories": [
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cottage-clippers/",
    "siteUrl": "https://littlejoyarcade.site/games/cottage-clippers/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cottage-clippers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#4c776b",
      "to": "#304751",
      "emoji": "🌿"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Trim only the large green leaves. Pink buds must be left alone, and wilted leaves cost chances.",
      "Tap ripe leaves • Arrows + Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:cottage-clippers:v1"
  },
  {
    "id": "walnut-waterwheel",
    "name": "Walnut Waterwheel",
    "tagline": "Catch falling droplets in the wheel cups.",
    "description": "Time the wheel speed to catch droplets in the cups at the top. Hold to slow the rotation.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/walnut-waterwheel/",
    "siteUrl": "https://littlejoyarcade.site/games/walnut-waterwheel/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/walnut-waterwheel",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#3e6985",
      "to": "#2c4b5e",
      "emoji": "💧"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Time the wheel speed to catch droplets in the cups at the top. Hold to slow the rotation.",
      "Hold to slow the wheel • Release to spin • Space",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:walnut-waterwheel:v1"
  },
  {
    "id": "breezy-skiff",
    "name": "Breezy Skiff",
    "tagline": "Trim the sail to ride a changing lake breeze.",
    "description": "Keep the sail trim close to the green arrow of the wind. Gather speed to sail through eight buoys.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/breezy-skiff/",
    "siteUrl": "https://littlejoyarcade.site/games/breezy-skiff/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/breezy-skiff",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#467b8d",
      "to": "#254656",
      "emoji": "⛵"
    },
    "highlights": [
      "Mobile-first touch controls",
      "Local high score",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Keep the sail trim close to the green arrow of the wind. Gather speed to sail through eight buoys.",
      "Drag left/right to trim sail • ← / →",
      "Complete the challenge before the timer runs out."
    ],
    "levels": "One challenge with increasing progress",
    "saveKey": "lja:breezy-skiff:v1"
  },
  {
    "id": "sunroom-plots",
    "name": "Sunroom Plots",
    "tagline": "Divide the greenhouse into numbered rectangles.",
    "description": "Divide the greenhouse into numbered rectangles. Each clue needs a rectangular plot of exactly its area, containing only that clue. Tap one corner, then the opposite corner. Tap a completed plot to remove it. Cover the entire greenhouse, with no overlap.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/sunroom-plots/",
    "siteUrl": "https://littlejoyarcade.site/games/sunroom-plots/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sunroom-plots",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#83dac4",
      "to": "#14383d",
      "emoji": "▥"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Each clue needs a rectangular plot of exactly its area, containing only that clue.",
      "Tap one corner, then the opposite corner.",
      "Tap a completed plot to remove it.",
      "Cover the entire greenhouse, with no overlap."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:sunroom-plots:v1"
  },
  {
    "id": "aquarium-angles",
    "name": "Aquarium Angles",
    "tagline": "Fill tanks to match water-level clues.",
    "description": "Fill tanks to match water-level clues. Tap a tank cell to fill it and every cell below it in that connected tank. Tap a wet cell to drain that row and all rows above it. Water rests at a single horizontal level within each tank. Match every row and column total.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/aquarium-angles/",
    "siteUrl": "https://littlejoyarcade.site/games/aquarium-angles/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/aquarium-angles",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7fcaee",
      "to": "#213748",
      "emoji": "🐟"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a tank cell to fill it and every cell below it in that connected tank.",
      "Tap a wet cell to drain that row and all rows above it.",
      "Water rests at a single horizontal level within each tank.",
      "Match every row and column total."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:aquarium-angles:v1"
  },
  {
    "id": "lantern-sight",
    "name": "Lantern Sight",
    "tagline": "Shade hidden tiles until every lantern sees its count.",
    "description": "Shade hidden tiles until every lantern sees its count. The numbered lantern sees its own square plus every unshaded square visible horizontally or vertically before a black tile. Shade only blank tiles. Black squares cannot touch by a side, and all clear squares remain connected.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/lantern-sight/",
    "siteUrl": "https://littlejoyarcade.site/games/lantern-sight/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lantern-sight",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b9a3fc",
      "to": "#302a56",
      "emoji": "🏮"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "The numbered lantern sees its own square plus every unshaded square visible horizontally or vertically before a black tile.",
      "Shade only blank tiles.",
      "Black squares cannot touch by a side, and all clear squares remain connected."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:lantern-sight:v1"
  },
  {
    "id": "paper-partitions",
    "name": "Paper Partitions",
    "tagline": "Shade numbered rooms without a long corridor.",
    "description": "Shade numbered rooms without a long corridor. Each colored room must contain exactly its printed number of shaded tiles. Shaded cells may not touch by a side. All clear cells must connect, and no straight unbroken run of clear cells may cross into three different rooms.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/paper-partitions/",
    "siteUrl": "https://littlejoyarcade.site/games/paper-partitions/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/paper-partitions",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e5b9ed",
      "to": "#432c56",
      "emoji": "▧"
    },
    "highlights": [
      "3 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Each colored room must contain exactly its printed number of shaded tiles.",
      "Shaded cells may not touch by a side.",
      "All clear cells must connect, and no straight unbroken run of clear cells may cross into three different rooms."
    ],
    "levels": "3 puzzle challenges",
    "saveKey": "lja:paper-partitions:v1"
  },
  {
    "id": "ink-islets",
    "name": "Ink Islets",
    "tagline": "Join one shaded stream around ring clues.",
    "description": "Join one shaded stream around ring clues. Numbers in each clue list the lengths of separate shaded runs in the eight surrounding squares, read around the ring. A dash means none. Shade blank tiles only. All shaded squares must connect, and no shaded 2×2 block is allowed.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/ink-islets/",
    "siteUrl": "https://littlejoyarcade.site/games/ink-islets/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ink-islets",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eead84",
      "to": "#502d3a",
      "emoji": "🖋️"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Numbers in each clue list the lengths of separate shaded runs in the eight surrounding squares, read around the ring.",
      "A dash means none.",
      "Shade blank tiles only.",
      "All shaded squares must connect, and no shaded 2×2 block is allowed."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:ink-islets:v1"
  },
  {
    "id": "pebble-circles",
    "name": "Pebble Circles",
    "tagline": "Make clusters of stones around the numbered circles.",
    "description": "Make clusters of stones around the numbered circles. Shade blanks so each numbered white circle touches black groups whose combined size equals its number. A black group connects by sides; count any group touching that circle only once. Circles stay white.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pebble-circles/",
    "siteUrl": "https://littlejoyarcade.site/games/pebble-circles/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pebble-circles",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7c87d",
      "to": "#3f352c",
      "emoji": "⚫"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Shade blanks so each numbered white circle touches black groups whose combined size equals its number.",
      "A black group connects by sides; count any group touching that circle only once.",
      "Circles stay white."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:pebble-circles:v1"
  },
  {
    "id": "moss-mats",
    "name": "Moss Mats",
    "tagline": "Plant moss in pairs across little garden beds.",
    "description": "Plant moss in pairs across little garden beds. Shade exactly two cells in each colored garden bed. Every shaded cell must touch exactly one other shaded cell by a side. Pairs may cross the boundary between two beds, but pairs must never touch by a side.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/moss-mats/",
    "siteUrl": "https://littlejoyarcade.site/games/moss-mats/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moss-mats",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a5dba4",
      "to": "#263e34",
      "emoji": "🌿"
    },
    "highlights": [
      "3 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Shade exactly two cells in each colored garden bed.",
      "Every shaded cell must touch exactly one other shaded cell by a side.",
      "Pairs may cross the boundary between two beds, but pairs must never touch by a side."
    ],
    "levels": "3 puzzle challenges",
    "saveKey": "lja:moss-mats:v1"
  },
  {
    "id": "mural-numbers",
    "name": "Mural Numbers",
    "tagline": "Reveal a mosaic using local nine-square counts.",
    "description": "Reveal a mosaic using local nine-square counts. Each number describes how many shaded squares appear in its own square plus its neighbors, including diagonals. Tap any square to shade or clear it. All counts must be satisfied at once.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/mural-numbers/",
    "siteUrl": "https://littlejoyarcade.site/games/mural-numbers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mural-numbers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#7fcaee",
      "to": "#213748",
      "emoji": "🎨"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Each number describes how many shaded squares appear in its own square plus its neighbors, including diagonals.",
      "Tap any square to shade or clear it.",
      "All counts must be satisfied at once."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:mural-numbers:v1"
  },
  {
    "id": "ripple-reeds",
    "name": "Ripple Reeds",
    "tagline": "Space matching digits far enough apart.",
    "description": "Space matching digits far enough apart. Fill each colored region with digits from 1 up to its size, once each. Matching digits in a row or column must have at least that many intervening squares between them. Tap a square to cycle its digit; printed clues stay fixed.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/ripple-reeds/",
    "siteUrl": "https://littlejoyarcade.site/games/ripple-reeds/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ripple-reeds",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#83dac4",
      "to": "#14383d",
      "emoji": "〰"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Fill each colored region with digits from 1 up to its size, once each.",
      "Matching digits in a row or column must have at least that many intervening squares between them.",
      "Tap a square to cycle its digit; printed clues stay fixed."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:ripple-reeds:v1"
  },
  {
    "id": "suguru-sprigs",
    "name": "Suguru Sprigs",
    "tagline": "Fill regions with digits that never touch their twin.",
    "description": "Fill regions with digits that never touch their twin. Fill each colored region with digits 1 through its size, once each. Two equal digits may never touch, even diagonally. Tap a free cell to cycle its number. Printed clues stay fixed.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/suguru-sprigs/",
    "siteUrl": "https://littlejoyarcade.site/games/suguru-sprigs/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/suguru-sprigs",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a5dba4",
      "to": "#263e34",
      "emoji": "🌱"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Fill each colored region with digits 1 through its size, once each.",
      "Two equal digits may never touch, even diagonally.",
      "Tap a free cell to cycle its number.",
      "Printed clues stay fixed."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:suguru-sprigs:v1"
  },
  {
    "id": "thermo-tiles",
    "name": "Thermo Tiles",
    "tagline": "Fill number grids with rising thermometer paths.",
    "description": "Fill number grids with rising thermometer paths. Each row, column and 2×2 square contains 1 through 4 once each. On each listed thermometer, digits must strictly increase from the bulb to the tip. Coordinates use rows A–D and columns 1–4. Tap an empty cell to cycle its value.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/thermo-tiles/",
    "siteUrl": "https://littlejoyarcade.site/games/thermo-tiles/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/thermo-tiles",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eead84",
      "to": "#502d3a",
      "emoji": "🌡️"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Each row, column and 2×2 square contains 1 through 4 once each.",
      "On each listed thermometer, digits must strictly increase from the bulb to the tip.",
      "Coordinates use rows A–D and columns 1–4.",
      "Tap an empty cell to cycle its value."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:thermo-tiles:v1"
  },
  {
    "id": "pagoda-disks",
    "name": "Pagoda Disks",
    "tagline": "Move a tower without resting a larger disk on a smaller one.",
    "description": "Move a tower without resting a larger disk on a smaller one. Tap a tower to pick its top disk, then another tower to place it. Only a smaller disk may rest on a larger one. Move every disk to the third tower. The puzzle can be solved in 2ⁿ−1 moves.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pagoda-disks/",
    "siteUrl": "https://littlejoyarcade.site/games/pagoda-disks/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pagoda-disks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ebd18f",
      "to": "#3a362f",
      "emoji": "🏯"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a tower to pick its top disk, then another tower to place it.",
      "Only a smaller disk may rest on a larger one.",
      "Move every disk to the third tower.",
      "The puzzle can be solved in 2ⁿ−1 moves."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:pagoda-disks:v1"
  },
  {
    "id": "rune-vault",
    "name": "Rune Vault",
    "tagline": "Crack a hidden rune code with positional feedback.",
    "description": "Crack a hidden rune code with positional feedback. Choose runes to form a code, then press Try. Each exact marker means a correct rune in the correct place; each near marker means a correct rune in the wrong place. Markers do not identify which slots. Repeated runes are allowed. Crack the code within eight tries.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/rune-vault/",
    "siteUrl": "https://littlejoyarcade.site/games/rune-vault/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rune-vault",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d7b3eb",
      "to": "#3f294e",
      "emoji": "🔐"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose runes to form a code, then press Try.",
      "Each exact marker means a correct rune in the correct place; each near marker means a correct rune in the wrong place.",
      "Markers do not identify which slots.",
      "Repeated runes are allowed."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:rune-vault:v1"
  },
  {
    "id": "word-hamper",
    "name": "Word Hamper",
    "tagline": "Discover three hidden families of related words.",
    "description": "Discover three hidden families of related words. Pick four words that form a hidden category; then tap Check. Correct groups lock together and reveal their category. Clear a selection by tapping it again. Find all three categories without a timer.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/word-hamper/",
    "siteUrl": "https://littlejoyarcade.site/games/word-hamper/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-hamper",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#98d4b4",
      "to": "#213d39",
      "emoji": "🧺"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Pick four words that form a hidden category; then tap Check.",
      "Correct groups lock together and reveal their category.",
      "Clear a selection by tapping it again.",
      "Find all three categories without a timer."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:word-hamper:v1"
  },
  {
    "id": "letter-lanterns",
    "name": "Letter Lanterns",
    "tagline": "Reveal a secret word before seven lanterns dim.",
    "description": "Reveal a secret word before seven lanterns dim. Choose letters one by one. All matching positions light up at once; a wrong letter dims a lantern. Reveal the whole word before losing all seven lanterns. Each puzzle has a clue.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/letter-lanterns/",
    "siteUrl": "https://littlejoyarcade.site/games/letter-lanterns/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/letter-lanterns",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ebd18f",
      "to": "#3a362f",
      "emoji": "🔤"
    },
    "highlights": [
      "12 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose letters one by one.",
      "All matching positions light up at once; a wrong letter dims a lantern.",
      "Reveal the whole word before losing all seven lanterns.",
      "Each puzzle has a clue."
    ],
    "levels": "12 puzzle challenges",
    "saveKey": "lja:letter-lanterns:v1"
  },
  {
    "id": "compound-courier",
    "name": "Compound Courier",
    "tagline": "Deliver matching halves to make real compound words.",
    "description": "Deliver matching halves to make real compound words. Choose a word beginning on the left and a word ending on the right. A valid pair joins and is delivered. Match every word; if a pair is not in this puzzle’s list, choose another ending.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/compound-courier/",
    "siteUrl": "https://littlejoyarcade.site/games/compound-courier/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/compound-courier",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8ed6ec",
      "to": "#183848",
      "emoji": "📮"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose a word beginning on the left and a word ending on the right.",
      "A valid pair joins and is delivered.",
      "Match every word; if a pair is not in this puzzle’s list, choose another ending."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:compound-courier:v1"
  },
  {
    "id": "syllable-suitcase",
    "name": "Syllable Suitcase",
    "tagline": "Build clue words from whole syllable tiles.",
    "description": "Build clue words from whole syllable tiles. Choose syllable tiles in order to form the word described by the clue. Each tile is used at most once. Undo or remove the last tile to revise a word. Only whole syllables count.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/syllable-suitcase/",
    "siteUrl": "https://littlejoyarcade.site/games/syllable-suitcase/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/syllable-suitcase",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d7b3eb",
      "to": "#3f294e",
      "emoji": "🧳"
    },
    "highlights": [
      "8 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Choose syllable tiles in order to form the word described by the clue.",
      "Each tile is used at most once.",
      "Undo or remove the last tile to revise a word.",
      "Only whole syllables count."
    ],
    "levels": "8 puzzle challenges",
    "saveKey": "lja:syllable-suitcase:v1"
  },
  {
    "id": "flapjack-flips",
    "name": "Flapjack Flips",
    "tagline": "Sort a pancake stack using prefix flips only.",
    "description": "Sort a pancake stack using prefix flips only. Tap a pancake to flip it together with all pancakes above it. Arrange the stack from smallest at top to largest at bottom. You cannot move one pancake independently.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/flapjack-flips/",
    "siteUrl": "https://littlejoyarcade.site/games/flapjack-flips/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/flapjack-flips",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ebd18f",
      "to": "#3a362f",
      "emoji": "🥞"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a pancake to flip it together with all pancakes above it.",
      "Arrange the stack from smallest at top to largest at bottom.",
      "You cannot move one pancake independently."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:flapjack-flips:v1"
  },
  {
    "id": "twilight-bridge",
    "name": "Twilight Bridge",
    "tagline": "Guide all hikers across before the lantern burns out.",
    "description": "Guide all hikers across before the lantern burns out. One or two hikers can cross at once, carrying the only lantern. A pair walks at the slower hiker’s speed; a return trip also costs time. Choose hikers on the lantern’s side and tap Cross. Everyone must finish on the right within the time limit.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/twilight-bridge/",
    "siteUrl": "https://littlejoyarcade.site/games/twilight-bridge/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/twilight-bridge",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f8b39a",
      "to": "#482e39",
      "emoji": "🌉"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "One or two hikers can cross at once, carrying the only lantern.",
      "A pair walks at the slower hiker’s speed; a return trip also costs time.",
      "Choose hikers on the lantern’s side and tap Cross.",
      "Everyone must finish on the right within the time limit."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:twilight-bridge:v1"
  },
  {
    "id": "binary-blooms",
    "name": "Binary Blooms",
    "tagline": "Light binary petals to match a decimal target.",
    "description": "Light binary petals to match a decimal target. Each bloom has a value of 1, 2, 4, 8 and so on. Tap to turn a bloom on or off; the lit values add together. Make the exact target total. Larger targets add more binary places.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/binary-blooms/",
    "siteUrl": "https://littlejoyarcade.site/games/binary-blooms/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/binary-blooms",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#98d4b4",
      "to": "#213d39",
      "emoji": "💡"
    },
    "highlights": [
      "14 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Each bloom has a value of 1, 2, 4, 8 and so on.",
      "Tap to turn a bloom on or off; the lit values add together.",
      "Make the exact target total.",
      "Larger targets add more binary places."
    ],
    "levels": "14 puzzle challenges",
    "saveKey": "lja:binary-blooms:v1"
  },
  {
    "id": "coin-inspector",
    "name": "Coin Inspector",
    "tagline": "Find the one heavier coin using at most two weighings.",
    "description": "Find the one heavier coin using at most two weighings. Nine identical-looking coins contain exactly one heavier coin. Tap each coin to cycle it from desk to left pan to right pan. Weigh equal sets of coins on the balance. Use at most two weighings to deduce the heavy coin, then tap Guess and its number.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/coin-inspector/",
    "siteUrl": "https://littlejoyarcade.site/games/coin-inspector/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/coin-inspector",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ebd18f",
      "to": "#3a362f",
      "emoji": "🪙"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Nine identical-looking coins contain exactly one heavier coin.",
      "Tap each coin to cycle it from desk to left pan to right pan.",
      "Weigh equal sets of coins on the balance.",
      "Use at most two weighings to deduce the heavy coin, then tap Guess and its number."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:coin-inspector:v1"
  },
  {
    "id": "frog-crossings",
    "name": "Frog Crossings",
    "tagline": "Swap two groups of frogs with forward-only leaps.",
    "description": "Swap two groups of frogs with forward-only leaps. The green frogs move only right; purple frogs move only left. A frog may step into the empty lily pad next to it, or leap over one opposite-colored frog into the empty pad. Swap the two groups completely.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/frog-crossings/",
    "siteUrl": "https://littlejoyarcade.site/games/frog-crossings/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/frog-crossings",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8ed6ec",
      "to": "#183848",
      "emoji": "🐸"
    },
    "highlights": [
      "3 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "The green frogs move only right; purple frogs move only left.",
      "A frog may step into the empty lily pad next to it, or leap over one opposite-colored frog into the empty pad.",
      "Swap the two groups completely."
    ],
    "levels": "3 puzzle challenges",
    "saveKey": "lja:frog-crossings:v1"
  },
  {
    "id": "painted-parishes",
    "name": "Painted Parishes",
    "tagline": "Color each village so connected villages never match.",
    "description": "Color each village so connected villages never match. Tap a village to cycle through the three paint colors. Every village must be colored, and villages joined by a road must have different colors. Solve the entire map using only three hues.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/painted-parishes/",
    "siteUrl": "https://littlejoyarcade.site/games/painted-parishes/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/painted-parishes",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dbb4f0",
      "to": "#38284c",
      "emoji": "🗺️"
    },
    "highlights": [
      "3 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Tap a village to cycle through the three paint colors.",
      "Every village must be colored, and villages joined by a road must have different colors.",
      "Solve the entire map using only three hues."
    ],
    "levels": "3 puzzle challenges",
    "saveKey": "lja:painted-parishes:v1"
  },
  {
    "id": "wayward-watch",
    "name": "Wayward Watch",
    "tagline": "Place the fewest guards to watch every road.",
    "description": "Place the fewest guards to watch every road. A guard stationed at a town watches all roads connected to that town. Tap to add or remove guards. Cover every road using no more than the target number of guards.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/wayward-watch/",
    "siteUrl": "https://littlejoyarcade.site/games/wayward-watch/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/wayward-watch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7cc83",
      "to": "#41382e",
      "emoji": "🛡️"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "A guard stationed at a town watches all roads connected to that town.",
      "Tap to add or remove guards.",
      "Cover every road using no more than the target number of guards."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:wayward-watch:v1"
  },
  {
    "id": "once-around",
    "name": "Once Around",
    "tagline": "Visit each town once on a single continuous journey.",
    "description": "Visit each town once on a single continuous journey. Start at town A. Tap a town linked by a road to the last visited town. Visit every town exactly once. Unlike an edge-tracing puzzle, you do not need to use every road. Undo to retrace a route.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/once-around/",
    "siteUrl": "https://littlejoyarcade.site/games/once-around/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/once-around",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a8dcc1",
      "to": "#264034",
      "emoji": "🚲"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Start at town A.",
      "Tap a town linked by a road to the last visited town.",
      "Visit every town exactly once.",
      "Unlike an edge-tracing puzzle, you do not need to use every road."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:once-around:v1"
  },
  {
    "id": "cable-country",
    "name": "Cable Country",
    "tagline": "Connect every town with the cheapest cable network.",
    "description": "Connect every town with the cheapest cable network. Select roads from the cost list below the map. Build a connected network including every town. A minimum-cost network has no cycles and exactly one fewer roads than towns. Stay within the budget.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/cable-country/",
    "siteUrl": "https://littlejoyarcade.site/games/cable-country/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cable-country",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7cc83",
      "to": "#41382e",
      "emoji": "🛠️"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Select roads from the cost list below the map.",
      "Build a connected network including every town.",
      "A minimum-cost network has no cycles and exactly one fewer roads than towns.",
      "Stay within the budget."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:cable-country:v1"
  },
  {
    "id": "canal-capacity",
    "name": "Canal Capacity",
    "tagline": "Move water through a network without exceeding capacity.",
    "description": "Move water through a network without exceeding capacity. Send water from source S to town T along five directed channels. Tap each channel to cycle its flow from zero up to its capacity. At A and B, inflow must exactly equal outflow (no water created or stored). Deliver the target amount to T.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/canal-capacity/",
    "siteUrl": "https://littlejoyarcade.site/games/canal-capacity/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/canal-capacity",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a2d8eb",
      "to": "#20374b",
      "emoji": "🚰"
    },
    "highlights": [
      "5 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Send water from source S to town T along five directed channels.",
      "Tap each channel to cycle its flow from zero up to its capacity.",
      "At A and B, inflow must exactly equal outflow (no water created or stored).",
      "Deliver the target amount to T."
    ],
    "levels": "5 puzzle challenges",
    "saveKey": "lja:canal-capacity:v1"
  },
  {
    "id": "ferry-conundrum",
    "name": "Ferry Conundrum",
    "tagline": "Ferry incompatible passengers across safely.",
    "description": "Ferry incompatible passengers across safely. The ferryman can take up to the boat’s passenger capacity, or cross alone. On a bank without the ferryman, no incompatible pair listed in the clue may remain together. Select passengers on the boat’s bank, then Sail. Everyone must reach the far bank.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/ferry-conundrum/",
    "siteUrl": "https://littlejoyarcade.site/games/ferry-conundrum/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ferry-conundrum",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a8dcc1",
      "to": "#264034",
      "emoji": "⛵"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "The ferryman can take up to the boat’s passenger capacity, or cross alone.",
      "On a bank without the ferryman, no incompatible pair listed in the clue may remain together.",
      "Select passengers on the boat’s bank, then Sail.",
      "Everyone must reach the far bank."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:ferry-conundrum:v1"
  },
  {
    "id": "switchyard-stack",
    "name": "Switchyard Stack",
    "tagline": "Reorder rail wagons with a last-in-first-out siding.",
    "description": "Reorder rail wagons with a last-in-first-out siding. The input track releases wagons only from its front. Send the next wanted wagon straight to the output, or park it in the siding. The siding releases only its most recently parked wagon. Build the departure train 1, 2, 3 and so on.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/switchyard-stack/",
    "siteUrl": "https://littlejoyarcade.site/games/switchyard-stack/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/switchyard-stack",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0af9e",
      "to": "#4e2f3a",
      "emoji": "🚃"
    },
    "highlights": [
      "5 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "The input track releases wagons only from its front.",
      "Send the next wanted wagon straight to the output, or park it in the siding.",
      "The siding releases only its most recently parked wagon.",
      "Build the departure train 1, 2, 3 and so on."
    ],
    "levels": "5 puzzle challenges",
    "saveKey": "lja:switchyard-stack:v1"
  },
  {
    "id": "shortcut-scout",
    "name": "Shortcut Scout",
    "tagline": "Find the cheapest route across a weighted trail map.",
    "description": "Find the cheapest route across a weighted trail map. Start at A and tap a neighboring town connected by a road. Each road has a distance label; add distances as you travel. Reach the last town within the shortest-route budget. No revisiting towns; use Undo to try a different route.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/shortcut-scout/",
    "siteUrl": "https://littlejoyarcade.site/games/shortcut-scout/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/shortcut-scout",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a2d8eb",
      "to": "#20374b",
      "emoji": "🧭"
    },
    "highlights": [
      "4 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Start at A and tap a neighboring town connected by a road.",
      "Each road has a distance label; add distances as you travel.",
      "Reach the last town within the shortest-route budget.",
      "No revisiting towns; use Undo to try a different route."
    ],
    "levels": "4 puzzle challenges",
    "saveKey": "lja:shortcut-scout:v1"
  },
  {
    "id": "workshop-order",
    "name": "Workshop Order",
    "tagline": "Plan jobs in dependency order before each deadline.",
    "description": "Plan jobs in dependency order before each deadline. Every job lists required earlier jobs and a latest position (e.g. by 3 means first, second or third). Complete each job exactly once and in a valid order, meeting every deadline. Tap a job to perform it; Undo if you make the schedule impossible.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/workshop-order/",
    "siteUrl": "https://littlejoyarcade.site/games/workshop-order/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/workshop-order",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a8dcc1",
      "to": "#264034",
      "emoji": "🗓️"
    },
    "highlights": [
      "5 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Every job lists required earlier jobs and a latest position (for example by 3 means first, second or third).",
      "Complete each job exactly once and in a valid order, meeting every deadline.",
      "Tap a job to perform it; Undo if you make the schedule impossible."
    ],
    "levels": "5 puzzle challenges",
    "saveKey": "lja:workshop-order:v1"
  },
  {
    "id": "venn-vases",
    "name": "Venn Vases",
    "tagline": "Sort gems into overlapping sets using counts.",
    "description": "Sort gems into overlapping sets using counts. Fill seven distinct regions with 0–3 gems. A, B and C totals include every region bearing that letter. AB, AC and BC totals include the shared three-way region. Match all printed totals by tapping each region to cycle its number.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/venn-vases/",
    "siteUrl": "https://littlejoyarcade.site/games/venn-vases/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/venn-vases",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dbb4f0",
      "to": "#38284c",
      "emoji": "⚱️"
    },
    "highlights": [
      "5 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Fill seven distinct regions with 0–3 gems.",
      "A, B and C totals include every region bearing that letter.",
      "AB, AC and BC totals include the shared three-way region.",
      "Match all printed totals by tapping each region to cycle its number."
    ],
    "levels": "5 puzzle challenges",
    "saveKey": "lja:venn-vases:v1"
  },
  {
    "id": "number-leap",
    "name": "Number Leap",
    "tagline": "Leap exactly the distance written on your stepping stone.",
    "description": "Leap exactly the distance written on your stepping stone. Start on the first stone. The number on your current stone is the exact distance you must jump forwards or backwards along the line. Tap a reachable stone; do not revisit any stone. Reach the star at the far end.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/number-leap/",
    "siteUrl": "https://littlejoyarcade.site/games/number-leap/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/number-leap",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f0af9e",
      "to": "#4e2f3a",
      "emoji": "🔢"
    },
    "highlights": [
      "6 solvable puzzle challenges",
      "Touch and keyboard controls, undo and local resume",
      "Optional sound and particle effects"
    ],
    "howToPlay": [
      "Start on the first stone.",
      "The number on your current stone is the exact distance you must jump forwards or backwards along the line.",
      "Tap a reachable stone; do not revisit any stone.",
      "Reach the star at the far end."
    ],
    "levels": "6 puzzle challenges",
    "saveKey": "lja:number-leap:v1"
  },
  {
    "id": "dawn-four",
    "name": "Dawn Four",
    "tagline": "Drop four golden suns in a line.",
    "description": "Drop a sun in any nonfull column. The moon responds. Get four in a row horizontally, vertically or diagonally before the moon.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/dawn-four/",
    "siteUrl": "https://littlejoyarcade.site/games/dawn-four/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/dawn-four",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f3bf61",
      "to": "#644968",
      "emoji": "🌅"
    },
    "highlights": [
      "Drop four golden suns in a line.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Drop a sun in any nonfull column. The moon responds. Get four in a row horizontally, vertically or diagonally before the moon.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:dawn-four:v1"
  },
  {
    "id": "copper-nim",
    "name": "Copper Nim",
    "tagline": "Leave the last winning pile empty.",
    "description": "Take any positive number from one pile. The owl takes its turn. Whoever takes the final counter wins. Try the small lesson and tougher starting positions.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/copper-nim/",
    "siteUrl": "https://littlejoyarcade.site/games/copper-nim/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/copper-nim",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6ac70",
      "to": "#654e43",
      "emoji": "🪙"
    },
    "highlights": [
      "Leave the last winning pile empty.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Take any positive number from one pile. The owl takes its turn. Whoever takes the final counter wins. Try the small lesson and tougher starting positions.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:copper-nim:v1"
  },
  {
    "id": "cedar-shutbox",
    "name": "Cedar Shutbox",
    "tagline": "Close every numbered flap.",
    "description": "Select open numbered flaps that add up to the rolled dice, then close them. Use every flap across five fixed teaching rolls. No wagers.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cedar-shutbox/",
    "siteUrl": "https://littlejoyarcade.site/games/cedar-shutbox/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cedar-shutbox",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e9ce8c",
      "to": "#4e655d",
      "emoji": "🎲"
    },
    "highlights": [
      "Close every numbered flap.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Select open numbered flaps that add up to the rolled dice, then close them. Use every flap across five fixed teaching rolls. No wagers.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:cedar-shutbox:v1"
  },
  {
    "id": "willow-golf-cards",
    "name": "Willow Golf Cards",
    "tagline": "Clear the fairway by rank.",
    "description": "Remove the exposed bottom card of any stack if its rank is exactly one above or below the waste card. Turn the stock when stuck. No wrap between king and ace.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/willow-golf-cards/",
    "siteUrl": "https://littlejoyarcade.site/games/willow-golf-cards/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/willow-golf-cards",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffce8c",
      "to": "#506b5a",
      "emoji": "🃏"
    },
    "highlights": [
      "Clear the fairway by rank.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Remove the exposed bottom card of any stack if its rank is exactly one above or below the waste card. Turn the stock when stuck. No wrap between king and ace.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:willow-golf-cards:v1"
  },
  {
    "id": "sunset-pyramid",
    "name": "Sunset Pyramid",
    "tagline": "Pair exposed cards to thirteen.",
    "description": "Remove uncovered pairs whose ranks sum to 13; kings leave alone. Two cards directly below must be removed before a card above is exposed.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/sunset-pyramid/",
    "siteUrl": "https://littlejoyarcade.site/games/sunset-pyramid/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sunset-pyramid",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f1b77c",
      "to": "#6d4257",
      "emoji": "🔺"
    },
    "highlights": [
      "Pair exposed cards to thirteen.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Remove uncovered pairs whose ranks sum to 13; kings leave alone. Two cards directly below must be removed before a card above is exposed.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:sunset-pyramid:v1"
  },
  {
    "id": "ribbon-accordion",
    "name": "Ribbon Accordion",
    "tagline": "Compress a ribbon of cards.",
    "description": "Select a card and move it onto the card one or three places to its left if rank or suit matches. Collapse the row into a single pile.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ribbon-accordion/",
    "siteUrl": "https://littlejoyarcade.site/games/ribbon-accordion/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ribbon-accordion",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#edb1d5",
      "to": "#5c4869",
      "emoji": "🎴"
    },
    "highlights": [
      "Compress a ribbon of cards.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Select a card and move it onto the card one or three places to its left if rank or suit matches. Collapse the row into a single pile.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:ribbon-accordion:v1"
  },
  {
    "id": "ridge-tripeaks",
    "name": "Ridge Tripeaks",
    "tagline": "Climb three card ridges.",
    "description": "Select any exposed card one rank higher or lower than the waste. Removing a card exposes the buried card above it when both supports are gone. Draw a spare if needed.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/ridge-tripeaks/",
    "siteUrl": "https://littlejoyarcade.site/games/ridge-tripeaks/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ridge-tripeaks",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e9ba77",
      "to": "#475970",
      "emoji": "⛰️"
    },
    "highlights": [
      "Climb three card ridges.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Select any exposed card one rank higher or lower than the waste. Removing a card exposes the buried card above it when both supports are gone. Draw a spare if needed.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:ridge-tripeaks:v1"
  },
  {
    "id": "acorn-eights",
    "name": "Acorn Eights",
    "tagline": "Empty your hand against an owl.",
    "description": "Play a card matching the top card by rank or suit. Eight is wild; choose its printed suit. The owl plays a legal card or passes. Empty your hand first.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/acorn-eights/",
    "siteUrl": "https://littlejoyarcade.site/games/acorn-eights/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acorn-eights",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4bc88",
      "to": "#68523c",
      "emoji": "🍂"
    },
    "highlights": [
      "Empty your hand against an owl.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Play a card matching the top card by rank or suit. Eight is wild; choose its printed suit. The owl plays a legal card or passes. Empty your hand first.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:acorn-eights:v1"
  },
  {
    "id": "harvest-sets",
    "name": "Harvest Sets",
    "tagline": "Trade cards to collect fruit quartets.",
    "description": "Ask the hedgehog for a rank you hold. If it has that rank you receive all copies; otherwise draw from the pond. Complete two four-card sets before it does.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/harvest-sets/",
    "siteUrl": "https://littlejoyarcade.site/games/harvest-sets/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/harvest-sets",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e7aa76",
      "to": "#5c694e",
      "emoji": "🍎"
    },
    "highlights": [
      "Trade cards to collect fruit quartets.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Ask the hedgehog for a rank you hold. If it has that rank you receive all copies; otherwise draw from the pond. Complete two four-card sets before it does.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:harvest-sets:v1"
  },
  {
    "id": "pebble-holes",
    "name": "Pebble Holes",
    "tagline": "Jump down to a single pebble.",
    "description": "Select a pebble, then jump over exactly one orthogonal neighboring pebble into an empty hole. The jumped pebble is removed. Finish with one.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pebble-holes/",
    "siteUrl": "https://littlejoyarcade.site/games/pebble-holes/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pebble-holes",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4cb96",
      "to": "#52606a",
      "emoji": "🪨"
    },
    "highlights": [
      "Jump down to a single pebble.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Select a pebble, then jump over exactly one orthogonal neighboring pebble into an empty hole. The jumped pebble is removed. Finish with one.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:pebble-holes:v1"
  },
  {
    "id": "clockwork-dice",
    "name": "Clockwork Dice",
    "tagline": "Roll a five-die library of patterns.",
    "description": "Lock dice you want to keep and roll the rest up to twice. Complete the requested pattern: a pair, sequence, or three alike. Teaching rolls are repeatable, no stakes.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/clockwork-dice/",
    "siteUrl": "https://littlejoyarcade.site/games/clockwork-dice/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clockwork-dice",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f1bd85",
      "to": "#645475",
      "emoji": "🎲"
    },
    "highlights": [
      "Roll a five-die library of patterns.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Lock dice you want to keep and roll the rest up to twice. Complete the requested pattern: a pair, sequence, or three alike. Teaching rolls are repeatable, no stakes.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:clockwork-dice:v1"
  },
  {
    "id": "fern-lowlands",
    "name": "Fern Lowlands",
    "tagline": "Restore a meadow with limited seed.",
    "description": "Plant flowers to attract pollinators. Native grass costs one seed, flowers cost two, ponds cost three. Restore at least six biodiversity points and one pond with limited seeds.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fern-lowlands/",
    "siteUrl": "https://littlejoyarcade.site/games/fern-lowlands/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fern-lowlands",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#90d4a3",
      "to": "#33645b",
      "emoji": "🌿"
    },
    "highlights": [
      "Restore a meadow with limited seed.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Plant flowers to attract pollinators. Native grass costs one seed, flowers cost two, ponds cost three. Restore at least six biodiversity points and one pond with limited seeds.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:fern-lowlands:v1"
  },
  {
    "id": "orchid-auction",
    "name": "Orchid Exchange",
    "tagline": "Trade cuttings at fair prices.",
    "description": "Trade at three exhibitions with posted changing prices. Buy low, sell high. Start with 8 tokens and end with at least 12, no debt or wagers.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/orchid-auction/",
    "siteUrl": "https://littlejoyarcade.site/games/orchid-auction/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchid-auction",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#efafd3",
      "to": "#644869",
      "emoji": "🌸"
    },
    "highlights": [
      "Trade cuttings at fair prices.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Trade at three exhibitions with posted changing prices. Buy low, sell high. Start with 8 tokens and end with at least 12, no debt or wagers.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:orchid-auction:v1"
  },
  {
    "id": "hearth-bakery",
    "name": "Hearth Bakery",
    "tagline": "Bake three orders in one oven.",
    "description": "Each loaf needs its exact number of oven ticks. Load one or two trays, bake a tick, and unload at the right moment. Overbaking loses the order.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/hearth-bakery/",
    "siteUrl": "https://littlejoyarcade.site/games/hearth-bakery/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hearth-bakery",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#edb579",
      "to": "#6f4c42",
      "emoji": "🥖"
    },
    "highlights": [
      "Bake three orders in one oven.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Each loaf needs its exact number of oven ticks. Load one or two trays, bake a tick, and unload at the right moment. Overbaking loses the order.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:hearth-bakery:v1"
  },
  {
    "id": "cider-cellar",
    "name": "Cider Cellar",
    "tagline": "Blend sweet and tart apple juice.",
    "description": "Fill a five-cup blend from three orchards with different acidity. Hit the target acidity exactly and include at least one sweet and one tart cup. Empty and restart blend if needed.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cider-cellar/",
    "siteUrl": "https://littlejoyarcade.site/games/cider-cellar/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cider-cellar",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e1c477",
      "to": "#616134",
      "emoji": "🍏"
    },
    "highlights": [
      "Blend sweet and tart apple juice.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Fill a five-cup blend from three orchards with different acidity. Hit the target acidity exactly and include at least one sweet and one tart cup. Empty and restart blend if needed.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:cider-cellar:v1"
  },
  {
    "id": "marsh-reserve",
    "name": "Marsh Reserve",
    "tagline": "Guide wildlife through seasonal water.",
    "description": "Each week rain changes pond depth. Open or close the sluice before advancing. Keep water between 2 and 6 after the weather for all four weeks.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/marsh-reserve/",
    "siteUrl": "https://littlejoyarcade.site/games/marsh-reserve/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/marsh-reserve",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a9d4c8",
      "to": "#36586a",
      "emoji": "🦆"
    },
    "highlights": [
      "Guide wildlife through seasonal water.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Each week rain changes pond depth. Open or close the sluice before advancing. Keep water between 2 and 6 after the weather for all four weeks.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:marsh-reserve:v1"
  },
  {
    "id": "riverside-inn",
    "name": "Riverside Inn",
    "tagline": "Give traveling guests the right room.",
    "description": "Three rooms have different capacities and features. Assign each guest party a fitting vacant room. One party per room; guests leave after the round.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/riverside-inn/",
    "siteUrl": "https://littlejoyarcade.site/games/riverside-inn/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/riverside-inn",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#efc38d",
      "to": "#52677e",
      "emoji": "🏡"
    },
    "highlights": [
      "Give traveling guests the right room.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Three rooms have different capacities and features. Assign each guest party a fitting vacant room. One party per room; guests leave after the round.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:riverside-inn:v1"
  },
  {
    "id": "apple-press",
    "name": "Apple Press",
    "tagline": "Press orders without mixing varieties.",
    "description": "Load apples in a two-slot press, then squeeze. Orders request exactly two apples of the same variety; mixed presses waste fruit. Fill three specified orders.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/apple-press/",
    "siteUrl": "https://littlejoyarcade.site/games/apple-press/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/apple-press",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f2a774",
      "to": "#664943",
      "emoji": "🧺"
    },
    "highlights": [
      "Press orders without mixing varieties.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Load apples in a two-slot press, then squeeze. Orders request exactly two apples of the same variety; mixed presses waste fruit. Fill three specified orders.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:apple-press:v1"
  },
  {
    "id": "cottage-postmaster",
    "name": "Cottage Postmaster",
    "tagline": "Sort a little route by postage weight.",
    "description": "Choose parcels for a two-parcel mail pouch. The combined weight must exactly match the route allowance. Send all three pouches without losing a parcel.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cottage-postmaster/",
    "siteUrl": "https://littlejoyarcade.site/games/cottage-postmaster/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cottage-postmaster",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f2c088",
      "to": "#6d5544",
      "emoji": "📬"
    },
    "highlights": [
      "Sort a little route by postage weight.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Choose parcels for a two-parcel mail pouch. The combined weight must exactly match the route allowance. Send all three pouches without losing a parcel.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:cottage-postmaster:v1"
  },
  {
    "id": "lantern-library",
    "name": "Lantern Library",
    "tagline": "Lend books and use the return desk.",
    "description": "A library patron wants a category. Lend the matching book; after two patrons the first returns their book. Route all orders without offering the wrong category.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lantern-library/",
    "siteUrl": "https://littlejoyarcade.site/games/lantern-library/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lantern-library",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d8b8e6",
      "to": "#524770",
      "emoji": "📚"
    },
    "highlights": [
      "Lend books and use the return desk.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "A library patron wants a category. Lend the matching book; after two patrons the first returns their book. Route all orders without offering the wrong category.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:lantern-library:v1"
  },
  {
    "id": "forest-caravan",
    "name": "Forest Caravan",
    "tagline": "Shop for supplies before three trails.",
    "description": "Buy rations using limited coins. Each trail consumes its listed rations; gather one ration for free at camp once per stop. Finish all three trails with coins remaining.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/forest-caravan/",
    "siteUrl": "https://littlejoyarcade.site/games/forest-caravan/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/forest-caravan",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#cfce8d",
      "to": "#405d52",
      "emoji": "🛤️"
    },
    "highlights": [
      "Shop for supplies before three trails.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Buy rations using limited coins. Each trail consumes its listed rations; gather one ration for free at camp once per stop. Finish all three trails with coins remaining.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:forest-caravan:v1"
  },
  {
    "id": "honeyed-teahouse",
    "name": "Honeyed Teahouse",
    "tagline": "Serve three blends at the right temperature.",
    "description": "Adjust the kettle by 10 degrees. Each tea order has a temperature and leaf type. Add matching leaves, then pour at the exact temperature.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/honeyed-teahouse/",
    "siteUrl": "https://littlejoyarcade.site/games/honeyed-teahouse/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/honeyed-teahouse",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eacb88",
      "to": "#626a42",
      "emoji": "🍵"
    },
    "highlights": [
      "Serve three blends at the right temperature.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Adjust the kettle by 10 degrees. Each tea order has a temperature and leaf type. Add matching leaves, then pour at the exact temperature.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:honeyed-teahouse:v1"
  },
  {
    "id": "acorn-rescue-center",
    "name": "Acorn Rescue Center",
    "tagline": "Care for woodland animals on a budget.",
    "description": "Each patient needs food and rest points. Treat the animal with the most urgent remaining need. Food costs one ration; rest costs one bed turn. Release all three healthy patients.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/acorn-rescue-center/",
    "siteUrl": "https://littlejoyarcade.site/games/acorn-rescue-center/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acorn-rescue-center",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4bd8d",
      "to": "#5b5f46",
      "emoji": "🦔"
    },
    "highlights": [
      "Care for woodland animals on a budget.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Each patient needs food and rest points. Treat the animal with the most urgent remaining need. Food costs one ration; rest costs one bed turn. Release all three healthy patients.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:acorn-rescue-center:v1"
  },
  {
    "id": "glasshouse-scheduler",
    "name": "Glasshouse Scheduler",
    "tagline": "Plan lights, heat, and watering on one circuit.",
    "description": "Three days have different electric limits. Each task consumes the listed units; fit all tasks without exceeding each circuit. Select an appliance then a day.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/glasshouse-scheduler/",
    "siteUrl": "https://littlejoyarcade.site/games/glasshouse-scheduler/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/glasshouse-scheduler",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b5de9b",
      "to": "#3c6054",
      "emoji": "🪴"
    },
    "highlights": [
      "Plan lights, heat, and watering on one circuit.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Three days have different electric limits. Each task consumes the listed units; fit all tasks without exceeding each circuit. Select an appliance then a day.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:glasshouse-scheduler:v1"
  },
  {
    "id": "peach-tree-pruner",
    "name": "Peach Tree Pruner",
    "tagline": "Prune a small orchard to balance growth.",
    "description": "Three branches have fruits and leaf loads. Prune one leaf from a branch to reduce load; harvest fruit reduces load by two. Leave exactly one fruit on each branch and max load 3.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/peach-tree-pruner/",
    "siteUrl": "https://littlejoyarcade.site/games/peach-tree-pruner/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/peach-tree-pruner",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#efa684",
      "to": "#4d644c",
      "emoji": "🌳"
    },
    "highlights": [
      "Prune a small orchard to balance growth.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Three branches have fruits and leaf loads. Prune one leaf from a branch to reduce load; harvest fruit reduces load by two. Leave exactly one fruit on each branch and max load 3.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:peach-tree-pruner:v1"
  },
  {
    "id": "fable-bookbinder",
    "name": "Fable Bookbinder",
    "tagline": "Make books using exact supplies.",
    "description": "Fold a signature using two sheets, sew it with one thread, then bind two sewn signatures with one cover. Prepare two books without wasting supplies.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fable-bookbinder/",
    "siteUrl": "https://littlejoyarcade.site/games/fable-bookbinder/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fable-bookbinder",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d6b8ec",
      "to": "#604779",
      "emoji": "📖"
    },
    "highlights": [
      "Make books using exact supplies.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Fold a signature using two sheets, sew it with one thread, then bind two sewn signatures with one cover. Prepare two books without wasting supplies.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:fable-bookbinder:v1"
  },
  {
    "id": "copper-signal-box",
    "name": "Copper Signal Box",
    "tagline": "Release trains into open platforms.",
    "description": "Trains arrive in order and each chooses a platform. A platform stays occupied until you dispatch its train. Avoid routing into an occupied platform and send all five trains.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/copper-signal-box/",
    "siteUrl": "https://littlejoyarcade.site/games/copper-signal-box/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/copper-signal-box",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f6c779",
      "to": "#49596d",
      "emoji": "🚦"
    },
    "highlights": [
      "Release trains into open platforms.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Trains arrive in order and each chooses a platform. A platform stays occupied until you dispatch its train. Avoid routing into an occupied platform and send all five trains.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:copper-signal-box:v1"
  },
  {
    "id": "turtle-nursery",
    "name": "Turtle Nursery",
    "tagline": "Tend three nest clutches before hatch day.",
    "description": "Each nest requires its own ordered care routine. Select a clutch, then mist or shade or warm according to its next symbol. Correct care restores a step; incorrect care undoes progress for that clutch.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/turtle-nursery/",
    "siteUrl": "https://littlejoyarcade.site/games/turtle-nursery/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/turtle-nursery",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c2d99c",
      "to": "#4b6d64",
      "emoji": "🐢"
    },
    "highlights": [
      "Tend three nest clutches before hatch day.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Each nest requires its own ordered care routine. Select a clutch, then mist or shade or warm according to its next symbol. Correct care restores a step; incorrect care undoes progress for that clutch.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:turtle-nursery:v1"
  },
  {
    "id": "mineral-museum",
    "name": "Mineral Museum",
    "tagline": "Build displays with complete mineral families.",
    "description": "Three displays have two spaces each; each requires different specimen types. Place each specimen into its matching family display. A display scores only if it contains both requested types.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/mineral-museum/",
    "siteUrl": "https://littlejoyarcade.site/games/mineral-museum/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mineral-museum",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a7c8ef",
      "to": "#425a7c",
      "emoji": "💎"
    },
    "highlights": [
      "Build displays with complete mineral families.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Three displays have two spaces each; each requires different specimen types. Place each specimen into its matching family display. A display scores only if it contains both requested types.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:mineral-museum:v1"
  },
  {
    "id": "postcard-corner-shop",
    "name": "Postcard Corner Shop",
    "tagline": "Make exact change for customers.",
    "description": "Give exact change using 1, 2 or 5 token coins from the till. Choose coins then hand them over. Return selected coins if you change your mind. Serve three customers.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/postcard-corner-shop/",
    "siteUrl": "https://littlejoyarcade.site/games/postcard-corner-shop/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/postcard-corner-shop",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e2c29a",
      "to": "#746050",
      "emoji": "🏪"
    },
    "highlights": [
      "Make exact change for customers.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Give exact change using 1, 2 or 5 token coins from the till. Choose coins then hand them over. Return selected coins if you change your mind. Serve three customers.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:postcard-corner-shop:v1"
  },
  {
    "id": "misty-tile-line",
    "name": "Misty Tile Line",
    "tagline": "Complete a domino path from the ends.",
    "description": "Start with tile 1–2. Add a domino to either end if its matching number touches the existing line. Flip automatically. Use all six dominoes.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/misty-tile-line/",
    "siteUrl": "https://littlejoyarcade.site/games/misty-tile-line/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/misty-tile-line",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c8dbd4",
      "to": "#475f6c",
      "emoji": "🁢"
    },
    "highlights": [
      "Complete a domino path from the ends.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Start with tile 1–2. Add a domino to either end if its matching number touches the existing line. Flip automatically. Use all six dominoes.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:misty-tile-line:v1"
  },
  {
    "id": "goldfinch-festival",
    "name": "Goldfinch Festival",
    "tagline": "Plan four acts on two stages.",
    "description": "Acts have durations and setup needs. Allocate each performer to one of two stages; quiet and loud acts cannot share a stage. Keep both stages within time limits.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/goldfinch-festival/",
    "siteUrl": "https://littlejoyarcade.site/games/goldfinch-festival/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/goldfinch-festival",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f4d986",
      "to": "#666647",
      "emoji": "🐦"
    },
    "highlights": [
      "Plan four acts on two stages.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Acts have durations and setup needs. Allocate each performer to one of two stages; quiet and loud acts cannot share a stage. Keep both stages within time limits.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "Replayable round",
    "saveKey": "lja:goldfinch-festival:v1"
  },
  {
    "id": "cedar-timberyard",
    "name": "Cedar Timberyard",
    "tagline": "Cut exact boards from stock.",
    "description": "Two raw logs have fixed lengths. Select a log then cut one outstanding requested length. The remainder stays available; fulfil every order without buying new wood.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.0.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cedar-timberyard/",
    "siteUrl": "https://littlejoyarcade.site/games/cedar-timberyard/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cedar-timberyard",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dec29a",
      "to": "#625544",
      "emoji": "🪵"
    },
    "highlights": [
      "Cut exact boards from stock.",
      "Touch and keyboard play with local resume",
      "Optional shared sound and particle effects"
    ],
    "howToPlay": [
      "Two raw logs have fixed lengths. Select a log then cut one outstanding requested length. The remainder stays available; fulfil every order without buying new wood.",
      "Tap buttons or use Tab and Enter.",
      "Use the gear to customize effects and Retry to restart."
    ],
    "levels": "3 rounds",
    "saveKey": "lja:cedar-timberyard:v1"
  },
  {
    "id": "curtain-call",
    "name": "Curtain Call",
    "tagline": "Seat every theater group before the curtain rises.",
    "description": "Allocate neighboring theater seats to groups of different sizes, respecting blocked chairs, row requests and aisle preferences.",
    "categories": [
      "Puzzle",
      "Logic",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/curtain-call/",
    "siteUrl": "https://littlejoyarcade.site/games/curtain-call/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/curtain-call",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#ad7b98",
      "to": "#403343",
      "emoji": "🎭"
    },
    "highlights": [
      "12 guaranteed-solvable theater seating puzzles",
      "Contiguous groups with row and aisle requests",
      "Undo, clear a group, hints and local resume"
    ],
    "howToPlay": [
      "Select a group and tap the first chair of a contiguous block.",
      "Respect blocked chairs, row requests and aisle-end preferences.",
      "Seat every group; move or clear any group when needed."
    ],
    "levels": "12 theater seating puzzles",
    "saveKey": "lja:curtain-call:v1"
  },
  {
    "id": "hoop-loom",
    "name": "Hoop Loom",
    "tagline": "Weave a ribbon through the hoops.",
    "description": "Guide a luminous ribbon through moving embroidery hoops in order. Keep the ribbon moving and avoid snagging its trailing string on thorns.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/hoop-loom/",
    "siteUrl": "https://littlejoyarcade.site/games/hoop-loom/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hoop-loom",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#cc84ae",
      "to": "#4a3568",
      "emoji": "🧵"
    },
    "highlights": [
      "18 moving hoops",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Drag the ribbon tip or use arrows. Pass through the gold hoop, then the next; avoid the prickly burrs. Thread 18 hoops."
    ],
    "levels": "18 moving hoops",
    "saveKey": "lja:hoop-loom:v1"
  },
  {
    "id": "orchard-seesaw",
    "name": "Orchard Seesaw",
    "tagline": "Tip the tray. Toss the apples home.",
    "description": "Slide a lever to catch falling apples on either end, then tap the opposite end to launch them over to the orchard basket.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/orchard-seesaw/",
    "siteUrl": "https://littlejoyarcade.site/games/orchard-seesaw/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchard-seesaw",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e6b46d",
      "to": "#496d56",
      "emoji": "🍎"
    },
    "highlights": [
      "15 apples · timed catches",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Tap the left or right end to lower it and catch apples. Tap opposite side to toss a caught apple into its matching basket. Deliver 15 apples."
    ],
    "levels": "15 apples · timed catches",
    "saveKey": "lja:orchard-seesaw:v1"
  },
  {
    "id": "pogo-post",
    "name": "Pogo Post",
    "tagline": "Charge a hop. Stick the landing.",
    "description": "A spring-powered messenger leaps across a string of tiny rooftop platforms. Hold to charge and release at the right height; steer in midair.",
    "categories": [
      "Physics",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pogo-post/",
    "siteUrl": "https://littlejoyarcade.site/games/pogo-post/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pogo-post",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d8ad62",
      "to": "#344770",
      "emoji": "🦘"
    },
    "highlights": [
      "12 rooftop pads",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Hold down to charge, release to hop. Drag left or right in the air or use arrows. Land on the next platform rather than the street. Make 12 deliveries."
    ],
    "levels": "12 rooftop pads",
    "saveKey": "lja:pogo-post:v1"
  },
  {
    "id": "carousel-maze",
    "name": "Carousel Maze",
    "tagline": "Turn the gates. Outsmart the clock.",
    "description": "Rotate the maze's nested rings until their openings align, then move the explorer outward. Escape through eight concentric paths before the clock runs out.",
    "categories": [
      "Arcade",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/carousel-maze/",
    "siteUrl": "https://littlejoyarcade.site/games/carousel-maze/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/carousel-maze",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b9a2ed",
      "to": "#343968",
      "emoji": "🎠"
    },
    "highlights": [
      "8 ring gates · clock",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Drag around the outside to rotate the current ring, then tap the centre to step outward through its opening. Arrows rotate, Space moves. Escape eight rings."
    ],
    "levels": "8 ring gates · clock",
    "saveKey": "lja:carousel-maze:v1"
  },
  {
    "id": "pulse-glass",
    "name": "Pulse Glass",
    "tagline": "Tap as the rings align.",
    "description": "A visual rhythm challenge with colour-coded expanding rings and crisp timing windows. Catch the ring exactly when it reaches the bright rim with taps or keyboard hits.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pulse-glass/",
    "siteUrl": "https://littlejoyarcade.site/games/pulse-glass/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pulse-glass",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#89b8ed",
      "to": "#594284",
      "emoji": "💠"
    },
    "highlights": [
      "25 rhythm hits",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Tap anywhere or Space when the moving glass ring overlaps the bright timing rim. Consecutive perfect hits build streaks. Land 25 hits before five misses."
    ],
    "levels": "25 rhythm hits",
    "saveKey": "lja:pulse-glass:v1"
  },
  {
    "id": "paw-pop",
    "name": "Paw Pop",
    "tagline": "Catch the sneaky squeakers.",
    "description": "A cat's paw snaps at pop-up squeakers in a tiny patchwork table. Choose the mouse tokens and avoid prickly toy decoys before the timer runs out.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/paw-pop/",
    "siteUrl": "https://littlejoyarcade.site/games/paw-pop/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/paw-pop",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f5c0a5",
      "to": "#885d76",
      "emoji": "🐾"
    },
    "highlights": [
      "25 mice · decoys",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Tap a mouse as it peeps out of a pocket. Leave the toy cactus alone. Use arrows and Space on desktop. Catch 25 mice before the timer ends."
    ],
    "levels": "25 mice · decoys",
    "saveKey": "lja:paw-pop:v1"
  },
  {
    "id": "bounce-lantern",
    "name": "Bounce Lantern",
    "tagline": "Leap between the glowing walls.",
    "description": "A little lantern bounces between two rising walls. Tap to launch off a wall, hold to control lift, and land on the next glowing perch.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/bounce-lantern/",
    "siteUrl": "https://littlejoyarcade.site/games/bounce-lantern/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bounce-lantern",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f5d17f",
      "to": "#4d526b",
      "emoji": "🏮"
    },
    "highlights": [
      "12 alternating perches",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Tap or Space to bounce from a wall perch. Hold for a moment to rise higher. Aim for the lit perch on the other wall. Light 12 perches."
    ],
    "levels": "12 alternating perches",
    "saveKey": "lja:bounce-lantern:v1"
  },
  {
    "id": "curl-club",
    "name": "Curl Club",
    "tagline": "Slide a stone into the house.",
    "description": "Aim a curling stone manually, release for speed, and sweep the ice to extend its glide. Score with precise stops inside the target rings.",
    "categories": [
      "Physics",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/curl-club/",
    "siteUrl": "https://littlejoyarcade.site/games/curl-club/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/curl-club",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e6f3fd",
      "to": "#5277a1",
      "emoji": "🥌"
    },
    "highlights": [
      "10 scoring stones · 5 misses",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Drag backward from the stone then release. Arrow keys aim and set speed, Space launches. Hold during glide to reduce friction. Score 10 stones in the house."
    ],
    "levels": "10 scoring stones · 5 misses",
    "saveKey": "lja:curl-club:v1"
  },
  {
    "id": "moonblink",
    "name": "Moonblink",
    "tagline": "Blink safely between moon tiles.",
    "description": "Teleport between illuminated moonlit tiles while timed rows and columns flash with light. Collect the silver motes before the glow catches you.",
    "categories": [
      "Arcade",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/moonblink/",
    "siteUrl": "https://littlejoyarcade.site/games/moonblink/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moonblink",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a5b8ff",
      "to": "#31365f",
      "emoji": "🌙"
    },
    "highlights": [
      "20 motes · changing light",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Tap an adjacent tile to blink there, or move with arrows. Flashing warning tiles become bright hazards. Collect 20 motes; avoid the light."
    ],
    "levels": "20 motes · changing light",
    "saveKey": "lja:moonblink:v1"
  },
  {
    "id": "frost-edge",
    "name": "Frost Edge",
    "tagline": "Trace the winding ice ribbon.",
    "description": "Steer a speedy skater through an endlessly winding ice ribbon with momentum and edge traction, braking to recover from sharp curves.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/frost-edge/",
    "siteUrl": "https://littlejoyarcade.site/games/frost-edge/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/frost-edge",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#acf2ea",
      "to": "#437c87",
      "emoji": "⛸️"
    },
    "highlights": [
      "60 distance markers",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Drag sideways near the bottom of the court to brake and steer. Move your finger upward to accelerate. Arrow keys steer and Space accelerates. Stay between the icy edges."
    ],
    "levels": "60 distance markers",
    "saveKey": "lja:frost-edge:v1"
  },
  {
    "id": "cup-juggler",
    "name": "Cup Juggler",
    "tagline": "Keep the cups in the air.",
    "description": "Catch and flick spinning festival cups before they touch the floor. Build a juggling rhythm as more cups arc at once, and collect a long bounce streak.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/cup-juggler/",
    "siteUrl": "https://littlejoyarcade.site/games/cup-juggler/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cup-juggler",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f7b485",
      "to": "#5a646d",
      "emoji": "🥤"
    },
    "highlights": [
      "30 bounces · three cups",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Move the paddle under falling cups. It automatically tosses cups upward on contact. Keep three cups airborne and bounce 30 times before dropping five."
    ],
    "levels": "30 bounces · three cups",
    "saveKey": "lja:cup-juggler:v1"
  },
  {
    "id": "pond-flick",
    "name": "Pond Flick",
    "tagline": "Wait for the fish, then reel in.",
    "description": "Lower a fishing lure into the pond to meet moving fish. Reel back when one bites, and avoid weeds and floating cans.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pond-flick/",
    "siteUrl": "https://littlejoyarcade.site/games/pond-flick/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pond-flick",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#7fc6a9",
      "to": "#306974",
      "emoji": "🎣"
    },
    "highlights": [
      "15 catches",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Hold or Space to drop the lure, drag sideways to aim. When a fish bites, release and reel it to the surface. Catch 15 fish; avoid weeds."
    ],
    "levels": "15 catches",
    "saveKey": "lja:pond-flick:v1"
  },
  {
    "id": "deep-ping",
    "name": "Deep Ping",
    "tagline": "See the dark with a sonar pulse.",
    "description": "Guide a tiny survey sub down a dark canyon. Sonar reveals rock clusters for a while; manage a limited battery and navigate safely between echoes.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/deep-ping/",
    "siteUrl": "https://littlejoyarcade.site/games/deep-ping/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/deep-ping",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#70b5b8",
      "to": "#28395c",
      "emoji": "🔵"
    },
    "highlights": [
      "25 reefs · sonar recharge",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Drag horizontally or use arrows to steer. Tap the sonar button at the top, or Space, to reveal hidden reefs. Reach 25 safe gates."
    ],
    "levels": "25 reefs · sonar recharge",
    "saveKey": "lja:deep-ping:v1"
  },
  {
    "id": "silhouette-vane",
    "name": "Silhouette Vane",
    "tagline": "Spin the vane into the moving shadow.",
    "description": "Turn a brass vane to mirror moving silhouettes as they drift through its light. Match the displayed target orientation before its ring expires.",
    "categories": [
      "Arcade",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/silhouette-vane/",
    "siteUrl": "https://littlejoyarcade.site/games/silhouette-vane/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/silhouette-vane",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#dab68a",
      "to": "#59445e",
      "emoji": "🪁"
    },
    "highlights": [
      "18 rotating silhouettes",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Rotate the vane with a circular drag or arrows. Align its pointed tip to the moving shadow direction; keep it matched until the progress ring fills. Match 18."
    ],
    "levels": "18 rotating silhouettes",
    "saveKey": "lja:silhouette-vane:v1"
  },
  {
    "id": "conveyor-corners",
    "name": "Conveyor Corners",
    "tagline": "Steer a rolling parcel through the belt maze.",
    "description": "Choose the direction of a parcel as it rolls through a conveyor grid. Collect stamps and avoid marked crates; change course before the next tile.",
    "categories": [
      "Arcade",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/conveyor-corners/",
    "siteUrl": "https://littlejoyarcade.site/games/conveyor-corners/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/conveyor-corners",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e3b477",
      "to": "#785c63",
      "emoji": "📦"
    },
    "highlights": [
      "20 stamps · conveyor maze",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Swipe or tap an adjacent direction. The parcel keeps rolling each beat. Pick up 20 stamps, avoiding crates and the edges."
    ],
    "levels": "20 stamps · conveyor maze",
    "saveKey": "lja:conveyor-corners:v1"
  },
  {
    "id": "lunar-landing",
    "name": "Lunar Landing",
    "tagline": "Throttle gently. Touch down upright.",
    "description": "Pilot a tiny survey lander through low-gravity terrain. Steer, brake and use thrust to settle on a marked lunar pad before you run out of fuel.",
    "categories": [
      "Physics",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/lunar-landing/",
    "siteUrl": "https://littlejoyarcade.site/games/lunar-landing/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lunar-landing",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#c0c5e8",
      "to": "#4c567a",
      "emoji": "🚀"
    },
    "highlights": [
      "8 landing sites · limited fuel",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Hold the court for thrust, drag sideways to tilt. Arrow keys tilt; Space thrusts. Land slowly and upright on the pad with fuel remaining. Clear 8 sites."
    ],
    "levels": "8 landing sites · limited fuel",
    "saveKey": "lja:lunar-landing:v1"
  },
  {
    "id": "balloon-thread",
    "name": "Balloon Thread",
    "tagline": "Guide the tether. Float through the gates.",
    "description": "Drag a little spool to guide a balloon on its elastic tether, threading moving hoops without touching the spiky walls.",
    "categories": [
      "Physics",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/balloon-thread/",
    "siteUrl": "https://littlejoyarcade.site/games/balloon-thread/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/balloon-thread",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f5c4db",
      "to": "#6a659e",
      "emoji": "🎈"
    },
    "highlights": [
      "18 tethered hoops",
      "Free play, no ad breaks",
      "One-thumb controls and keyboard support",
      "Local best score and instant retry"
    ],
    "howToPlay": [
      "Move the spool with a drag or arrow keys. The balloon follows with a springy tether and wind drift. Thread 18 moving hoops, avoiding red edges."
    ],
    "levels": "18 tethered hoops",
    "saveKey": "lja:balloon-thread:v1"
  },
  {
    "id": "letter-bridge",
    "name": "Letter Bridge",
    "tagline": "Connect two words one letter at a time.",
    "description": "Transform a starting word into a target through legal dictionary steps in original word ladders.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/letter-bridge/",
    "siteUrl": "https://littlejoyarcade.site/games/letter-bridge/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/letter-bridge",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#78a08f",
      "to": "#34535b",
      "emoji": "🪵"
    },
    "highlights": [
      "Eight ladders with curated word banks",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Change exactly one letter per step.",
      "Choose a real word from the bank.",
      "Reach the destination word."
    ],
    "levels": "Eight ladders with curated word banks",
    "saveKey": "lja:letter-bridge:v1"
  },
  {
    "id": "cipher-lantern",
    "name": "Cipher Lantern",
    "tagline": "Decode secret messages with a substitution key.",
    "description": "Solve original cryptograms by pairing cipher letters with plain letters.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/cipher-lantern/",
    "siteUrl": "https://littlejoyarcade.site/games/cipher-lantern/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cipher-lantern",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#916c98",
      "to": "#403557",
      "emoji": "🔐"
    },
    "highlights": [
      "Eight original phrases",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Select a cipher character.",
      "Choose the plain letter.",
      "Decode the complete phrase."
    ],
    "levels": "Eight original phrases",
    "saveKey": "lja:cipher-lantern:v1"
  },
  {
    "id": "odd-one-shelf",
    "name": "Odd One Shelf",
    "tagline": "Sort objects by their shared category.",
    "description": "Find the one object that does not belong in each themed group of four, then learn the connection.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/odd-one-shelf/",
    "siteUrl": "https://littlejoyarcade.site/games/odd-one-shelf/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/odd-one-shelf",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#94ad69",
      "to": "#434e36",
      "emoji": "🧺"
    },
    "highlights": [
      "24 original odd-one-out rounds",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Read four words.",
      "Pick the one outside the shared category.",
      "Move on to the next shelf."
    ],
    "levels": "24 original odd-one-out rounds",
    "saveKey": "lja:odd-one-shelf:v1"
  },
  {
    "id": "vowel-voyage",
    "name": "Vowel Voyage",
    "tagline": "Rescue the missing vowels.",
    "description": "Complete original phrases by filling vowel blanks without changing the visible consonants.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/vowel-voyage/",
    "siteUrl": "https://littlejoyarcade.site/games/vowel-voyage/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/vowel-voyage",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#71a8c0",
      "to": "#2b4867",
      "emoji": "⛵"
    },
    "highlights": [
      "18 phrase challenges",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Read the clue and visible consonants.",
      "Place vowels into each missing spot.",
      "Complete the phrase."
    ],
    "levels": "18 phrase challenges",
    "saveKey": "lja:vowel-voyage:v1"
  },
  {
    "id": "hue-harbor",
    "name": "Hue Harbor",
    "tagline": "Arrange the colors into a smooth gradient.",
    "description": "Swap shuffled color samples into a continuous shade sequence from two endpoints.",
    "categories": [
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/hue-harbor/",
    "siteUrl": "https://littlejoyarcade.site/games/hue-harbor/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hue-harbor",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#9382b8",
      "to": "#303850",
      "emoji": "🎨"
    },
    "highlights": [
      "Eight palettes, two sizes",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Observe the fixed end colors.",
      "Swap two samples.",
      "Restore the smooth gradient."
    ],
    "levels": "Eight palettes, two sizes",
    "saveKey": "lja:hue-harbor:v1"
  },
  {
    "id": "clock-cabin",
    "name": "Clock Cabin",
    "tagline": "Set the illustrated clock to the target time.",
    "description": "Move the hour and minute hands to practice analog time in progressively finer steps.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/clock-cabin/",
    "siteUrl": "https://littlejoyarcade.site/games/clock-cabin/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clock-cabin",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#bf996b",
      "to": "#50402e",
      "emoji": "🕰️"
    },
    "highlights": [
      "20 clock challenges",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Read the target digital time.",
      "Move the hands with the controls.",
      "Check when the clock agrees."
    ],
    "levels": "20 clock challenges",
    "saveKey": "lja:clock-cabin:v1"
  },
  {
    "id": "sunny-differences",
    "name": "Sunny Differences",
    "tagline": "Find what changed in a pair of hand-drawn scenes.",
    "description": "Compare two cozy illustrated postcards and mark the things that differ.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/sunny-differences/",
    "siteUrl": "https://littlejoyarcade.site/games/sunny-differences/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sunny-differences",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#95abb2",
      "to": "#36596c",
      "emoji": "🔎"
    },
    "highlights": [
      "Six original scene pairs",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Compare the top and bottom scene.",
      "Tap a changed object in either picture.",
      "Find every difference."
    ],
    "levels": "Six original scene pairs",
    "saveKey": "lja:sunny-differences:v1"
  },
  {
    "id": "curio-hunt",
    "name": "Curio Hunt",
    "tagline": "Find illustrated hidden objects in a cozy room.",
    "description": "Search cluttered original scenes for target objects by tapping an item from the list.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/curio-hunt/",
    "siteUrl": "https://littlejoyarcade.site/games/curio-hunt/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/curio-hunt",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b990a6",
      "to": "#4f3c4d",
      "emoji": "🗝️"
    },
    "highlights": [
      "Six hand-arranged scenes",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Read the requested objects.",
      "Tap their matching picture in the room.",
      "Find the whole list."
    ],
    "levels": "Six hand-arranged scenes",
    "saveKey": "lja:curio-hunt:v1"
  },
  {
    "id": "target-teahouse",
    "name": "Target Teahouse",
    "tagline": "Combine cards to make the target number.",
    "description": "Use each number card once and arithmetic operators to calculate the requested target.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/target-teahouse/",
    "siteUrl": "https://littlejoyarcade.site/games/target-teahouse/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/target-teahouse",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#68af83",
      "to": "#426653",
      "emoji": "🫖"
    },
    "highlights": [
      "16 solvable arithmetic puzzles",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Choose a card to start your total.",
      "Choose an operator and another card.",
      "Use every card to reach the target."
    ],
    "levels": "16 solvable arithmetic puzzles",
    "saveKey": "lja:target-teahouse:v1"
  },
  {
    "id": "fraction-garden",
    "name": "Fraction Garden",
    "tagline": "Match the pictured portion to its fraction.",
    "description": "Count filled parts in original visual fractions, then identify equivalent simplified values.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/fraction-garden/",
    "siteUrl": "https://littlejoyarcade.site/games/fraction-garden/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fraction-garden",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#aabb72",
      "to": "#4c5135",
      "emoji": "🍊"
    },
    "highlights": [
      "24 fraction challenges",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Count the highlighted parts.",
      "Count the total equally sized parts.",
      "Select the equivalent fraction."
    ],
    "levels": "24 fraction challenges",
    "saveKey": "lja:fraction-garden:v1"
  },
  {
    "id": "folding-fables",
    "name": "Folding Fables",
    "tagline": "Decide which paper nets fold into a cube.",
    "description": "Inspect a six-square paper net and decide whether it can fold into a cube without overlap.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/folding-fables/",
    "siteUrl": "https://littlejoyarcade.site/games/folding-fables/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/folding-fables",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8099ce",
      "to": "#45496f",
      "emoji": "📦"
    },
    "highlights": [
      "24 mathematically checked nets",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Inspect six connected squares.",
      "Imagine folding along edges.",
      "Choose Foldable or Overlaps."
    ],
    "levels": "24 mathematically checked nets",
    "saveKey": "lja:folding-fables:v1"
  },
  {
    "id": "pattern-pantry",
    "name": "Pattern Pantry",
    "tagline": "Complete the missing element in a sequence.",
    "description": "Solve mixed shape, number and symbol sequences using the rule shown in each puzzle.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pattern-pantry/",
    "siteUrl": "https://littlejoyarcade.site/games/pattern-pantry/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pattern-pantry",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b89b78",
      "to": "#634636",
      "emoji": "🍪"
    },
    "highlights": [
      "24 progressive patterns",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Observe the repeated or growing pattern.",
      "Choose the missing item.",
      "Advance to the next pattern."
    ],
    "levels": "24 progressive patterns",
    "saveKey": "lja:pattern-pantry:v1"
  },
  {
    "id": "block-spin",
    "name": "Block Spin",
    "tagline": "Rotate block silhouettes until they agree.",
    "description": "Rotate and optionally mirror a piece to match the target spatial silhouette.",
    "categories": [
      "Puzzle",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/block-spin/",
    "siteUrl": "https://littlejoyarcade.site/games/block-spin/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/block-spin",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#9badc6",
      "to": "#3d496f",
      "emoji": "🧊"
    },
    "highlights": [
      "18 rotation challenges",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Compare your piece to the target.",
      "Rotate or mirror as permitted.",
      "Match the entire silhouette."
    ],
    "levels": "18 rotation challenges",
    "saveKey": "lja:block-spin:v1"
  },
  {
    "id": "detective-desk",
    "name": "Detective Desk",
    "tagline": "Deduce the answer from a pocket case file.",
    "description": "Read short original visual-deduction clues and select the only suspect who meets every constraint.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/detective-desk/",
    "siteUrl": "https://littlejoyarcade.site/games/detective-desk/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/detective-desk",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b1957c",
      "to": "#4e4240",
      "emoji": "🕵️"
    },
    "highlights": [
      "12 original detective cases",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Read all three clues.",
      "Inspect the suspect cards.",
      "Select the only profile that fits."
    ],
    "levels": "12 original detective cases",
    "saveKey": "lja:detective-desk:v1"
  },
  {
    "id": "atlas-stamps",
    "name": "Atlas Stamps",
    "tagline": "Match world geography clues with the right place.",
    "description": "Choose the country matching a simple original flag illustration and geographic clue; learn facts at your own pace.",
    "categories": [
      "Puzzle",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/atlas-stamps/",
    "siteUrl": "https://littlejoyarcade.site/games/atlas-stamps/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/atlas-stamps",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#7eb1ad",
      "to": "#395c62",
      "emoji": "🗺️"
    },
    "highlights": [
      "24 geography rounds",
      "Mobile-first controls",
      "Local resume"
    ],
    "howToPlay": [
      "Read the geographic clue and flag.",
      "Choose the country.",
      "Review the explanation."
    ],
    "levels": "24 geography rounds",
    "saveKey": "lja:atlas-stamps:v1"
  },
  {
    "id": "teacup-timing",
    "name": "Teacup Timing",
    "tagline": "Steep to order and serve at the perfect moment.",
    "description": "Run a cozy tea counter with a kettle, a clock and changing customer orders. Start the right brew and watch its steep time.",
    "categories": [
      "Strategy",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/teacup-timing/",
    "siteUrl": "https://littlejoyarcade.site/games/teacup-timing/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/teacup-timing",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#536e5c",
      "emoji": "🫖",
      "from": "#e5c186"
    },
    "highlights": [
      "Three tea shifts",
      "Perfect-steep timing",
      "Saved progress"
    ],
    "howToPlay": [
      "Choose an outstanding tea order to brew.",
      "Advance the clock until its requested steep time, then serve.",
      "Finish each shift before the deadlines."
    ],
    "levels": "Three increasingly demanding shifts",
    "saveKey": "lja:teacup-timing:v1"
  },
  {
    "id": "terrarium-tender",
    "name": "Terrarium Tender",
    "tagline": "Balance light and moisture in a tiny greenhouse.",
    "description": "Guide a miniature fern through three weather patterns by managing water and sunlight. Adjust its conditions before advancing each day.",
    "categories": [
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/terrarium-tender/",
    "siteUrl": "https://littlejoyarcade.site/games/terrarium-tender/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/terrarium-tender",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#315d49",
      "emoji": "🌿",
      "from": "#a7cd87"
    },
    "highlights": [
      "Daily weather forecasts",
      "Plant growth meter",
      "Three weather scenarios"
    ],
    "howToPlay": [
      "Read each weather forecast.",
      "Water and shade or sun the fern into its target range.",
      "Advance a day: healthy days increase growth."
    ],
    "levels": "Three four-day growing seasons",
    "saveKey": "lja:terrarium-tender:v1"
  },
  {
    "id": "pigment-parlor",
    "name": "Pigment Parlor",
    "tagline": "Blend paint until the two swatches agree.",
    "description": "A miniature color-mixing studio. Add or remove measured drops and compare the blended pigment against three commissions.",
    "categories": [
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pigment-parlor/",
    "siteUrl": "https://littlejoyarcade.site/games/pigment-parlor/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pigment-parlor",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#655059",
      "emoji": "🎨",
      "from": "#eac5a8"
    },
    "highlights": [
      "Real weighted pigment blending",
      "Three target mixtures",
      "Unlimited adjustments"
    ],
    "howToPlay": [
      "Add or subtract measured drops of pigment.",
      "Compare your paint swatch to the commissioned color.",
      "Submit a batch with the required total drops and color."
    ],
    "levels": "Three custom pigment commissions",
    "saveKey": "lja:pigment-parlor:v1"
  },
  {
    "id": "bun-balance",
    "name": "Bun Balance",
    "tagline": "Scale the bakery recipe without wasting a scoop.",
    "description": "Measure flour sugar and butter in exact proportions for a growing bakery order. Use the recipe card to prepare the right batch.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/bun-balance/",
    "siteUrl": "https://littlejoyarcade.site/games/bun-balance/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bun-balance",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#86624a",
      "emoji": "🥐",
      "from": "#e7c17b"
    },
    "highlights": [
      "Three recipe cards",
      "Exact ratio challenge",
      "Untimed batch measuring"
    ],
    "howToPlay": [
      "Read the base recipe and requested batch multiplier.",
      "Tap plus or minus beside each ingredient.",
      "Check the exact amounts and bake your order."
    ],
    "levels": "Three scaled bakery orders",
    "saveKey": "lja:bun-balance:v1"
  },
  {
    "id": "shelf-story",
    "name": "Shelf Story",
    "tagline": "Give every book its place in a little bookshop.",
    "description": "Arrange five colorful books on a shelf by following a changing set of ordering and placement clues.",
    "categories": [
      "Logic",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/shelf-story/",
    "siteUrl": "https://littlejoyarcade.site/games/shelf-story/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/shelf-story",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#655445",
      "emoji": "📚",
      "from": "#d7ba86"
    },
    "highlights": [
      "Three shelf clue sets",
      "Tap to move or swap books",
      "Clue checking"
    ],
    "howToPlay": [
      "Select a book, then a shelf slot to move it.",
      "Read the ordering and placement clues.",
      "All the clues must be true at once."
    ],
    "levels": "Three bookshop shelf arrangements",
    "saveKey": "lja:shelf-story:v1"
  },
  {
    "id": "knit-nook",
    "name": "Knit Nook",
    "tagline": "Follow the pattern row by row.",
    "description": "Knit a tiny textured scarf by entering actual knit and purl stitches in the pattern order. Work alternating rows across the fabric.",
    "categories": [
      "Relaxing",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/knit-nook/",
    "siteUrl": "https://littlejoyarcade.site/games/knit-nook/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/knit-nook",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#6b536a",
      "emoji": "🧶",
      "from": "#e5b4c9"
    },
    "highlights": [
      "Three stitch patterns",
      "Serpentine stitch rows",
      "Undo stitch and local save"
    ],
    "howToPlay": [
      "Read the active row from its starting edge.",
      "Tap Knit or Purl for each stitch.",
      "Undo mistakes and finish the swatch."
    ],
    "levels": "Three original stitch swatches",
    "saveKey": "lja:knit-nook:v1"
  },
  {
    "id": "seed-swap",
    "name": "Seed Swap",
    "tagline": "Cross flowers to discover new colors.",
    "description": "Choose two parent flowers to meet three greenhouse requests using a simplified flower-color inheritance model.",
    "categories": [
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/seed-swap/",
    "siteUrl": "https://littlejoyarcade.site/games/seed-swap/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/seed-swap",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#506d56",
      "emoji": "🌷",
      "from": "#dca1ad"
    },
    "highlights": [
      "Three genetics garden puzzles",
      "Punnett square previews",
      "No timer"
    ],
    "howToPlay": [
      "Inspect each parent genotype.",
      "Choose two flowers to cross.",
      "Match the requested offspring probabilities."
    ],
    "levels": "Three greenhouse crossings",
    "saveKey": "lja:seed-swap:v1"
  },
  {
    "id": "market-morning",
    "name": "Market Morning",
    "tagline": "Set a fair price and sell the harvest.",
    "description": "Manage a small produce stand over three market days. Price apples pears and berries according to customer demand, stock and the earning goal.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/market-morning/",
    "siteUrl": "https://littlejoyarcade.site/games/market-morning/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/market-morning",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#765e46",
      "emoji": "🍎",
      "from": "#e5ba7e"
    },
    "highlights": [
      "Price-demand simulation",
      "Finite daily stock",
      "Three market challenges"
    ],
    "howToPlay": [
      "Set each product price.",
      "Read estimated demand and earnings.",
      "Open the market and meet the goal without waste."
    ],
    "levels": "Three produce market days",
    "saveKey": "lja:market-morning:v1"
  },
  {
    "id": "clay-cottage",
    "name": "Clay Cottage",
    "tagline": "Shape a clay pot to its silhouette.",
    "description": "Turn a miniature pottery wheel by adjusting five clay bands. Match the commissioned outline while keeping the pot balanced.",
    "categories": [
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/clay-cottage/",
    "siteUrl": "https://littlejoyarcade.site/games/clay-cottage/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clay-cottage",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#785f53",
      "emoji": "🏺",
      "from": "#dcac8a"
    },
    "highlights": [
      "Five contour bands",
      "Clay limit and smoothing",
      "Three pottery commissions"
    ],
    "howToPlay": [
      "Select a horizontal band.",
      "Widen or narrow the clay to match the outline.",
      "Fire only when the finished silhouette matches."
    ],
    "levels": "Three pottery shapes",
    "saveKey": "lja:clay-cottage:v1"
  },
  {
    "id": "folded-post",
    "name": "Folded Post",
    "tagline": "Fold colored paper to a tiny envelope pattern.",
    "description": "Fold an original marked paper sheet using real mirrored stack transformations. Match the target folded pattern in three challenges.",
    "categories": [
      "Logic",
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/folded-post/",
    "siteUrl": "https://littlejoyarcade.site/games/folded-post/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/folded-post",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#64576d",
      "emoji": "💌",
      "from": "#e9b7c6"
    },
    "highlights": [
      "Actual reflected folds",
      "Colored layer patterns",
      "Undo individual folds"
    ],
    "howToPlay": [
      "Compare the unfolded paper with the target.",
      "Fold left right up or down.",
      "Match the target visible colors and stack thickness."
    ],
    "levels": "Three paper folding puzzles",
    "saveKey": "lja:folded-post:v1"
  },
  {
    "id": "fin-friends",
    "name": "Fin Friends",
    "tagline": "Find compatible homes for every little fish.",
    "description": "Plan miniature aquarium communities by placing each fish in a tank with matching temperature space and compatible neighbors.",
    "categories": [
      "Logic",
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/fin-friends/",
    "siteUrl": "https://littlejoyarcade.site/games/fin-friends/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fin-friends",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#315e6c",
      "emoji": "🐠",
      "from": "#85d4d1"
    },
    "highlights": [
      "Tank capacity and habitat constraints",
      "Three aquarium layouts",
      "Tap to assign or move"
    ],
    "howToPlay": [
      "Select a fish and tap a tank.",
      "Check capacity temperature and compatibility.",
      "Every fish must have a healthy home."
    ],
    "levels": "Three aquarium plans",
    "saveKey": "lja:fin-friends:v1"
  },
  {
    "id": "window-wish",
    "name": "Window Wish",
    "tagline": "Choose squeegee passes to leave a shining window.",
    "description": "Clean glass by running a squeegee across complete rows and columns. Plan each pass to remove every dusty patch within the supply limit.",
    "categories": [
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/window-wish/",
    "siteUrl": "https://littlejoyarcade.site/games/window-wish/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/window-wish",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#526b74",
      "emoji": "🪟",
      "from": "#a9dbdf"
    },
    "highlights": [
      "Row and column sweeping",
      "Limited passes",
      "Three stained windows"
    ],
    "howToPlay": [
      "Inspect the dusty glass squares.",
      "Choose horizontal or vertical squeegee passes.",
      "Clean every square before the pass limit runs out."
    ],
    "levels": "Three glass-cleaning puzzles",
    "saveKey": "lja:window-wish:v1"
  },
  {
    "id": "birdhouse-bench",
    "name": "Birdhouse Bench",
    "tagline": "Assemble a charming little birdhouse.",
    "description": "Build a miniature birdhouse by choosing pieces in dependency order and using the right hand tool for each join.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/birdhouse-bench/",
    "siteUrl": "https://littlejoyarcade.site/games/birdhouse-bench/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/birdhouse-bench",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#6f5a49",
      "emoji": "🪚",
      "from": "#e5c08b"
    },
    "highlights": [
      "Assembly dependency puzzles",
      "Three birdhouse projects",
      "Visual build progress"
    ],
    "howToPlay": [
      "Select the correct hand tool.",
      "Choose a part whose required supports are attached.",
      "Finish every part using the right tool."
    ],
    "levels": "Three birdhouse assemblies",
    "saveKey": "lja:birdhouse-bench:v1"
  },
  {
    "id": "candle-cove",
    "name": "Candle Cove",
    "tagline": "Pour and cool wax into a layered candle.",
    "description": "Build a striped candle from the bottom up. Choose a wax color measure a layer and let it cool before pouring again.",
    "categories": [
      "Puzzle",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/candle-cove/",
    "siteUrl": "https://littlejoyarcade.site/games/candle-cove/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/candle-cove",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#795e55",
      "emoji": "🕯️",
      "from": "#eec6a4"
    },
    "highlights": [
      "Layer volume and order",
      "Cooling simulation",
      "Three candle designs"
    ],
    "howToPlay": [
      "Read the target stack from bottom to top.",
      "Choose a color and pour the requested thickness.",
      "Cool each layer before pouring the next."
    ],
    "levels": "Three wax layer commissions",
    "saveKey": "lja:candle-cove:v1"
  },
  {
    "id": "rainbarrel-garden",
    "name": "Rainbarrel Garden",
    "tagline": "Share a limited rain barrel across the garden.",
    "description": "Plan watering rounds by opening valves to direct a limited supply of water to raised beds with different daily needs.",
    "categories": [
      "Strategy",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/rainbarrel-garden/",
    "siteUrl": "https://littlejoyarcade.site/games/rainbarrel-garden/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rainbarrel-garden",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#3d6957",
      "emoji": "🚿",
      "from": "#a7d596"
    },
    "highlights": [
      "Finite reservoir",
      "Different bed watering requirements",
      "Three water allocation plans"
    ],
    "howToPlay": [
      "Select the beds to water together.",
      "A watering round consumes one unit per open valve.",
      "Give every bed exactly its requested water."
    ],
    "levels": "Three irrigation challenges",
    "saveKey": "lja:rainbarrel-garden:v1"
  },
  {
    "id": "field-note-friends",
    "name": "Field Note Friends",
    "tagline": "Identify birds from their visible field marks.",
    "description": "Read illustrated descriptions of original garden birds and compare their colors beaks and tails with your field guide.",
    "categories": [
      "Brain Training",
      "Casual",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/field-note-friends/",
    "siteUrl": "https://littlejoyarcade.site/games/field-note-friends/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/field-note-friends",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "to": "#506b64",
      "emoji": "🐦",
      "from": "#e3d18e"
    },
    "highlights": [
      "Three field journal sets",
      "Visual bird field marks",
      "No timer"
    ],
    "howToPlay": [
      "Read the observed bird’s field marks.",
      "Compare the guide candidates.",
      "Log the bird whose traits agree."
    ],
    "levels": "Three birdwatching journals",
    "saveKey": "lja:field-note-friends:v1"
  },
  {
    "id": "arrow-archive",
    "name": "Arrow Archive",
    "tagline": "Follow one-way corridors and unlock the hidden exit.",
    "description": "Navigate one-way arrow gates in a miniature library maze. Pick up the key, use it to pass locked doors, and plan around forced exits.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/arrow-archive/",
    "siteUrl": "https://littlejoyarcade.site/games/arrow-archive/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/arrow-archive",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d7bc9b",
      "to": "#514659",
      "emoji": "🗝️"
    },
    "highlights": [
      "Four directional-gate mazes",
      "Real one-way movement and key-locked doors",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap neighboring floor squares to walk.",
      "Leave arrow squares only in the pointed direction.",
      "Collect the key and reach the golden exit."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:arrow-archive:v1"
  },
  {
    "id": "bamboo-bounds",
    "name": "Bamboo Bounds",
    "tagline": "Place digits between honest inequalities.",
    "description": "Futoshiki logic on a bamboo-slat grid. Fill each row and column with a permutation, while respecting the little inequality signs between neighboring digits.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/bamboo-bounds/",
    "siteUrl": "https://littlejoyarcade.site/games/bamboo-bounds/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bamboo-bounds",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b2e8a5",
      "to": "#234f3c",
      "emoji": "🎋"
    },
    "highlights": [
      "Four 3×3 and 4×4 Futoshiki puzzles",
      "Horizontal and vertical clues",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap an empty cell and choose a digit.",
      "Use every digit once per row and column.",
      "Respect each inequality sign."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:bamboo-bounds:v1"
  },
  {
    "id": "cage-calculus",
    "name": "Cage Calculus",
    "tagline": "Make every arithmetic cage add, multiply or divide.",
    "description": "Latin-square arithmetic with colorful cages. Fit each digit into the grid, obey the row and column rule, and reach each cage’s arithmetic target.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/cage-calculus/",
    "siteUrl": "https://littlejoyarcade.site/games/cage-calculus/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cage-calculus",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f4b9cf",
      "to": "#543b64",
      "emoji": "🧮"
    },
    "highlights": [
      "Four arithmetic-cage boards",
      "Addition, multiplication, subtraction and division",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Select a tile, then enter a digit.",
      "Use every digit exactly once per row and column.",
      "Match the indicated operation in each colored cage."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:cage-calculus:v1"
  },
  {
    "id": "day-night-tiles",
    "name": "Day & Night Tiles",
    "tagline": "Balance moons and suns without triples.",
    "description": "Takuzu binary logic. Each row and column contains equal amounts of day and night, no three identical symbols in a row, and no identical completed lines.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/day-night-tiles/",
    "siteUrl": "https://littlejoyarcade.site/games/day-night-tiles/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/day-night-tiles",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f9cd86",
      "to": "#344363",
      "emoji": "🌗"
    },
    "highlights": [
      "Four 4×4 and 6×6 Takuzu boards",
      "Clearly marked moon and sun symbols",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap blank squares to cycle day and night.",
      "Never place three matching symbols in a row.",
      "Balance each line and make all lines distinct."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:day-night-tiles:v1"
  },
  {
    "id": "glow-switches",
    "name": "Glow Switches",
    "tagline": "Darken a wall of lanterns with clever toggles.",
    "description": "Lights Out logic. Every tap changes the tile and its side-neighbors, so use the chain reaction to switch off every glowing lamp.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/glow-switches/",
    "siteUrl": "https://littlejoyarcade.site/games/glow-switches/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/glow-switches",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f9d775",
      "to": "#293652",
      "emoji": "💡"
    },
    "highlights": [
      "Four reachable Lights Out boards",
      "Instant neighboring-light feedback",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap a lantern to toggle adjacent lamps.",
      "Plan how toggles overlap.",
      "Switch off every light."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:glow-switches:v1"
  },
  {
    "id": "island-accord",
    "name": "Island Accord",
    "tagline": "Connect every island without crossing bridges.",
    "description": "Classic Hashi bridges with numbered islands. Build single and double bridges horizontally or vertically, keep all islands connected, and never cross spans.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/island-accord/",
    "siteUrl": "https://littlejoyarcade.site/games/island-accord/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/island-accord",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8de3e3",
      "to": "#1b4860",
      "emoji": "🌉"
    },
    "highlights": [
      "Four bridge networks with single and double spans",
      "Degree counters and crossing detection",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap the small bridge connector between islands.",
      "Cycle single and double lanes.",
      "Match every island count without crossing any bridge."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:island-accord:v1"
  },
  {
    "id": "knights-voyage",
    "name": "Knight’s Voyage",
    "tagline": "Visit every square with chess-knight jumps.",
    "description": "The classic Knight’s Tour as a cozy board puzzle. Jump in genuine chess knight shapes, visit every square exactly once, and wind a trail through the castle floor.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/knights-voyage/",
    "siteUrl": "https://littlejoyarcade.site/games/knights-voyage/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/knights-voyage",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e6c59b",
      "to": "#4e4857",
      "emoji": "♞"
    },
    "highlights": [
      "Four proven complete Knight’s Tours",
      "Live legal-move highlight; numbered trail",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap any highlighted legal knight landing.",
      "Visit every square once without revisiting.",
      "Undo if no legal new square remains."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:knights-voyage:v1"
  },
  {
    "id": "matchbox-maths",
    "name": "Matchbox Maths",
    "tagline": "Move exactly one match to fix the equation.",
    "description": "Seven-segment matchstick puzzles. Pick up a single wooden match and move it into an empty segment so all three digits form a true equation.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/matchbox-maths/",
    "siteUrl": "https://littlejoyarcade.site/games/matchbox-maths/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/matchbox-maths",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f3b67b",
      "to": "#6c4538",
      "emoji": "🟧"
    },
    "highlights": [
      "Four one-match arithmetic puzzles",
      "Real seven-segment digit decoding",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Choose an existing match.",
      "Place it into an empty dashed slot.",
      "Use exactly one move to form a true equation."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:matchbox-maths:v1"
  },
  {
    "id": "number-path",
    "name": "Number Path",
    "tagline": "Walk the numbers from one to the final square.",
    "description": "A Numbrix path puzzle with fixed numerical stepping stones. Fill the missing numbers consecutively so every neighboring pair shares a side and the route fills the entire grid.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/number-path/",
    "siteUrl": "https://littlejoyarcade.site/games/number-path/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/number-path",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d8df94",
      "to": "#415b45",
      "emoji": "🔢"
    },
    "highlights": [
      "Four sequential number-path puzzles",
      "Side-adjacency validation through fixed clues",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Find the next missing number displayed below.",
      "Tap a blank neighboring the previous number.",
      "Join every printed clue into one consecutive path."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:number-path:v1"
  },
  {
    "id": "patchwork-provinces",
    "name": "Patchwork Provinces",
    "tagline": "Fill each province to match its own area.",
    "description": "Fillomino logic maps. Write a number in every square. Connected patches of equal numbers must have exactly that number of cells, including all prefilled clues.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/patchwork-provinces/",
    "siteUrl": "https://littlejoyarcade.site/games/patchwork-provinces/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/patchwork-provinces",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f5ca8d",
      "to": "#625248",
      "emoji": "🗺️"
    },
    "highlights": [
      "Four Fillomino maps",
      "Number keypad and region-size feedback",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Select a blank tile, choose a digit.",
      "Join equal digits into the correct region size.",
      "Do not let two equal-value regions touch."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:patchwork-provinces:v1"
  },
  {
    "id": "pearl-pond",
    "name": "Pearl Pond",
    "tagline": "Thread one loop through black and white pearls.",
    "description": "Masyu loop logic with luminous pearls. Draw one closed ring through every pearl, following the distinct turn and straight rules of both pearl colors.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pearl-pond/",
    "siteUrl": "https://littlejoyarcade.site/games/pearl-pond/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pearl-pond",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#bce9ee",
      "to": "#274154",
      "emoji": "⚪"
    },
    "highlights": [
      "Four black-and-white pearl loop puzzles",
      "Actual loop and turn-neighbor validation",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap edges to draw or remove them.",
      "Turn at black pearls; straight through both neighbors.",
      "Go straight at white pearls and turn at an adjacent dot."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:pearl-pond:v1"
  },
  {
    "id": "porcelain-pairs",
    "name": "Porcelain Pairs",
    "tagline": "Reveal each domino in the numbered china.",
    "description": "Dominosa logic. Join side-by-side numbered halves into dominoes, so the whole board uses every unordered pair exactly once.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/porcelain-pairs/",
    "siteUrl": "https://littlejoyarcade.site/games/porcelain-pairs/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/porcelain-pairs",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a6d4ff",
      "to": "#294a6c",
      "emoji": "🫖"
    },
    "highlights": [
      "Four Dominosa layouts",
      "Joined tiles share a porcelain color",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Select one number, then an adjacent number.",
      "Build each possible number pair exactly once.",
      "Cover the entire board with dominoes."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:porcelain-pairs:v1"
  },
  {
    "id": "potion-pour",
    "name": "Potion Pour",
    "tagline": "Measure magic using only three marked bottles.",
    "description": "A measuring-jug puzzle. Transfer liquid from bottle to bottle until their volumes match the recipe exactly, using only their known capacities.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/potion-pour/",
    "siteUrl": "https://littlejoyarcade.site/games/potion-pour/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/potion-pour",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#bcf3dc",
      "to": "#385063",
      "emoji": "⚗️"
    },
    "highlights": [
      "Four liquid measurement problems",
      "Conserved volume and visibly rising potion levels",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap a partly filled source.",
      "Tap a different bottle to pour until full or empty.",
      "Match every recipe volume exactly."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:potion-pour:v1"
  },
  {
    "id": "quilt-pieces",
    "name": "Quilt Pieces",
    "tagline": "Fit five-square scraps into a snug blanket.",
    "description": "Pentomino-style tiling with patchwork shapes. Choose pieces, rotate or flip them, and pack every square of the quilt without overlap.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/quilt-pieces/",
    "siteUrl": "https://littlejoyarcade.site/games/quilt-pieces/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/quilt-pieces",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#eab5cf",
      "to": "#5b4259",
      "emoji": "🧩"
    },
    "highlights": [
      "Four exact pentomino tilings",
      "Real rotate, mirror, overlap and boundary rules",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Select a five-square fabric patch.",
      "Rotate or mirror the selected patch.",
      "Tap its top-left bounding-box position to place; cover every cell."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:quilt-pieces:v1"
  },
  {
    "id": "tea-garden-numbers",
    "name": "Tea Garden Numbers",
    "tagline": "Shade repeated digits and keep the garden connected.",
    "description": "Pocket Hitori: cross out repeated numbers without letting shaded squares touch, while preserving one continuous open garden.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/tea-garden-numbers/",
    "siteUrl": "https://littlejoyarcade.site/games/tea-garden-numbers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tea-garden-numbers",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d5ec98",
      "to": "#43572e",
      "emoji": "🍵"
    },
    "highlights": [
      "Four Hitori boards",
      "Live repeated-number and shade conflicts",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap repeated digits to shade them.",
      "Leave no duplicates in each row or column.",
      "Keep shaded tiles apart and all open tiles connected."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:tea-garden-numbers:v1"
  },
  {
    "id": "threaded-hearts",
    "name": "Threaded Hearts",
    "tagline": "Connect matching hearts and fill the silk canvas.",
    "description": "Numberlink path logic with colored, lettered hearts. Trace a noncrossing path between matched endpoints and cover the entire canvas.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/threaded-hearts/",
    "siteUrl": "https://littlejoyarcade.site/games/threaded-hearts/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/threaded-hearts",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#efa9c8",
      "to": "#59405f",
      "emoji": "🧵"
    },
    "highlights": [
      "Four noncrossing path puzzles",
      "Color and letters identify all threads",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Choose a heart endpoint.",
      "Tap neighboring blank tiles to extend its thread.",
      "Join all matching hearts and fill the board."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:threaded-hearts:v1"
  },
  {
    "id": "warehouse-wisp",
    "name": "Warehouse Wisp",
    "tagline": "Push every parcel onto its glowing delivery spot.",
    "description": "Classic Sokoban in a cozy little warehouse. Move the wisp around the aisles, push one parcel at a time, and avoid trapping crates against shelves.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/warehouse-wisp/",
    "siteUrl": "https://littlejoyarcade.site/games/warehouse-wisp/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/warehouse-wisp",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b5e1c7",
      "to": "#3e5659",
      "emoji": "📦"
    },
    "highlights": [
      "Four solvable Sokoban depots",
      "Real pushing, walls and crate collision",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap an adjacent tile to walk.",
      "Walk into a crate to push it one square.",
      "Place every crate on a marked floor spot."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:warehouse-wisp:v1"
  },
  {
    "id": "ramp-rill",
    "name": "Ramp Rill",
    "tagline": "Sketch a downhill path for a wandering marble.",
    "description": "Draw and adjust a sloped ramp so a marble rolls into a little ceramic cup.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/ramp-rill/",
    "siteUrl": "https://littlejoyarcade.site/games/ramp-rill/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ramp-rill",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a2c899",
      "to": "#435a46",
      "emoji": "🛝"
    },
    "highlights": [
      "Ball gravity and ramp collision",
      "Three cups and ramp setups",
      "Manual slope adjustment"
    ],
    "howToPlay": [
      "Drag the ramp endpoint, then tap DROP to test your slope.",
      "Arrows adjust ramp; Space drops."
    ],
    "levels": "3 marble ramps",
    "saveKey": "lja:ramp-rill:v1"
  },
  {
    "id": "compass-coil",
    "name": "Compass Coil",
    "tagline": "Guide a metal bead with a movable magnet.",
    "description": "Move a magnet to attract a steel bead, reverse its polarity to repel, and guide it into a magnetic dock.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/compass-coil/",
    "siteUrl": "https://littlejoyarcade.site/games/compass-coil/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/compass-coil",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b9869a",
      "to": "#4a4369",
      "emoji": "🧲"
    },
    "highlights": [
      "Inverse-distance magnetic force",
      "Three obstacle layouts",
      "Touch and keyboard magnet control"
    ],
    "howToPlay": [
      "Drag the magnet around the board; tap the polarity switch to attract or repel.",
      "Arrows move magnet; Space toggles polarity."
    ],
    "levels": "3 magnetic gardens",
    "saveKey": "lja:compass-coil:v1"
  },
  {
    "id": "spring-parcel",
    "name": "Spring Parcel",
    "tagline": "Compress the spring just enough to catch a high basket.",
    "description": "A tiny vertical testing rig: press a spring down and release the parcel into a suspended padded basket.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/spring-parcel/",
    "siteUrl": "https://littlejoyarcade.site/games/spring-parcel/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/spring-parcel",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#dfad70",
      "to": "#71566a",
      "emoji": "🧰"
    },
    "highlights": [
      "Spring energy conversion",
      "Three target heights",
      "Real launch trajectory"
    ],
    "howToPlay": [
      "Drag the spring plate down then release. Aim to reach the marked height band.",
      "Up/down adjust compression; Space launches."
    ],
    "levels": "3 spring-height trials",
    "saveKey": "lja:spring-parcel:v1"
  },
  {
    "id": "drift-dock",
    "name": "Drift Dock",
    "tagline": "Trim your sail to glide through the harbor gates.",
    "description": "A calm sailing course: steer the rudder and trim the sail against wind and drag to glide through buoy gates.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/drift-dock/",
    "siteUrl": "https://littlejoyarcade.site/games/drift-dock/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/drift-dock",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8dbac4",
      "to": "#365b76",
      "emoji": "⛵"
    },
    "highlights": [
      "Wind thrust, rudder and drag",
      "Three harbor paths",
      "Local best time"
    ],
    "howToPlay": [
      "Drag left or right to steer and up/down to trim your sail.",
      "Left/right steer; up/down trim sail."
    ],
    "levels": "3 sail routes",
    "saveKey": "lja:drift-dock:v1"
  },
  {
    "id": "ballast-bay",
    "name": "Ballast Bay",
    "tagline": "Fill and empty ballast tanks to explore the reef.",
    "description": "A little submersible needs just the right ballast to float through reef gates at changing depths.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/ballast-bay/",
    "siteUrl": "https://littlejoyarcade.site/games/ballast-bay/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ballast-bay",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#76bfae",
      "to": "#315977",
      "emoji": "🐚"
    },
    "highlights": [
      "Buoyancy and drag model",
      "Depth gates and three passages",
      "Local best passage time"
    ],
    "howToPlay": [
      "Hold upper or lower half of the water to change buoyancy.",
      "Hold up/down for rise/dive."
    ],
    "levels": "3 reef passages",
    "saveKey": "lja:ballast-bay:v1"
  },
  {
    "id": "lift-link",
    "name": "Lift Link",
    "tagline": "Time each jump between moving workshop lifts.",
    "description": "Jump a little courier onto moving lift platforms to reach the rooftop letter slot. Gravity and platform movement determine each landing.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/lift-link/",
    "siteUrl": "https://littlejoyarcade.site/games/lift-link/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lift-link",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a3a6d0",
      "to": "#455171",
      "emoji": "🛗"
    },
    "highlights": [
      "Real jump arcs and platform contact",
      "Three climb layouts",
      "Local best jumps"
    ],
    "howToPlay": [
      "Tap a direction on the field to jump from a lift.",
      "Left/right choose direction; Space jumps."
    ],
    "levels": "3 lift sequences",
    "saveKey": "lja:lift-link:v1"
  },
  {
    "id": "rain-diviner",
    "name": "Rain Diviner",
    "tagline": "Turn the rain guides to fill the thirsty terracotta cups.",
    "description": "Redirect a continuous stream of water-like particles with movable guide paddles, then collect droplets in the matching cup.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/rain-diviner/",
    "siteUrl": "https://littlejoyarcade.site/games/rain-diviner/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rain-diviner",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#76bdd1",
      "to": "#406879",
      "emoji": "💧"
    },
    "highlights": [
      "Particle gravity and paddle deflection",
      "Three water-routing puzzles",
      "Visible particle flow"
    ],
    "howToPlay": [
      "Drag the paddles to angle the rain. Tap START to pour.",
      "Arrow keys adjust guide angle; Space pours."
    ],
    "levels": "3 rain gardens",
    "saveKey": "lja:rain-diviner:v1"
  },
  {
    "id": "gravity-atelier",
    "name": "Gravity Atelier",
    "tagline": "Turn gravity to carry a little stone through the room.",
    "description": "A four-way gravity puzzle: rotate the world and roll the stone to a glowing exit, using walls to guide each slide.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/gravity-atelier/",
    "siteUrl": "https://littlejoyarcade.site/games/gravity-atelier/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/gravity-atelier",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a6c4ba",
      "to": "#516276",
      "emoji": "🌀"
    },
    "highlights": [
      "Discrete gravity and collision",
      "Three handcrafted rooms",
      "Undo-free retry and best moves"
    ],
    "howToPlay": [
      "Swipe in a direction to rotate gravity; the stone slides until it hits a wall.",
      "Arrow keys change gravity."
    ],
    "levels": "3 gravity rooms",
    "saveKey": "lja:gravity-atelier:v1"
  },
  {
    "id": "friction-freight",
    "name": "Friction Freight",
    "tagline": "Choose a surface that stops a crate at the loading mark.",
    "description": "Test how different surface coatings and a sloped track change the motion of a sliding wooden crate.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/friction-freight/",
    "siteUrl": "https://littlejoyarcade.site/games/friction-freight/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/friction-freight",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d9bf8c",
      "to": "#735839",
      "emoji": "🛷"
    },
    "highlights": [
      "Slope, kinetic friction and stopping distance",
      "Three crate trials",
      "Local best attempts"
    ],
    "howToPlay": [
      "Tap a coating and drag the ramp height. Release to slide onto the marked loading zone.",
      "Left/right coating; up/down incline; Space releases."
    ],
    "levels": "3 friction trials",
    "saveKey": "lja:friction-freight:v1"
  },
  {
    "id": "lens-lantern",
    "name": "Lens Lantern",
    "tagline": "Bring the little lantern into focus.",
    "description": "Slide a convex lens and adjust focal strength to bring a bundle of light rays to a sharp point on a screen.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/lens-lantern/",
    "siteUrl": "https://littlejoyarcade.site/games/lens-lantern/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lens-lantern",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e3c380",
      "to": "#5d4d73",
      "emoji": "🔍"
    },
    "highlights": [
      "Thin-lens ray geometry",
      "Three focusing distances",
      "Local best adjustments"
    ],
    "howToPlay": [
      "Drag the lens along the bench; tap plus or minus to change focal length.",
      "Left/right lens; up/down focal length."
    ],
    "levels": "3 optical benches",
    "saveKey": "lja:lens-lantern:v1"
  },
  {
    "id": "hinge-harbor",
    "name": "Hinge Harbor",
    "tagline": "Fold articulated dock pieces into a useful silhouette.",
    "description": "Three hinged segments form a little dock arm. Rotate its joints so the tip reaches the target ring while respecting the other segments.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/hinge-harbor/",
    "siteUrl": "https://littlejoyarcade.site/games/hinge-harbor/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/hinge-harbor",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#7bb6b5",
      "to": "#455e67",
      "emoji": "⚓"
    },
    "highlights": [
      "Forward kinematics with fixed arm lengths",
      "Three target positions",
      "Local best moves"
    ],
    "howToPlay": [
      "Drag a joint to bend the arm toward the glowing target.",
      "Left/right select joint; up/down adjust angle."
    ],
    "levels": "3 articulated arm layouts",
    "saveKey": "lja:hinge-harbor:v1"
  },
  {
    "id": "centrifuge-station",
    "name": "Centrifuge Station",
    "tagline": "Balance the spinning rotor before it wobbles.",
    "description": "Add or remove weights on a spinning laboratory rotor until the radial mass vectors cancel.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/centrifuge-station/",
    "siteUrl": "https://littlejoyarcade.site/games/centrifuge-station/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/centrifuge-station",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b3c4cc",
      "to": "#536481",
      "emoji": "🧿"
    },
    "highlights": [
      "Rotating vector imbalance and damping",
      "Three weighted rotors",
      "Local best changes"
    ],
    "howToPlay": [
      "Tap the rotor sockets to place counterweights; let it settle.",
      "Arrows choose socket; Enter toggles."
    ],
    "levels": "3 rotor balances",
    "saveKey": "lja:centrifuge-station:v1"
  },
  {
    "id": "conveyor-kitchen",
    "name": "Conveyor Kitchen",
    "tagline": "Time the switches to deliver ingredients into their bins.",
    "description": "A moving kitchen conveyor carries ingredients past a branching junction. Switch the diverter at the right time to route each parcel.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/conveyor-kitchen/",
    "siteUrl": "https://littlejoyarcade.site/games/conveyor-kitchen/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/conveyor-kitchen",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e0ae87",
      "to": "#805c66",
      "emoji": "🥐"
    },
    "highlights": [
      "Moving belt with real travel timing",
      "Three dispatch shifts",
      "Local best successful deliveries"
    ],
    "howToPlay": [
      "Tap the diverter to route ingredients into the matching chute.",
      "Space flips diverter."
    ],
    "levels": "3 kitchen shifts",
    "saveKey": "lja:conveyor-kitchen:v1"
  },
  {
    "id": "thermal-tower",
    "name": "Thermal Tower",
    "tagline": "Use short bursts of warmth to float through lantern rings.",
    "description": "A hot-air balloon rises as its air warms and sinks as it cools. Guide it through three vertical rings.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/thermal-tower/",
    "siteUrl": "https://littlejoyarcade.site/games/thermal-tower/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/thermal-tower",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d5b1d0",
      "to": "#6b6a9e",
      "emoji": "🎈"
    },
    "highlights": [
      "Temperature, buoyancy and drag",
      "Three ring ascents",
      "Local best time"
    ],
    "howToPlay": [
      "Hold the burner to climb; release to cool. Move left and right to reach the rings.",
      "Space burner; left/right drift."
    ],
    "levels": "3 warm-air climbs",
    "saveKey": "lja:thermal-tower:v1"
  },
  {
    "id": "pressure-patch",
    "name": "Pressure Patch",
    "tagline": "Pump a piston into the marked range without overshoot.",
    "description": "A little air-powered workshop lift: add and release pressure while a damped piston rises against a load.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/pressure-patch/",
    "siteUrl": "https://littlejoyarcade.site/games/pressure-patch/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pressure-patch",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#9bd8cb",
      "to": "#435c68",
      "emoji": "🫧"
    },
    "highlights": [
      "Pressure vessel and damped piston model",
      "Three target loads",
      "Local best time"
    ],
    "howToPlay": [
      "Hold PUMP or VENT to adjust pressure and hold the piston on the mark.",
      "Up pumps; down vents."
    ],
    "levels": "3 lift pressure puzzles",
    "saveKey": "lja:pressure-patch:v1"
  },
  {
    "id": "elastic-loom",
    "name": "Elastic Loom",
    "tagline": "Adjust elastic bands until the bead settles in the target.",
    "description": "Move elastic anchor points along rails to balance the restoring forces on a suspended bead.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/elastic-loom/",
    "siteUrl": "https://littlejoyarcade.site/games/elastic-loom/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/elastic-loom",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d89ea6",
      "to": "#705d8d",
      "emoji": "🪡"
    },
    "highlights": [
      "Spring force and damping",
      "Three equilibrium targets",
      "Local best adjustments"
    ],
    "howToPlay": [
      "Drag the two anchors along the rails and watch the elastic bead settle.",
      "Left/right choose anchor; up/down adjust."
    ],
    "levels": "3 elastic equilibrium puzzles",
    "saveKey": "lja:elastic-loom:v1"
  },
  {
    "id": "momentum-market",
    "name": "Momentum Market",
    "tagline": "Choose the mass that transfers just the right rolling push.",
    "description": "A rolling cart bumps into a stationary delivery cart. Choose its load and release speed to stop the delivery cart at a loading mark.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/momentum-market/",
    "siteUrl": "https://littlejoyarcade.site/games/momentum-market/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/momentum-market",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e1bc6b",
      "to": "#77634c",
      "emoji": "🛒"
    },
    "highlights": [
      "Mass-dependent momentum conservation",
      "Three collision targets",
      "Local best attempts"
    ],
    "howToPlay": [
      "Tap a mass and adjust the launch push, then test the collision.",
      "Left/right choose mass; up/down push; Space launches."
    ],
    "levels": "3 momentum trials",
    "saveKey": "lja:momentum-market:v1"
  },
  {
    "id": "bamboo-five",
    "name": "Bamboo Five",
    "tagline": "Connect five stones on the bamboo board.",
    "description": "Freestyle Gomoku: a timeless five-in-a-row challenge for two players or a strategic computer rival.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/bamboo-five/",
    "siteUrl": "https://littlejoyarcade.site/games/bamboo-five/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bamboo-five",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#bfe28c",
      "to": "#42604a",
      "emoji": "🎋"
    },
    "highlights": [
      "9×9 board",
      "Five-in-a-row win detection",
      "Computer or local play"
    ],
    "howToPlay": [
      "Take turns placing stones on empty squares.",
      "Make five or more of your stones in a straight line, horizontally, vertically or diagonally.",
      "Block your rival before they connect their five!"
    ],
    "levels": "Classic matches",
    "saveKey": "lja:bamboo-five:v1"
  },
  {
    "id": "honeycomb-hex",
    "name": "Honeycomb Hex",
    "tagline": "Connect your opposite shores.",
    "description": "Classic Hex on a compact 7×7 honeycomb grid. Connect your color from edge to edge before your opponent.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/honeycomb-hex/",
    "siteUrl": "https://littlejoyarcade.site/games/honeycomb-hex/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/honeycomb-hex",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e5c779",
      "to": "#54583f",
      "emoji": "🍯"
    },
    "highlights": [
      "True six-neighbor Hex grid",
      "Blue north–south, amber west–east",
      "Solo or pass-and-play"
    ],
    "howToPlay": [
      "Place a stone on an empty hex.",
      "Blue connects top to bottom; amber connects left to right.",
      "A connected route of same-color neighbors across the board wins."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:honeycomb-hex:v1"
  },
  {
    "id": "nesting-crosses",
    "name": "Nesting Crosses",
    "tagline": "Win the little board to win the big board.",
    "description": "Ultimate tic-tac-toe: nine interconnected boards, with each move sending your rival to another mini-grid.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/nesting-crosses/",
    "siteUrl": "https://littlejoyarcade.site/games/nesting-crosses/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/nesting-crosses",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a8d4ee",
      "to": "#3d4e6a",
      "emoji": "🧩"
    },
    "highlights": [
      "Nine small boards",
      "Forced next-board rule",
      "Solo or pass-and-play"
    ],
    "howToPlay": [
      "Make three in a row in a small board to claim it.",
      "Your chosen square determines which small board the next player must use. If that board is closed, they may choose any open board.",
      "Claim three small boards in a row to win the match."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:nesting-crosses:v1"
  },
  {
    "id": "atelier-quarto",
    "name": "Atelier Quarto",
    "tagline": "Match four pieces that share one feature.",
    "description": "A classic four-attribute Quarto strategy game with a tactile studio-inspired board.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/atelier-quarto/",
    "siteUrl": "https://littlejoyarcade.site/games/atelier-quarto/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/atelier-quarto",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d7acdf",
      "to": "#594365",
      "emoji": "🧱"
    },
    "highlights": [
      "16 distinct pieces",
      "Four visual attributes",
      "Choose the rival’s piece"
    ],
    "howToPlay": [
      "Choose one unused piece for your rival to place.",
      "Place the piece the rival selected for you into an empty square.",
      "Win when a row, column or diagonal contains four pieces sharing at least one attribute: color, shape, size or fill."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:atelier-quarto:v1"
  },
  {
    "id": "market-fifteen",
    "name": "Market Fifteen",
    "tagline": "Collect three numbers that sum to fifteen.",
    "description": "A competitive number-selection game based on the classic magic square.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/market-fifteen/",
    "siteUrl": "https://littlejoyarcade.site/games/market-fifteen/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/market-fifteen",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f1bb82",
      "to": "#614a35",
      "emoji": "🍎"
    },
    "highlights": [
      "Numbers 1 to 9",
      "Three-number total of 15 wins",
      "Quick solo or local rounds"
    ],
    "howToPlay": [
      "Take turns claiming one unused number.",
      "The first player whose claimed numbers contain any three that add to 15 wins.",
      "If all numbers are taken and nobody reaches fifteen, the game is a draw."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:market-fifteen:v1"
  },
  {
    "id": "millstone-morris",
    "name": "Millstone Morris",
    "tagline": "Build a mill, then break your rival’s.",
    "description": "Classic Nine Men’s Morris with a placement phase, movement phase, mills and flying with three remaining stones.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/millstone-morris/",
    "siteUrl": "https://littlejoyarcade.site/games/millstone-morris/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/millstone-morris",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d2d2a0",
      "to": "#544c3b",
      "emoji": "⚙️"
    },
    "highlights": [
      "24-point traditional board",
      "Mills and removal rules",
      "Placement, movement and flying"
    ],
    "howToPlay": [
      "Place nine stones each. Form three in a marked line to remove an opposing stone; remove a stone outside a mill whenever possible.",
      "After placement, slide pieces along marked neighboring lines; with only three stones, fly to any open point.",
      "Win when the opponent has fewer than three stones or no legal move."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:millstone-morris:v1"
  },
  {
    "id": "copper-chess",
    "name": "Copper Chess",
    "tagline": "Find your own winning line.",
    "description": "Classic chess with distinct ivory and charcoal pieces, four computer difficulty levels, animated moves, and legal castling, en passant and promotion.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/copper-chess/",
    "siteUrl": "https://littlejoyarcade.site/games/copper-chess/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/copper-chess",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#dfbf8a",
      "to": "#554e43",
      "emoji": "♟️"
    },
    "highlights": [
      "Legal moves and check detection",
      "Castling, en passant, all promotions",
      "Four computer difficulties, from Novice to Expert",
      "Animated moves, optional sounds and particles",
      "Solo or local play"
    ],
    "howToPlay": [
      "Choose one of your pieces and then a highlighted legal destination.",
      "Check must be answered; a king cannot move into check. Castle when permitted and promote a pawn at the last rank.",
      "Checkmate wins; stalemate, repetition and the fifty-move rule draw."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:copper-chess:v1"
  },
  {
    "id": "zen-goban",
    "name": "Zen Goban",
    "tagline": "Surround the quiet spaces.",
    "description": "A small 9×9 Go board with captures, positional superko, passes and Chinese-style area scoring.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/zen-goban/",
    "siteUrl": "https://littlejoyarcade.site/games/zen-goban/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/zen-goban",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ddc09b",
      "to": "#5b473b",
      "emoji": "⚫"
    },
    "highlights": [
      "9×9 Go",
      "Captures, liberties and superko",
      "Two-pass area scoring"
    ],
    "howToPlay": [
      "Take turns placing stones. Adjacent same-color stones form a group; groups with no empty neighboring liberties are captured.",
      "Self-capture and repeating board positions are forbidden. Pass when there are no useful moves.",
      "After two consecutive passes, score stones plus surrounded empty intersections, with 6.5 komi for White."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:zen-goban:v1"
  },
  {
    "id": "fox-and-geese",
    "name": "Fox & Geese",
    "tagline": "Outmaneuver the meadow’s clever fox.",
    "description": "Traditional asymmetric Fox and Geese on a 33-point cross board. A fox jumps over geese while the flock works to trap it.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/fox-and-geese/",
    "siteUrl": "https://littlejoyarcade.site/games/fox-and-geese/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/fox-and-geese",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e4a96c",
      "to": "#526343",
      "emoji": "🦊"
    },
    "highlights": [
      "Cross-shaped 33-point board",
      "Asymmetric capture and trap goals",
      "Local players or clever computer"
    ],
    "howToPlay": [
      "The fox moves in any marked direction and may jump a goose to an empty point beyond, capturing it.",
      "Geese move one adjacent point without jumping. Surround the fox so it cannot move.",
      "The fox wins when fewer than four geese remain; the flock wins by trapping the fox."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:fox-and-geese:v1"
  },
  {
    "id": "snowflake-checkers",
    "name": "Snowflake Checkers",
    "tagline": "Hop your marbles home.",
    "description": "A traditional six-pointed Chinese Checkers star with two opposing colors, adjacent steps and chained jumps.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/snowflake-checkers/",
    "siteUrl": "https://littlejoyarcade.site/games/snowflake-checkers/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/snowflake-checkers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a9e3e9",
      "to": "#375465",
      "emoji": "❄️"
    },
    "highlights": [
      "121-point hex star",
      "Ten marbles per side",
      "Local pass-and-play"
    ],
    "howToPlay": [
      "Move one marble to an adjacent open point, or hop over a neighboring marble to an empty point beyond.",
      "Continue jumping the same marble as often as possible, or end your turn whenever you want. No capture.",
      "Move all ten marbles into the opposite triangle to win."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:snowflake-checkers:v1"
  },
  {
    "id": "northern-escape",
    "name": "Northern Escape",
    "tagline": "Escort the king to the edge.",
    "description": "A compact Hnefatafl-inspired 7×7 asymmetric strategy game: guard the king or surround him with attackers.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/northern-escape/",
    "siteUrl": "https://littlejoyarcade.site/games/northern-escape/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/northern-escape",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b9d5b4",
      "to": "#4d5c56",
      "emoji": "🏰"
    },
    "highlights": [
      "Asymmetric king escape",
      "Custodial captures",
      "Fair local play"
    ],
    "howToPlay": [
      "Move any own piece along a clear row or column, like a rook. Only the king may rest on the throne or corners.",
      "Sandwich ordinary opposing pieces between two allies, or between an ally and a corner.",
      "The king wins by reaching any corner; attackers win by enclosing the king from four sides (board edge counts as a wall)."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:northern-escape:v1"
  },
  {
    "id": "porch-dominoes",
    "name": "Porch Dominoes",
    "tagline": "Make the perfect chain.",
    "description": "Classic two-player draw dominoes with a double-six tile set, boneyard draws and a friendly opponent.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/porch-dominoes/",
    "siteUrl": "https://littlejoyarcade.site/games/porch-dominoes/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/porch-dominoes",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e3cf9a",
      "to": "#554e3d",
      "emoji": "🁣"
    },
    "highlights": [
      "Double-six set",
      "Draw and pass rules",
      "Solo or pass-and-play"
    ],
    "howToPlay": [
      "Pick a tile that matches either open end of the domino chain, then choose the matching end.",
      "Draw from the boneyard when you have no playable tile. Pass if it is empty.",
      "Empty your hand first, or have the fewest remaining pips when both players are blocked."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:porch-dominoes:v1"
  },
  {
    "id": "amber-backgammon",
    "name": "Amber Backgammon",
    "tagline": "Bring your checkers safely home.",
    "description": "Traditional backgammon movement with dice, doubles, hits, bar re-entry and bearing off; purely a board game with no wagers.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/amber-backgammon/",
    "siteUrl": "https://littlejoyarcade.site/games/amber-backgammon/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/amber-backgammon",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e6b477",
      "to": "#5b493a",
      "emoji": "🎲"
    },
    "highlights": [
      "Real two-dice movement and doubles",
      "Bar re-entry and bearing off",
      "Local play; no wagering"
    ],
    "howToPlay": [
      "Roll, then choose a checker and highlighted destination. Use both dice when possible; the higher die is required if only one can be used.",
      "Land on a lone opposing checker to send it to the bar. Re-enter bar checkers before moving other pieces.",
      "When all fifteen checkers are in your home board, bear them off. First to remove all fifteen wins."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:amber-backgammon:v1"
  },
  {
    "id": "rose-hearts",
    "name": "Rose Hearts",
    "tagline": "Avoid the hearts and the thorny queen.",
    "description": "Traditional Hearts for four local players: follow suit, avoid hearts and the queen of spades, or shoot the moon. No wagering.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/rose-hearts/",
    "siteUrl": "https://littlejoyarcade.site/games/rose-hearts/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rose-hearts",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#eda0b0",
      "to": "#543e55",
      "emoji": "♥️"
    },
    "highlights": [
      "Four-player trick taking",
      "Follow-suit and hearts-breaking",
      "Shoot-the-moon scoring"
    ],
    "howToPlay": [
      "Each player passes three cards in left, right, across, then hold rounds. The two of clubs leads the first trick.",
      "Follow the lead suit if possible. Hearts cannot lead until broken unless you have only hearts; avoid hearts and the queen of spades.",
      "Hearts cost one point, queen of spades thirteen. Taking all points gives every rival 26 instead. Lowest score wins when someone reaches 100."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:rose-hearts:v1"
  },
  {
    "id": "lantern-spades",
    "name": "Lantern Spades",
    "tagline": "Bid, plan, and take your tricks.",
    "description": "Four-player partnership Spades with bids, spade trumps, nil bids and bags, played strictly for points.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/lantern-spades/",
    "siteUrl": "https://littlejoyarcade.site/games/lantern-spades/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lantern-spades",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#a5bfdc",
      "to": "#34485e",
      "emoji": "♠️"
    },
    "highlights": [
      "Partnership bidding",
      "Spade trump and nil",
      "No wagering or purchases"
    ],
    "howToPlay": [
      "Players bid how many tricks they expect to take. Opposite seats form a team.",
      "Follow suit; highest lead suit wins unless a spade is played. Spades cannot lead until broken unless you have only spades.",
      "Meet your team’s contract for ten points per bid trick, plus bags. Nil bids score separately; first team to 200 points wins."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:lantern-spades:v1"
  },
  {
    "id": "orchard-gin",
    "name": "Orchard Gin",
    "tagline": "Find sets and runs before your rival.",
    "description": "Two-player Gin Rummy with draw-discard turns, meld scoring and knock or gin finishes. No wagering.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/orchard-gin/",
    "siteUrl": "https://littlejoyarcade.site/games/orchard-gin/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchard-gin",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ddad93",
      "to": "#594436",
      "emoji": "🍒"
    },
    "highlights": [
      "Ten-card hands",
      "Actual minimum deadwood meld search",
      "Knock at ten or less, gin at zero"
    ],
    "howToPlay": [
      "Draw one from the stock or take the top discard. Discard one card to return to ten cards.",
      "Sets are three or four cards of the same rank; runs are three or more consecutive cards of one suit.",
      "Knock after discarding with ten or fewer unmatched points, or gin at zero. After a knock, the rival may lay off cards onto your melds. Compare deadwood using a 25-point gin/undercut bonus."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:orchard-gin:v1"
  },
  {
    "id": "pebble-cribbage",
    "name": "Pebble Cribbage",
    "tagline": "Count your fifteens and runs.",
    "description": "Traditional two-player cribbage with a four-card crib, starter, pegging and hand scoring. No wagering.",
    "categories": [
      "Strategy",
      "Puzzle"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/pebble-cribbage/",
    "siteUrl": "https://littlejoyarcade.site/games/pebble-cribbage/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pebble-cribbage",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#d6bd8e",
      "to": "#4c5542",
      "emoji": "🪵"
    },
    "highlights": [
      "Real pegging to 31",
      "Fifteens, pairs, runs and flushes",
      "First player to 121 points"
    ],
    "howToPlay": [
      "Each player discards two cards to the dealer’s crib. Reveal a starter and take turns playing a card without exceeding 31.",
      "Score fifteens, pairs, runs and 31 during pegging. Say Go when no playable card remains.",
      "Count each four-card hand plus starter; dealer also scores the crib. First to 121 wins."
    ],
    "levels": "Classic matches",
    "saveKey": "lja:pebble-cribbage:v1"
  },
  {
    "id": "umbrella-updraft",
    "name": "Umbrella Updraft",
    "tagline": "Ride bright thermals above the rooftops.",
    "description": "Guide a tiny umbrella through a rising skyline, collecting golden droplets while avoiding drifting storm clouds. Hold to open your canopy; release to drift down.",
    "categories": [
      "Arcade",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/umbrella-updraft/",
    "siteUrl": "https://littlejoyarcade.site/games/umbrella-updraft/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/umbrella-updraft",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#70c7e5",
      "to": "#374b95",
      "emoji": "☂️"
    },
    "highlights": [
      "Thermal lift and gravity",
      "Drifting rain hazards and collectible drops",
      "Touch steering and keyboard"
    ],
    "howToPlay": [
      "Open your umbrella, find the drier gaps, and bring back 18 golden drops. Drag left or right while holding to steer. Release to descend. Arrow keys steer, Space opens the canopy."
    ],
    "levels": "18 drops · rising course",
    "saveKey": "lja:umbrella-updraft:v1"
  },
  {
    "id": "reef-rescue",
    "name": "Reef Rescue",
    "tagline": "Swim the reef. Bring the tiny fish home.",
    "description": "Move a little rescue submarine through a coral canyon, gathering stranded fish and dodging pulsing jellyfish. Swim to the bright surface to refill your air.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/reef-rescue/",
    "siteUrl": "https://littlejoyarcade.site/games/reef-rescue/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/reef-rescue",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#147d9d",
      "to": "#142c67",
      "emoji": "🐠"
    },
    "highlights": [
      "Move in any direction with one thumb",
      "Air refills near the surface",
      "Distinct coral and jellyfish hazards"
    ],
    "howToPlay": [
      "Drag anywhere to swim toward your finger. Rescue 15 fish and avoid jellies. Return to the bright surface for air. Arrow keys also swim."
    ],
    "levels": "15 rescues · air management",
    "saveKey": "lja:reef-rescue:v1"
  },
  {
    "id": "rooftop-roper",
    "name": "Rooftop Roper",
    "tagline": "Let go at the perfect moment.",
    "description": "Swing from rooftop to rooftop, releasing and grabbing the next anchor when your arc carries you near it. Build a chain of safe transfers as the city slides beneath.",
    "categories": [
      "Physics",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/rooftop-roper/",
    "siteUrl": "https://littlejoyarcade.site/games/rooftop-roper/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rooftop-roper",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d9a76a",
      "to": "#473062",
      "emoji": "🪢"
    },
    "highlights": [
      "Pendulum momentum and aerial gravity",
      "Manual release and catch",
      "One-button timing"
    ],
    "howToPlay": [
      "Tap to release the rope while swinging right. Tap again near the next golden anchor to catch it. Chain 12 successful rooftop transfers; falling costs the run."
    ],
    "levels": "12 rooftop swings",
    "saveKey": "lja:rooftop-roper:v1"
  },
  {
    "id": "tidal-dash",
    "name": "Tidal Dash",
    "tagline": "Carve a clean line down the crest.",
    "description": "Surf through a turquoise wave course, steering left and right through floating gate pairs before the swell carries you onward. Missing gates costs time.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/tidal-dash/",
    "siteUrl": "https://littlejoyarcade.site/games/tidal-dash/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tidal-dash",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#32c7bc",
      "to": "#0b537e",
      "emoji": "🏄"
    },
    "highlights": [
      "Manual steering",
      "Waves and drifting gate pairs",
      "Timed course with forgiveness"
    ],
    "howToPlay": [
      "Steer through the bright gates; stay between the buoys when they reach your surfboard. Clear 20 gates before losing all your time."
    ],
    "levels": "20 gate course",
    "saveKey": "lja:tidal-dash:v1"
  },
  {
    "id": "pinwheel-panic",
    "name": "Pinwheel Panic",
    "tagline": "Match the spark to the shield.",
    "description": "Spin a four-colour shield around its central crystal and intercept incoming sparks with the matching segment. Rotate precisely as the storm speeds up.",
    "categories": [
      "Arcade",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/pinwheel-panic/",
    "siteUrl": "https://littlejoyarcade.site/games/pinwheel-panic/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pinwheel-panic",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a26bd8",
      "to": "#27204c",
      "emoji": "🌀"
    },
    "highlights": [
      "4 coloured and patterned sectors",
      "Angular rotation controls",
      "Growing tempo"
    ],
    "howToPlay": [
      "Drag around the crystal or use left/right to rotate. Match each falling spark to the matching shade and symbol on the shield. Catch 24 sparks; mistakes cost a heart."
    ],
    "levels": "24 spark challenge",
    "saveKey": "lja:pinwheel-panic:v1"
  },
  {
    "id": "snowball-switch",
    "name": "Snowball Switch",
    "tagline": "Roll the snowball through the pines.",
    "description": "Switch tracks on a snowy hillside, collect snowflakes and roll around forest obstacles. Build your snowball for the winter finish line.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/snowball-switch/",
    "siteUrl": "https://littlejoyarcade.site/games/snowball-switch/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/snowball-switch",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#c4e5ed",
      "to": "#51728b",
      "emoji": "❄️"
    },
    "highlights": [
      "Fast lane changes",
      "Growing snowball",
      "Winter obstacle course"
    ],
    "howToPlay": [
      "Tap the left, middle, or right trail to switch lanes. Arrow keys also change lanes. Catch snowflakes and dodge trees and rocks. Collect 25 flakes."
    ],
    "levels": "25 flakes · three lanes",
    "saveKey": "lja:snowball-switch:v1"
  },
  {
    "id": "bubble-courier",
    "name": "Bubble Courier",
    "tagline": "Deliver one fragile parcel through the clouds.",
    "description": "Keep a buoyant bubble drifting through a winding glasshouse air corridor. Hold to lower your parcel, release to rise, and glide through vertical gaps.",
    "categories": [
      "Physics",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/bubble-courier/",
    "siteUrl": "https://littlejoyarcade.site/games/bubble-courier/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/bubble-courier",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#d3a6e2",
      "to": "#525c9f",
      "emoji": "🫧"
    },
    "highlights": [
      "Reverse buoyancy controls",
      "Moving vertical gates",
      "Precision one-thumb flight"
    ],
    "howToPlay": [
      "Hold anywhere or Space to pull your bubble down. Release to rise. Thread through 18 greenhouse arches without touching the glass."
    ],
    "levels": "18 greenhouse arches",
    "saveKey": "lja:bubble-courier:v1"
  },
  {
    "id": "orbit-slings",
    "name": "Orbit Slings",
    "tagline": "Pull back. Sling between tiny worlds.",
    "description": "Launch a little spacecraft through planet gravity fields, with a manual pullback and a limited number of launch attempts. Reach the blue docking ring across six systems.",
    "categories": [
      "Physics",
      "Puzzle"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/orbit-slings/",
    "siteUrl": "https://littlejoyarcade.site/games/orbit-slings/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orbit-slings",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#7867d1",
      "to": "#171c4e",
      "emoji": "🪐"
    },
    "highlights": [
      "Manual pullback trajectories",
      "Gravity fields and docking",
      "Six progressively harder levels"
    ],
    "howToPlay": [
      "Grab the ship and pull back opposite your chosen direction, then release. Arrow keys aim and set power; Space launches. Navigate gravity wells and reach each blue dock."
    ],
    "levels": "6 solar systems",
    "saveKey": "lja:orbit-slings:v1"
  },
  {
    "id": "pocket-goalkeeper",
    "name": "Pocket Goalkeeper",
    "tagline": "Guard the goal with your fingertips.",
    "description": "React to penalty shots and slide your keeper across the mouth of a tiny football stadium. Save cleanly before the balls cross the goal line.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/pocket-goalkeeper/",
    "siteUrl": "https://littlejoyarcade.site/games/pocket-goalkeeper/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pocket-goalkeeper",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#48aa7a",
      "to": "#17453f",
      "emoji": "🥅"
    },
    "highlights": [
      "Fast ball tracking",
      "Curved and straight shots",
      "Goalie streak records"
    ],
    "howToPlay": [
      "Drag the gloves left and right, or use the arrow keys. Catch each shot as it approaches the goal line. Make 20 saves before conceding five."
    ],
    "levels": "20 saves · penalty series",
    "saveKey": "lja:pocket-goalkeeper:v1"
  },
  {
    "id": "firework-factory",
    "name": "Firework Factory",
    "tagline": "Catch the glow before it fades.",
    "description": "Aim a launch pad into the night sky and release to fire when a glowing target is within your path. Chain precise colourful bursts over an illustrated town.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/firework-factory/",
    "siteUrl": "https://littlejoyarcade.site/games/firework-factory/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/firework-factory",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#aa6dbf",
      "to": "#222c62",
      "emoji": "🎆"
    },
    "highlights": [
      "Manual aim and travel time",
      "Chain bursts and visual fireworks",
      "No audio"
    ],
    "howToPlay": [
      "Drag to aim your launcher at a glowing target, then release to send a spark. Arrow keys rotate; Space fires. Make 20 hits before 8 misses."
    ],
    "levels": "20 hits · timed targets",
    "saveKey": "lja:firework-factory:v1"
  },
  {
    "id": "word-orchard",
    "name": "Word Orchard",
    "tagline": "Harvest words along neighboring letter paths.",
    "description": "Find four hidden words in each original orchard. Link letters by tapping or dragging a path through the board, with untimed hints and local resume.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/word-orchard/",
    "siteUrl": "https://littlejoyarcade.site/games/word-orchard/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/word-orchard",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#9caa6e",
      "to": "#314a36",
      "emoji": "🍐"
    },
    "highlights": [
      "Eight original word boards",
      "Orthogonally connected letter paths",
      "Touch drags, taps and hints"
    ],
    "howToPlay": [
      "Choose adjacent letters to form a target word.",
      "Drag a path or tap letters, then Pick.",
      "Harvest every target to unlock the next orchard."
    ],
    "levels": "8 orchards",
    "saveKey": "lja:word-orchard:v1"
  },
  {
    "id": "starlight-sudoku",
    "name": "Starlight Sudoku",
    "tagline": "Complete the constellation of numbers.",
    "description": "Classic Sudoku from pocket 4×4 through regular 9×9, with generated uniquely solvable boards, hints and compact number entry.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/starlight-sudoku/",
    "siteUrl": "https://littlejoyarcade.site/games/starlight-sudoku/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/starlight-sudoku",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#817abb",
      "to": "#212a49",
      "emoji": "✨"
    },
    "highlights": [
      "Unique solution per puzzle",
      "4×4, 6×6 and 9×9 sizes",
      "Hints, keyboard and local resume"
    ],
    "howToPlay": [
      "Select a blank square and enter a number.",
      "Each row, column and outlined box uses each number exactly once.",
      "Fill all blanks correctly to finish."
    ],
    "levels": "Three board sizes · fresh puzzles",
    "saveKey": "lja:starlight-sudoku:v1"
  },
  {
    "id": "button-boutique",
    "name": "Button Boutique",
    "tagline": "Find the matching trio in a colorful sewing box.",
    "description": "A set-finding logic game where three buttons qualify only when every attribute is entirely alike or entirely different.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/button-boutique/",
    "siteUrl": "https://littlejoyarcade.site/games/button-boutique/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/button-boutique",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#bd83a4",
      "to": "#49344e",
      "emoji": "🧵"
    },
    "highlights": [
      "Guaranteed available set each round",
      "Shape, color and mark count",
      "Hints and local score"
    ],
    "howToPlay": [
      "Select three buttons.",
      "For each trait (shape, color, marks), the trio must be all alike or all different.",
      "Collect sets to advance to a fresh board."
    ],
    "levels": "Endless solvable rounds",
    "saveKey": "lja:button-boutique:v1"
  },
  {
    "id": "jelly-jigsaw",
    "name": "Jelly Jigsaw",
    "tagline": "Reassemble a miniature illustrated postcard.",
    "description": "Swap scrambled tiles to rebuild four original illustrated scenes: a sunrise cove, lemon house, moon garden and rainbow kite.",
    "categories": [
      "Puzzle",
      "Relaxing",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/jelly-jigsaw/",
    "siteUrl": "https://littlejoyarcade.site/games/jelly-jigsaw/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/jelly-jigsaw",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8ac6dc",
      "to": "#2d4762",
      "emoji": "🧩"
    },
    "highlights": [
      "Four original vector illustrations",
      "9-piece and 16-piece boards",
      "Drag, swap, preview and undo"
    ],
    "howToPlay": [
      "Tap two tiles or drag one tile onto another to swap them.",
      "Preview the original picture any time.",
      "Restore every piece to its correct position."
    ],
    "levels": "4 pictures · 3×3 and 4×4",
    "saveKey": "lja:jelly-jigsaw:v1"
  },
  {
    "id": "sunday-crossword",
    "name": "Sunday Crossword",
    "tagline": "Your pocket-sized morning crossword.",
    "description": "Solve six original miniature crosswords with simple handcrafted clues, real intersecting entries and a compact on-screen keyboard.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/sunday-crossword/",
    "siteUrl": "https://littlejoyarcade.site/games/sunday-crossword/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/sunday-crossword",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#bdae8a",
      "to": "#453627",
      "emoji": "📰"
    },
    "highlights": [
      "Six original mini crosswords",
      "Real shared crossing letters",
      "On-screen and physical keyboards"
    ],
    "howToPlay": [
      "Choose a clue or tap a square.",
      "Type letters to fill the entry. Crossing words share letters.",
      "Solve all four words to complete the edition."
    ],
    "levels": "6 editions",
    "saveKey": "lja:sunday-crossword:v1"
  },
  {
    "id": "anagram-attic",
    "name": "Anagram Attic",
    "tagline": "Unscramble clues in a trunk full of letters.",
    "description": "Twenty handcrafted word clues with shuffled letters. Build the answer by tapping letter tiles or typing on a keyboard.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/anagram-attic/",
    "siteUrl": "https://littlejoyarcade.site/games/anagram-attic/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/anagram-attic",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b09acb",
      "to": "#382d4e",
      "emoji": "🔠"
    },
    "highlights": [
      "20 handcrafted word clues",
      "Repeated-letter support",
      "Hints and local resume"
    ],
    "howToPlay": [
      "Read the clue and select letters in order.",
      "Erase or Clear to try another arrangement.",
      "Find the answer to unlock the next clue."
    ],
    "levels": "20 words",
    "saveKey": "lja:anagram-attic:v1"
  },
  {
    "id": "pocket-puttworks",
    "name": "Pocket Puttworks",
    "tagline": "Pull back, bank, and hop the little golf ball.",
    "description": "A side-view pocket golf workshop: use real projectile arcs, bounce and rolling to clear gaps, land on raised shelves and ring a bell gate.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/pocket-puttworks/",
    "siteUrl": "https://littlejoyarcade.site/games/pocket-puttworks/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pocket-puttworks",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b2af60",
      "to": "#315b3c",
      "emoji": "⛳"
    },
    "highlights": [
      "Manual pullback trajectory",
      "Three platform golf rooms",
      "Last safe lie after a fall",
      "Local best strokes"
    ],
    "howToPlay": [
      "Drag back from the ball, then release. Aim with arrows; Space shoots.",
      "Arrows adjust aim and power; Space releases."
    ],
    "levels": "3 handcrafted rooms",
    "saveKey": "lja:pocket-puttworks:v1"
  },
  {
    "id": "parcel-pendulum",
    "name": "Parcel Pendulum",
    "tagline": "Swing the parcel and pick the perfect release.",
    "description": "A clockwork dispatch game. Let the pendulum swing naturally, release the parcel at the right moment, and land in each padded delivery bin.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/parcel-pendulum/",
    "siteUrl": "https://littlejoyarcade.site/games/parcel-pendulum/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/parcel-pendulum",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e7a66d",
      "to": "#553a36",
      "emoji": "📦"
    },
    "highlights": [
      "Physical pendulum and drop arc",
      "Three delivery bins",
      "Safe instant retry",
      "Local best drops"
    ],
    "howToPlay": [
      "Tap to drop the parcel at a good swing angle.",
      "Space drops the parcel."
    ],
    "levels": "3 delivery rooms",
    "saveKey": "lja:parcel-pendulum:v1"
  },
  {
    "id": "cairn-balance",
    "name": "Cairn Balance",
    "tagline": "Arrange stones until the beam finds its calm.",
    "description": "Use weighted river stones on a little balancing beam. Place all stones and make their turning forces cancel, then hold the beam level.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/cairn-balance/",
    "siteUrl": "https://littlejoyarcade.site/games/cairn-balance/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cairn-balance",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8da4af",
      "to": "#34485e",
      "emoji": "🪨"
    },
    "highlights": [
      "Simulated torque and damping",
      "Three stone sets",
      "No timer",
      "Local best moves"
    ],
    "howToPlay": [
      "Drag stones from the tray onto beam slots, or tap stone then slot.",
      "Arrow keys choose stones and slots; Enter picks or places."
    ],
    "levels": "3 weighted puzzles",
    "saveKey": "lja:cairn-balance:v1"
  },
  {
    "id": "marble-mill",
    "name": "Marble Mill",
    "tagline": "Tilt the mill and guide a marble through its gates.",
    "description": "An overhead wooden marble maze with tilt-driven inertia, stone barriers, gear-key gates and a golden exit.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/marble-mill/",
    "siteUrl": "https://littlejoyarcade.site/games/marble-mill/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/marble-mill",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#af9059",
      "to": "#504135",
      "emoji": "⚙️"
    },
    "highlights": [
      "Inertia and wall collision",
      "Three mazes with gear gates",
      "Local best completion time",
      "Touch tilt control"
    ],
    "howToPlay": [
      "Hold a direction from the marble to tilt the board; collect gears before the exit.",
      "Hold arrows to tilt."
    ],
    "levels": "3 hand-built mazes",
    "saveKey": "lja:marble-mill:v1"
  },
  {
    "id": "pebble-ricochet",
    "name": "Pebble Ricochet",
    "tagline": "Bank a smooth little stone into every glowing ring.",
    "description": "An abstract billiard puzzle: pull back a pebble, bounce it off the edges, and collect glowing stone rings with clever angles.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/pebble-ricochet/",
    "siteUrl": "https://littlejoyarcade.site/games/pebble-ricochet/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pebble-ricochet",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#718ec7",
      "to": "#353b74",
      "emoji": "🔷"
    },
    "highlights": [
      "Specular edge bounces",
      "Friction and trajectory preview",
      "Three ring arrangements",
      "Local best strokes"
    ],
    "howToPlay": [
      "Grab the pebble and pull back. Release to ricochet into the rings.",
      "Arrows adjust launch direction; Space releases."
    ],
    "levels": "3 billiard puzzles",
    "saveKey": "lja:pebble-ricochet:v1"
  },
  {
    "id": "paper-glider-lab",
    "name": "Paper Glider Lab",
    "tagline": "Find the gentle launch angle that carries you home.",
    "description": "A little wind tunnel for paper gliders: launch to catch thermals and wind, then land on a soft airfield.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/paper-glider-lab/",
    "siteUrl": "https://littlejoyarcade.site/games/paper-glider-lab/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/paper-glider-lab",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#79aec8",
      "to": "#405f90",
      "emoji": "🛩️"
    },
    "highlights": [
      "Lift and drag flight model",
      "Three wind conditions",
      "Real flight trail",
      "Local best attempts"
    ],
    "howToPlay": [
      "Pull back the glider, then release to launch. Land in the marked runway.",
      "Arrow keys adjust launch vector; Space launches."
    ],
    "levels": "3 windy test flights",
    "saveKey": "lja:paper-glider-lab:v1"
  },
  {
    "id": "counterweight-cottage",
    "name": "Counterweight Cottage",
    "tagline": "Choose the right load to raise your cottage doors.",
    "description": "A rope-and-pulley workshop. Load one basket to lift the opposing gate and align the golden markers without overshooting.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/counterweight-cottage/",
    "siteUrl": "https://littlejoyarcade.site/games/counterweight-cottage/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/counterweight-cottage",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#cf9456",
      "to": "#694537",
      "emoji": "🪜"
    },
    "highlights": [
      "Pulley acceleration and damping",
      "Three mass puzzles",
      "No time pressure",
      "Local best moves"
    ],
    "howToPlay": [
      "Tap weights to add or remove them; balance the gate at its marked height.",
      "Arrows select weights; Enter toggles."
    ],
    "levels": "3 pulley puzzles",
    "saveKey": "lja:counterweight-cottage:v1"
  },
  {
    "id": "rope-ladder",
    "name": "Rope Ladder",
    "tagline": "Time the swing, leap, and catch the next rope.",
    "description": "A pocket climbing course with pendulum momentum and ballistic handoffs. Release the swinging climber to reach successive hanging rings.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/rope-ladder/",
    "siteUrl": "https://littlejoyarcade.site/games/rope-ladder/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rope-ladder",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#84a0a1",
      "to": "#335d60",
      "emoji": "🪢"
    },
    "highlights": [
      "Pendulum swing and momentum",
      "Three rope handoff courses",
      "Misses reset to the current rope",
      "Local best leaps"
    ],
    "howToPlay": [
      "Tap or press Space to release when the next rope ring is in reach.",
      "Space releases."
    ],
    "levels": "3 rope courses",
    "saveKey": "lja:rope-ladder:v1"
  },
  {
    "id": "domino-garden",
    "name": "Domino Garden",
    "tagline": "Turn the little tiles and grow a chain of blooms.",
    "description": "A tactile domino chain puzzle. Turn the loose tiles so toppling neighbors carry the chain around corners, then start it and watch the garden bloom.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/domino-garden/",
    "siteUrl": "https://littlejoyarcade.site/games/domino-garden/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/domino-garden",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#92aa71",
      "to": "#506c4d",
      "emoji": "🌱"
    },
    "highlights": [
      "Directional domino collision model",
      "Three chain puzzles",
      "Animated bloom path",
      "Local best rotations"
    ],
    "howToPlay": [
      "Tap a loose domino to rotate it. Tap START to tip the chain.",
      "Arrows select dominoes; Enter rotates; Space starts."
    ],
    "levels": "3 chain reaction gardens",
    "saveKey": "lja:domino-garden:v1"
  },
  {
    "id": "trolley-teeter",
    "name": "Trolley Teeter",
    "tagline": "Shift the load to keep your tiny trolley balanced.",
    "description": "A rolling hillside trolley with a heavy parcel. Adjust the weight against changing slopes so the cart can complete its delivery without tipping.",
    "categories": [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "playUrl": "https://littlejoyarcade.site/games/trolley-teeter/",
    "siteUrl": "https://littlejoyarcade.site/games/trolley-teeter/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/trolley-teeter",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#ba9b76",
      "to": "#625344",
      "emoji": "🛒"
    },
    "highlights": [
      "Dynamic slope and load torque",
      "Three trail deliveries",
      "Balance gauge and tilt warning",
      "Local best attempts"
    ],
    "howToPlay": [
      "Hold or drag the parcel left or right to counter the hillside tilt.",
      "Hold left/right to shift weight; Space begins."
    ],
    "levels": "3 delivery trails",
    "saveKey": "lja:trolley-teeter:v1"
  },
  {
    "id": "moon-numbers",
    "name": "Moon Numbers",
    "tagline": "Make every number run add up.",
    "description": "A Kakuro-inspired lunar puzzle with row and column sums, distinct digits, and an easy on-screen keypad.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/moon-numbers/",
    "siteUrl": "https://littlejoyarcade.site/games/moon-numbers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moon-numbers",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#c5c0ff",
      "to": "#272143",
      "emoji": "🌙"
    },
    "highlights": [
      "Four crossed-sum puzzles",
      "Completed clue runs dim; number keypad",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Choose an empty cell.",
      "Enter a digit with the keypad.",
      "Reach every clue sum without repeating digits in a run."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:moon-numbers:v1"
  },
  {
    "id": "orchard-islands",
    "name": "Orchard Islands",
    "tagline": "Grow numbered islands in one winding river.",
    "description": "A pocket-sized Nurikabe logic puzzle. Separate little orchards by a continuous river, grow each island to its numbered size, and avoid any broad 2×2 pool of water.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/orchard-islands/",
    "siteUrl": "https://littlejoyarcade.site/games/orchard-islands/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchard-islands",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#aadd7e",
      "to": "#234738",
      "emoji": "🌳"
    },
    "highlights": [
      "Four uniquely solvable Nurikabe puzzles",
      "Visual island size feedback and water conflict highlights",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap cells to cycle river, land and undecided.",
      "Grow an isolated land island around each number.",
      "Connect all river cells without any all-water 2×2 square."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:orchard-islands:v1"
  },
  {
    "id": "tangle-loom",
    "name": "Tangle Loom",
    "tagline": "Undo a knot one bead swap at a time.",
    "description": "Untangle glowing thread by swapping numbered beads around a circular loom. Threads must never cross when the puzzle is solved.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/tangle-loom/",
    "siteUrl": "https://littlejoyarcade.site/games/tangle-loom/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tangle-loom",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#c9a2f4",
      "to": "#3b294d",
      "emoji": "🧶"
    },
    "highlights": [
      "Four escalating tangled circles",
      "Live crossing detection with highlighted thread",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap a bead to select it.",
      "Tap another bead to swap their positions.",
      "Remove every thread crossing."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:tangle-loom:v1"
  },
  {
    "id": "coral-camps",
    "name": "Coral Camps",
    "tagline": "Find a cozy tent for each coastal palm.",
    "description": "Tents-and-trees logic with sunny island scenery. Place tents next to palms, respect row and column counts, and leave every other tent enough space.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/coral-camps/",
    "siteUrl": "https://littlejoyarcade.site/games/coral-camps/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/coral-camps",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8ef0d3",
      "to": "#22565b",
      "emoji": "⛺"
    },
    "highlights": [
      "Four beachfront campsite puzzles",
      "Real unique tree-to-tent matching",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Place tents next to palms.",
      "Keep tents apart horizontally, vertically and diagonally.",
      "Match every row and column count."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:coral-camps:v1"
  },
  {
    "id": "tiny-towers",
    "name": "Tiny Towers",
    "tagline": "Arrange the skyline from the street-view clues.",
    "description": "Skyscrapers logic in miniature. Place tower heights so every row and column is distinct and the edge numbers count visible buildings.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/tiny-towers/",
    "siteUrl": "https://littlejoyarcade.site/games/tiny-towers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tiny-towers",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#badcfa",
      "to": "#263e68",
      "emoji": "🏙️"
    },
    "highlights": [
      "One 3×3 and three 4×4 skyline puzzles",
      "Live colored tower height indicators",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Cycle each tile to a building height.",
      "Use each height once per row and column.",
      "Match the visibility counts on all four edges."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:tiny-towers:v1"
  },
  {
    "id": "frost-fences",
    "name": "Frost Fences",
    "tagline": "Draw one unbroken fence around the ice.",
    "description": "A micro Slitherlink game: draw edges around number clues to create a single closed loop. The compact board fits one-handed play.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/frost-fences/",
    "siteUrl": "https://littlejoyarcade.site/games/frost-fences/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/frost-fences",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#9ce1ef",
      "to": "#214a66",
      "emoji": "❄️"
    },
    "highlights": [
      "Four compact single-loop puzzles",
      "Number clues dim when their counts are satisfied",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap the spaces between dots to draw edges.",
      "Match the number of fences around each clue.",
      "Close one continuous loop with no branches."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:frost-fences:v1"
  },
  {
    "id": "mirror-mosaic",
    "name": "Mirror Mosaic",
    "tagline": "Rotate rows and columns to restore a stained-glass design.",
    "description": "Slide the whole row or column of colored glass cyclically. Recreate the symmetric window shown above the board, using wraparound shifts rather than individual swaps.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/mirror-mosaic/",
    "siteUrl": "https://littlejoyarcade.site/games/mirror-mosaic/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/mirror-mosaic",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f7b9cf",
      "to": "#54364c",
      "emoji": "🪟"
    },
    "highlights": [
      "Four wraparound stained-glass scrambles",
      "Color and shape distinguish each pane",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Look at the little target window.",
      "Tap row or column arrows to shift every pane in that line.",
      "Restore the target pattern exactly."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:mirror-mosaic:v1"
  },
  {
    "id": "clockwork-tiles",
    "name": "Clockwork Tiles",
    "tagline": "Slide numbered tiles to repair a tiny clock.",
    "description": "Classic sliding 8- and 15-puzzles styled as brass clockwork. Scrambled from the original board via legal moves, every layout can be solved.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/clockwork-tiles/",
    "siteUrl": "https://littlejoyarcade.site/games/clockwork-tiles/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/clockwork-tiles",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f4be78",
      "to": "#493a32",
      "emoji": "⚙️"
    },
    "highlights": [
      "Two classic 8-puzzles and two 15-puzzles",
      "Guaranteed solvable legal scrambles",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap a tile next to the empty spot.",
      "Slide pieces until numbers read in order.",
      "Put the empty space in the lower-right corner."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:clockwork-tiles:v1"
  },
  {
    "id": "postcard-solitaire",
    "name": "Postcard Solitaire",
    "tagline": "A little holiday in every card.",
    "description": "Classic draw-one Klondike solitaire with a solvable calm deal or a shuffled challenge.",
    "categories": [
      "Puzzle",
      "Relaxing",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/postcard-solitaire/",
    "siteUrl": "https://littlejoyarcade.site/games/postcard-solitaire/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/postcard-solitaire",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffbf88",
      "to": "#594137",
      "emoji": "✉️"
    },
    "highlights": [
      "Classic alternating-color columns",
      "Draw-one stock with redeals",
      "Calm solvable and shuffled deals"
    ],
    "howToPlay": [
      "Tap a face-up card or run, then its destination column. Build down in alternating colors.",
      "Move aces to foundations and build each suit up to king. Empty columns accept only kings.",
      "Tap the stock to draw one card; tap an empty stock to recycle the waste."
    ],
    "levels": "Calm and shuffled Klondike deals",
    "saveKey": "lja:postcard-solitaire:v1"
  },
  {
    "id": "orchard-freecell",
    "name": "Orchard FreeCell",
    "tagline": "Make every spare cell count.",
    "description": "Traditional FreeCell solitaire with all cards visible, four free cells and four suit foundations.",
    "categories": [
      "Puzzle",
      "Relaxing",
      "Strategy"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/orchard-freecell/",
    "siteUrl": "https://littlejoyarcade.site/games/orchard-freecell/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/orchard-freecell",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c0d47f",
      "to": "#354932",
      "emoji": "🍏"
    },
    "highlights": [
      "Four reserve cells",
      "Sequence moves respect free space",
      "Calm solvable and shuffled deals"
    ],
    "howToPlay": [
      "Move a card or descending alternating-color sequence to another column.",
      "A spare cell holds one card. Empty columns accept any card. Move sequences only when enough cells and columns are free.",
      "Build each foundation from ace to king in its own suit."
    ],
    "levels": "Calm and shuffled FreeCell deals",
    "saveKey": "lja:orchard-freecell:v1"
  },
  {
    "id": "harbor-fleet",
    "name": "Harbor Fleet",
    "tagline": "Find the hidden toy boats.",
    "description": "A friendly turn-by-turn harbor search game. Locate all of the rival’s hidden toy boats before yours are found.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/harbor-fleet/",
    "siteUrl": "https://littlejoyarcade.site/games/harbor-fleet/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/harbor-fleet",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8cdee0",
      "to": "#204c67",
      "emoji": "⛵"
    },
    "highlights": [
      "Five hidden boats on a 6×6 harbor",
      "Fair computer searches only unvisited squares",
      "New arrangements each round"
    ],
    "howToPlay": [
      "Tap an unsearched square in the rival harbor to look for a toy boat.",
      "A colored sail marks a boat found; a ripple marks open water. The computer takes a search turn too.",
      "Find every rival boat square before all of your boat squares are found."
    ],
    "levels": "6×6 hide-and-seek matches",
    "saveKey": "lja:harbor-fleet:v1"
  },
  {
    "id": "cabbage-patch",
    "name": "Cabbage Patch",
    "tagline": "Grow a thriving market garden.",
    "description": "A compact turn-based farm strategy game. Plant, water and harvest crops across twelve sunny and rainy days.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cabbage-patch/",
    "siteUrl": "https://littlejoyarcade.site/games/cabbage-patch/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cabbage-patch",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#b6d988",
      "to": "#354b36",
      "emoji": "🥬"
    },
    "highlights": [
      "Twelve-day seasons",
      "Four crop varieties and changing weather",
      "Plan a 60-coin harvest goal"
    ],
    "howToPlay": [
      "Tap a garden bed. Pick a crop to plant, water it, or harvest it when ripe.",
      "Watered plants grow at the end of the day; rain waters all beds for free. You have two watering cans each day.",
      "Harvest crops for coins, then end the day. Reach 60 coins by the end of day twelve."
    ],
    "levels": "12-day garden challenge",
    "saveKey": "lja:cabbage-patch:v1"
  },
  {
    "id": "cafe-caravan",
    "name": "Café Caravan",
    "tagline": "Deliver the day’s perfect cups.",
    "description": "A cozy resource-route puzzle: load pastries at a bakery, deliver each order, and return to the depot before your energy runs out.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/cafe-caravan/",
    "siteUrl": "https://littlejoyarcade.site/games/cafe-caravan/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/cafe-caravan",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#f9bc8a",
      "to": "#5a3930",
      "emoji": "☕"
    },
    "highlights": [
      "Three handcrafted delivery routes",
      "Manage cargo and energy",
      "Replay for a better route"
    ],
    "howToPlay": [
      "Tap an adjacent roadway tile to drive your delivery cart.",
      "Visit the bakery to fill your basket and cafés to deliver one pastry. Each step costs energy.",
      "Deliver to all three cafés, then return to the depot before energy runs out."
    ],
    "levels": "Three route maps",
    "saveKey": "lja:cafe-caravan:v1"
  },
  {
    "id": "tiny-trail",
    "name": "Tiny Trail",
    "tagline": "Trace the best trail home.",
    "description": "A hex-grid walking puzzle through forests, flower fields and mountain passes. Visit each scenic marker, then return to the exit with steps to spare.",
    "categories": [
      "Puzzle",
      "Strategy",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/tiny-trail/",
    "siteUrl": "https://littlejoyarcade.site/games/tiny-trail/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/tiny-trail",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#c6d584",
      "to": "#394b60",
      "emoji": "🥾"
    },
    "highlights": [
      "True six-neighbor hex movement",
      "Three distinct route puzzles",
      "Terrain has different walking costs"
    ],
    "howToPlay": [
      "Tap a neighboring hex to move your hiker; trees cost two steps, open flowers cost one.",
      "Visit all scenic markers marked with stars. Cliffs cannot be crossed.",
      "Reach the exit after visiting each star before your steps run out."
    ],
    "levels": "Three compact hex trail maps",
    "saveKey": "lja:tiny-trail:v1"
  },
  {
    "id": "meadow-reversi",
    "name": "Meadow Reversi",
    "tagline": "Turn the meadow to your color.",
    "description": "A classic reversi board game with a garden-fresh look, local two-player or a thoughtful computer opponent.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/meadow-reversi/",
    "siteUrl": "https://littlejoyarcade.site/games/meadow-reversi/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/meadow-reversi",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#89cda3",
      "to": "#254c42",
      "emoji": "🌿"
    },
    "highlights": [
      "8×8 classic board",
      "Solo and pass-and-play",
      "Legal moves highlighted"
    ],
    "howToPlay": [
      "Choose a marked empty square to sandwich and flip opposite discs.",
      "If you have no legal move, your turn passes automatically.",
      "Fill the board or end when neither player can move; the most discs wins."
    ],
    "levels": "Classic 8×8 matches",
    "saveKey": "lja:meadow-reversi:v1"
  },
  {
    "id": "acorn-checkers",
    "name": "Acorn Checkers",
    "tagline": "Leap across the woodland board.",
    "description": "Traditional 8×8 checkers with mandatory jumps, kings and either a computer opponent or pass-and-play.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/acorn-checkers/",
    "siteUrl": "https://littlejoyarcade.site/games/acorn-checkers/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/acorn-checkers",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#e3a86a",
      "to": "#533321",
      "emoji": "🐿️"
    },
    "highlights": [
      "Forced captures and multi-jumps",
      "King promotions",
      "Solo or two players"
    ],
    "howToPlay": [
      "Tap your highlighted piece, then a legal landing square.",
      "Capture whenever possible and continue a chain jump until no further capture is available.",
      "Reach the far row to crown a king; kings move both ways. Win by leaving the other side no legal moves."
    ],
    "levels": "Classic 8×8 checkers",
    "saveKey": "lja:acorn-checkers:v1"
  },
  {
    "id": "garden-squares",
    "name": "Garden Squares",
    "tagline": "Fence off the most flowerbeds.",
    "description": "A classic dots-and-boxes strategy game on a little floral garden grid.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/garden-squares/",
    "siteUrl": "https://littlejoyarcade.site/games/garden-squares/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/garden-squares",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#ffd07b",
      "to": "#544d38",
      "emoji": "🌻"
    },
    "highlights": [
      "Four-by-four flowerbed grid",
      "Earn another turn by completing a square",
      "Computer opponent and local play"
    ],
    "howToPlay": [
      "Tap a line between neighboring dots to claim that fence.",
      "Complete the fourth edge of a square to claim a flowerbed and take another turn.",
      "When all edges are claimed, the player with the most flowerbeds wins."
    ],
    "levels": "4×4 flowerbed matches",
    "saveKey": "lja:garden-squares:v1"
  },
  {
    "id": "river-stones",
    "name": "River Stones",
    "tagline": "The last pebble wins.",
    "description": "A gentle classic Nim game: choose a pile and take pebbles, leaving clever choices for your opponent.",
    "categories": [
      "Strategy",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "bundled": true,
    "playUrl": "https://littlejoyarcade.site/games/river-stones/",
    "siteUrl": "https://littlejoyarcade.site/games/river-stones/",
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/river-stones",
    "releasesUrl": "https://github.com/jd4rider/littlejoyarcade/releases",
    "downloads": [],
    "cover": {
      "from": "#8cc9df",
      "to": "#294763",
      "emoji": "🪨"
    },
    "highlights": [
      "Classic last-stone Nim",
      "Three difficulty presets",
      "Play the computer or a friend"
    ],
    "howToPlay": [
      "Choose one pile and take one or more stones from it.",
      "You may not take from two piles in one turn.",
      "The player who takes the final stone wins."
    ],
    "levels": "Three starting pile arrangements",
    "saveKey": "lja:river-stones:v1"
  },
  {
    "id": "postcard-pairs",
    "name": "Postcard Pairs",
    "tagline": "Match colorful postcards from the travel desk.",
    "description": "Turn over cards to find matching destinations; remember what you have seen and collect the entire deck at a comfortable pace.",
    "categories": [
      "Puzzle",
      "Brain Training",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/postcard-pairs/",
    "siteUrl": "https://littlejoyarcade.site/games/postcard-pairs/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/postcard-pairs",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#9f708f",
      "to": "#47304f",
      "emoji": "🌅"
    },
    "highlights": [
      "Fresh shuffled decks",
      "4×4 and 6×6 modes",
      "Local resume"
    ],
    "howToPlay": [
      "Tap a covered postcard to reveal it.",
      "Reveal a second card to make a match.",
      "A new flip hides any unmatched pair."
    ],
    "levels": "Pocket and Grand decks",
    "saveKey": "lja:postcard-pairs:v1"
  },
  {
    "id": "pocket-mines",
    "name": "Pocket Mines",
    "tagline": "Read clues and dig safely through the field.",
    "description": "A compact minesweeper with safe first digs, two board sizes, flags, flood-fill discovery and local resume.",
    "categories": [
      "Puzzle",
      "Logic"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pocket-mines/",
    "siteUrl": "https://littlejoyarcade.site/games/pocket-mines/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pocket-mines",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#68885a",
      "to": "#203b30",
      "emoji": "⚑"
    },
    "highlights": [
      "Safe first dig",
      "Flood-fill empty pockets",
      "Dig and flag modes"
    ],
    "howToPlay": [
      "Tap to uncover a square. Numbers count adjacent mines.",
      "Toggle Flag mode to mark suspected mines.",
      "Clear all non-mine squares to win."
    ],
    "levels": "6×6 and 8×8 fields",
    "saveKey": "lja:pocket-mines:v1"
  },
  {
    "id": "number-nook",
    "name": "Number Nook",
    "tagline": "Make room for bigger numbered tiles.",
    "description": "Swipe a compact board to slide and combine equal numbers. Plan your moves, beat your local best and keep the board alive.",
    "categories": [
      "Puzzle",
      "Logic",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/number-nook/",
    "siteUrl": "https://littlejoyarcade.site/games/number-nook/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/number-nook",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#7591b1",
      "to": "#253345",
      "emoji": "🔢"
    },
    "highlights": [
      "Manual swipe or arrow controls",
      "Single-merge-per-move rules",
      "Undo and local best"
    ],
    "howToPlay": [
      "Swipe or use the directional buttons to slide all tiles.",
      "Matching numbers merge once per move.",
      "Keep an empty space and aim for larger tiles."
    ],
    "levels": "Endless 4×4 board",
    "saveKey": "lja:number-nook:v1"
  },
  {
    "id": "garden-hoppers",
    "name": "Garden Hoppers",
    "tagline": "Hop lily pads until one frog remains.",
    "description": "Classic peg solitaire in a pond of frogs, with the 33-pad cross and a tiny pocket practice board.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/garden-hoppers/",
    "siteUrl": "https://littlejoyarcade.site/games/garden-hoppers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/garden-hoppers",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#76a058",
      "to": "#26483a",
      "emoji": "🐸"
    },
    "highlights": [
      "Classic 33-pad challenge",
      "Solvable pocket practice",
      "Undo and local resume"
    ],
    "howToPlay": [
      "Select a frog, then a glowing destination.",
      "Jump over one neighboring frog horizontally or vertically.",
      "Each jump removes the middle frog; aim to leave one."
    ],
    "levels": "Classic cross and Pocket practice",
    "saveKey": "lja:garden-hoppers:v1"
  },
  {
    "id": "ink-paths",
    "name": "Ink Paths",
    "tagline": "Trace each line once without lifting your pen.",
    "description": "Turn geometric ink drawings into continuous paths. Tap connected joints in order and use every line exactly once.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/ink-paths/",
    "siteUrl": "https://littlejoyarcade.site/games/ink-paths/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/ink-paths",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#f1ac77",
      "to": "#3c293e",
      "emoji": "🪶"
    },
    "highlights": [
      "Four unique Euler trail puzzles",
      "Used paths glow in bright copper",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Tap a starting joint.",
      "Tap adjacent joints to trace each unused line.",
      "Use every line without tracing one twice."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:ink-paths:v1"
  },
  {
    "id": "lighthouse-lines",
    "name": "Lighthouse Lines",
    "tagline": "Illuminate every harbor square without crossing light beams.",
    "description": "A classic light-up logic puzzle. Place lamps to illuminate dark bays while respecting adjacent numbered walls and keeping lights out of each other’s beam.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/lighthouse-lines/",
    "siteUrl": "https://littlejoyarcade.site/games/lighthouse-lines/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lighthouse-lines",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#fce18c",
      "to": "#253749",
      "emoji": "💡"
    },
    "highlights": [
      "Four numbered light-up harbors",
      "Visible illuminated lanes and conflict glow",
      "Undo, restart and local resume"
    ],
    "howToPlay": [
      "Place lamps in open squares.",
      "Use rock numbers to count adjacent lamps.",
      "Illuminate the entire board without lamp conflicts."
    ],
    "levels": "4 handcrafted puzzles",
    "saveKey": "lja:lighthouse-lines:v1"
  },
  {
    "id": "jade-mahjong",
    "name": "Jade Mahjong",
    "tagline": "Unstack the Turtle, one pair at a time.",
    "description": "Classic Mahjong Solitaire with the full 144-tile Turtle and a smaller 48-tile Pocket board. Match exposed tiles on a jade-green table, try a shared daily deal, or play at your own pace with hints and undo.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-24",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/jade-mahjong/",
    "siteUrl": "https://littlejoyarcade.site/games/jade-mahjong/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/jade-mahjong",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#528573",
      "to": "#173738",
      "emoji": "🀄"
    },
    "highlights": [
      "Classic five-layer 144-tile Turtle",
      "48-tile Pocket layout and daily Turtle",
      "Solvable starting deals, hints, undo and local resume",
      "Zoom for small screens; no timer",
      "Optional sound effects and match sparkles in Settings"
    ],
    "howToPlay": [
      "Match tiles with the same face. Flowers match other flowers, and seasons match other seasons.",
      "A tile is free if nothing covers it and at least one long side is open.",
      "Tap two free tiles, or use arrows with Enter or Space. Use Hint, Undo, and Shuffle if you get stuck."
    ],
    "levels": "144-tile Turtle · 48-tile Pocket · daily Turtle",
    "saveKey": "lja:jade-mahjong:v1"
  },
  {
    "id": "shadow-stamp",
    "name": "Shadow Stamp",
    "tagline": "Turn the cutouts. Match the museum’s shadow.",
    "description": "A cut-paper museum puzzle with a lit table and a clean stencil. Rotate the crane, mask, and fern until their combined outline matches. Twelve distinct exhibits start with two artifacts and build to three overlapping shapes. Optional hints flag one useful turn and show missing or extra shadow cells.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/shadow-stamp/",
    "siteUrl": "https://littlejoyarcade.site/games/shadow-stamp/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/shadow-stamp",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#db9d89",
      "to": "#57314e",
      "emoji": "✂️"
    },
    "highlights": [
      "12 distinct handcrafted-rule silhouettes",
      "Two then three overlapping cut-paper artifacts",
      "Undo, optional hints, and local move records",
      "Portrait layout with tap or keyboard controls"
    ],
    "howToPlay": [
      "Tap a cutout to rotate it clockwise, or press 1, 2, or 3.",
      "Match the combined shadow on the table to the stencil at right.",
      "Use Hint to see missing and extra cells, plus one recommended artifact.",
      "Stamp the exhibit to see your turn count and advance."
    ],
    "levels": "12 untimed museum exhibits",
    "saveKey": "lja:shadow-stamp:v1"
  },
  {
    "id": "rain-relay",
    "name": "Rain Relay",
    "tagline": "Catch the beat. Water the greenhouse.",
    "description": "A visual three-lane rhythm game inside a rainy greenhouse. Tap the correct tray when round drops cross the yellow catch line and let spiky hail pass. Build chains through Seedling, Evening, and Cloudburst. Try practice for a wider timing window, or clear all three to finish the shift.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/rain-relay/",
    "siteUrl": "https://littlejoyarcade.site/games/rain-relay/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/rain-relay",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8fc7b0",
      "to": "#1f4357",
      "emoji": "🌧️"
    },
    "highlights": [
      "Three increasingly quick visual rhythm charts",
      "Three large trays, score chains, and spiky hail to avoid",
      "Wider-window practice, quick retries, and local best",
      "Original Canvas greenhouse and optional synthesized tones"
    ],
    "howToPlay": [
      "Tap Start Seedling, or choose Practice for a wider catch window.",
      "Tap Left, Center, or Right as a rounded drop reaches the yellow line. Use A/S/D or the arrows on a keyboard.",
      "Let spiky hail pass. Empty taps interrupt your chain.",
      "Clear the catch target to advance to the next shower. Pause with P or Esc."
    ],
    "levels": "Three short rhythm charts plus practice",
    "saveKey": "lja:rain-relay:v1"
  },
  {
    "id": "honey-halo",
    "name": "Honey Halo",
    "tagline": "One perfect release can make the garden bloom.",
    "description": "Hold to send a bee circling a flower, then release along its flight guide to pollinate the next bloom. Later flowers drift and shrink, so find your angle before you run out of three chances.",
    "categories": [
      "Arcade",
      "Casual",
      "Physics"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/honey-halo/",
    "siteUrl": "https://littlejoyarcade.site/games/honey-halo/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/honey-halo",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#334b49",
      "to": "#211b4a",
      "emoji": "🐝"
    },
    "highlights": [
      "One-thumb hold and release with keyboard support",
      "Shrinking, drifting targets through an endless garden",
      "Three chances and a best score saved on this device"
    ],
    "howToPlay": [
      "Hold the button, the playing field, or Space to circle the flower.",
      "Release when your dotted flight path reaches the glowing bloom.",
      "Pollinate as many blooms as you can in three chances."
    ],
    "levels": "Stationary starter bloom, then six repeating target locations with increasing speed and smaller target radius.",
    "saveKey": "lja.honey-halo.best.v1"
  },
  {
    "id": "snapshot-safari",
    "name": "Snapshot Safari",
    "tagline": "The perfect wildlife shot never holds still.",
    "description": "Take an eight-shot roll into the thicket. Wait for the requested fox, owl, deer, or frog to cross your viewfinder, then catch it centered and alone for three points. Watch out for photobombs.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/snapshot-safari/",
    "siteUrl": "https://littlejoyarcade.site/games/snapshot-safari/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/snapshot-safari",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#70a58c",
      "to": "#263849",
      "emoji": "📷"
    },
    "highlights": [
      "Eight-shot timing challenge with four hand-drawn woodland animals",
      "Centered photographs earn three points, clean off-center photos earn one",
      "Tap the shutter or use Space; best scores stay on this device"
    ],
    "howToPlay": [
      "Read the animal name at the top of the viewfinder.",
      "Tap the shutter, tap the playing field, or press Space when the animal reaches the center without another animal in its way.",
      "Every photo uses one frame, even if you miss."
    ],
    "levels": "Eight shots per roll, rotating fox, owl, deer, frog, with increasing movement speed.",
    "saveKey": "lja.snapshot-safari.best.v1"
  },
  {
    "id": "moss-and-marbles",
    "name": "Moss & Marbles",
    "tagline": "Sow a handful of stones along the river.",
    "description": "A cozy take on Mancala. Pick a pit, sow marbles around the board, and outscore a gentle heron or a clever fox. Play alone or pass the phone, with move undo and your match saved on this device.",
    "categories": [
      "Strategy",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/moss-and-marbles/",
    "siteUrl": "https://littlejoyarcade.site/games/moss-and-marbles/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moss-and-marbles",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#99aa65",
      "to": "#263e38",
      "emoji": "🪨"
    },
    "highlights": [
      "Classic sowing, captures and extra turns",
      "Two computer rivals or local two-player",
      "Untimed mobile play with local match resume"
    ],
    "howToPlay": [
      "Tap a nonempty pit in your row to sow a marble per pit in the indicated direction.",
      "Your store gives you an extra turn. Landing in your empty pit can capture the stones directly opposite.",
      "On a keyboard use Tab and Enter or keys 1–6."
    ],
    "levels": "2 solo rivals · pass-and-play",
    "saveKey": "lja:moss-and-marbles:v1"
  },
  {
    "id": "lantern-echo",
    "name": "Lantern Echo",
    "tagline": "Four lanterns, one little memory trail.",
    "description": "Watch four lanterns light up, then echo the sequence in a cozy memory challenge. Each round adds a light. Try a daily trail, an untimed practice, or play silently by the icons.",
    "categories": [
      "Casual",
      "Relaxing",
      "Brain Training"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/lantern-echo/",
    "siteUrl": "https://littlejoyarcade.site/games/lantern-echo/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lantern-echo",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#da9ebf",
      "to": "#3f355e",
      "emoji": "🏮"
    },
    "highlights": [
      "Four visual cues with optional tones",
      "Twelve progressively longer rounds and a shared daily trail",
      "Practice, replay and local best records"
    ],
    "howToPlay": [
      "Watch the glowing lanterns, then tap them back in the same order.",
      "Use Replay as often as you like or switch to slower Practice.",
      "Keys 1–4 work on a keyboard. Sound is optional."
    ],
    "levels": "12 rounds · daily or practice",
    "saveKey": "lja:lantern-echo:v1"
  },
  {
    "id": "catnap-logic",
    "name": "Catnap Logic",
    "tagline": "Every cat deserves a quiet corner.",
    "description": "Find a quiet spot for each curled-up cat in a cozy deduction puzzle. Each row, column, and pastel patterned room needs exactly one cat, and cats can’t touch, even diagonally. Play twenty unique puzzles from gentle 4×4 introductions up to 10×10, or try a daily catnap. No timers, accounts, or lives.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.2.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/catnap-logic/",
    "siteUrl": "https://littlejoyarcade.site/games/catnap-logic/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/catnap-logic",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e4abbe",
      "to": "#48324f",
      "emoji": "🐱"
    },
    "highlights": [
      "Twenty individually verified boards, 4×4 through 10×10",
      "Pastel room patterns, hand-drawn sleepy cats, tap, swipe, and double-tap controls",
      "Untimed play, daily puzzle, optional hints, and local progress"
    ],
    "howToPlay": [
      "Place one cat in every row, column, and patterned room. Cats may not touch, even diagonally.",
      "Tap once to toggle an ×. Drag across a row or column to mark ×s without scrolling; double-tap to place or lift a cat.",
      "On desktop, use the same mouse gestures or arrows to move, Enter / Space / X to mark ×, and C to place or lift a cat.",
      "Hints highlight a safe placement or a misplaced cat. Undo or Reset whenever you like."
    ],
    "levels": "20 puzzles · 4×4 to 10×10 · daily catnap",
    "saveKey": "lja:catnap-logic:v1"
  },
  {
    "id": "petal-parade",
    "name": "Petal Parade",
    "tagline": "Untangle the flowers. Grow a garden.",
    "description": "A cozy portrait-first glass flower sorting puzzle. Grab a bloom and move everything hanging below it to another strand, collect full single-color bouquets in glossy glass pots, and reveal a celebratory bouquet. Sixteen verified-solvable gardens grow from gentle introductions to ten-color tangles.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.4.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/petal-parade/",
    "siteUrl": "https://littlejoyarcade.site/games/petal-parade/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/petal-parade",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#abce9d",
      "to": "#f2b0b4",
      "emoji": "🌸"
    },
    "highlights": [
      "Sixteen verified-solvable gardens with up to ten flower types",
      "Glossy glass vases, dimensional blooms and animated collection",
      "Distinct petal shapes, colors and number cues",
      "Undo, solver hints, retry and local progression; no timer",
      "Finger-following drag or tap-to-sort controls"
    ],
    "howToPlay": [
      "Grab any flower to lift it and everything below it. Drop on an empty strand or one whose last flower matches the first lifted bloom, with room for the whole group.",
      "A full single-color strand collects into a matching pot on the shelf. Keep sorting until every pot is collected.",
      "Use Undo or Hint whenever you like. On desktop, Tab or arrows move between strands and Enter selects."
    ],
    "levels": "16 gardens · 2–10 flower types · progressive unlocks",
    "saveKey": "lja:petal-parade:v1"
  },
  {
    "id": "lantern-bastion",
    "name": "Lantern Bastion",
    "tagline": "Choose your path. Keep the last light burning.",
    "description": "Defend a woodland lantern keep against waves of wandering spirits. Build Ember, Frost and Bloom towers, upgrade between battles, then choose one of three randomized relics and one of two branching encounters. Nine waves, giant spirits, seeded layouts and a daily challenge make every run a new strategy.",
    "categories": [
      "Strategy",
      "Arcade"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/lantern-bastion/",
    "siteUrl": "https://littlejoyarcade.site/games/lantern-bastion/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/lantern-bastion",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#547d54",
      "to": "#192e37",
      "emoji": "🏰"
    },
    "highlights": [
      "Three tower families and three upgrade levels",
      "Nine branching encounters with randomized relics and giant spirits",
      "Seeded random runs, UTC daily challenge and local best score",
      "One-thumb tap placement, keyboard controls, pause and 1×/2×/4× speed"
    ],
    "howToPlay": [
      "Choose Ember, Frost or Bloom and tap a glowing building site. Towers automatically target spirits as they approach the keep.",
      "Upgrade or sell a built tower between waves. Spend gold before launching a wave; Frost slows enemies and Bloom hits groups.",
      "After each cleared wave, pick one randomized relic and then your next encounter. Riskier routes have larger gold rewards.",
      "Survive nine waves and three giant spirits. Use Tab and Enter to select sites, keys 1–3 for towers, and Space to start or pause from the board."
    ],
    "levels": "9 waves · random seeded runs and UTC daily challenge",
    "saveKey": "lja:lantern-bastion:v1"
  },
  {
    "id": "metro-mice",
    "name": "Metro Mice",
    "tagline": "Morning rush on the Underground Cheese Line.",
    "description": "Dispatch tiny trams to their matching cheese platforms. Hold a train at the signal or flip a junction before it rolls past the switch. Learn one step at a time, then take over the mouse metro in real time.",
    "categories": [
      "Strategy",
      "Puzzle",
      "Arcade"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/metro-mice/",
    "siteUrl": "https://littlejoyarcade.site/games/metro-mice/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/metro-mice",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#37767c",
      "to": "#282d57",
      "emoji": "🚋"
    },
    "highlights": [
      "Two junctions and three cheese platforms",
      "Step through training before running the line in real time",
      "Original little tram map and on-device best runs"
    ],
    "howToPlay": [
      "Tap the A or B signal to release trams into the line. Keep one held when the shared track is busy.",
      "Tap Switch 1 to select Swiss or send a tram onward. Switch 2 chooses Cheddar or Blue.",
      "Use Step in the yard and Run in a timed service. Change the pace with ½×, 1×, or 2×."
    ],
    "levels": "4 services · step-by-step training and three timed rushes",
    "saveKey": "lja-metro-mice-best"
  },
  {
    "id": "skyline-shots",
    "name": "Skyline Shots",
    "tagline": "Pull back. Let it fly.",
    "description": "A portrait-first 3D basketball challenge on a sunset rooftop court. Aim each shot by pulling back on the ball and releasing, sink baskets from five court positions, and chain streaks across a fifteen-shot round. The ball follows a simulated 3D arc, with rim and backboard rebounds, and your best score stays on-device.",
    "categories": [
      "Arcade",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.2.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/skyline-shots/",
    "siteUrl": "https://littlejoyarcade.site/games/skyline-shots/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/skyline-shots",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#bb796f",
      "to": "#2d375b",
      "emoji": "🏀"
    },
    "highlights": [
      "Close-up basketball, animated net, and real 3D projectile trajectories",
      "Five court positions and fifteen shots with streak bonuses",
      "Portrait-first touch controls; mouse and keyboard supported",
      "Local high score and instant rematch"
    ],
    "howToPlay": [
      "Grab the ball and pull down to set power. Watch the shot preview as you aim.",
      "Pull left to aim right or right to aim left, then release. Each spot needs its own aim and power.",
      "On desktop, drag with the mouse or focus the court, use left/right to aim and up/down for power, then press Space to release.",
      "Sink baskets from five locations; three consecutive makes earn bonus points."
    ],
    "levels": "15 shots · 5 court positions · streak challenge",
    "saveKey": "lja:skyline-shots:v1"
  },
  {
    "id": "glow-quilt",
    "name": "Glow Quilt",
    "tagline": "Follow the folds. Stitch a little light.",
    "description": "Make a quilt of glowing fabrics using mirror and rotation rules. Match pinned patches first, then use the numbered row and column clues to deduce the colors that symmetry alone cannot tell you. Relax through eight handcrafted designs and a daily quilt with undo, hints and no timer.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/glow-quilt/",
    "siteUrl": "https://littlejoyarcade.site/games/glow-quilt/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/glow-quilt",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#b288bd",
      "to": "#372f57",
      "emoji": "🧵"
    },
    "highlights": [
      "Eight handcrafted quilts with five mirror and rotation rules",
      "Color totals turn symmetry into a gentle deduction puzzle",
      "Daily quilt, local progress, hints and undo without timers"
    ],
    "howToPlay": [
      "Pick Gold, Rose or Mint, then tap a square. Symmetric partners stitch with it.",
      "Pinned patches are clues. The numbers at the row and column edges show totals for the selected fabric.",
      "Use arrows and Enter or Space on keyboard, and keys 1–3 to switch fabrics.",
      "Check when the quilt is filled, or use Undo and Hint anytime."
    ],
    "levels": "8 handcrafted designs · daily quilt",
    "saveKey": "lja:glow-quilt:v1"
  },
  {
    "id": "comet-catcher",
    "name": "Comet Catcher",
    "tagline": "One satellite. One tether. A sky full of scrap.",
    "description": "Sweep around a mint-green planet in this one-thumb orbital salvage game. Fire a reusable tether right as colored scrap lines up, build a chain of clean catches, and avoid striped red junk that jams the winch and damages the hull. Clear three increasingly quick orbits or learn the rhythm in an untimed practice run.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/comet-catcher/",
    "siteUrl": "https://littlejoyarcade.site/games/comet-catcher/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/comet-catcher",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#65afad",
      "to": "#2c2850",
      "emoji": "🛰️"
    },
    "highlights": [
      "Reusable tether with a visible aim line and distinct striped debris",
      "Three mission waves that get faster, with chain and time bonuses",
      "Untimed practice, quick retries, and local best scores",
      "Original Canvas radar and satellite art and optional synthesized chimes"
    ],
    "howToPlay": [
      "Tap Start mission, or choose Practice to learn without a clock.",
      "Tap the radar or Fire tether button when the aim line meets colored salvage. On keyboard, use Space or Up Arrow.",
      "Consecutive catches build a chain. Empty shots break the chain; striped red debris jams your tether and damages the hull.",
      "Reach the target for each wave before time runs out. Pause with P or Esc."
    ],
    "levels": "Three escalating orbital waves plus untimed practice",
    "saveKey": "lja:comet-catcher:v1"
  },
  {
    "id": "moon-movers",
    "name": "Moon Movers",
    "tagline": "Three pieces of furniture. Two straps. One bumpy moon.",
    "description": "A low-gravity moving-day puzzle. Pick a column to load a couch, fridge, and houseplant, rotate bulky cargo, and clip two straps over the stack. Then drive across three crater routes and watch the cargo shift, collide, or float off if it isn’t secure. Repack and retry the same bumps to see what your changes actually did.",
    "categories": [
      "Physics",
      "Puzzle",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/moon-movers/",
    "siteUrl": "https://littlejoyarcade.site/games/moon-movers/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/moon-movers",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#db8d9d",
      "to": "#36264e",
      "emoji": "🌙"
    },
    "highlights": [
      "Arrange a couch, fridge, and plant in a six-column truck bed",
      "Two straps, cargo collisions, low-gravity craters, and clips that can snap",
      "Porch Hop, Crater Row, and Far Side Rush offer three repeatable challenges",
      "Original lunar art, touch and keyboard controls, and device-local packing and best scores"
    ],
    "howToPlay": [
      "Choose Couch, Fridge, or Plant, then tap the column where its left edge should land. The piece lowers onto the bed or the highest cargo beneath it.",
      "Use Rotate to turn the selected couch or fridge before placing it.",
      "Select Strap A or Strap B and tap a column that runs through the center of the load you want to hold.",
      "Tap Test drive. Watch the cargo and strap tension, then use Repack and retry to adjust the same loading plan.",
      "For keyboard play, Tab into the grid, use Left and Right and press Enter to pick a column."
    ],
    "levels": "3 repeatable crater routes · Porch Hop, Crater Row, Far Side Rush",
    "saveKey": "lja:moon-movers:v1"
  },
  {
    "id": "pancake-panic",
    "name": "Pancake Panic",
    "tagline": "The diner cart rolls. The breakfast tower wobbles.",
    "description": "Flip warm pancakes from a moving skillet onto a rolling diner cart. Time your flip to meet the stack, center the landing to keep it steady, and watch for blueberries as the diner tickets get trickier. A quick breakfast arcade game built around the perfect landing.",
    "categories": [
      "Arcade",
      "Physics",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/pancake-panic/",
    "siteUrl": "https://littlejoyarcade.site/games/pancake-panic/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pancake-panic",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#e9a44e",
      "to": "#813f4b",
      "emoji": "🥞"
    },
    "highlights": [
      "One-thumb timing with a visual landing guide",
      "Rolling cart, wobbly stacks, and smaller blueberry pancakes",
      "Quick retries and an on-device best score"
    ],
    "howToPlay": [
      "Start a shift. Wait until the drop guide turns green, then tap Flip or press Space.",
      "Aim for the center of the cart’s stack to keep it balanced.",
      "Finish the current ticket before you run out of drops."
    ],
    "levels": "4 named tickets · endless midnight rush",
    "saveKey": "lja.pancake-panic.best.v1"
  },
  {
    "id": "trash-panda-heist",
    "name": "Trash Panda Heist",
    "tagline": "A little pizza. A little crime. A very bright porch light.",
    "description": "Draw a getaway route for a raccoon on a midnight pizza raid. Plan every step around sweeping porch lights, grab the pizza (and optional cheesecake), then make it to the gate. Try six backyards and a rotating daily stakeout, with room to undo, wait out a light, and retry.",
    "categories": [
      "Puzzle",
      "Logic",
      "Casual"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/trash-panda-heist/",
    "siteUrl": "https://littlejoyarcade.site/games/trash-panda-heist/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/trash-panda-heist",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#745f8a",
      "to": "#213836",
      "emoji": "🦝"
    },
    "highlights": [
      "One-thumb drag, tap controls, or desktop arrow keys",
      "Six stealth backyards and a rotating daily stakeout",
      "Cheesecake bonus and local best records"
    ],
    "howToPlay": [
      "Draw from the raccoon or tap a neighboring tile to plan a step. Arrow keys work too.",
      "Yellow tiles show the next sweep. Wait in a dark square or undo a risky move.",
      "Grab pizza before reaching the gate. Cheesecake is optional.",
      "Tap Go to watch the heist play out. Fix your route and retry if a light catches you."
    ],
    "levels": "6 backyards · daily stakeout",
    "saveKey": "lja:trash-panda-heist:v1"
  },
  {
    "id": "junkyard-jamboree",
    "name": "Junkyard Jamboree",
    "tagline": "A magnet, a mountain of junk, and one bad idea.",
    "description": "Aim a swinging scrapyard magnet and drop appliances and odd bits of junk into a teetering tower. Use the heavy pieces as a foundation and find something flat to build on when the next load swings by. Build high, but make sure the tower is still standing.",
    "categories": [
      "Physics",
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/junkyard-jamboree/",
    "siteUrl": "https://littlejoyarcade.site/games/junkyard-jamboree/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/junkyard-jamboree",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#c96a4e",
      "to": "#424869",
      "emoji": "🧲"
    },
    "highlights": [
      "A moving scrapyard crane with varied junk shapes",
      "Physics-driven landings, collisions, and topple risk",
      "A three-strike run, with your tallest tower saved on this device"
    ],
    "howToPlay": [
      "Tap Release Magnet or press Space to drop the next piece. Time the swing, or steer by dragging in the yard or holding an arrow key.",
      "Land on the pad or the pile and let the load settle. Start with a wide foundation.",
      "You get three strikes. A piece outside the pad or a big collapse costs a strike."
    ],
    "levels": "Repeatable high-score stacking runs",
    "saveKey": "lja-junkyard-best"
  },
  {
    "id": "boo-and-breakfast",
    "name": "Boo & Breakfast",
    "tagline": "Room service for ghosts. Cold cocoa won’t do.",
    "description": "Run a moonlit inn for hungry ghosts. Pick a kitchen hatch, switch a turn arrow, and send breakfast through haunted walls to the right room. Avoid furniture and take a short route so the tray is still hot when it arrives.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/boo-and-breakfast/",
    "siteUrl": "https://littlejoyarcade.site/games/boo-and-breakfast/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/boo-and-breakfast",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#a37c9c",
      "to": "#302144",
      "emoji": "👻"
    },
    "highlights": [
      "Five ghost rooms with different dishes and route puzzles",
      "A dotted route preview and an optional Relaxed mode",
      "Short routes keep the dishes hot"
    ],
    "howToPlay": [
      "Choose the ghost’s dish and pick a numbered kitchen hatch.",
      "Tap a floor tile to set one turn, then choose Left or Right. Purple walls are passable; dark furniture is not.",
      "Follow the dotted route preview and tap Serve. Try Relaxed to play without the warmth and mistake limits."
    ],
    "levels": "5 haunted rooms · optional Relaxed mode",
    "saveKey": "littlejoyarcade.boo-and-breakfast.v1"
  },
  {
    id: 'firefly-ferry',
    name: 'Firefly Ferry',
    tagline: 'Carry little lights home with one thumb.',
    description:
      'A twilight arcade game about taking lost fireflies home. Hold to lift your lantern boat, gather glowing passengers above the marsh, then glide into a low dock to deliver them. Link docks for a scoring streak, or take your time: brambles scatter one passenger, but there are no lives to lose. Each short voyage has eight docks. Sail a new route every time, or replay the same worldwide daily route for a better local score.',
    categories: ['Arcade', 'Relaxing', 'Casual'],
    runtime: 'Canvas 2D',
    version: "1.1.0",
    updated: "2026-12-25",
    status: 'live',
    featured: true,
    playUrl: 'https://littlejoyarcade.site/games/firefly-ferry/',
    siteUrl: 'https://littlejoyarcade.site/games/firefly-ferry/',
    bundled: true,
    repoUrl: 'https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/firefly-ferry',
    releasesUrl: '',
    downloads: [],
    cover: { from: '#d89a74', to: '#122c37', emoji: '🏮' },
    highlights: [
      'One-thumb hold and release controls, with keyboard and mouse support',
      'Eight lantern docks per voyage, full-boat bonuses and delivery streaks',
      'New routes or a replayable daily route; best scores saved on this device',
      'Portrait-friendly artwork, optional chimes and reduced-motion support',
    ],
    howToPlay: [
      'Hold the Lift button or the river to rise. Let go to glide down. On a keyboard, hold Space, W or Up Arrow.',
      'Fly through golden fireflies to bring them aboard. The first flock is close to the water.',
      'Glide low through the strip at a lit dock to unload. Full boats and consecutive deliveries earn extra points.',
      'Steer clear of spiky brambles. Missed docks keep your passengers aboard, so try the next one.',
    ],
    levels: '8 docks per run · random and daily routes',
    saveKey: 'lja:firefly-ferry:v1',
  },
  {
    "id": "kite-mail",
    "name": "Kite Mail",
    "tagline": "One paper kite. An endless rooftop mail route.",
    "description": "A one-tap arcade challenge through a sunny postal district. Flick your paper kite upward, slip between rooftop shutters and pennant lines, and stamp a delivery with every opening you clear. Start in Old Town, then meet faster routes and tighter gaps in Tile Market, Bell Tower and High Roofs. Keep chasing your best with short flights and quick, deliberate retries.",
    "categories": [
      "Arcade",
      "Casual"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": false,
    "playUrl": "https://littlejoyarcade.site/games/kite-mail/",
    "siteUrl": "https://littlejoyarcade.site/games/kite-mail/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/kite-mail",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#eaa94f",
      "to": "#274572",
      "emoji": "🪁"
    },
    "highlights": [
      "Original paper-kite art and sunny illustrated rooftops",
      "One-tap control, keyboard support, and a big thumb button",
      "Wide early openings, four districts, and smoothly increasing challenge",
      "Quick retries, optional original chimes, reduced motion, and a local best score"
    ],
    "howToPlay": [
      "Tap the sky or the Flap button to flick upward. On desktop, press Space, W, or Up Arrow.",
      "Glide through the opening between the cream bars. Every clean pass is one delivery.",
      "Stay clear of the striped edges at the top and bottom.",
      "Tap Fly again after a crash. The best score stays on this device."
    ],
    "levels": "Endless · four districts",
    "saveKey": "lja:kite-mail:v1"
  },
  {
    "id": "pocket-post",
    "name": "Pocket Post",
    "tagline": "One tilt sends the whole mailroom sliding.",
    "description": "Turn a tiny postal tray into a proper delivery route. Swipe to tilt the whole tray and send every parcel sliding at once. Walls stop parcels, and only the matching shapes drop into each postbox. Play fourteen routes from a one-move introduction to a three-parcel brainteaser, or try the daily dispatch. No timer; use undo and optional hints whenever you like.",
    "categories": [
      "Puzzle",
      "Logic",
      "Relaxing"
    ],
    "runtime": "DOM 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/pocket-post/",
    "siteUrl": "https://littlejoyarcade.site/games/pocket-post/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/pocket-post",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#df8e73",
      "to": "#21493c",
      "emoji": "📮"
    },
    "highlights": [
      "All parcels slide together in this one-thumb puzzle",
      "Fourteen shortest-path-tested trays, plus a daily dispatch",
      "No timer, with move-by-move undo, hints, and on-device best scores"
    ],
    "howToPlay": [
      "Swipe anywhere on the sorting tray, tap a direction arrow, or use the arrow keys on desktop.",
      "All parcels slide at once. Match the circle, diamond, and triangle to the same shape on a postbox.",
      "Shelves and other postboxes block the way. Deliver every parcel to clear the tray.",
      "Try matching the target number of tilts. Use Undo or Hint if you get stuck."
    ],
    "levels": "14 campaign trays · daily dispatch",
    "saveKey": "lja:pocket-post:v1"
  },
  {
    "id": "creek-crossing",
    "name": "Creek Crossing",
    "tagline": "Build a bridge. Trust your triangles.",
    "description": "A lightweight bridge-building workshop with real load-driven physics. Join points with road or support beams, then see whether a garden cart, delivery truck, or loaded stone hauler can reach the far bank. The vehicle rolls on the moving road and weights bend the structure: unsupported decks can sag and snap, even if the pieces look connected. Repair and retest without losing your layout.",
    "categories": [
      "Physics",
      "Puzzle",
      "Strategy"
    ],
    "runtime": "Canvas 2D",
    "version": "1.1.0",
    "updated": "2026-12-25",
    "status": "live",
    "featured": true,
    "playUrl": "https://littlejoyarcade.site/games/creek-crossing/",
    "siteUrl": "https://littlejoyarcade.site/games/creek-crossing/",
    "bundled": true,
    "repoUrl": "https://github.com/jd4rider/littlejoyarcade/tree/main/public/games/creek-crossing",
    "releasesUrl": "",
    "downloads": [],
    "cover": {
      "from": "#8bc4a9",
      "to": "#154e53",
      "emoji": "🌉"
    },
    "highlights": [
      "Three budgeted scenarios, from a garden cart to a loaded stone hauler",
      "Real joint and truss simulation, rolling contact, stress stripes and breaking pieces",
      "Tap-to-build roads and beams, with Erase, Undo and optional blueprint hints",
      "Retest your own layout; separate device saves for every scenario",
      "Lightweight Canvas 2D: no engine download, install, or account"
    ],
    "howToPlay": [
      "Choose Road, then tap the two joints on either side of the starter gap.",
      "Tap Test bridge to send the cart across. Dark stripes mark stressed pieces; red split pieces have broken.",
      "On the blank maps, join both banks with a continuous road and brace it with triangles underneath.",
      "Choose Edit bridge after any test to keep your work. Use Hint for one working blueprint.",
      "Keyboard: Tab into the grid, use arrow keys to move, and press Enter to choose each joint."
    ],
    "levels": "3 short bridge-building scenarios · one blueprint per scenario",
    "saveKey": "lja:creek-crossing:v1"
  },
  {
    id: 'galactic-gadgeteer',
    name: 'Galactic Gadgeteer: The Lost Worlds',
    tagline: 'Explore strange worlds. Discover incredible gadgets. Save the galaxy.',
    description:
      'An original 2D sci-fi platformer starring Pip, a young gadgeteer, and BOLT, a hovering robot with opinions. A 150-expedition campaign spans ten lost worlds, from the handcrafted Starlight Meadows opener to the Starlight Engine itself. Every expedition combines responsive movement with a magnetic crate gate, jetpack traversal, spring boots and a phase-thin barrier, plus 36 Star Shards, two data capsules and checkpoint relays. Keyboard, mouse, standard-mapped controllers and multitouch controls feed one input layer; the game pauses cleanly when a controller disconnects or the browser loses focus, and landscape is enforced on phones.',
    categories: ['Arcade'],
    runtime: 'Phaser 3',
    version: '0.2.0',
    updated: '2026-11-10',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/galactic-gadgeteer/play/',
    siteUrl: 'https://jd4rider.github.io/galactic-gadgeteer/',
    repoUrl: repo('galactic-gadgeteer'),
    releasesUrl: `${repo('galactic-gadgeteer')}/releases`,
    downloads: [],
    cover: { from: '#2ec4b6', to: '#132b52', emoji: '🚀' },
    highlights: [
      '150 expeditions across ten lost worlds, from Starlight Meadows to the Starlight Engine',
      'A handcrafted opening expedition plus 149 deterministic generated layouts with safe, tested routes',
      'All five gadgets: plasma blaster, jetpack, spring boots, magnet glove and phase dash',
      'Expedition map, automatic Continue progression and a Next Expedition results flow',
      'Keyboard and mouse, standard-mapped controllers, and true multitouch virtual controls',
      '36 Star Shards, two hidden data capsules and a breakable secret wall in every expedition',
    ],
    howToPlay: [
      'Standard controls: move with the arrow keys or A/D, jump with Space, fire with J, and use your gadget with K.',
      'Choose a gadget with 1–5; K uses it. On touch, use the left thumb pad and the action buttons.',
      'Collect the jetpack, magnet glove, spring boots and phase dash to solve traversal puzzles in every world.',
      'Touching any enemy pops it, whether you run into it, brush it in mid-air or land on it.',
      'Reach the Starlight Engine fragment at the end of each expedition. Break the cracked wall for a hidden data capsule.',
      'Finish an expedition to unlock the next one. The Expedition Map jumps between the ten lost worlds.',
      'On a phone, rotate to landscape. The game pauses safely if the device turns portrait.',
    ],
    levels: '150 expeditions · 10 worlds',
    saveKey: 'galactic-gadgeteer-save-v1',
  },
  {
    id: 'jetstep-jam',
    name: 'Jetstep Jam!',
    tagline: 'Light the boots. Recover the Sound Sparks. Restore the Harmony Engine.',
    description:
      'An original portrait-first jet-boot arcade adventure starring Pip, a tiny inventor with enormous rocket boots. A 1,000-level campaign spans 20 musical worlds, from the friendly Melody Meadows machinery to the heart of the Harmony Engine. Each tall stage combines multi-floor traversal, limited jet energy, lifts, switches, hazards, enemies and required Sound Sparks. Twenty world bosses, 35 power-ups, six extra modes, 20 outfits, 30 boot skins and 102 achievements support the journey. Art, animation and adaptive Web Audio are code-generated; the game uses the Little Joy Arcade drop-in client for identity and cloud-save mirroring and keeps achievements local.',
    categories: ['Arcade'],
    runtime: 'Phaser 3',
    version: '1.0.2',
    updated: '2026-11-11',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/jetstep-jam/',
    siteUrl: 'https://jd4rider.github.io/jetstep-jam/',
    repoUrl: repo('jetstep-jam'),
    releasesUrl: `${repo('jetstep-jam')}/releases`,
    downloads: [],
    cover: { from: '#5cf2d6', to: '#ff7ec4', emoji: '🎵' },
    highlights: [
      '1,000 deterministic campaign levels across 20 worlds, all validated for reachable sparks, exits and fuel',
      '20 world boss encounters with multi-pattern attacks and exposed weak-point phases',
      '35 power-ups, 20 outfits, 30 boot skins and 102 achievements',
      'Six extra modes: Endless Descent, Classic Arcade, Daily Challenge, Time Attack, Boss Rush and Zen',
      'Multi-floor lifts, switches, hazards, collectible routes and three-star mastery scoring',
      'Portrait-first 540×960 presentation with multitouch, keyboard and gamepad input',
      'Original code-generated character art, environments, music and ambience',
      'Versioned local saves with arcade cloud-save mirroring and offline fallback',
    ],
    howToPlay: [
      'Move with A/D or the arrow keys. Tap Space or JET to jump, and hold it to fire the jet boots.',
      'Duck with S or Down. Hold while running to slide under low machinery.',
      'Collect every required Sound Spark to light the exit portal, then reach it. Optional fragments are pure score.',
      'Jet energy drains while thrusting. Land, collect jet cells and use charging pads to refill it.',
      'On touch, use the left and right buttons, JET and DUCK. Size, opacity and handedness are configurable.',
      'Escape pauses, R restarts a stage, and E interacts where a context action is offered.',
      'Bosses expose a resonator for a short window. Dodge the pattern and touch the glow to take a phase.',
    ],
    levels: '1,000 levels · 20 worlds · 6 modes',
    saveKey: 'jetstep-jam-save-v1',
  },
  {
    id: 'switchshot-adventures',
    name: 'Switchshot Adventures',
    tagline: 'Every shot opens a new adventure.',
    description:
      'A portrait-first tap-to-shoot puzzle platformer. Pip climbs ten mechanical towers with the Switchshot, a blaster that opens hatches, powers circuits, pulls crates and grows platforms. 500 validated Journey rooms, four blaster modes, ten guardian encounters, Endless Tower, Speedrun, a daily room and six challenge rooms. Art, animation and audio are code-generated; the game uses the Little Joy Arcade drop-in client for identity and cloud-save mirroring and keeps progress local when offline.',
    categories: ['Arcade'],
    runtime: 'Phaser 3',
    version: '1.0.0',
    updated: '2026-11-11',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/switchshot-adventures/',
    siteUrl: 'https://jd4rider.github.io/switchshot-adventures/',
    repoUrl: repo('switchshot-adventures'),
    releasesUrl: `${repo('switchshot-adventures')}/releases`,
    downloads: [],
    cover: { from: '#6ff2c8', to: '#ff8fc7', emoji: '🔫' },
    highlights: [
      '500 deterministic Journey rooms across ten worlds, all validated for shootable switches, climbable stairs and reachable exits',
      'Tap-to-shoot aiming that works while running, jumping and riding moving platforms',
      'Four blaster modes: Pulse, Volt, Growth and Gravity',
      'Ten guardian encounters with three weak points each',
      'Endless Tower, Speedrun, Daily Puzzle and six Challenge Rooms',
      'Thumb Glide, Classic Buttons, left-handed and aim-assist accessibility options',
      'Portrait-first 720×1280 presentation with multitouch, keyboard, mouse and gamepad input',
    ],
    howToPlay: [
      'Move with A/D or the arrow keys and jump with Space. On touch, drag the lower-left pad and flick up to jump.',
      'Tap anywhere in the room to fire toward that point. Shots travel through the world and can bounce off mirrors.',
      'Hit every switch on a hatch to open it, then climb the staircase to the next chamber.',
      'Switch blasters with 1–4. Volt powers circuits, Growth grows platforms and Gravity slides crates onto plates.',
      'Collect the required gems to light the portal and reach it. Optional gems and a clean run earn the extra stars.',
      'Escape pauses and R restarts a room.',
    ],
    levels: '500 rooms · 10 worlds · 5 modes',
    saveKey: 'switchshot-adventures-save-v1',
  },
  {
    id: 'bubblewrap',
    name: 'Bubble Wrap',
    tagline: 'A whole sheet of tiny, satisfying pops.',
    description:
      'A 12 × 9 sheet of bubble wrap you can pop by tapping or dragging. Classic mode is pure zen; Journey mode adds five timed levels, coins and three power-ups. Each pop is synthesised with the Web Audio API — there are no audio files — and phones that expose the Vibration API get a tiny haptic tick.',
    categories: ['Relaxing', 'Casual', 'Arcade'],
    runtime: 'React 19',
    version: '0.2.1',
    updated: '2026-11-02',
    status: 'live',
    featured: true,
    playUrl: 'https://bubblewrapgame.online/play/',
    siteUrl: 'https://bubblewrapgame.online/',
    repoUrl: repo('bubble-wrap'),
    releasesUrl: `${repo('bubble-wrap')}/releases`,
    downloads: [
      {
        label: 'macOS (Apple Silicon)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/bubble-wrap/releases/download/v0.2.1/Bubble-Wrap-mac-arm64.dmg',
      },
      {
        label: 'macOS (Intel)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/bubble-wrap/releases/download/v0.2.1/Bubble-Wrap-mac-x64.dmg',
      },
      {
        label: 'Windows installer',
        platform: 'Windows',
        url: 'https://github.com/jd4rider/bubble-wrap/releases/download/v0.2.1/Bubble-Wrap-win-setup.exe',
      },
    ],
    cover: { from: '#38bdf8', to: '#2563eb', emoji: '🫧' },
    highlights: [
      'Classic full-sheet mode plus a five-level Journey with stars, coins and power-ups',
      'Haptic pops on devices that support the Vibration API',
      'Desktop saves live in SQLite; the web build uses IndexedDB with a localStorage fallback',
      'Installable on macOS via Homebrew cask and on Windows via PowerShell',
    ],
    howToPlay: [
      'Tap or drag across the sheet to pop bubbles.',
      'In Journey mode, beat the bubble target before the timer runs out.',
      'Spend coins on Burst, Chain and Time Boost between levels.',
    ],
    levels: 'Classic sheet + 5 Journey levels',
    saveKey: 'bubble-wrap-save-v2',
  },
  {
    id: 'stackstorm',
    name: 'Stackstorm',
    tagline: 'Stack. Slide. Storm.',
    description:
      'A neon falling-block puzzle game with a real Super Rotation System engine and a half-second slide window after every landing: successful moves and rotations restart the lock timer, so a piece can still be nudged into place. Classic Marathon and Storm Mode build combos, back-to-back bonuses and a rechargeable surge; Sprint chases forty lines; Time Attack packs a score hunt into two minutes. Puzzle Journey adds 500 levels across ten themed worlds, each an endless score chase over a stone wall: fill the wells to bring the walls down, keep playing until the stack tops out, and beat the score target before you run out of room. Score above the goal for two and three stars. Themes, trophies, lifetime statistics and local saves work offline; a Little Joy Arcade account syncs the same payload across devices.',
    categories: ['Puzzle', 'Arcade', 'Casual'],
    runtime: 'Phaser 3',
    version: '1.1.2',
    updated: '2026-11-10',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/stackstorm/play/',
    siteUrl: 'https://jd4rider.github.io/stackstorm/',
    repoUrl: repo('stackstorm'),
    releasesUrl: `${repo('stackstorm')}/releases`,
    downloads: [],
    cover: { from: '#67f6ff', to: '#2a1152', emoji: '⚡' },
    highlights: [
      'A proper SRS engine: seven-bag randomizer, hold, ghost, wall kicks and frame-rate-independent timing',
      'The slide window: moves and rotations restart the lock timer for up to fifteen nudges after a piece lands',
      'Five modes: Classic Marathon, Storm Mode, Sprint, Time Attack and the 500-level Puzzle Journey',
      'Storm Mode charges a meter on clears and spends it on a twelve-second double-score surge',
      '500 Journey levels across ten worlds, each an endless score chase whose stone wall the test suite proves is clearable',
      'Eight colour themes, thirteen trophies and lifetime statistics saved locally and synced by the arcade client',
      'Portrait-first six-button touch pad with press-and-hold movement, optional swipe gestures, and full arrow-key or WASD keyboard controls',
      'Runs entirely in the browser with no account required and a fully offline core game',
    ],
    howToPlay: [
      'Move with the arrow keys or A/D, rotate with Up or W, soft drop with Down or S, hard drop with Space, and hold with C or Shift.',
      'When a piece lands it waits half a second before locking. Keep sliding or turning to nudge it into place — the glowing outline and the bar at the top of the board show the window.',
      'Complete rows to clear them. Consecutive clears build a combo and four-line clears pay a back-to-back bonus.',
      'In Storm Mode, clear lines to charge the meter, then press F or tap SURGE for twelve seconds of double points.',
      'In Puzzle Journey you play until the stack tops out: clear the stone walls by filling the wells, and beat the score target before you run out of room.',
    ],
    levels: '500 Journey levels \u00b7 10 worlds + 4 arcade modes',
    saveKey: 'stackstorm-save-v1',
  },
  {
    id: 'neon-rivals',
    name: 'Neon Rivals',
    tagline: 'Four rivals. One neon city.',
    description:
      'A landscape-only neon arcade fighter. Pick one of four rivals, then punch, launch and projectile your way through a three-fight arcade ladder or a single quick match. Combat runs on a deterministic 60 Hz engine with light and heavy attacks, a meter-fed special, dedicated guard with chip damage, combo scaling, projectile clashes, KO and timeout rounds. Full keyboard bindings work out of the box on PC, standard gamepads are supported through the browser Gamepad API with rumble on impact, and a landscape touch pad covers phones. Neon Rivals refuses to squeeze into portrait: a polished rotation gate covers the screen, pauses the match exactly where it stands, and resumes with a countdown when the phone turns. Progress, records and settings save locally and sync through a Little Joy Arcade account when signed in.',
    categories: ['Arcade', 'Casual'],
    runtime: 'Phaser 3',
    version: '1.0.1',
    updated: '2026-11-10',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/neon-rivals/play/',
    siteUrl: 'https://jd4rider.github.io/neon-rivals/',
    repoUrl: repo('neon-rivals'),
    releasesUrl: `${repo('neon-rivals')}/releases`,
    downloads: [],
    cover: { from: '#4df3ff', to: '#ff3ea5', emoji: '⚡' },
    highlights: [
      'Landscape-only by design: a polished rotation gate covers the viewport, pauses the fight and never resets a match',
      'Deterministic 60 Hz combat: light, heavy, meter specials, dedicated guard, chip damage, combo scaling and projectile clashes',
      'Four fighters with distinct speed, health, power and signature projectiles, plus three neon arenas',
      'Arcade ladder and quick fight, best of three rounds, KO and timeout victories, perfect rounds',
      'Native keyboard bindings out of the box and standard gamepad support with dual-rumble on impacts',
      'Landscape touch pad with multi-touch movement, jump, attacks and guard; adjustable opacity',
      'Procedural neon art: fighters, skyline, signage and particles drawn at runtime with no image downloads',
      'Versioned, validated local saves with arcade account sync; no account required to play',
    ],
    howToPlay: [
      'Move with A/D or the arrow keys, jump with W or Up, crouch with S or Down. On a pad, use the left stick or D-pad and tap A for light, B for heavy, X for special and Y to guard.',
      'Land light and heavy attacks to build meter and a combo. Specials spend meter and fire your rival projectile. Guard beats an attack on the same frame but still takes chip damage.',
      'Take two rounds to win the match. Knock an opponent to zero health for a K.O.; if the 60-second clock runs out, the fighter with more health takes the round.',
      'Neon Rivals is landscape-only. Rotate your phone sideways to play; rotating back pauses the match and a countdown resumes it exactly where it stopped.',
    ],
    levels: '4 fighters · 3 arenas · arcade ladder + quick fight',
    saveKey: 'neon-rivals-save-v1',
  },
  {
    id: 'fruit-fusion-frenzy',
    name: 'Fruit Fusion Frenzy',
    tagline: 'Drop it. Merge it. Unleash the frenzy!',
    description:
      'A juicy physics fruit-merging arcade game. Drop glossy fruit characters into a glass jar, fuse matching pairs into bigger fruit, and set off chain reactions that fill the screen with colour. Five arcade modes (Classic Endless, Fusion Blitz, Fusion Rush, Zen Garden and the seeded Daily Challenge) sit alongside a 500-level Puzzle Journey across ten themed worlds, every level proven by replaying a recorded winning run on the same Matter physics. Charge the Fusion Fever meter for double points, build chains for huge multipliers, and fuse two watermelons for a Golden Harvest. Eight fruit skins, eight jars and ten scenery themes unlock with stars. Saves, achievements and statistics live locally and sync through a Little Joy Arcade account when signed in.',
    categories: ['Puzzle', 'Physics', 'Arcade', 'Casual'],
    runtime: 'Phaser 3',
    version: '1.0.1',
    updated: '2026-11-10',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/fruit-fusion-frenzy/play/',
    siteUrl: 'https://jd4rider.github.io/fruit-fusion-frenzy/',
    repoUrl: repo('fruit-fusion-frenzy'),
    releasesUrl: `${repo('fruit-fusion-frenzy')}/releases`,
    downloads: [],
    cover: { from: '#5b7cfa', to: '#2d9a5c', emoji: '🍉' },
    highlights: [
      'Real Matter physics: fruit drops, bounces, rolls, settles and fuses with transactional merge handling so nothing merges twice',
      'Eleven hand-drawn procedural fruit characters with glossy gradients, leaves, faces and six reactive expressions',
      'Explosive merge feedback, expanding shockwaves, chain banners and a full Golden Harvest celebration for two watermelons',
      'Fusion Fever: charge the meter with merges, then bank twelve seconds of double points and heavier effects',
      'Five arcade modes: Classic Endless, two-minute Fusion Blitz, Zen Garden with a self-recycling jar, five-mission Fusion Rush and a seeded Daily Challenge',
      '500 Puzzle Journey levels across ten themed worlds, each generated against the real physics and validated by replaying a winning drop sequence',
      'Stars reward efficiency: finish the objective, then finish it in fewer drops',
      'Every Journey level names and pictures the fruit you are growing, and the HUD tracks that goal fruit as you fuse toward it',
      'Eight fruit skins, eight jar themes and ten animated world backdrops unlocked with stars',
      'Portrait-first one-finger aiming with drag-to-drop or tap-to-drop, plus full keyboard (A/D, arrows, Space, R, P) and gamepad support',
      'Versioned, validated local saves, thirteen trophies and lifetime statistics; the arcade client syncs the same payload when signed in',
      'Procedural art and synthesised audio: no image or sound downloads, fully playable offline',
    ],
    howToPlay: [
      'Drag anywhere over the jar to aim, then release to drop. On desktop use A/D or the arrow keys and Space to drop; a gamepad stick and A button work too.',
      'Two matching fruit that touch fuse into the next fruit up. Nothing else combines, so plan the pile instead of dropping blindly.',
      'One drop can trigger several fusions in a row. Chains pay more points and charge the Fusion Fever meter faster.',
      'Fruit resting above the dotted line fills the jar. Keep the pile below it; a full jar ends the run after a short grace period.',
      'In Puzzle Journey, complete the objective before the drop limit runs out. Fewer drops earn two and three stars.',
    ],
    levels: '500 Journey levels · 10 worlds + 5 arcade modes',
    saveKey: 'fruit-fusion-frenzy-save-v1',
  },
  {
    id: 'slingstorm',
    name: 'Slingstorm',
    tagline: 'Aim high. Hit hard. Bring it all down!',
    description:
      'A portrait-first slingshot demolition game. Pull a Slingling back down the ridge to the left and fire it right into towers built on that same ridge. Towers are real Matter rigid bodies: knock out a support and the whole thing comes down. Eight materials behave differently (glass shatters, ice is brittle, stone takes work, metal shrugs shots off, boom crates chain), ten Slinglings each have a tap-in-flight ability, and every one of the 500 Journey levels is generated deterministically and validated — the tower must stand for two seconds with no shot, and every target must be reachable by a real ballistic arc from the slingshot.',
    categories: ['Arcade', 'Puzzle', 'Physics'],
    runtime: 'Phaser 3',
    version: '0.1.1',
    updated: '2026-11-11',
    status: 'live',
    featured: false,
    playUrl: 'https://jd4rider.github.io/slingstorm/play/',
    siteUrl: 'https://jd4rider.github.io/slingstorm/',
    repoUrl: repo('slingstorm'),
    releasesUrl: `${repo('slingstorm')}/releases`,
    downloads: [],
    cover: { from: '#5a3f9e', to: '#ff9c5a', emoji: '🪃' },
    highlights: [
      'Side-on slingshot demolition built for portrait: pull back to the left, fire right along the ridge',
      'Blender-rendered Slinglings and Grumplets with real strand fur, glossy eyes, per-type silhouettes and five baked animations each',
      'Real Matter physics towers — break a support and the structure collapses; nothing is scripted to fall',
      'Eight materials with distinct feel: wood splinters, glass and ice shatter, stone takes repeated hits, metal resists, boom crates chain',
      'Ten Slinglings with tap-in-flight abilities: detonate, split into three, drill, chain lightning, freeze, bank, crush, repel metal, gust',
      '500 Journey levels across ten themed worlds, each generated deterministically and validated for stability and reachability',
      'Six modes: Puzzle Journey, Endless Siege, two-minute Destruction Blitz, Precision Challenge, Zen Demolition and a seeded Daily Siege',
      'Storm combos escalate through six announcements, and the Storm meter unlocks a double-score Slingstorm Fever',
      'Three-star ratings reward efficiency; stars and best scores persist in a versioned local save',
      'Portrait-first touch and mouse dragging, full keyboard aiming, pause and fast retry',
      'Procedural structures and particles, pooled emitters, fixed 120Hz physics substeps so fast shots cannot tunnel',
      'Synthesised audio and painted block textures: no downloads, and the game works offline',
    ],
    howToPlay: [
      'Touch or click the loaded Slingling, drag back to the left to stretch the slingshot, then release to fire to the right. Pull further for more power; the dotted line is the exact arc the shot will fly.',
      'Tap anywhere while a Slingling is in the air to use its ability. Boomkin detonates, Triplet splits, Frostpop freezes, Zing arcs lightning and Wrecker crushes.',
      'Towers are physical. Thin supports and glass legs are usually worth more than the wall in front of them.',
      'Knock every Grumplet out of the tower. Anything knocked off the ridge counts as beaten.',
      'You only get the shots listed at the bottom of the screen, and any you do not need are worth 2,500 points each when the tower goes down.',
      'Keyboard: A/D or arrows to aim, W/S to change power, Enter to fire, Space for the ability, P or Escape to pause, R to retry.',
    ],
    levels: '500 Journey levels · 10 worlds + 6 modes',
    saveKey: 'slingstorm-save-v1',
  },
  {
    id: 'fluff-frenzy',
    name: 'Fluff Frenzy',
    tagline: 'Slide the row. Free the fluff. Chase the frenzy.',
    description:
      'A sliding match puzzle starring fluffy pom-pom creatures. Instead of swapping two neighbours, you grab a whole row or column and slide it, wrapping cleanly around the board so fluffs leaving one edge reappear on the other. Three or more matching fluffs burst into clouds of colour, the survivors fall, and fresh fluffs cascade in, which is where the big chains live. Five modes (Classic Arcade with a move bank, two-minute Timed Frenzy, lossless Zen Garden, a seeded Daily Challenge and a 500-level Puzzle Journey across ten themed worlds) run on the same deterministic board engine, so a recorded solution replays exactly. Charge the Fluff Fever meter for double points, use rainbow, bomb, lightning, golden, frozen and locked fluffs in the later worlds, and earn up to three stars per Journey level for solving it in fewer moves.',
    categories: ['Puzzle', 'Casual', 'Arcade'],
    runtime: 'Phaser 3',
    version: '1.1.1',
    updated: '2026-11-10',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/fluff-frenzy/play/',
    siteUrl: 'https://jd4rider.github.io/fluff-frenzy/',
    repoUrl: repo('fluff-frenzy'),
    releasesUrl: `${repo('fluff-frenzy')}/releases`,
    downloads: [],
    cover: { from: '#f0495f', to: '#9a6cff', emoji: '🧶' },
    highlights: [
      'Whole-row and whole-column sliding with seamless wraparound: no adjacent-swap limits, just draggable fluff lines',
      'Six Blender-rendered fluff characters with dense 3D fur, glossy embedded eyes and a soft plush silhouette',
      'Eight baked fur animations: idle breathing, a wind-blown drag, landing squash, blink, startle, doze and a full celebration bounce',
      'Cascade chains with escalating banners, colour-matched bursts, expanding rings and a real Fluff Fever double-score mode',
      'Six special fluffs: rainbow wildcards, 3x3 bombs, lightning rows, golden bonus fluffs, frozen ice and locked anchors',
      'Five modes: Classic Arcade move bank, two-minute Timed Frenzy, endless Zen Garden, seeded Daily Challenge and the Journey',
      '500 Journey levels across ten themed worlds, each target measured against ordinary player-paced play and proven by replaying a winning run',
      'Star ratings reward efficiency, and stars unlock three fur styles in the fluff collection',
      'Portrait-first one-finger dragging, full keyboard support (arrows/WASD, R, P) and gamepad-friendly layout',
      'Three graphics presets and a reduced-motion switch, with pooled particles so long cascades stay smooth',
      'Procedural art, synthesised audio and no asset downloads: the game loads instantly and plays offline',
      'Versioned local saves with sanitising, ten trophies and lifetime statistics; the arcade client syncs the same keys when signed in',
    ],
    howToPlay: [
      'Drag any fluff left or right to slide its whole row, or up and down to slide its column. The line wraps around the board as you move it.',
      'Three or more matching fluffs in a line burst. Everything above falls and new fluffs drop in, so one slide can set off a long cascade.',
      'On a keyboard, hover a cell and use the arrow keys or WASD to slide that row or column. R restarts and P pauses.',
      'Big matches and deep cascades charge the Fluff Fever meter; when it fills you get twelve seconds of double points.',
      'In Puzzle Journey the card tells you the goal and the move limit. Every fluff freed counts, including the ones a cascade drops, and the meter ticks up as each cascade lands. Finish inside the star threshold for three stars.',
      'Ice and padlocks anchor their row and column until a match beside them breaks them free, so clear around them first.',
    ],
    levels: '500 Journey levels · 10 worlds + 5 arcade modes',
    saveKey: 'fluff-frenzy-save-v1',
  },
  {
    id: 'pipe-dreams',
    name: 'Pipe Dreams',
    tagline: 'Turn the pipes. Guide the water.',
    description:
      'A rotating-pipe puzzle where water has to reach the OUT valve. Grids grow from 4 × 4 to 9 × 9, then add tees, crosses, brick walls and bolted pipes that cannot move. Finish at or under par for three stars.',
    categories: ['Puzzle', 'Relaxing', 'Logic'],
    runtime: 'Phaser 4',
    version: '0.2.1',
    updated: '2026-11-02',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/pipe-dreams/play/',
    preferredPlayUrl: 'https://pipe-dreams.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/pipe-dreams/',
    repoUrl: repo('pipe-dreams'),
    releasesUrl: `${repo('pipe-dreams')}/releases`,
    downloads: [
      { label: 'macOS (Apple Silicon)', platform: 'macOS', url: 'https://github.com/jd4rider/pipe-dreams/releases/download/v0.2.1/Pipe-Dreams-mac-arm64.dmg' },
      { label: 'macOS (Intel)', platform: 'macOS', url: 'https://github.com/jd4rider/pipe-dreams/releases/download/v0.2.1/Pipe-Dreams-mac-x64.dmg' },
      { label: 'Windows installer', platform: 'Windows', url: 'https://github.com/jd4rider/pipe-dreams/releases/download/v0.2.1/Pipe-Dreams-win-setup.exe' },
      { label: 'Linux AppImage', platform: 'Linux', url: 'https://github.com/jd4rider/pipe-dreams/releases/download/v0.2.1/Pipe-Dreams-linux-x86_64.AppImage' },
    ],
    cover: { from: '#0ea5e9', to: '#0c4a6e', emoji: '🔧' },
    highlights: [
      '60 levels across five worlds, plus a 90-second Rush mode',
      'Wrap-around edge pipes and flowing water effects added in v0.2.0',
      'Brick walls and bolted pipes keep later levels honest',
      'Par-based star scoring with hints and resets',
    ],
    howToPlay: [
      'Tap a pipe to turn it a quarter turn.',
      'Connect IN to OUT so the water can flow all the way through.',
      'Pipes marked with a bolt are fixed — route around them.',
    ],
    levels: '60 levels · 5 worlds + Rush',
    saveKey: 'pipe-dreams-save-v1',
  },
  {
    id: 'jewel-match',
    name: 'Jewel Match',
    tagline: 'Swap, sparkle, cascade.',
    description:
      'A match-3 with real depth: line gems, bombs, stars and rainbows appear from the shapes you build. Journey mode plots 48 levels across six regions with score, collect and timed goals; Classic, Timed Blitz and Zen round out the set.',
    categories: ['Puzzle', 'Casual', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.3.2',
    updated: '2026-11-02',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/jewel-match/play/',
    preferredPlayUrl: 'https://jewel-match.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/jewel-match/',
    repoUrl: repo('jewel-match'),
    releasesUrl: `${repo('jewel-match')}/releases`,
    downloads: [
      { label: 'macOS (Apple Silicon)', platform: 'macOS', url: 'https://github.com/jd4rider/jewel-match/releases/download/v0.3.2/Jewel-Match-mac-arm64.dmg' },
      { label: 'macOS (Intel)', platform: 'macOS', url: 'https://github.com/jd4rider/jewel-match/releases/download/v0.3.2/Jewel-Match-mac-x64.dmg' },
      { label: 'Windows installer', platform: 'Windows', url: 'https://github.com/jd4rider/jewel-match/releases/download/v0.3.2/Jewel-Match-win-setup.exe' },
      { label: 'Linux AppImage', platform: 'Linux', url: 'https://github.com/jd4rider/jewel-match/releases/download/v0.3.2/Jewel-Match-linux-x86_64.AppImage' },
    ],
    cover: { from: '#a855f7', to: '#4c1d95', emoji: '💎' },
    highlights: [
      'Four modes: Journey, Classic, Timed Blitz and Zen',
      'Line gems, bombs, stars and rainbow gems from 4-in-a-row, L/T and 2 × 2 shapes',
      'Five power-ups: Hammer, Bomb, Zap, Shuffle and Extra moves',
      '48 Journey levels over six regions with three-star ratings',
    ],
    howToPlay: [
      'Swap two neighbouring gems to line up three or more.',
      'Build four in a line for a line gem, an L or T for a bomb, a 2 × 2 for a star.',
      'Swap two specials together for a much bigger blast.',
    ],
    levels: '48 Journey levels · 6 regions',
    saveKey: 'jewel-match-save-v2',
  },
  {
    id: 'pixel-stitch',
    name: 'Pixel Stitch',
    tagline: 'Numbered clues, hidden pictures.',
    description:
      'A nonogram (picross) game where the numbers beside each row and above each column describe a hidden picture. Twenty-four starter patterns are verified to be solvable with pure line logic — no guessing. Paint your own design and share it as a short code.',
    categories: ['Puzzle', 'Logic', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.1',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/pixel-stitch/play/',
    preferredPlayUrl: 'https://pixel-stitch.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/pixel-stitch/',
    repoUrl: repo('pixel-stitch'),
    releasesUrl: `${repo('pixel-stitch')}/releases`,
    downloads: [
      {
        label: 'macOS (Apple Silicon)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/pixel-stitch/releases/download/v0.1.1/Pixel-Stitch-mac-arm64.dmg',
      },
      {
        label: 'macOS (Intel)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/pixel-stitch/releases/download/v0.1.1/Pixel-Stitch-mac-x64.dmg',
      },
      {
        label: 'Windows installer',
        platform: 'Windows',
        url: 'https://github.com/jd4rider/pixel-stitch/releases/download/v0.1.1/Pixel-Stitch-win-setup.exe',
      },
      {
        label: 'Linux AppImage',
        platform: 'Linux',
        url: 'https://github.com/jd4rider/pixel-stitch/releases/download/v0.1.1/Pixel-Stitch-linux-x86_64.AppImage',
      },
    ],
    cover: { from: '#f472b6', to: '#831843', emoji: '🧵' },
    highlights: [
      '24 starter puzzles across four packs, from 5 × 5 to 10 × 10',
      'Every puzzle verified solvable by line logic in the test suite',
      'Paint-and-share editor with short PS1 share codes',
      'Drag to fill, tap to clear, and auto-crossed leftovers',
    ],
    howToPlay: [
      'Read each clue as ordered groups: "3 2" means three filled, a gap, then two.',
      'Tap or drag to fill squares; tap again to clear them.',
      'Switch to Mark (or right-click) to cross out squares you know are empty.',
    ],
    levels: '24 patterns · 4 packs + editor',
    saveKey: 'pixel-stitch-save-v1',
  },
  {
    id: 'sand-sort-studio',
    name: 'Sand Sort Studio',
    tagline: 'Pour, stack, sort every colour.',
    description:
      'A pour-sorting puzzle with 60 levels across five worlds. Twin flasks hold two colours, padlocked flasks open once enough are sealed, and chameleon sand changes colour every time it moves. Rush mode gives you 120 seconds and buys more time for each solve.',
    categories: ['Puzzle', 'Relaxing', 'Logic'],
    runtime: 'Phaser 4',
    version: '0.1.2',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/sand-sort-studio/play/',
    preferredPlayUrl: 'https://sand-sort-studio.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/sand-sort-studio/',
    repoUrl: repo('sand-sort-studio'),
    releasesUrl: `${repo('sand-sort-studio')}/releases`,
    downloads: [
      { label: 'macOS (Apple Silicon)', platform: 'macOS', url: 'https://github.com/jd4rider/sand-sort-studio/releases/download/v0.1.2/Sand-Sort-Studio-mac-arm64.dmg' },
      { label: 'macOS (Intel)', platform: 'macOS', url: 'https://github.com/jd4rider/sand-sort-studio/releases/download/v0.1.2/Sand-Sort-Studio-mac-x64.dmg' },
      { label: 'Windows installer', platform: 'Windows', url: 'https://github.com/jd4rider/sand-sort-studio/releases/download/v0.1.2/Sand-Sort-Studio-win-setup.exe' },
      { label: 'Linux AppImage', platform: 'Linux', url: 'https://github.com/jd4rider/sand-sort-studio/releases/download/v0.1.2/Sand-Sort-Studio-linux-x86_64.AppImage' },
    ],
    cover: { from: '#fbbf24', to: '#b45309', emoji: '🏖️' },
    highlights: [
      '60 levels across five worlds, plus a 120-second Rush mode',
      'Twin flasks, padlocked flasks and colour-changing chameleon sand',
      'Free hint, undo and reset on every level',
      'Ghost-sand rendering bug fixed in v0.1.1',
    ],
    howToPlay: [
      'Tap a flask, then another, to pour its top colour across.',
      'You can pour onto an empty flask or onto the same colour.',
      'A flask holding one colour is sealed — fill them all to win.',
    ],
    levels: '60 levels · 5 worlds + Rush',
    saveKey: 'sand-sort-save-v1',
  },
  {
    id: 'lighthouse-keeper',
    name: 'Lighthouse Keeper',
    tagline: 'Light the coast. Keep the reef dark.',
    description:
      'Rotate lighthouses, flip mirrors and tint lenses so every buoy is lit in the colour it asks for — while every forbidden reef marker stays untouched. A night-coast puzzle about routing light rather than water.',
    categories: ['Puzzle', 'Logic', 'Strategy'],
    runtime: 'Phaser 4',
    version: '0.1.1',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/lighthouse-keeper/play/',
    preferredPlayUrl: 'https://lighthouse-keeper.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/lighthouse-keeper/',
    repoUrl: repo('lighthouse-keeper'),
    releasesUrl: `${repo('lighthouse-keeper')}/releases`,
    downloads: [
      {
        label: 'macOS (Apple Silicon)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/lighthouse-keeper/releases/download/v0.1.1/Lighthouse-Keeper-mac-arm64.dmg',
      },
      {
        label: 'macOS (Intel)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/lighthouse-keeper/releases/download/v0.1.1/Lighthouse-Keeper-mac-x64.dmg',
      },
      {
        label: 'Windows installer',
        platform: 'Windows',
        url: 'https://github.com/jd4rider/lighthouse-keeper/releases/download/v0.1.1/Lighthouse-Keeper-win-setup.exe',
      },
      {
        label: 'Linux AppImage',
        platform: 'Linux',
        url: 'https://github.com/jd4rider/lighthouse-keeper/releases/download/v0.1.1/Lighthouse-Keeper-linux-x86_64.AppImage',
      },
    ],
    cover: { from: '#22d3ee', to: '#1e3a8a', emoji: '🗼' },
    highlights: [
      '24 stations across four coasts: Harbor Watch, Cliffside, Reef Waters and Storm Coast',
      'Mirrors flip and slide; lenses tint beams red, green or blue',
      'Forbidden reef markers must stay dark — a real constraint, not decoration',
      'Every level’s solved art is re-traced by the beam engine in tests',
    ],
    howToPlay: [
      'Tap a lighthouse to turn it a quarter turn — each shines one beam.',
      'Tap a mirror to flip it, or drag it onto open water to move it.',
      'Tap a lens to cycle red → green → blue; white (W) buoys need an untinted beam.',
    ],
    levels: '24 stations · 4 coasts',
    saveKey: 'lighthouse-keeper-save-v1',
  },
  {
    id: 'laser-logic',
    name: 'Laser Logic',
    tagline: 'Angle the light into every receiver.',
    description:
      'Steer laser beams with mirrors, colour filters, splitters and prisms. Targets light only when they receive exactly the colour they ask for. Sixty Journey levels across five worlds, plus a two-minute Rush mode.',
    categories: ['Logic', 'Puzzle', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.1',
    updated: '2026-11-01',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/laser-logic/play/',
    preferredPlayUrl: 'https://laser-logic.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/laser-logic/',
    repoUrl: repo('laser-logic'),
    releasesUrl: `${repo('laser-logic')}/releases`,
    downloads: [
      { label: 'macOS (Apple Silicon)', platform: 'macOS', url: 'https://github.com/jd4rider/laser-logic/releases/download/v0.1.1/Laser-Logic-mac-arm64.dmg' },
      { label: 'macOS (Intel)', platform: 'macOS', url: 'https://github.com/jd4rider/laser-logic/releases/download/v0.1.1/Laser-Logic-mac-x64.dmg' },
      { label: 'Windows installer', platform: 'Windows', url: 'https://github.com/jd4rider/laser-logic/releases/download/v0.1.1/Laser-Logic-win-setup.exe' },
      { label: 'Linux AppImage', platform: 'Linux', url: 'https://github.com/jd4rider/laser-logic/releases/download/v0.1.1/Laser-Logic-linux-x86_64.AppImage' },
    ],
    cover: { from: '#f43f5e', to: '#7f1d1d', emoji: '🔴' },
    highlights: [
      'Splitters send a beam two ways; prisms break white light into red, green and blue',
      'Colour filters pass only their own wavelength',
      'Movable mirrors can be dragged to any empty cell',
      '60 Journey levels over five worlds plus a 120-second Rush',
    ],
    howToPlay: [
      'Tap a mirror to flip it and steer the beams.',
      'A target lights only when it receives exactly its own colour.',
      'Use filters, splitters and prisms to reach colours a plain mirror cannot.',
    ],
    levels: '60 levels · 5 worlds + Rush',
    saveKey: 'laser-logic-save-v1',
  },
  {
    id: 'circuit-crafter',
    name: 'Circuit Crafter',
    tagline: 'Wire it. Switch it. Light it.',
    description:
      'A genuine little circuit simulator disguised as a puzzle: batteries push power, wires conduct only where their rotated shape connects, AND and OR gates gate the flow, timers make beacons blink, light sensors chain circuits together — and one live fuse fails the whole board.',
    categories: ['Logic', 'Strategy', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.1',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/circuit-crafter/play/',
    preferredPlayUrl: 'https://circuit-crafter.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/circuit-crafter/',
    repoUrl: repo('circuit-crafter'),
    releasesUrl: `${repo('circuit-crafter')}/releases`,
    downloads: [
      {
        label: 'macOS (Apple Silicon)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/circuit-crafter/releases/download/v0.1.1/Circuit-Crafter-mac-arm64.dmg',
      },
      {
        label: 'macOS (Intel)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/circuit-crafter/releases/download/v0.1.1/Circuit-Crafter-mac-x64.dmg',
      },
      {
        label: 'Windows installer',
        platform: 'Windows',
        url: 'https://github.com/jd4rider/circuit-crafter/releases/download/v0.1.1/Circuit-Crafter-win-setup.exe',
      },
      {
        label: 'Linux AppImage',
        platform: 'Linux',
        url: 'https://github.com/jd4rider/circuit-crafter/releases/download/v0.1.1/Circuit-Crafter-linux-x86_64.AppImage',
      },
    ],
    cover: { from: '#34d399', to: '#065f46', emoji: '⚡' },
    highlights: [
      'Power is spread by a fixed-point simulation, not a scripted answer table',
      'AND / OR gates, pulsing timers, light sensors and fuses',
      '24 boards across four benches, from 7 × 7 to 10 × 10',
      'Every level’s solved art is re-simulated in the test suite',
    ],
    howToPlay: [
      'Tap a wire to turn it; power follows the sides that actually connect.',
      'Open switches to cut a circuit — some boards need a switch left off.',
      'Beacons must blink on the timer; lamps must stay steadily lit.',
    ],
    levels: '24 boards · 4 benches',
    saveKey: 'circuit-crafter-save-v1',
  },
  {
    id: 'rumble-rally',
    name: 'Rumble Rally',
    tagline: 'Drive, tilt, and land on your wheels.',
    description:
      'A physics driving puzzle: roll your car over ramps, gaps and crates to reach the flag. On the ground you drive; in the air the same controls tilt you, so every jump is a small landing problem. Every one of the 200 seeded courses is checked solvable by a test bot.',
    categories: ['Physics', 'Arcade', 'Casual'],
    runtime: 'Phaser 4',
    version: '0.1.3',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/rumble-rally/play/',
    preferredPlayUrl: 'https://rumble-rally.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/rumble-rally/',
    repoUrl: repo('rumble-rally'),
    releasesUrl: `${repo('rumble-rally')}/releases`,
    downloads: [
      { label: 'macOS (Apple Silicon)', platform: 'macOS', url: 'https://github.com/jd4rider/rumble-rally/releases/download/v0.1.3/Rumble-Rally-mac-arm64.dmg' },
      { label: 'macOS (Intel)', platform: 'macOS', url: 'https://github.com/jd4rider/rumble-rally/releases/download/v0.1.3/Rumble-Rally-mac-x64.dmg' },
      { label: 'Windows installer', platform: 'Windows', url: 'https://github.com/jd4rider/rumble-rally/releases/download/v0.1.3/Rumble-Rally-win-setup.exe' },
      { label: 'Linux AppImage', platform: 'Linux', url: 'https://github.com/jd4rider/rumble-rally/releases/download/v0.1.3/Rumble-Rally-linux-x86_64.AppImage' },
    ],
    cover: { from: '#fb923c', to: '#7c2d12', emoji: '🚗' },
    highlights: [
      '200 procedurally generated courses across five worlds',
      'Same controls drive and tilt: careful landings are the whole game',
      'Three stars per course for a clean, collectible run',
      'Keyboard and on-screen touch buttons; landscape is best on a phone',
    ],
    howToPlay: [
      'Arrow keys or A/D drive; hold the on-screen buttons on touch devices.',
      'Rolling over drives you forward — in the air the same input tilts the car.',
      'Land on your wheels. Touching the ground with the car body is a crash.',
      'Collect the three stars on each course; every finish earns at least one.',
    ],
    levels: '200 levels · 5 worlds',
    saveKey: 'rumblerally-save-v1',
  },
  {
    id: 'whisker-grid',
    name: 'Whisker Grid',
    tagline: 'One cat per colour, row and column.',
    description:
      'A cat-themed logic puzzle in the queens family: place exactly one cat in every colour region, row and column, and never let two cats touch — diagonals included. A thousand seeded levels scale from four colours to nine, so the deduction gets deeper without the rules ever changing.',
    categories: ['Logic', 'Puzzle', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.2.1',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/whisker-grid/play/',
    preferredPlayUrl: 'https://whisker-grid.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/whisker-grid/',
    repoUrl: repo('whisker-grid'),
    releasesUrl: `${repo('whisker-grid')}/releases`,
    downloads: [
      { label: 'macOS (Apple Silicon)', platform: 'macOS', url: 'https://github.com/jd4rider/whisker-grid/releases/download/v0.2.1/Whisker-Grid-mac-arm64.dmg' },
      { label: 'macOS (Intel)', platform: 'macOS', url: 'https://github.com/jd4rider/whisker-grid/releases/download/v0.2.1/Whisker-Grid-mac-x64.dmg' },
      { label: 'Windows installer', platform: 'Windows', url: 'https://github.com/jd4rider/whisker-grid/releases/download/v0.2.1/Whisker-Grid-win-setup.exe' },
      { label: 'Linux AppImage', platform: 'Linux', url: 'https://github.com/jd4rider/whisker-grid/releases/download/v0.2.1/Whisker-Grid-linux-x86_64.AppImage' },
    ],
    cover: { from: '#f9a8d4', to: '#9d174d', emoji: '🐱' },
    highlights: [
      '1000 seeded Journey levels, from 4 colours to 9',
      'Tap to cross out, drag to mark many, double-tap to place a cat',
      'Hint, Reveal and Mouse power-ups for when a board stalls',
      'Rush mode: 120 seconds of endless boards',
    ],
    howToPlay: [
      'Each colour region, row and column must hold exactly one cat.',
      'No two cats may touch, including diagonally.',
      'Tap to cross out a square, drag across many, double-tap to place a cat.',
      'Use Hint or Mouse when you get stuck; Reveal places a cat outright.',
    ],
    levels: '1000 levels · Journey + Rush',
    saveKey: 'whiskergrid-save-v1',
  },
  {
    id: 'blocked-in',
    name: 'Blocked In',
    tagline: 'Slide the key block free.',
    description:
      'A sliding-block puzzle with a twist: spinners rotate their neighbours, magnets drag metal blocks out of reach, and some exits only open while a switch is held. Thirty boards across four workshops, each one verified solvable.',
    categories: ['Puzzle', 'Logic', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/blocked-in/play/',
    preferredPlayUrl: 'https://blocked-in.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/blocked-in/',
    repoUrl: repo('blocked-in'),
    releasesUrl: `${repo('blocked-in')}/releases`,
    downloads: [],
    cover: { from: '#38bdf8', to: '#0c4a6e', emoji: '🧩' },
    highlights: [
      '30 boards across four workshops, from 5 × 5 to 8 × 8',
      'Spinners, magnets and moving exits change how blocks move',
      'Every board is re-solved by the test suite before it ships',
      'Drag or tap a block to slide it into free space',
    ],
    howToPlay: [
      'Drag the red key block toward the exit on the right.',
      'Blocks only slide in straight lines into empty space.',
      'Tap a spinner to rotate the blocks around it.',
    ],
    levels: '30 boards · 4 workshops',
    saveKey: 'blocked-in-save-v1',
  },
  {
    id: 'bubble-spiral',
    name: 'Bubble Spiral',
    tagline: 'Aim, fire, pop the chain.',
    description:
      'A marble-chain arcade puzzle: a spiral of coloured marbles crawls toward a hole, and every shot you fire joins the chain. Connect three or more of a colour to pop them, and watch the gap snap shut — a closing seam can trigger a second match before the chain reaches the hole. One hundred seeded Journey spirals across eight chapters, plus Classic, Endless, Zen and a shared daily board.',
    categories: ['Arcade', 'Puzzle', 'Casual'],
    runtime: 'Phaser 4',
    version: '0.1.1',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/bubble-spiral/play/',
    preferredPlayUrl: 'https://spiral.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/bubble-spiral/',
    repoUrl: repo('bubble-spiral'),
    releasesUrl: `${repo('bubble-spiral')}/releases`,
    downloads: [],
    cover: { from: '#f472b6', to: '#4338ca', emoji: '\u{1F300}' },
    highlights: [
      '100 seeded Journey spirals across eight chapters, each checked against a shot-budget fairness rule',
      'Rainbow, bomb and frozen marbles, plus Slow, Reverse and Rainbow power-ups',
      'Gap-closing chain reactions that can pop a second group',
      'Daily challenge, endless waves, classic stages and a forgiving Zen mode',
    ],
    howToPlay: [
      'Aim with the pointer or by dragging, then release to fire.',
      'Join three or more of the same colour to pop them.',
      'Shoot a frozen marble once to thaw it before it can join a group.',
    ],
    levels: '100 Journey boards \u00b7 8 chapters + daily, endless, classic and Zen',
    saveKey: 'bubble-spiral-save-v1',
  },
  {
    id: 'hexodus',
    name: 'Hexodus',
    tagline: 'Clear every ray.',
    description:
      'A hexagonal escape puzzle: each tile carries an arrow, and it can only leave when every hex along that ray is empty. One hundred solver-verified Journey boards across eight chapters introduce keys, frost and rotating arrows, alongside a shared daily challenge, endless Zen and Classic stages. Every board is generated from a seed and checked solvable before it ships.',
    categories: ['Puzzle', 'Logic', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/hexodus/play/',
    preferredPlayUrl: 'https://hexodus.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/hexodus/',
    repoUrl: repo('hexodus'),
    releasesUrl: `${repo('hexodus')}/releases`,
    downloads: [],
    cover: { from: '#a78bfa', to: '#312e81', emoji: '⬡' },
    highlights: [
      '100 solver-verified Journey levels across eight chapters',
      'Locks and keys, frost that thaws from the edges, and arrows that turn with their neighbours',
      'A daily board seeded from the UTC date, identical on every device',
      'Undo, solver-backed hints, four themes and reduced-motion support',
    ],
    howToPlay: [
      'Tap a tile: it escapes only if every hex on its arrow ray is empty.',
      'A blocked tile shakes and the first blocker pulses — no penalty.',
      'Keys open matching padlocks; frost thaws when neighbours leave.',
    ],
    levels: '100 Journey levels · 8 chapters + daily, Zen and Classic',
    saveKey: 'hexodus-save-v1',
  },
  {
    id: 'purrfect-squares',
    name: 'Purrfect Squares',
    tagline: 'Draw a rectangle for every cat.',
    description:
      'A cozy, untimed logic puzzle. Every numbered cat needs a rectangle of exactly that many squares, and every tile of the wooden board must be covered. Drag from one tile to another to draw a rectangle, tap one to lift it, and lean on three-stage hints and unlimited undo instead of a clock. Two hundred Journey boards across eight chapters — each generated from a seed and solver-verified to have exactly one solution — plus daily, zen, expert and unlimited modes.',
    categories: ['Puzzle', 'Logic', 'Relaxing', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/purrfect-squares/play/',
    preferredPlayUrl: 'https://purrfectsquares.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/purrfect-squares/',
    repoUrl: repo('purrfect-squares'),
    releasesUrl: `${repo('purrfect-squares')}/releases`,
    downloads: [],
    cover: { from: '#f6c48a', to: '#4f9d69', emoji: '🐈' },
    highlights: [
      '200 Journey boards, each verified to have exactly one solution',
      'Drag-to-draw rectangles with two-tap and keyboard alternatives',
      'No timer, no lives, unlimited undo and three-stage hints',
      'Daily catnap, Zen, Expert and Unlimited modes, plus five unlockable themes',
    ],
    howToPlay: [
      'Drag across tiles to draw a rectangle, or tap one corner and then the other.',
      'A rectangle must hold exactly one cat and have the same area as its number.',
      'Tap a placed rectangle to lift it, and keep going until every tile is covered.',
    ],
    levels: '200 Journey boards · 8 chapters + daily, zen, expert and unlimited',
    saveKey: 'purrfect-squares-save-v1',
  },
  {
    id: 'skipping-stones',
    name: 'Skipping Stones',
    tagline: 'Flat stones, a long lake, the perfect angle.',
    description:
      'A physics arcade game about the oldest good idea at a lake. Drag to set power and aim, release, and watch a flat stone skip away from you while it keeps a little energy for one more bounce. Five lakes each with their own light and wind, a hundred Journey boards that were generated and then proven with a stored winning throw, a daily stone identical for everybody, and a collection of stones that genuinely throw differently. No timer, no lives, just one more throw.',
    categories: ['Arcade', 'Physics', 'Relaxing', 'Casual'],
    runtime: 'Phaser 4',
    version: '0.1.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/skipping-stones/play/',
    preferredPlayUrl: 'https://skippingstones.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/skipping-stones/',
    repoUrl: repo('skipping-stones'),
    releasesUrl: `${repo('skipping-stones')}/releases`,
    downloads: [],
    cover: { from: '#1f9d7a', to: '#0e2c3d', emoji: '🪨' },
    highlights: [
      '100 Journey challenges across five lakes, each proven by a stored throw',
      'Deterministic stone physics: power, launch angle, spin, wind and stone shape',
      'A daily challenge seeded by the UTC date, the same board for everyone',
      'Six stones and six trails, balanced so nothing is pay-to-win',
    ],
    howToPlay: [
      'Drag up from the water to set power, slide left or right to aim, then release.',
      'A shallow, fast, spinning stone skips. A steep or tired one goes straight in.',
      'Hit the buoys, make the skip count, and chase your best distance.',
    ],
    levels: '100 Journey challenges · 5 lakes + daily, zen, endless, precision and trick shot',
    saveKey: 'skipping-stones-save-v1',
  },
  {
    id: 'mini-golf-garden',
    name: 'Mini Golf Garden',
    tagline: 'Seventy-two little putts through eight whimsical gardens.',
    description:
      'A cosy physics miniature-golf game. Drag back from the ball to aim, release to putt, then read the slopes, ponds, windmills and conveyor belts between you and the cup. Eight hand-built gardens hold nine holes each — 72 in total — with par, birdies and three-star ratings, plus daily, time-attack, trick-shot and zen modes.',
    categories: ['Physics', 'Relaxing', 'Casual'],
    runtime: 'Phaser 3',
    version: '0.1.0',
    updated: '2026-11-02',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/mini-golf-garden/play/',
    siteUrl: 'https://jd4rider.github.io/mini-golf-garden/',
    repoUrl: repo('mini-golf-garden'),
    releasesUrl: `${repo('mini-golf-garden')}/releases`,
    downloads: [],
    cover: { from: '#8ed36b', to: '#2f5d3a', emoji: '⛳' },
    highlights: [
      '72 hand-designed holes across eight themed gardens',
      'Deterministic 120 Hz ball physics with slopes, ice, sand, mud and water',
      'Windmills, timed gates, rafts, lily pads, mushrooms, teleporters and bees',
      'Journey, Free Play, Daily Challenge, Time Attack, Trick Shots and Zen',
      'Keyboard and touch controls, fully offline, cloud saves when signed in',
    ],
    howToPlay: [
      'Press near the ball, drag away from your target and release to putt.',
      'Stone and ice let the ball run; sand and mud grab it; water costs a stroke.',
      'Par or better earns three stars. Stars open the next garden.',
    ],
    levels: '72 holes in 8 gardens',
    saveKey: 'mini-golf-garden-save-v1',
  },
  {
    id: 'prism-party',
    name: 'Prism Party',
    tagline: 'Drag mirrors onto the board, split the spectrum, light every crystal.',
    description:
      'A calm, tactile light puzzle. Some optics are already on the board and some are loose in a tray, so most boards cannot be solved by turning alone: drag a mirror or prism into an empty socket, then tap it to aim it. Colour-locked doors only open for their own wavelength, directional crystals only drink from one side, and walls close off the wrong turns. White light splits into red, green and blue, filters strip channels away, splitters share one beam between two crystals, and portals carry the light across the board. Two hundred puzzles across five rooms, each built from a working solution and then re-solved by an exhaustive solver before shipping, placements included, with three stars for solving in the fewest possible actions. No timer, unlimited undo, and a daily board identical for everyone.',
    categories: ['Puzzle', 'Logic', 'Relaxing', 'Brain Training'],
    runtime: 'Phaser 4',
    version: '0.1.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/prism-party/play/',
    preferredPlayUrl: 'https://prismparty.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/prism-party/',
    repoUrl: repo('prism-party'),
    releasesUrl: `${repo('prism-party')}/releases`,
    downloads: [
      {
        label: 'macOS (Apple Silicon)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/prism-party/releases/download/v0.1.0/Prism.Party-0.1.0-arm64.dmg',
      },
      {
        label: 'macOS (Intel)',
        platform: 'macOS',
        url: 'https://github.com/jd4rider/prism-party/releases/download/v0.1.0/Prism.Party-0.1.0.dmg',
      },
    ],
    cover: { from: '#7c5cf6', to: '#1a1235', emoji: '\u{1F537}' },
    highlights: [
      '200 puzzles, every one solved and verified by a backtracking solver',
      'Drag loose mirrors and prisms into sockets - the route does not exist until you do',
      'Colour-locked doors, directional crystals and 1,000+ walls to route around',
      'A real light engine: additive RGB mixing and per-channel transmission, so no device invents light',
      'Untimed, with unlimited undo, redo and restart',
      'Daily puzzle, Zen mode and free play',
    ],
    howToPlay: [
      'Drag a piece from the tray into a glowing socket.',
      'Tap a mirror, prism or seated piece to turn it.',
      'Steer the beam into every coloured crystal at the same time.',
      'Prisms separate white light; filters strip colours out; doors only open for their own colour.',
    ],
    levels: '200 puzzles \u00b7 5 worlds + daily, zen and free play',
    saveKey: 'prism-party-save-v1',
  },
  {
    id: 'bus-jam-bonanza',
    name: 'Bus Jam Bonanza',
    tagline: 'Thread the traffic. Fill the buses. Clear the queue.',
    description:
      'A 2.5D bus-dispatch puzzle. Tap a parked bus, steer it through the traffic to one of a few boarding bays, and let colour-matched passengers board from a strictly ordered queue. Full buses leave automatically; the wrong dispatch order can fill every bay with the wrong colours, so reading the queue is the puzzle. All 300 Journey levels across ten worlds were built from a working dispatch order and re-solved by a BFS solver before shipping, so every level has a fair solution. One-way lanes, traffic gates, limited bays and deliberately parked decoys keep later worlds honest.',
    categories: ['Puzzle', 'Logic', 'Strategy', 'Casual'],
    runtime: 'Phaser 3',
    version: '1.0.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/bus-jam-bonanza/play/',
    siteUrl: 'https://jd4rider.github.io/bus-jam-bonanza/',
    repoUrl: repo('bus-jam-bonanza'),
    releasesUrl: `${repo('bus-jam-bonanza')}/releases`,
    downloads: [],
    cover: { from: '#fbbf24', to: '#b45309', emoji: '\u{1F68C}' },
    highlights: [
      '300 Journey levels across ten themed worlds, every one re-solved by the shipped engine',
      'Swept-footprint routing, one-way lanes, traffic gates and limited boarding bays',
      'Strict front-of-queue boarding with colour and symbol coding on every bus and passenger',
      'Solver-backed three-stage hints, undo, redo, restart and par-based star ratings',
      'Journey, Zen, Daily, Expert, Endless and Free Play with offline-first saves',
    ],
    howToPlay: [
      'Tap a bus to dispatch it to a free boarding bay.',
      'Passengers board only a matching-colour bus, and only from the front of the queue.',
      'Fill a bus to capacity and it leaves, freeing the bay for the next dispatch.',
      'Clear every passenger. If the lot jams, undo or restart and try a different order.',
    ],
    levels: '300 levels \u00b7 10 worlds + daily, zen, expert and endless',
    saveKey: 'bus-jam-bonanza-save-v1',
  },
  {
    id: 'gear-garden',
    name: 'Gear Garden',
    tagline: 'Fit the gears. Wake the garden.',
    description:
      'A portrait-first 2.5D clockwork puzzle. Fit brass gears onto wooden axles, then send a motor\u2019s power through them to blooms, windmills, fountains and clockwork birds. Gears only mesh when their tooth counts add up to 24, a compound shaft carries motion to a second layer, belts cross and reverse, clutches must be engaged, and a driven axle can stall or overload. All 1,000 gardens across twenty worlds were constructed from a working mechanism, verified by the same solver the game uses for hints, and re-validated in CI, so no shipped garden can be unsolvable. Exact rational ratios mean a speed requirement is never a matter of rounding.',
    categories: ['Puzzle', 'Logic', 'Brain Training', 'Casual'],
    runtime: 'PixiJS 8',
    version: '1.0.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/gear-garden/play/',
    preferredPlayUrl: 'https://geargarden.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/gear-garden/',
    repoUrl: repo('gear-garden'),
    releasesUrl: `${repo('gear-garden')}/releases`,
    downloads: [],
    cover: { from: '#e3ad55', to: '#2f4633', emoji: '\u2699\uFE0F' },
    highlights: [
      '1,000 gardens across twenty themed worlds, each one solver-verified before shipping',
      'A real transmission simulation: mesh directions, exact ratios, compound shafts, belts, clutches and torque loads',
      'Contradictions are explained \u2014 two drives disagreeing, a braked axle, or a mechanism behind too much load',
      'Tactile 2.5D brass and copper gears with layered shadows and mechanisms that bloom when powered',
      'Solver-backed hints, full undo/redo, portrait touch controls plus a keyboard path, and offline saves',
    ],
    howToPlay: [
      'Tap a gear in the tray, then tap an empty wooden axle to fit it.',
      'Neighbouring gears mesh only when their tooth counts add up to 24. Watch the objective\u2019s direction and speed.',
      'Press RUN to turn the motor. If nothing moves, check the chain, a released clutch or an overloaded drive.',
      'Wake every mechanism in the garden. Undo and restart are always free.',
    ],
    levels: '1,000 gardens \u00b7 20 worlds + daily, zen, endless and free build',
    saveKey: 'gear-garden-save-v1',
  },
  {
    id: 'traffic-tangle',
    name: 'Traffic Tangle',
    tagline: 'Draw the routes. Start the traffic. Get everyone home.',
    description:
      'A miniature toy-city routing puzzle. Give every car a road route to its own coloured pin, set the signals, then press GO and watch all of them drive at once. Nothing is scripted: each level runs a fixed-step traffic simulation with lane occupancy, intersection reservations and real conflict zones, so two cars crossing on the same layer collide unless their timings miss. One thousand Journey levels across twenty worlds are generated from a working plan and re-driven by the shipped simulation before they ship. Bridges and tunnels stack layers, one-way streets, roundabouts, railroad crossings and multi-stop deliveries keep later worlds honest.',
    categories: ['Puzzle', 'Logic', 'Strategy', 'Casual'],
    runtime: 'Phaser 3',
    version: '1.0.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/traffic-tangle/play/',
    siteUrl: 'https://jd4rider.github.io/traffic-tangle/',
    repoUrl: repo('traffic-tangle'),
    releasesUrl: `${repo('traffic-tangle')}/releases`,
    downloads: [],
    cover: { from: '#2f8fbf', to: '#132a3a', emoji: '\u{1F6A6}' },
    highlights: [
      '1,000 Journey levels across twenty themed worlds, each re-driven by the shipped simulation in CI',
      'A deterministic 60 Hz traffic engine with lane occupancy, intersection reservations and deadlock detection',
      'Bridges, tunnels, one-way streets, roundabouts, signals and multi-stop deliveries',
      'Draw routes by dragging or two taps, with solver-backed hints and full undo/redo',
      'Portrait-first touch controls, keyboard shortcuts and offline saves',
    ],
    howToPlay: [
      'Tap a car to select it, then tap its pin to draw a route - or drag along the roads yourself.',
      'Tap a traffic light to shift its phase until the timing works.',
      'Press GO and watch every car drive at once. Redo the routes if two of them meet.',
      'Get every car home without a collision. Undo, reset and hints are always free.',
    ],
    levels: '1,000 levels \u00b7 20 worlds + daily, zen, endless and sandbox',
    saveKey: 'traffic-tangle-save-v1',
  },
  {
    id: 'cannon-clash-3d',
    name: 'Cannon Clash 3D',
    tagline: 'Line up the shot. Break the block line.',
    description:
      'A portrait 3D cannon puzzle built in Unity and rendered straight from the WebGL player. Each level hands you a fixed number of shots, a target and a stack of blocks standing between you and it: pick the angle, pick the power, and fire. Real 3D physics does the rest, so the same shot can topple one tower and bounce uselessly off another. Stars reward finishing cleanly, worlds unlock as you go, and a daily challenge picks a fresh board each day. Nothing to install - the payload streams in behind a progress bar and the whole game runs in the browser.',
    categories: ['Puzzle', 'Arcade', 'Physics', 'Casual'],
    runtime: 'Unity WebGL',
    version: '0.2.0',
    updated: '2026-11-03',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/cannon-clash-3d-web/play/',
    siteUrl: 'https://jd4rider.github.io/cannon-clash-3d-web/',
    repoUrl: repo('cannon-clash-3d-web'),
    releasesUrl: `${repo('cannon-clash-3d-web')}/releases`,
    downloads: [],
    cover: { from: '#7b5bff', to: '#14122b', emoji: '\u{1F4A5}' },
    highlights: [
      'Native Unity WebGL build with real 3D physics, not a 2D stand-in',
      'A campaign of block-breaking levels with a shot budget and star ratings',
      'Daily challenge and world progression tracked in your browser',
      'Play area scaled to fit any screen without stretching the view',
      'Portrait play area that fills a phone screen and letterboxes on desktop',
      'Mouse and touch input, no install and no download',
    ],
    howToPlay: [
      'Open the game and wait for the Unity progress bar - the first load streams about 76 MB',
      'Aim the cannon, then choose the power for the shot',
      'Clear the target without running out of shots',
      'Rotate to landscape and the game stays a centred portrait panel instead of stretching',
    ],
    levels: 'Unity WebGL build \u00b7 campaign worlds + daily challenge',
    saveKey: '',
  },
  {
    id: 'wrecking-yard',
    name: 'Wrecking Yard',
    tagline: 'Straight out of the yard.',
    description:
      'A portrait Unity WebGL build, published straight from the Unity player: a real 3D scene rather than a 2D approximation, a 9:16 play area that scales to fit any screen, and mouse and touch input. Nothing to install - the payload streams in behind a progress bar and the game runs entirely in the browser.',
    categories: ['Arcade'],
    runtime: 'Unity WebGL',
    version: '0.2.0',
    updated: '2026-11-03',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/wrecking-yard-web/play/',
    siteUrl: 'https://jd4rider.github.io/wrecking-yard-web/',
    repoUrl: repo('wrecking-yard-web'),
    releasesUrl: `${repo('wrecking-yard-web')}/releases`,
    downloads: [],
    cover: { from: '#f59e0b', to: '#3f1d0b', emoji: '\u{1F6A7}' },
    highlights: [
      'Native Unity WebGL build - a real 3D scene, not a 2D stand-in',
      'Portrait 9:16 play area, scaled to fit phones, tablets and desktops',
      'Mouse and touch input, no install and no download',
      'Served from GitHub Pages, with the Unity payload decompressed at deploy time',
    ],
    howToPlay: [
      'Open the game and wait for the Unity progress bar - the first load streams about 56 MB',
      'Use the fullscreen button in the footer for the whole 9:16 view',
      'On a phone the game fills the screen automatically',
      'Progress is held by the Unity player in your browser storage',
    ],
    levels: 'Unity WebGL build \u00b7 0.1.0',
    saveKey: '',
  },
  {
    id: 'bridge-buddies',
    name: 'Bridge Buddies',
    tagline: 'Build it. Test it. Get them across.',
    description:
      'A miniature 3D bridge-engineering puzzle, rebuilt in Unity and rendered straight from the WebGL player. Carry a plank, a brace, a cable or a pier out of the tray and a glowing green ghost shows exactly where it will land; let go near a slot and it snaps home with a click. Cables only pull: they are cheap and light, but the solver lets one go slack the moment it would have to push. The bridge is a real structural solve rather than a canned animation: every member carries axial force and bending moment, the deck sags under the wheels and the vehicle rides the sag, and an overloaded member lets go instead of pretending it is fine. Sixteen bridges are laid out on a journey map across four chapters of the ravine, each with its own panel count, truss depth, budget and vehicle. Full-viewport play area that fits any screen - phone portrait or desktop widescreen - with mouse and touch input, no install and no download.',
    categories: ['Physics', 'Puzzle', 'Strategy', 'Casual'],
    runtime: 'Unity WebGL',
    version: '0.2.1',
    updated: '2026-11-07',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/bridge-buddies-web/play/',
    siteUrl: 'https://jd4rider.github.io/bridge-buddies-web/',
    repoUrl: repo('bridge-buddies-web'),
    releasesUrl: `${repo('bridge-buddies-web')}/releases`,
    downloads: [],
    cover: { from: '#8fd0e8', to: '#2f5d3a', emoji: '\u{1F309}' },
    highlights: [
      'Carry a piece and a shining green ghost shows where it will snap into place',
      'Cables are tension-only: cheap, light, and slack the moment they would have to push',
      'A 16-bridge journey map across four chapters, with progress and medals saved',
      'A real structural solve: axial force and bending moment on every member',
      'The deck sags under the vehicle, and the vehicle rides the sag',
      'Fills the whole screen at any aspect ratio, phone portrait or desktop',
      'Mouse and touch input, no install and no download',
    ],
    howToPlay: [
      'Open the game and wait for the Unity progress bar - the first load streams about 56 MB',
      'The piece tray opens at the bottom - tap the tab to close or reopen it',
      'Drag a piece out of the tray and let go near a slot to snap it in',
      'Press CROSS and watch the buddy drive the bridge you built',
    ],
    levels: '16 bridges \u00b7 4 chapters \u00b7 journey map progression',
    saveKey: 'bb.journey',
  },
  {
    id: 'brick-blitz',
    name: 'Brick Blitz',
    tagline: 'Smash the wall. Catch the chaos.',
    description:
      'A portrait-first 3D brick-breaker built with Three.js. Ten worlds of fifty levels each, a boss at the end of every world, forty power-ups including the bad ones, and twenty-five brick types that change how you aim: shield plating to burn off, colour locks that ignore ordinary hits, portals that move the ball, gravity wells that bend it, and switches that open every bulkhead on the level. The ball runs on a fixed 120 Hz step with swept collisions, so a hit is a hit on every screen size, and fast balls cannot tunnel through a brick.',
    categories: ['Arcade', 'Casual'],
    runtime: 'Three.js',
    version: '1.0.0',
    updated: '2026-11-02',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/brick-blitz/play/',
    preferredPlayUrl: 'https://brickblitz.littlejoyarcade.site/play/',
    siteUrl: 'https://jd4rider.github.io/brick-blitz/',
    repoUrl: repo('brick-blitz'),
    releasesUrl: `${repo('brick-blitz')}/releases`,
    downloads: [],
    cover: { from: '#4de1ff', to: '#1b0b2e', emoji: '\u{1F9F1}' },
    highlights: [
      '500 levels across ten themed worlds, every one structurally validated in CI before it ships',
      '40 power-ups with deterministic conflict rules: tiny beats mega, speed is capped, the ball swarm is capped',
      '25 brick types with real behaviours, not just different colours \u2014 portals, gravity wells, switches and armoured cores',
      'Ten bosses with three health phases and telegraphed attacks, from the Brick Titan to the Blitz King',
      'Deterministic swept collision physics and portrait-first touch controls with keyboard support',
    ],
    howToPlay: [
      'Drag anywhere in the lower half of the screen to slide the paddle. On desktop use the mouse or arrow keys.',
      'Tap LAUNCH. Where the ball lands on the paddle sets the angle: centre goes almost straight up, edges go wide.',
      'Read the glyphs: shields need fire, colour locks need electricity, bulkheads never break. Catch capsules but avoid the red-ringed ones.',
      'Break the objective, then the boss core. Stars come from score, not from speed.',
    ],
    levels: '500 levels \u00b7 10 worlds + endless, survival, boss rush, daily, zen and 8 challenges',
    saveKey: 'brick-blitz-save-v1',
  },
  {
    id: 'trailblazer-dash',
    name: 'Trailblazer Dash',
    tagline: 'One world. Five hundred trails. Never stop moving.',
    description:
      'A portrait-first 3D endless runner built in Godot 4 and exported to the web. You are a Trailblazer restoring the Wayfinder Network across Avelora: five hundred handcrafted campaign trails over twenty regions, a living world map that lights up as you travel, and an endless trail for when you just want to run. Swipe to change lanes, jump the hurdles, slide under the bars, collect Wayfinder Sparks and light the beacon at the end of every trail.',
    categories: ['Arcade', 'Casual'],
    runtime: 'Godot 4',
    version: '1.0.0',
    updated: '2026-11-03',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/trailblazer-dash/',
    preferredPlayUrl: 'https://trailblazerdash.littlejoyarcade.site/',
    siteUrl: 'https://jd4rider.github.io/trailblazer-dash/',
    repoUrl: repo('trailblazer-dash'),
    releasesUrl: `${repo('trailblazer-dash')}/releases`,
    downloads: [],
    cover: { from: '#2ec4a6', to: '#0b1c20', emoji: '\u{1F3C3}' },
    highlights: [
      '500 campaign trails across 20 regions of Avelora, every layout validated headless before it ships',
      'A living journey map: cleared trails light the route and reveal the next region',
      'Blender-authored runner, props and landmarks, with real 3D parallax scenery',
      'Sparks, relics, power-up crates and a three-star objective on every trail',
      'Portrait-first swipe controls plus keyboard, built with the Little Joy Arcade account bridge',
    ],
    howToPlay: [
      'Swipe left or right to change lane, up to jump, down to slide. Arrow keys and WASD work on desktop.',
      'Tap START RUNNING, then keep moving. A stumble costs your speed and one heart, not the run.',
      'Collect sparks to meet the objective and finish under the beacon to light the next trail.',
      'Star two and three need the objective met, not just the finish line.',
    ],
    levels: '500 levels \u00b7 20 regions + endless and daily',
    saveKey: 'trailblazer-dash-save-v1',
  },
  {
    id: 'breakout-royale',
    name: 'Breakout Royale 3D',
    tagline: 'Twenty worlds. One thousand walls. Break them all.',
    description:
      'A portrait-first 3D brick-breaker built in Godot 4 and exported to the web. Breakout Royale 3D turns the classic paddle into a neon arena: 1,000 levels across 20 themed worlds, 20 multi-phase bosses, 40 power-ups with real behaviours, and seven ways to play. The ball runs on a fixed 120 Hz step with swept collisions, so a hit is a hit on every screen and a fast ball cannot tunnel through a brick. Every level is generated from a seed and validated headless before it ships, and your progress syncs through the Little Joy Arcade account.',
    categories: ['Arcade', 'Casual'],
    runtime: 'Godot 4',
    version: '1.0.0',
    updated: '2026-11-07',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/breakout-royale/',
    siteUrl: 'https://jd4rider.github.io/breakout-royale/',
    repoUrl: repo('breakout-royale'),
    releasesUrl: `${repo('breakout-royale')}/releases`,
    downloads: [],
    cover: { from: '#ff3fd8', to: '#1c0b33', emoji: '\u{1F9F1}' },
    highlights: [
      '1,000 campaign levels over 20 worlds, each board generated from a seed and validated in CI',
      '20 bosses with three phases each, from Tidebreaker to the Royale Sovereign',
      '40 power-ups that change the rally: multiball, fire, chain lightning, drones, laser paddles, risky pickups and more',
      'Locked portrait presentation on every screen, with drag-anywhere touch controls plus mouse and keyboard',
      'Fixed 120 Hz deterministic physics with swept collisions, so fast balls never tunnel',
      'Blender-authored paddle, bricks, capsules and boss core with per-world palettes',
      'Little Joy Arcade account, cloud saves and trophies, with a local save that always works offline',
      'Endless, Survival, Boss Rush, Daily Challenge, Zen Patrol and Arcade Classic modes',
    ],
    howToPlay: [
      'Drag anywhere on the screen to slide the paddle. Mouse movement and the arrow keys work on desktop.',
      'Tap or press Space to launch. Where the ball lands on the paddle sets the angle: centre goes steep, edges go wide.',
      'Catch falling capsules for power-ups. The red-ringed ones are risky: they change the rally against you.',
      'Break every brick to clear a board, or take down the boss core on boss levels.',
      'Earn stars for score: par gives two stars, 145% of par gives three.',
    ],
    levels: '1,000 levels \u00b7 20 worlds \u00b7 20 bosses + endless, survival, boss rush, daily, zen and arcade',
    saveKey: 'breakout-royale-save-v1',
  },
  {
    id: 'wonderguard-3d',
    name: 'Wonderguard 3D',
    tagline: 'Build the toybox wall. Hold the line.',
    description:
      'A portrait-first 3D toybox tower defense built in Godot 4 and exported to the web. A miniature fantasy kingdom sits on a polished table and wind-up armies march down its winding road toward your castle. Wonderguard 3D has 1,000 campaign levels across 20 kingdoms, 26 tower families with three tiers and two genuinely different ultimate evolutions each, 48 enemy archetypes and 20 three-phase bosses. Every board is generated from a seed and validated headless before it ships, and combat runs on a fixed 60 Hz step so targeting, damage and status effects resolve the same on every device. Your stars, crowns and trophies sync through the Little Joy Arcade account.',
    categories: ['Strategy', 'Arcade'],
    runtime: 'Godot 4',
    version: '1.0.0',
    updated: '2026-11-07',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/wonderguard-3d/',
    siteUrl: 'https://jd4rider.github.io/wonderguard-3d/',
    repoUrl: repo('wonderguard-3d'),
    releasesUrl: `${repo('wonderguard-3d')}/releases`,
    downloads: [],
    cover: { from: '#7fe4c8', to: '#0b1220', emoji: '\u{1F3F0}' },
    highlights: [
      '1,000 campaign levels over 20 kingdoms, each board generated from a seed and validated headless in CI',
      '26 tower families in six categories, with three tiers and two genuinely different ultimate evolutions each',
      '48 enemy archetypes: healers, summoners, splitters, shielded carriers, phasing constructs and flyers',
      '20 bosses with three escalating phases, from the Mosswood Giant to the Infinity Sovereign',
      'A living 3D journey map that lights the road as the expedition advances',
      'Fixed 60 Hz simulation with pooled projectiles, so targeting and damage are deterministic',
      'Blender-authored modular toy kit: bases, turrets, castles, props and twelve enemy bodies',
      'Seven ways to play: campaign, endless siege, survival, boss rush, daily defense, sandbox and fortress',
      'Little Joy Arcade account, cloud saves and 100 trophies, with a local save that always works offline',
      'Portrait-locked presentation with large touch targets and mouse/keyboard support',
    ],
    howToPlay: [
      'Tap a tower card at the bottom, then tap a glowing socket beside the road to build it.',
      'Tap any built tower to upgrade it, choose an ultimate path, change its targeting or sell it.',
      'Wave 1 starts on its own; call later waves early for bonus gold, but only when your wall is ready.',
      'Enemies that reach the castle cost lives. Clear every wave to earn stars: take no damage for three.',
      'Every tenth level is a boss. Phase changes make it faster and better armoured, so plan for them.',
    ],
    levels: '1,000 levels \u00b7 20 kingdoms \u00b7 26 towers \u00b7 48 enemies \u00b7 20 bosses + six extra modes',
    saveKey: 'wonderguard-3d-save-v1',
  },
  {
    id: 'purrfect-territory-3d',
    name: 'Purrfect Territory 3D',
    tagline: 'One cat per row, column and territory.',
    description:
      'A cosy 3D cat territory logic puzzle built in Godot 4 and exported to the web. A wooden tray of bevelled tiles sits on a lamplit table, each colour a territory, and every square you tap places a real Blender-modelled cat. Purrfect Territory 3D has 995 campaign puzzles across ten chapters, from Sunbeam Steps to Nine Lives Summit, plus a daily purr and endless practice. Campaign boards are rated by a human-style deduction solver instead of by board size, so a small board can be genuinely tricky and a big one can be a gentle unwind. Hints name the rule they used. Your stars, streak and trophies sync through the Little Joy Arcade account, and the game keeps playing offline.',
    categories: ['Puzzle', 'Logic', 'Relaxing'],
    runtime: 'Godot 4',
    version: '1.1.4',
    updated: '2026-12-25',
    status: 'live',
    featured: true,
    playUrl: 'https://littlejoyarcade.site/games/purrfect-territory-3d/',
    siteUrl: 'https://littlejoyarcade.site/games/purrfect-territory-3d/',
    repoUrl: repo('purrfect-territory-3d'),
    releasesUrl: `${repo('purrfect-territory-3d')}/releases`,
    downloads: [],
    cover: { from: '#f2cf6b', to: '#241830', emoji: '\u{1F408}' },
    highlights: [
      '995 campaign puzzles over ten chapters',
      'Difficulty rated by a human-style deduction solver — singles, territory-line logic and look-ahead depth — not by board size',
      'A real 3D tray: Blender-authored bevelled tiles, a walnut board and an animated cat with a gentle idle bob',
      'Paw-note mode, undo/redo, restart and hints that explain the exact rule they used',
      'A daily purr and endless practice boards generated and validated on the device',
      'Anti-predictability gate: canonical symmetry checks, arrangement distance and territory-shape similarity on every level',
      '36 trophies, chapter progress, stars for clean solves and a two-minute tutorial',
      'Optional placement and victory particles, plus reduced motion and high-contrast territories',
      'Territory numbers for colour-blind play and optional mistake scatter',
      'Little Joy Arcade account, cloud saves and streaks, with a local save that always works offline',
      'Portrait-locked presentation with large touch targets, plus mouse and keyboard support',
    ],
    howToPlay: [
      'Tap a square to place that row\u2019s cat. Tap the same square again to take it back.',
      'Every row, every column and every coloured territory holds exactly one cat.',
      'No two cats may touch, not even corner to corner.',
      'Tap Paw note to cross out squares you have ruled out, then Undo if you change your mind.',
      'Hint explains the next forced cat and which rule proves it. Solve with no hints and no wrong guesses for three stars.',
    ],
    levels: '995 puzzles \u00b7 10 chapters \u00b7 4x4 to 10x10 + daily and endless practice',
    saveKey: 'purrfect-territory-3d-save-v1',
  },
  {
    id: 'gemstorm-3d',
    name: 'Gemstorm 3D: Crystal Cascade',
    tagline: 'Match crystals in a jewelled 3D gemfield.',
    description:
      'A 3D match-three built in Unity and rendered straight from the WebGL player: real faceted gems, real light, and a board that reframes itself to any screen. Ten hand-tuned levels across five worlds ask for four different things \u2014 reach a score, collect a colour, collect a set number of gems, or melt every frosted cell on the board \u2014 so the same swap can be the right move or the wrong one depending on what the level wants. Matching four forges a line gem that clears its row, five forges a Spectrum that takes a whole colour off the board, and combining two specials compounds them into one named blast. The rules run on a deterministic integer engine separate from the animation, so a cascade always resolves the same way twice. Sign in with a Little Joy Arcade account and campaign progress follows you between devices; play without one and everything still saves in the browser.',
    categories: ['Puzzle', 'Casual', 'Strategy'],
    runtime: 'Unity WebGL',
    version: '0.2.0',
    updated: '2026-11-09',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/gemstorm-3d-web/play/',
    siteUrl: 'https://jd4rider.github.io/gemstorm-3d-web/',
    repoUrl: repo('gemstorm-3d-web'),
        releasesUrl: `${repo('gemstorm-3d-web')}/releases`,
    downloads: [],
    cover: { from: '#1b2a4a', to: '#5b2a6e', emoji: '\u{1F48E}' },
    highlights: [
      'Native Unity WebGL build with real 3D gems, not a 2D stand-in',
      'A deterministic rules engine: the same board always resolves the same way',
      'Four goal types across ten levels \u2014 score, collect a colour, collect gems, melt frost',
      'Line gems, Spectrum gems and special-on-special combinations that announce themselves',
      'Board reframes itself to any screen, portrait or landscape',
      'Swipe-to-swap, shattering crystals, screen shake, music and ambience',
      'Campaign progress syncs to your Little Joy Arcade account, and plays offline without one',
    ],
    howToPlay: [
      'Open the game and wait for the Unity progress bar \u2014 the first load streams about 62 MB',
      'Swipe a gem towards its neighbour to swap them \u2014 or tap one gem, then tap a neighbour. A swap that matches nothing is refused and costs no move',
      'Match three or more of a colour to clear them. Match four for a line gem, five for a Spectrum',
      'Watch the goal line under the level name: it says what this level actually wants',
      'Clear the goals before the moves counter in the top right runs out',
    ],
    levels: '10 hand-tuned levels across 5 worlds (7x7 to 9x9 boards)',
    saveKey: 'lja:gemstorm-3d:unity-save',
  },

  {
    id: 'doodle-rescue-3d',
    name: 'Doodle Rescue 3D',
    tagline: 'Sketch it. Build it. Save the puppy.',
    description:
      'A 3D physics drawing adventure built in Godot 4 and rendered straight in the browser. Drag a finger across the diorama and the glowing pencil leaves a real 3D beam with real collision: fill Biscuit’s round kennel doorway with a doodle plug, a deck for him to cross a ravine, a wall to turn a rolling boulder, or a ramp that drops a toy ball into a basket. The puppy reacts to everything \u2014 ears back when the bees get close, a little spin when he is safe \u2014 and the result comes from the simulation that actually ran, not a scripted answer. In Bee Defence the plug is structural: a doodle that does not catch the wooden frame on both sides gets shoved in by the swarm. Four toy worlds hold 20 hand-built levels, each with a stored solution that the shipping physics re-runs before release. A measured pen budget on every level, three stars for an efficient rescue, a journey map, cosmetic pens unlocked with stars, and progress that saves locally and syncs to a Little Joy Arcade account.',
    categories: ['Physics', 'Puzzle', 'Casual', 'Arcade'],
    runtime: 'Godot 4',
    version: '0.2.0',
    updated: '2026-11-09',
    status: 'live',
    featured: true,
    playUrl: 'https://jd4rider.github.io/doodle-rescue-3d/',
    siteUrl: 'https://jd4rider.github.io/doodle-rescue-3d/',
    repoUrl: repo('doodle-rescue-3d'),
    releasesUrl: `${repo('doodle-rescue-3d')}/releases`,
    downloads: [],
    cover: { from: '#8fd7ff', to: '#2f5d3a', emoji: '\u{270F}\u{FE0F}' },
    highlights: [
      'Genuine 3D drawing: every stroke becomes a rounded 3D beam with real collision, not a flat line',
      'Bee Defence is structural: fill the round kennel doorway, catch the frame on both sides, or the swarm shoves the doodle in',
      'Four play styles \u2014 Bee Defence, Bridge Build, Danger Dodge and Contraptions \u2014 sharing one pencil',
      'Biscuit the puppy: oversized eyes, floppy ears, blinking, breathing, nervous trembles and a victory spin',
      '20 hand-built levels across four toy worlds, each replayed by the shipping physics before release',
      'Three stars for an efficient rescue: the result card shows exactly how much pen you used',
      'Bridge decks sag under Biscuit\u2019s weight, and the walker meets the same collision the beams use',
      'Cosmetic pen tin unlocked with stars \u2014 a different colour, never different physics',
      'Stars, trophies and journey progress save locally and sync through a Little Joy Arcade account',
      'Portrait-first with a full-bleed 3D diorama that also adapts to desktop windows',
      'Reduced-motion and low-quality options for older phones',
    ],
    howToPlay: [
      'Drag on the scene with a mouse or finger. A glowing pencil line previews the beam.',
      'Bee levels: scribble across the round doorway. The doodle fills the hole; if it does not catch the wooden frame, the bees shove it in.',
      'Let go to build it: the stroke becomes a real 3D structure with real collision.',
      'Press Play. Bees attack, Biscuit crosses, boulders roll, or the ball starts moving.',
      'Keep Biscuit safe for the whole timer, or get him to the flag. Retry as often as you like.',
      'Use less pen for more stars. The bar shows the 3\u2605 threshold before you press Play.',
    ],
    levels: '20 levels \u00b7 4 worlds \u00b7 4 play styles',
    saveKey: 'doodle-rescue-3d-save-v1',
  },
  {
    id: 'orb-sort-3d',
    name: 'Orb Sort 3D',
    tagline: 'Pour the marbles. Seal the tube. Sort it clean.',
    description:
      'A real 3D marble-sorting puzzle rendered by the Unity WebGL player. Glass tubes hold stacks of glossy marbles: pour one tube into another and every matching marble on top leaves together in a single run, so the pour you get is the rule you were shown rather than one ball at a time. The marbles actually fly — they leave the tipped lip, collide in mid-air and settle into the receiving tube under physics. Finish a tube and a stopper caps it, locking it for the rest of the level. All 300 levels are stored boards an exhaustive search has already solved, so each one ships with a verified solution rather than a guess.',
    categories: ['Puzzle', 'Logic', 'Casual'],
    runtime: 'Unity WebGL',
    version: '0.2.0',
    updated: '2026-11-10',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/orb-sort-3d-web/play/',
    siteUrl: 'https://jd4rider.github.io/orb-sort-3d-web/',
    repoUrl: repo('orb-sort-3d-web'),
    releasesUrl: `${repo('orb-sort-3d-web')}/releases`,
    downloads: [],
    cover: { from: '#7c5cff', to: '#0b1020', emoji: '🔮' },
    highlights: [
      'Native Unity WebGL build with real 3D glass tubes and glossy marbles',
      'Run pours: every matching marble on top leaves in one pour, not one at a time',
      'Marbles leave the tube under physics and collide before they settle',
      'Completed tubes are capped and sealed, so a finished tube stays finished',
      '300 levels, each one solved exhaustively before it was published',
      '12 themed worlds, a portrait play area that letterboxes on desktop',
    ],
    howToPlay: [
      'Wait behind the Unity progress bar while the payload streams in - the first load is about 58 MB',
      'Tap a tube to pick it up, then tap another to pour into it.',
      'A pour moves the whole matching run from the top of the source tube, so plan around the colour you expose.',
      'Finish a tube and it gets capped - three sealed tubes clears level 1.',
      'There is no timer in the main mode: the board waits for you.',
    ],
    levels: '300 levels across 12 worlds',
    saveKey: '',
  },
  {
    id: 'orb-blast-3d',
    name: 'Orb Blast 3D',
    tagline: 'Aim. Match. Blast. Unleash the cascade!',
    description:
      'A portrait-first 3D bubble shooter rendered by the Unity WebGL player. The puzzle runs on a deterministic hex grid rather than on rigidbody physics: the same analytic solver that places a fired orb also draws the aim guide, so the dotted line and the shot that follows are one plan instead of two approximations. Shots bounce off the side rails, three or more connected orbs of a colour burst into particles, and anything left hanging from the ceiling detaches and cascades down the board. Fifteen hand-authored levels in Crystal Gardens, each with a shot budget and three-star thresholds, played under a fixed 3D camera that frames the whole board on a phone. A procedurally built title screen opens on the live stage, and its level panel lists every stage you have unlocked. Nothing to install.',
    categories: ['Puzzle', 'Arcade', 'Casual'],
    runtime: 'Unity WebGL',
    version: '0.2.0',
    updated: '2026-11-11',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/orb-blast-3d-web/play/',
    siteUrl: 'https://jd4rider.github.io/orb-blast-3d-web/',
    repoUrl: repo('orb-blast-3d-web'),
    releasesUrl: `${repo('orb-blast-3d-web')}/releases`,
    downloads: [],
    cover: { from: '#38bdf8', to: '#090b1b', emoji: '🎯' },
    highlights: [
      'Native Unity WebGL build: a real 3D board, lit spheres and a layered backdrop',
      'One solver drives both the aim guide and the shot, so the preview never lies',
      'Bounce shots off the side rails - the guide draws every wall the orb will touch',
      'Matches burst into particles, then anything left hanging loses its grip and falls',
      'Keyboard, mouse and touch: drag to aim and release to fire, or steer with A/D and space',
      '15 hand-authored levels with shot limits and three-star thresholds',
    ],
    howToPlay: [
      'Wait behind the Unity progress bar while the payload streams in',
      'Drag anywhere on the board to aim, then release to fire',
      'On a keyboard, A/D or the arrow keys steer the launcher and space fires',
      'The guide shows the whole path including rail bounces, and the orb stops where the line ends',
      'Match three or more orbs of one colour to burst them, then watch for anything left floating',
      'Clear the board before the shot limit runs out; S or Tab swaps the loaded orb and R restarts',
    ],
    levels: '15 hand-authored levels',
    saveKey: '',
  },
  {
    id: 'strike-circus-3d',
    name: 'Strike Circus 3D',
    tagline: 'Ten pins. Three dimensions. One neon alley.',
    description:
      'A portrait 3D ten-pin bowling arcade game rendered straight from the Unity WebGL player. Drag to slide the ball, pull back to set the power and angle, and release to throw; real physics and a calibrated hook model do the rest. The four-stop neon tour starts on a warm lane and ends slick and fast, each stop asking for a bigger score from a fixed shot budget. Stars reward every stop, best scores and unlocks are saved in the browser, and everything is playable with mouse or touch. Nothing to install - the payload streams in behind a progress bar and the whole game runs in the browser.',
    categories: ['Arcade', 'Physics', 'Casual'],
    runtime: 'Unity WebGL',
    version: '0.1.0',
    updated: '2026-11-11',
    status: 'live',
    playUrl: 'https://jd4rider.github.io/strike-circus-3d-web/play/',
    siteUrl: 'https://jd4rider.github.io/strike-circus-3d-web/',
    repoUrl: repo('strike-circus-3d-web'),
    releasesUrl: `${repo('strike-circus-3d-web')}/releases`,
    downloads: [],
    cover: { from: '#ff4fc4', to: '#0b0618', emoji: '\u{1F3B3}' },
    highlights: [
      'Native Unity WebGL ten-pin bowling with real rigidbody pins',
      'Drag, pull back and release: one-thumb aiming, power and spin',
      'Four neon tour stops with lane grip, hook and shot budgets that escalate',
      'Three-star scoring per stop, with best scores and unlocks saved locally',
      'Portrait 9:16 play area that fits phones and letterboxes cleanly on desktop',
      'Mouse and touch input, no install and no download',
    ],
    howToPlay: [
      'Open the game and wait for the Unity progress bar - the first load streams the build',
      'Drag anywhere on the lane to line the ball up, then pull back for power and release to throw',
      'Use SPIN left and right to curve the ball into the pocket, or STRAIGHT for a safe line',
      'Clear the target score before the shots run out to earn stars and unlock the next stop',
    ],
    levels: '4 tour stops \u00b7 4-6 shots each \u00b7 3 stars per stop',
    saveKey: '',
  },
]

// Versions, dates and download links are generated from each repository's
// latest GitHub release by scripts/sync-releases.mjs. Descriptions, categories
// and copy above stay hand-written.
interface ReleaseInfo {
  version: string
  updated: string
  downloads: DownloadLink[]
}

const RELEASES = releaseData as Record<string, ReleaseInfo | undefined>

for (const game of GAMES) {
  const release = RELEASES[game.id]
  if (!release) continue
  game.version = release.version
  game.updated = release.updated
  game.downloads = release.downloads
}

export const CATEGORIES: Category[] = [
  'Puzzle',
  'Relaxing',
  'Logic',
  'Strategy',
  'Arcade',
  'Physics',
  'Brain Training',
  'Casual',
]

export const gamesById = new Map(GAMES.map((game) => [game.id, game]))

export const featuredGames = GAMES.filter((game) => game.featured)

/**
 * Swap the catalogue in place with rows loaded from the database. Called once
 * before the app renders, so every page (including derived lists) sees the same
 * data without each component needing its own fetch.
 */
export function replaceCatalog(next: Game[]): void {
  if (next.length === 0) return
  GAMES.splice(0, GAMES.length, ...next)
  gamesById.clear()
  for (const game of GAMES) gamesById.set(game.id, game)
  featuredGames.splice(0, featuredGames.length, ...GAMES.filter((game) => game.featured))
}

export function relatedGames(game: Game, count = 3): Game[] {
  return GAMES.filter((other) => other.id !== game.id)
    .sort((a, b) => {
      const overlap = (g: Game) => g.categories.filter((c) => game.categories.includes(c)).length
      return overlap(b) - overlap(a)
    })
    .slice(0, count)
}
