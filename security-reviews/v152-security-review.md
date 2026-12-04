# v152 Security / Safety Review — Level 5 wash-and-hang, own-colour basket, larger flowers

Date: 2026-12-04 · Marker `v152-20261204-laundry5-story-flowers`

## Requests (therapist, 4 December)
A. Add the Level 6 wash-and-hang laundry to Level 5, played the Level 5 way: fist to pick up, open
   hand to put down.
B. Colour baskets: a blue sock already touching the blue basket was still judged as touching the
   red one.
C. Level 5 / 6 flowers: favourite kinds in the middle, orange kinds at the sides, taller and larger
   flowers, a planter that takes less of the screen so the flowers (and the hand) sit higher.

## B — cause and change
Not an image-cropping problem. A garment held between two baskets touches both drop boxes (each box
is the basket × 1.1 wide and × 1.2 high, so neighbouring boxes almost meet). The shared carrier
takes the first box touched, and the list order is always red, blue, yellow, green — so red won.

`laundryZonesOwnBasketFirst()` puts the held garment's own-colour basket first in the list. If the
garment does not touch its own basket, or nothing is held, or the other flow is running, the list
is exactly as before. Box sizes are unchanged. No release that scored before can fail now.

## C — change (patient screens of Level 5 / 6 only)
- Flower size `min(gap × 1.25, 230)` (was `min(gap × 1.04, 180)`); 8-or-6 decision unchanged.
- Order: orange rose, yellow chrysanthemum, red rose, lily, orchid, pink rose, daisy, orange
  chrysanthemum (lily and daisy swapped at the therapist's request after the first review sheet). On a tablet in landscape (six fit) the two end kinds are not shown. The catalogue
  order (`FLOWER_KINDS`) is untouched.
- Planter height 25% → 15% of the screen (14% in portrait), drawn in three slices so the pattern is
  not squashed; palette tray moved up.
- Drop box: from the planter's bottom up to the previous top. The held flower's test radius is
  smaller, and the top edge is extended by the same amount, so the highest accepted hand position
  is not lower. Lift needed from the palette to the drop box, v151 → v152: laptop 101 → 93 px,
  tablet landscape 157 → 102, tablet portrait 171 → 99 (top row) and 350 → 348 (bottom row),
  large screen 188 → 108. A test pins all of these.
- The other layout (old vase, old numbers) is untouched.

## A — change
- New therapist setting (advanced section, Level 5 laundry only): colour baskets (default) or
  wash-and-hang. Not stored; resets to the default on reload like the neighbouring cards.
- Wash-and-hang reuses the Level 6 scene and step list, with the Level 5 grasp carrier: the fist
  picks up, the open hand at the lit target puts down. No dwell-to-place at Level 5.
- Opening the hand elsewhere returns the garment to where it was. No penalty, no cross, no error
  sound, no mistake counted.
- One short instruction at a time; nothing asks the patient to wait or to grip harder.
- Level 6 peg laundry and the Level 3 / 4 raise-the-arm story are unchanged
  (`isLaundryPegStoryGame` untouched). The Level 5 carry code lives outside the scene block, which
  still contains no hand-contact logic.

## Wash-and-hang layout: pick up near the middle, place toward the affected side
- Therapist's follow-up (4 December, evening): the laundry game should encourage shoulder abduction.
  Right affected side: pick up from the middle of the screen (may be slightly left) and move to the
  right. Left affected side: the opposite.
- Applies to the two carried versions only (Level 5 fist version, Level 6 clothes-peg version). The
  Level 3 / 4 lift-your-arm version keeps its layout.
- Right side, as a share of screen width: basket 0.40 → washer 0.86; after washing the washer slides
  to 0.47 and the basket to 0.86; hanging basket 0.36 → pole places 0.45–0.87; the basket slides to
  0.86 while the clothes dry; folding 0.36 → table 0.61; table 0.61 → wardrobe 0.83–0.90.
- Left side: the whole scene is drawn mirrored (text and the 1–7 strip stay upright) and the pick-up
  and put-down points are mirrored to match. Previously these two versions were not mirrored.
- Pole places sit closer together, but the pick-up / put-down radius and the held garment size keep
  the previous width. No threshold, timing or release rule is touched by the layout helpers
  (`laundryCarryView`, `laundryOutwardLayout`, `laundryOutwardApply`, `laundryCarryFlip`,
  `laundryCarryScreenPts`); a test asserts this.
- Portrait tablets are narrow: loading, unloading, collecting and storing still go toward the
  affected side; hanging and folding there are mostly an upward / forward movement.

## Level 5 ready ring: ready by itself
Request (4 December, evening): "immediately make the red circle ready (same logic as level 6)
always ready, even after patient rests for a bit or even when the tracker can't sense the hand" /
"Automatically make the red circle ready".
- Scope: Level 5 games that draw the red ring (cards, mahjong, colour baskets, wash-and-hang,
  flowers), gated by `level5ReadyAlwaysEnabled()`. Dim sum, fridge and Christmas tree on Level 5
  have no ring (`updateGraspLogic`) and are unchanged. Level 6 functions and the other flow are
  unchanged.
- Before: the ring appeared only after the camera had seen an open hand for a moment, started over
  whenever the hand was lost, and after a put-down waited for 0.65 s of continuously open hand. A
  hand that entered already curled, or curled again after a rest, never got the ring.
- Now: the ring is drawn whenever a hand is seen and nothing is held (`level5ReadyRingAlways`). A
  fist resting on an item picks it up without opening first (`level5RestingFistPoll`, Level 6
  times: 0.3 s still, 0.9 s trembling, then the usual 90 ms hold). After a put-down the ring comes
  back after at most 1.2 s (`PUBLIC_LEVEL5_POST_RELEASE_MAX_MS`) even if the hand curls at once;
  the 0.65 s open-hand rule is kept and still ends the interval earlier.
- Guards kept so that easier pick-up does not cause accidental moves: the fist picture must touch
  the item itself (item radius + 30 px, `LEVEL5_RESTING_FIST_REACH`); a quick pass does not pick
  up; an open hand resting on an item never picks up; putting down still needs an opened hand; a
  flower already in the pot needs an opened hand before it can be moved again; resting time is
  never counted while the hand is not seen.
- No ring is drawn while the camera does not see the hand (there is no position to draw it at); it
  returns on the first frame the hand is seen, with no preparation needed.

## Not stricter
- The ready-ring change only adds a second way to pick up. The open-then-fist way, with its wider
  tolerance, works exactly as before.
- Unchanged: 1.58 / 1.62, confidences 0.20 / 0.18 / 0.18, `numHands:2`, `runningMode:"VIDEO"`,
  1000/30 ms work interval, 1600 px canvas limit, `PREP_OPEN_MS`, `GRASP_HOLD_MS`, `DROP_DWELL_MS`,
  `CONTACT_GRACE_MS`, the v151 steady-hand block, chopsticks, peg and grip-exerciser rules.
- Level 5 wash-and-hang needs a real open hand to put down, which the Level 6 version does not. This
  is the requested Level 5 behaviour and applies only when the therapist selects it.

## Safety / privacy
- No new permission, network destination, storage key, image, sound or dependency.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
- Test-only additions (`flowers.state().box`, `laundryPeg.state().story5 / backs`,
  `startGame({laundry5Story})`) live in the test object that is removed from the public build.

## Verification
- `tests/v152-laundry5-story-flowers-baskets.test.mjs` (19 tests). Full results in `progress.md`.

## Not verified
- Ready ring: whether a real resting hand that happens to lie on an item picks it up by accident on
  the ward was not observed. The rest time is about half a second in total.
- Simulated hand positions only. No real camera, no real patient hand, no ward tablet, no
  department computer or TV.
- Whether the lower, shorter planter fixes the sensing problem seen on the ward cannot be confirmed
  here: the palette sits 55 px higher on the laptop screen, but how far a real camera loses a hand
  near the bottom edge was not measured.
- The flower pictures are 100–200 px wide and are now drawn at 193–227 px (up to about 450 px once
  placed), so they look softer than before.
- The game has no pictures named azalea or peony; red rose and pink rose were placed next to the
  middle pair as the nearest match. To be confirmed with the therapist.
- How much shoulder abduction the new layout really asks for depends on where the patient sits and
  how the camera is framed; only screen positions were checked.
- The new settings card has no English wording (same as the neighbouring advanced cards).
