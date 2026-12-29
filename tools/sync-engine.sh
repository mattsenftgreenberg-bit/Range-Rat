#!/bin/sh
# The golf engine runs in the browser (js/core.js) and on the server (supabase/functions/_shared/engine.js).
# This copies the browser file into a module for the server, so both always play the same golf.
cd "$(dirname "$0")/.."
{ echo "// GENERATED from js/core.js by tools/sync-engine.sh. Edit js/core.js, then re-run the script."; cat js/core.js; echo; echo "export { lieAt, dist, R, mulberry32, gaussR, gauss, hash, clamp, avg, sum, pick, HOLES, PTS, PAYF, SLOTS, UMB, SUB, SUBW, SUBN, KEYS, um, ovr, TOURS, isCol, UP, DOWN, CLASS, WEEKS, calendar, NAMES, CN, CONFS, COLLEGES, confOf, pool, COURSES, MAJOR_AT, makeEvent, beginRound, simHole, endRound, finishEvent, pairsOn, courseOf, holesIn, pairUp, suddenDeath, initState, playHole, setLand, setShaped, afterHole, windOf, rollProspect, starters, ratingFor, winProbs, oddsLabel, FIELD, CUT, CUP_N, CUP3, CUP4, cupPick, cupDraw1, cupDraw2, cupPairs, cupSides, cupPick2, cupSeed, cupRun, cbSides, cbPairs, CB_PTS, cupMatch, cupScore, cupLeg, cupTable, cupPrev, conHoles, conShot, LMS, LMS_N, LMS_CI, LMS_PAY, lmsKnock, LMS_G, lmsGrp, lmsT, lmsEnd, lmsProbs };"; } > supabase/functions/_shared/engine.js
# the country names, for messages the server writes
{ echo '// GENERATED from js/game.js by tools/sync-engine.sh.'; grep -m1 '^const COUNTRIES=' js/game.js | sed 's/^const/export const/'; } > supabase/functions/_shared/countries.js
