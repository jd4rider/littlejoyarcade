#!/usr/bin/env python3
"""Rebuild the appended Nectar Hex Word Hive bank using licensed word-list 4.1.0.
Usage: python tools/generate-nectar-expansion.py /path/to/word-list-4.1.0/package
The existing 512 racks, 14,298 accepted words and curated hint vocabulary are
immutable inputs. No network access or third-party dependency at build/play.
"""
import collections
import hashlib
import itertools
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
GAME = ROOT / 'public/games/nectar-hex'
TOTAL_RACKS = 4096
LEGACY_RACKS = 512
LEGACY_WORDS = 14298

def signature(word):
    return ''.join(sorted(word))

def subsets(rack):
    return {''.join(items) for n in range(3, 8) for items in itertools.combinations(rack, n)}

def rank(rack):
    return hashlib.sha256(('nectar-hive-expansion-v1:' + rack).encode()).hexdigest()

def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    package = pathlib.Path(sys.argv[1])
    if json.loads((package / 'package.json').read_text())['version'] != '4.1.0' or (package / 'license').read_bytes() != (GAME / 'WORD-LIST-LICENSE.txt').read_bytes():
        raise SystemExit('Expected the original MIT word-list 4.1.0 package')
    lex = (GAME / 'lexicon.mjs').read_text()
    old_racks = json.loads(re.search(r'export const RACKS=(.*?);', lex).group(1))[:LEGACY_RACKS]
    old_words = re.search(r'export const WORDS=`(.*?)`\.split', lex, re.S).group(1).split(' ')[:LEGACY_WORDS]
    hints = re.search(r'export const HINT_WORDS=`(.*?)`\.split', lex, re.S).group(1).split(' ')
    assert len(old_racks) == LEGACY_RACKS and len(old_words) == LEGACY_WORDS and len(hints) == 4866
    licensed = {w.upper() for w in (package / 'words.txt').read_text().splitlines() if re.fullmatch('[a-z]{3,7}', w)}
    assert set(old_words) <= licensed and set(hints) <= licensed
    # Existing and new hints are drawn from the original vetted list alone.
    # Accepted answers outside that list are never suggested to the player.
    # Keep the base game's deliberate filtering of known unsuitable words;
    # exclude all additional terms that would change any original rack.
    old_rack_keys = {r for r, _ in old_racks}
    old_subs = set().union(*(subsets(r) for r in old_rack_keys))
    by_sig = collections.defaultdict(list)
    for w in licensed:
        by_sig[signature(w)].append(w)
    hint_counts = collections.Counter(signature(w) for w in hints)
    candidates = []
    for rack in sorted(k for k in by_sig if len(k) == 7 and len(set(k)) >= 4 and k not in old_rack_keys):
        count = sum(hint_counts[s] for s in subsets(rack))
        if count >= 45:
            candidates.append((rack, count))
    candidates.sort(key=lambda p: rank(p[0]))
    chosen = candidates[:TOTAL_RACKS-LEGACY_RACKS]
    assert len(chosen) == TOTAL_RACKS-LEGACY_RACKS
    new_racks = [[r,min(60, n//5*5)] for r,n in chosen]
    new_subs = set().union(*(subsets(r) for r,_ in new_racks))
    # Retain the original dictionary exactly on its full existing subset.
    # New signatures are eligible for normal dictionary words, but never for
    # automatically displayed hints. Use the same conservative family-game
    # exclusions as the initial generated bank.
    excluded = set('ANAL ORGY PUBE PIMP PUSS COCK BONG POON TEAT WOMB OVUM RACY LEWD SHAG BAST BUTT FANNY PRICK SPUNK WILLY LUSTY SEXT SEX SEXY NUDES NUDE NUDEY NAKED POKE POOCH SLUR HEMP HUMP MOFO ARSE ASS ASSHEAD ASSES ASSET GIN BEER WINE VINO ALE OUZO LAGER COKE BOMB AMMO GUN JERK KILL MAIM SLAY SHIV STAB HATE EVIL RAPE RAPED RAPER RAPES GORE GORY POOF WANK VICE DONG HOOKER HOOTER DICK DIKE BITCH TITS TIT PEE POO POOH POOP CRAP DUNG CRUD SNOT PUKE BOOB BOOBS DANG DAMN HELL HAG GIT BERN CHAD DANE DEAN EROS GUAM IVAN IVES JANE JEAN JEW JOEL JOHN KAMI KANE KENT KHAN KIRK LAOS LEVI LOWE LUNA MARS MIKE NERO NOMA NOEL OSLO OTTO PETA PETER RICK ROTH RUTH SAUL SCOT TURK UTAH WYNN YANG YUAN YULE DIPL HINY TOLK PREAL PREALS PETAS RATCH SERA SERE TEER TEERS TERA TERAS FEA FEAS SCAREDY FRIENDED STORER STONER STONERS PANNER PANNERS PANELER PATTEN PATTENS PEARLED REEDED REEDER REEDERS FRIER FRIERS LEAFER LEAFERS SEERER SEERERS PREENERS TEARER DRYER DRYERS SOWER SOWERS STREWER STREWERS BUND MOOF NORE OYER DOPY PONE ROPY PUDS POCK SHAD SIKA SCAD RASE ROOD RUBE TASS TYKE WRIT WOBE ZEDS ZINS ZITS'.split())
    added = sorted({w for s in new_subs-old_subs for w in by_sig[s] if w not in excluded} - set(old_words))
    # Every new rack has at least one full-rack word.
    assert all(any(w not in excluded for w in by_sig[r]) for r,_ in new_racks)
    assert not any(signature(w) in old_subs for w in added)
    racks = old_racks+new_racks
    words = old_words+added
    assert len(racks)==len({r for r,_ in racks})==TOTAL_RACKS
    assert len(words)==len(set(words))
    text = ('// Generated subset of word-list 4.1.0 (MIT); see WORD-LIST-LICENSE.txt.\n'
            '// Familiar hint words are separately selected. Original rack/word ordering is preserved.\n'
            'export const RACKS='+json.dumps(racks,separators=(',',':'))+';\n'
            'export const WORDS=`'+' '.join(words)+'`.split(" ");\n'
            'export const HINT_WORDS=`'+' '.join(hints)+'`.split(" ");\n')
    (GAME/'lexicon.mjs').write_text(text)
    print(f'{len(racks)} racks, {len(added)} additional dictionary entries, {len(hints)} existing familiar hints; min new hint count {min(n for _,n in chosen)}')

if __name__ == '__main__':
    main()
