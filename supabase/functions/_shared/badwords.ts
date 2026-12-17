// Name filter for roster and golfer names. Catches slurs, sexual terms and strong swearing, including
// common disguises (f.u.c.k, fuuuck, sh1t, @ss). Mild stuff like "damn", "crap", "poop" or "fart" is allowed.
//
// Two kinds of entries:
//  - SUB: blocked anywhere in the name, even inside another word or with the spaces taken out.
//  - WORD: blocked only as a whole word, because it turns up inside ordinary names
//    (Dickens, Hancock, Cassidy, Essex, Titan, Swank, Nazir, Pornchai, Semenya, Montenegro).
// SAFE holds ordinary words and surnames that contain a SUB entry; they are blanked out before the SUB check.
// Real names that are also words (Dick, Gay, Hooker, Cox) are deliberately not blocked on their own,
// and real historical figures are allowed, however controversial (Matthew's call, Dec 16 2026).

const SUB = [
  'fuck', 'fck', 'shit', 'cunt', 'nigger', 'nigga', 'niggr', 'faggot', 'fagot', 'retard', 'whore', 'slut', 'bitch',
  'bastard', 'dildo', 'penis', 'vagina', 'pussy', 'porno', 'kkk', 'molest', 'pedophile',
  'paedophile', 'jizz', 'wanker', 'twat', 'kike', 'tranny', 'wetback', 'beaner', 'cameltoe', 'blowjob', 'handjob', 'rimjob',
  'cumshot', 'titties', 'tittie', 'asshole', 'arsehole', 'dumbass', 'jackass', 'motherf', 'cocksuck', 'clitoris', 'testicle',
  'scrotum', 'orgasm', 'masturbat', 'ejaculat', 'gangbang', 'threesome', 'incest', 'bestiality', 'rapist',
  'cocaine', 'raghead', 'towelhead', 'spastic', 'sandnigg', 'skank', 'hoebag', 'butthole', 'buttplug',
  // racial and ethnic slurs
  'niggu', 'niggah', 'nigguh', 'niqqa', 'niqqer', 'nigar', 'nigur', 'nigra', 'niglet', 'negroid', 'negress', 'jigaboo',
  'jiggaboo', 'jiggabo', 'porchmonkey', 'junglebunny', 'pickaninny', 'mooncricket', 'tarbaby', 'spearchucker', 'zipperhead',
  'chingchong', 'chinaman', 'cameljockey', 'sandnig', 'redskin', 'halfbreed', 'golliwog', 'wigger', 'whitepower', 'siegheil',
  'raghead', 'towelhead', 'beaner', 'wetback', 'kike',
  'queef', 'smegma', 'pornstar', 'bigdick', 'dickhead', 'dicksuck', 'suckdick', 'mydick', 'fellat', 'cunnil', 'sodomi', 'genital', 'nipple', 'boobies', 'stripper', 'killyourself',
];
const WORD = new Set([
  'ass', 'asses', 'arse', 'cum', 'cums', 'tit', 'tits', 'sex', 'sexy', 'dicks', 'cock', 'cocks', 'rape', 'raped',
  'raping', 'fag', 'fags', 'homo', 'coon', 'coons', 'spic', 'spics', 'hoe', 'hoes', 'boob', 'boobs', 'pedo', 'pedos',
  'ballsack', 'dyke', 'lesbo', 'prick', 'tard', 'thot', 'milf', 'dilf', 'piss', 'pissed', 'wtf', 'stfu', 'gtfo', 'bj',
  'nsfw', 'xxx', 'porn', 'nazi', 'nazis', 'wank', 'meth', 'anal', 'anus', 'semen', 'sperm', 'negro', 'negroes', 'chink',
  'chinks', 'gook', 'gooks', 'horny', 'boner', 'kys', 'heroin', 'erection', 'nude', 'nudes', 'naked',
  // racial and ethnic slurs that are only a problem as a whole word
  'nig', 'nigs', 'nigg', 'negro', 'negroes', 'coon', 'coons', 'darkie', 'darky', 'sambo', 'spic', 'spics', 'spick', 'spik',
  'chink', 'chinks', 'gook', 'gooks', 'jap', 'japs', 'paki', 'pakis', 'wog', 'wogs', 'gyppo', 'gypo', 'pikey', 'injun',
  'squaw', 'kaffir', 'kafir', 'coolie', 'coolies', 'wop', 'wops', 'dago', 'dagos', 'kraut', 'krauts', 'hymie', 'yid', 'yids',
  'heeb', 'mulatto', 'gyp',
]);
const SAFE = [
  'scunthorpe', 'cockburn', 'hancock', 'peacock', 'woodcock', 'babcock', 'hitchcock', 'shuttlecock', 'cocktail',
  'shitake', 'shiitake', 'shitara', 'matsushita', 'kinoshita', 'yamashita', 'morishita', 'takeshita', 'kishita',
  'assassin', 'cassidy', 'hassan', 'therapist', 'penistone', 'snigger', 'niger', 'stripling',
  'documentary', 'circumstan', 'twatt', 'cassius',
];

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '+': 't', '8': 'b', '9': 'g', '6': 'g' };
const runs1 = (t: string) => t.replace(/(.)\1+/g, '$1');      // fuuuck -> fuck
const runs2 = (t: string) => t.replace(/(.)\1{2,}/g, '$1$1'); // asssss -> ass

function norm(raw: string): string {
  return String(raw || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[0-9!|@$+]/g, (c) => LEET[c] ?? c);
}

/** True when a name contains a blocked word (checked with and without spaces, repeated letters and disguises). */
export function badName(raw: string): boolean {
  const n = norm(raw);
  // letters typed with gaps ("a s s", "s.e.x.y") are read as one word
  const parts = n.split(/[^a-z]+/).filter(Boolean), words: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].length === 1) { let j = i; let w = ''; while (j < parts.length && parts[j].length === 1) w += parts[j++]; if (w.length > 1) { words.push(w); i = j - 1; continue; } }
    words.push(parts[i]);
  }
  for (const w of words) {
    if (WORD.has(w) || WORD.has(runs1(w)) || WORD.has(runs2(w))) return true;
  }
  let joined = n.replace(/[^a-z]/g, '');
  for (const s of SAFE) joined = joined.split(s).join('_');
  for (const form of [joined, runs1(joined), runs2(joined)]) {
    let t = form;
    for (const s of SAFE) t = t.split(s).join('_');
    if (SUB.some((w) => t.includes(w))) return true;
  }
  return false;
}

export const BAD_NAME_MSG = 'That name isn\u2019t allowed. Please pick something else.';
