/**
 * Propose NEW drills for the departments the library is thin in. Writes nothing.
 *
 *   node scripts/propose-drills.mjs                      # all thin departments
 *   node scripts/propose-drills.mjs basketball_iq        # one
 *
 * NOT the same job as `resource-videos.mjs`, which asks "is there a better video for a drill we
 * already have". This asks "is there a drill here we do NOT have", so the query is a concept rather
 * than a catalog name. Both share one scorer, `scripts/lib/video-score.mjs`: two copies would agree
 * until the day one was tuned, and what they decide is which clip a nine-year-old is shown.
 *
 * WHY THESE DEPARTMENTS, measured 2026-12-04 rather than guessed. All 73 skills in the graph
 * already have at least one drill, so there is no vocabulary gap; the gap is DEPTH, and a program
 * is 12 distinct sessions of 3 drills:
 *
 *   handles 73   shooting 45   finishing 29   defense 28   footwork 21   athleticism 128
 *   passing 8    rebounding 7  basketball_iq 6   <- these three
 *
 * `basketball_iq` is first because it has six drills and NO program, and it is one of only six
 * things the Legends evaluation rubric scores - a coach asking a child to work on their IQ had
 * nothing to send them. `passing` is eight drills of which FIVE are against a wall. `rebounding`
 * is seven, all solo.
 *
 * TWO THINGS IT REFUSES, both learned the hard way:
 *  - a video already in the catalog, BY ID. A proposal that re-proposes film we have reads as a
 *    new drill and is a second row pointing at one clip (migration 227 in the Legends repo found
 *    two of those by hand, after every automated check passed).
 *  - another sport. "2v2" and "closeout" are said in hockey and netball too, and a hockey clip
 *    outranked a basketball one once in the Legends sweep.
 *
 * A HAND-READ IS NOT OPTIONAL. The scorer ranks; it cannot tell a step-back from a bump-and-go.
 * Read every proposal before anything is written, and expect to reject a third of them.
 */
import { ALL_EXERCISES } from "../src/data/trainingCatalog.js";
import { scoreCandidate, parseISO, toks, fmt } from "./lib/video-score.mjs";

if (!process.env.YOUTUBE_API_KEY) { try { process.loadEnvFile(".env.local"); } catch {} }
const KEYS = [process.env.YOUTUBE_API_KEY, process.env.YOUTUBE_API_KEY_2].filter(Boolean);
if (!KEYS.length) { console.error("YOUTUBE_API_KEY required (.env.local)."); process.exit(1); }
let ki = 0; const dead = new Set();
let searches = 0;
async function yt(path, params) {
  if (path === "search") searches++;
  for (let n = 0; n < KEYS.length; n++) {
    if (dead.has(ki)) { ki = (ki + 1) % KEYS.length; continue; }
    const d = await (await fetch(`https://www.googleapis.com/youtube/v3/${path}?` + new URLSearchParams({ ...params, key: KEYS[ki] }))).json();
    if (!d.error) return d;
    if (/quota|dailyLimit|rateLimit/i.test(JSON.stringify(d.error))) { dead.add(ki); ki = (ki + 1) % KEYS.length; continue; }
    throw new Error(d.error.message);
  }
  throw Object.assign(new Error("all keys out of quota"), { quota: true });
}

/**
 * The concepts to look for, by department. Each is a drill a youth coach would recognise and that
 * the catalog does not already hold - checked against the existing names before writing this list,
 * which is why there is no "tip drill" under rebounding or "help side" under IQ.
 */
const WANT = {
  basketball_iq: [
    ["ball screen read", "reading the ball screen drill youth basketball"],
    ["two on one decision", "2 on 1 decision making drill basketball youth"],
    ["three on two decision", "3 on 2 fast break decision drill basketball"],
    ["read the help defender", "reading the help defender drive drill basketball"],
    ["backdoor cut read", "backdoor cut read defender drill basketball youth"],
    ["beat the trap", "passing out of a trap double team drill basketball"],
    ["post entry read", "post entry pass read drill basketball"],
  ],
  passing: [
    ["pass on the move", "passing on the move drill basketball youth"],
    ["transition pass ahead", "pass ahead in transition drill basketball"],
    ["overhead outlet pass", "overhead pass outlet drill basketball youth"],
    ["wrap around pass", "wrap around pass drill basketball"],
    ["two ball partner passing", "two ball partner passing drill basketball youth"],
    ["lob pass to the rim", "lob pass drill basketball youth"],
  ],
  rebounding: [
    ["chin the rebound", "chin the ball rebounding drill basketball youth"],
    ["hit and get box out", "hit and get rebounding drill basketball"],
    ["weak side rebound position", "weak side rebounding position drill basketball"],
    ["rebound and go", "rebound and go coast to coast drill basketball"],
    ["two player rebound battle", "1 on 1 rebounding battle drill basketball youth"],
  ],
};

/* Every video the catalog already uses, so a proposal cannot be film we have under a new name. */
const HAVE = new Map();
for (const [id, e] of Object.entries(ALL_EXERCISES)) if (e.videoId) {
  if (!HAVE.has(e.videoId)) HAVE.set(e.videoId, []);
  HAVE.get(e.videoId).push(id);
}

const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const depts = only.length ? only.filter((d) => WANT[d]) : Object.keys(WANT);
if (!depts.length) { console.error(`Unknown department. One of: ${Object.keys(WANT).join(", ")}`); process.exit(1); }

console.log(`propose-drills: ${depts.length} department(s), ${depts.reduce((n, d) => n + WANT[d].length, 0)} concepts.`);
console.log(`catalog already uses ${HAVE.size} distinct videos; any of them is refused.\n`);

let proposed = 0, dupes = 0, repeats = 0;
/**
 * WITHIN this run, too, and the hand-read is what found it: Cramer's "Youth Basketball Passing and
 * Screening Drill" won BOTH "ball screen read" and "pass on the move", which would be two drill
 * rows pointing at one clip - the duplicate the catalog check already refuses, arriving one step
 * earlier. The first concept to claim a video keeps it; a later one is told which took it.
 */
const claimed = new Map();
outer: for (const dept of depts) {
  console.log(`\n${"=".repeat(78)}\n${dept.toUpperCase()}  (catalog has ${Object.values(ALL_EXERCISES).filter((e) => e._cat === dept).length})\n${"=".repeat(78)}`);
  for (const [concept, q] of WANT[dept]) {
    let search;
    try { search = await yt("search", { part: "snippet", type: "video", maxResults: "15", videoDuration: "short", q }); }
    catch (e) { console.log(e.quota ? "\n! search quota exhausted on every key - stopping." : `\n! ${e.message}`); break outer; }
    const ids = (search.items || []).map((it) => it.id.videoId).filter(Boolean);
    if (!ids.length) { console.log(`\n■ ${concept}: no candidates`); continue; }
    const meta = {};
    const vids = await yt("videos", { part: "contentDetails,status,statistics,snippet", id: ids.join(",") });
    for (const it of vids.items || []) meta[it.id] = {
      s: parseISO(it.contentDetails.duration), e: it.status.embeddable,
      views: +it.statistics?.viewCount || 0, likes: +it.statistics?.likeCount || 0,
      ch: it.snippet?.channelId, title: it.snippet?.title, channel: it.snippet?.channelTitle,
    };
    const chIds = [...new Set(Object.values(meta).map((m) => m.ch).filter(Boolean))];
    const subs = {};
    if (chIds.length) {
      const ch = await yt("channels", { part: "statistics", id: chIds.join(",") });
      for (const it of ch.items || []) subs[it.id] = +it.statistics?.subscriberCount || 0;
    }
    const moveT = [...new Set(toks(`${concept} ${q}`))];
    const taken = [];
    const scored = ids.map((vid) => {
      if (HAVE.has(vid)) { dupes++; return null; }
      if (claimed.has(vid)) { repeats++; taken.push([vid, claimed.get(vid)]); return null; }
      /* The floor is raised above resource-videos' 0.34 and the move weight with it: a CONCEPT
         query must first establish the clip is about this drill at all. A shorter, more popular
         video about the wrong drill is still the wrong drill. */
      return scoreCandidate(vid, meta[vid], subs, moveT, { minMove: 0.4, moveWeight: 2.0, rejectOtherSport: true });
    }).filter(Boolean).sort((a, b) => b.score - a.score);

    console.log(`\n■ ${concept}`);
    /**
     * SAY WHEN AN EARLIER CONCEPT TOOK THE BEST CLIP. First-come dedupe keeps a video for whichever
     * concept was searched first, which is not the same as the one it FITS: Cramer's "Youth
     * Basketball Passing and Screening Drill" was claimed by "ball screen read" and is plainly a
     * better passing drill, so "pass on the move" dropped to a weak candidate and got flagged.
     * Assigning each clip to its best-fitting concept is a matching problem and overkill for a
     * tool whose output a person reads anyway - so it is reported, and the reader reassigns.
     */
    for (const [vid, by] of taken) console.log(`     (a candidate here was already claimed by "${by}": youtube.com/watch?v=${vid} - reassign if it fits better here)`);
    if (!scored.length) { console.log("   nothing suitable - the concept may not exist as a short youth clip"); continue; }
    proposed++;
    for (const c of scored.slice(0, 3)) {
      const k = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n));
      console.log(`   ${c === scored[0] ? "➤" : " "} ${String(c.score).padStart(4)}  ${fmt(c.s).padStart(5)}  ${k(c.views).padStart(5)}v ${k(c.subs).padStart(4)}s  move:${c.mv}  ${c.title.slice(0, 48)} (${c.channel})`);
    }
    const w = scored[0];
    claimed.set(w.vid, concept);
    /**
     * FLAG the weak ones rather than hiding them, so the hand-read knows where to look.
     *
     * "rebound and go" is the case: its top three are all game footage - a man playing, not a
     * drill being taught - because the phrase describes a PLAY. Filtering one clip just promoted
     * the next one ("Hart gets a rebound and goes coast-to-coast", 151 views). The honest answer
     * is that the CONCEPT has no youth drill clip, and the way to say that is to report how
     * obscure the best answer is instead of presenting it like the others.
     *
     * 1,000 views or 1,000 subscribers is the floor. Not a rejection: `hit and get rebounding
     * technique` is an exact-name match from a 505-subscriber channel and is probably right.
     */
    const thin = w.views < 1000 || w.subs < 1000;
    const short = w.s < 25;
    if (thin || short) {
      console.log(`     ! LOW CONFIDENCE: ${[thin && "obscure (under 1k views or subs)", short && `only ${w.s}s - too short to teach`].filter(Boolean).join("; ")}`);
    }
    console.log(`        videoId:"${w.vid}", videoChannel:"${w.channel}", videoTitle:"${w.title}"`);
    console.log(`        https://www.youtube.com/watch?v=${w.vid}`);
  }
}
console.log(`\n${"-".repeat(78)}`);
console.log(`${proposed} concept(s) with a candidate. ${dupes} candidate(s) refused as film the catalog already uses,`);
console.log(`${repeats} refused as a video an earlier concept in this run had already claimed.`);
console.log(`${searches} search calls = ~${searches * 100} quota units.`);
console.log("NOTHING WRITTEN. Read every proposal: the scorer ranks, it cannot tell one drill from its cousin.");
