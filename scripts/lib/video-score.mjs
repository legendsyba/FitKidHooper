/**
 * Ranking a YouTube candidate as a drill video for a kid. ONE scorer, two callers.
 *
 * Extracted verbatim from `resource-videos.mjs` on 2026-12-04 when `propose-drills.mjs` needed the
 * same judgment for a different question - that one asks "is there a video for this drill we have",
 * this one asks "is there a drill here we do not have". Copying it would have been two scorers that
 * agree until the day one is tuned, and the thing they decide is which video a nine-year-old is
 * shown. The weights, the lists and the length curve below are unchanged.
 *
 *   move-match   the title is about THIS move - not a cousin, not a highlight
 *   length-fit   long enough to explain AND show it, short enough to hold a kid. Ideal 30-150s.
 *   prominence   views + subscribers + like-rate. Proven, not obscure.
 */

export const PROMO = ["subscribe", "link in", "my program", "day challenge"];
export const HIGHLIGHT = ["highlights", "mixtape", "mix ", "career", "1 hour", "full game", "best plays",
  "knocking down", "during his", "drops ", "buzzer", "game winner", "vs.", "scrimmage",
  /* "game clip" and "game footage" added 2026-12-04. Dre Baldwin's "Game Clip - Rebound Coast to
     Coast" ranked FIRST on "rebound and go" with a perfect move match from a preferred channel -
     and it is a man playing, not a drill being taught. A clip that says in its own title it is
     game footage is the thing this list exists to refuse, and the list was naming the genres
     ("highlights", "mixtape") rather than the plain words. */
  "game clip", "game footage", "in-game", "live action"];
/* Pure highlight / game-footage channels - their clips are not teaching demos. Exact names for the
   short ones (so "Jr. NBA" is NOT caught), substring for the distinctive multi-word ones. */
export const HILITE_EXACT = ["nba", "wnba", "espn", "fiba", "the nba"];
export const HILITE_SUB = ["house of highlights", "bleacher report", "overtime", "ballislife", "golden state warriors"];
export const GAMING = ["nba 2k", "2k26", "2k25", "2k24", "2k23", "gameplay", "video game", "nba2k", "2k mobile", "mycareer"];
export const AVOID = ["kakabasketball", "no excuse", "billy clapper", "hoop dreams", "clutch & culture", "good drill"];
export const PREFERRED = ["cramer", "championship productions", "hoopstudy", "shotmechanics", "shot mechanics",
  "get handles", "dre baldwin", "pgc", "jr. nba", "jr nba", "pro skills", "ilovebasketball", "by any means", "the film room"];
/* A different SPORT says "2v2" and "block" too, and a hockey clip outranked a basketball one once.
   Only used by the proposer, where the query is a concept rather than a catalog drill's own name. */
export const OTHER_SPORT = ["hockey", "soccer", "football", "lacrosse", "volleyball", "netball", "rugby", "handball"];

export const has = (t, list) => list.some((w) => t.includes(w));
export const parseISO = (iso) => {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || "") || [];
  return +(m[1] || 0) * 3600 + +(m[2] || 0) * 60 + +(m[3] || 0);
};
const L = (x) => Math.log10((x || 0) + 1);
export const toks = (s) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
    .filter((w) => w.length > 2 && !["the", "and", "for", "drill", "basketball", "how", "move", "series", "step"].includes(w));
export const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Ideal 30-150s. A 6-minute breakdown is penalised hard; under 20s cannot teach anything. */
export function lenFit(s) {
  if (s < 20) return 0.35;
  if (s < 30) return 0.65;
  if (s <= 150) return 1;
  if (s <= 210) return 0.75;
  if (s <= 270) return 0.5;
  if (s <= 360) return 0.3;
  return 0.12;
}

/**
 * One candidate's score, or null when it is disqualified outright.
 *
 * `moveT` is the tokenised move/concept. `opts.minMove` is the move-match floor (0.34 in
 * resource-videos; the proposer raises it, because a concept query must first establish that the
 * clip is about that drill AT ALL before anything else is weighed).
 */
export function scoreCandidate(vid, m, subs, moveT, opts = {}) {
  const { minMove = 0.34, moveWeight = 1.2, rejectOtherSport = false } = opts;
  if (!m || m.e === false || m.s > 600) return null;
  const t = (m.title || "").toLowerCase();
  const ch = (m.channel || "").toLowerCase();
  if (has(t, HIGHLIGHT) || has(t, GAMING)) return null;
  if (has(ch, AVOID)) return null;
  if (HILITE_EXACT.includes(ch) || has(ch, HILITE_SUB)) return null;
  if (rejectOtherSport && has(t, OTHER_SPORT)) return null;
  const mv = moveT.filter((w) => t.includes(w)).length / Math.max(1, moveT.length);
  if (mv < minMove) return null;
  const sub = subs[m.ch] || 0;
  const prom = +((L(m.views) + L(sub) + (m.views ? Math.min(0.5, (m.likes / m.views) * 10) : 0)) / 12).toFixed(2);
  const lf = lenFit(m.s);
  const promo = has(t, PROMO) ? -0.2 : 0;
  const pref = has(ch, PREFERRED) ? 0.3 : 0;
  const score = +(mv * moveWeight + lf * 1.0 + prom * 0.8 + pref + promo).toFixed(2);
  return { vid, score, mv: +mv.toFixed(2), lf, s: m.s, views: m.views, subs: sub, prom, pref: !!pref, title: m.title, channel: m.channel };
}
