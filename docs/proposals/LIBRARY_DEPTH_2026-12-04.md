# Where the library is thin, and 18 candidates for it

**Nothing here is written to the catalog.** Every drill is content, and content is the founder's.

## There is no vocabulary gap. The gap is DEPTH.

`npm run verify:exercise-skills` says all **73 skills in the graph already have at least one
drill** - zero orphans. So "search YouTube for more" has no gap to aim at until you ask the right
question, which is whether a department has enough drills to BUILD a program. A program is 12
distinct sessions of 3 drills (4 weeks x 3), and every skill program in the catalog uses distinct
sessions with no repeats.

| department | drills | programs | enough for a 4wk x3? |
|---|---|---|---|
| athleticism | 128 | 9 | yes |
| handles | 73 | 6 | yes |
| shooting | 45 | 3 | yes |
| finishing | 29 | 3 | yes |
| defense | 28 | 3 | yes |
| footwork | 21 | 3 | yes |
| **passing** | **8** | 2 | tight, and FIVE of the eight are against a wall |
| **rebounding** | **7** | 2 | tight, all solo |
| **basketball_iq** | **6** | **0** | no |
| partner_games | 7 | 0 | no area mapping at all |

**`basketball_iq` is the one that matters most.** Six drills, no program, and it is one of only six
things the Legends evaluation rubric scores - so a coach asking a child to work on their basketball
IQ had drills and nowhere to send them. Nine drills would support a 3-week x3 program, which is
exactly what `passing-fundamentals` is.

## The search

`scripts/propose-drills.mjs`, sharing `scripts/lib/video-score.mjs` with `resource-videos.mjs` -
one scorer, because two copies agree until the day one is tuned and what they decide is which clip
a nine-year-old is shown. 18 concepts, **1,800 quota units**, nothing written.

It refuses a video the catalog already uses (13 refused), a video an earlier concept in the same
run claimed (4), another sport, highlight and game footage, and anything under a 0.4 move-match.

### A HAND-READ IS NOT OPTIONAL, and here is the ratio

**5 accept, 6 accept-with-a-caveat, 7 reject.** That is the output, not a failure.

#### Accept

| department | drill | video | why |
|---|---|---|---|
| basketball_iq | Post Entry Read | HoopStudy, "How to Throw a Post Entry Pass", 0:50, 284k subs | The strongest of all 18. HoopStudy is FKH's own partner trainer. |
| basketball_iq | Read the Help Defender | CourtWise, "2-on-1 at the Rim: Master Reading the Help Defender & Finishing Through Contact", 1:25 | Names the read and the drill. Doubles as finishing. |
| basketball_iq | Backdoor Cut Read | ShotMechanics, "Master the Backdoor Cut", 2:06, 1.3M subs | Preferred channel, teaches the read rather than the cut. |
| passing | Two-Ball Partner Passing | Cramer Basketball, "Two Ball Partner Passing", 0:45 | Exact name, partner channel. The first non-wall passing drill. |
| passing | Pass on the Move | Cramer Basketball, "Youth Basketball Passing and Screening Drill", 0:31, move 1.0 | A second Cramer option is "Countdown Passing Drill", 157k views. |

#### Accept with a caveat

- **Three on Two Decision** - take the **SECOND** pick, Basketball Coach Allen's "3 on 2 Fast
  Break Cardio Basketball Drill | Youth" (2:15, 159k subs). The scorer ranked Basketball
  Immersion's "Teaching Points of the NBA 2 Side Fast Break" first, which is a coaching clinic
  about an NBA concept and not a youth drill. **The scorer cannot tell those apart.**
- **Beat the Trap** - "Passing out of Double team" (1:52, 53k views on a **64-subscriber**
  channel). A viral clip from nobody. Right content, no authority behind it.
- **Wrap-Around Pass** and **Overhead Outlet Pass** - both Howcast (1:56 / 1:59, 9.4M subs). A
  generic how-to channel, professionally shot. Fine, not inspiring.
- **Lob Pass** - AvcssBasketball, "Lob Pass Examples (Left Side) for Youth Basketball", 0:50.
- **Hit and Get Box-Out** - Drew Torres, "Hit and get rebounding technique", 0:54, exact name
  match, **505 subscribers**. Probably right, and flagged LOW CONFIDENCE for the subscriber count
  rather than for the content.

#### Reject, with the reason

- **Two on One Decision** - every candidate is 6 to 20 seconds. Too short to teach anything.
- **Ball Screen Read** - returns screening MECHANICS, not the read. Its best clip is a better
  passing drill and was reassigned there.
- **Chin the Rebound** - returned a POGO repeat-jump drill. Right channel, wrong drill, and it may
  duplicate `reb-power`.
- **Weak-Side Rebound Position** - a generic "competitive rebounding" clip, not positioning.
- **Rebound and Go** - **the concept, not just the clip.** Every candidate is game footage, because
  the phrase describes a play rather than a drill. Filtering the first one only promoted the next.
- **Two-Player Rebound Battle** - 1k views, 3k subs, 3 minutes.
- **Transition Pass Ahead** - nothing suitable found.

## Two defects the hand-read found in the tool itself

Worth more than the drill list, because they would have kept producing wrong answers.

1. **"game clip" was not in the highlight filter.** Dre Baldwin's "Game Clip - Rebound Coast to
   Coast" ranked FIRST on "rebound and go" with a perfect move match from a preferred channel - a
   man playing, not a drill being taught. The list named the genres ("highlights", "mixtape")
   and not the plain words. `game clip`, `game footage`, `in-game` and `live action` are in it now.
2. **One clip won two concepts.** Cramer's passing/screening drill took both "ball screen read" and
   "pass on the move", which is two drill rows pointing at one video - the duplicate the catalog
   check already refuses, arriving a step earlier. There is a within-run claim now, and because
   first-come is not the same as best-fit, a later concept is TOLD which one took its candidate so
   a person can reassign it. That is how the Cramer clip ended up under passing, where it belongs.

A third, smaller: a proposal whose best pick is under 1,000 views or 1,000 subscribers, or under
25 seconds, is flagged LOW CONFIDENCE, so the hand-read knows where to look. Five of the 18.

## And the two footwork drills with no program

- **`sackmann-footwork` "Footwork Foundation"** - DJ Sackmann on drop-step footwork for attacking
  off the dribble, and the only drill carrying both `jump_stop_skill` and `front_pivot_skill`.
  Natural home: `first-step-explosion` week 1 or 2, where the other foundation footwork already is.
- **`flab-duck-in` "Duck-In & Seal"** - not footwork at all. It is **post play**, and it is a near
  twin of `pm-seal` "Post Seal & Get Position": both are 3x30s holds of deep post position with the
  backside. The difference is real and worth keeping - `pm-seal` is holding the position,
  `flab-duck-in` is TIMING the duck-in while the defender is in help - so they belong in the same
  session rather than merged. It is miscategorised as `footwork_lab`.

## What this unlocks

With three to five of the accepted IQ drills, `basketball_iq` goes from 6 to 9-11 and becomes
programmable: a 3-week x3 program, the shape `passing-fundamentals` already uses. That is a plan
for one of the six things the rubric scores, which today has none.
