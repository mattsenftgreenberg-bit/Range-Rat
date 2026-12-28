cd "$(mktemp -d)"; H="$OLDPWD"; cp "$H"/tools/test-college/*.ts .; rm -rf src; cp -r "$H"/supabase/functions src
python3 - <<'P'
p='src/clock/index.ts';s=open(p).read();i=s.index("Deno.serve(");j=s.index("\n});\n",i)+5
s=s[:i]+s[j:]+"\nexport { missedDrills, dailyIfDue, rivalLesson, rivalTraining, healLocks, ensureWorld, topUpSeason, lockDue, simNext, simRound, finalizeDue, finalize, rollover, dailyRefresh, lockEvent, scheduleSeason, collegeSetup };\n"
open(p,'w').write(s)
p='src/game/index.ts';s=open(p).read();i=s.index("Deno.serve(");j=s.index("\n});\n",i)+5
s=s[:i]+s[j:]+"\nexport { A };\n"
open(p,'w').write(s)
P
cat > deno.json <<'J'
{"imports":{"npm:web-push@3.6.7":"./push.ts","npm:@supabase/supabase-js@2.118.0":"./fake.ts"}}
J
echo 'export default {setVapidDetails(){},sendNotification:async()=>{}};' > push.ts
SUPABASE_URL=x SUPABASE_SERVICE_ROLE_KEY=x deno run -A --no-check --config deno.json ${1:-t.ts}
