# Monarc Home — Instagram Reels Gameplan

Account: @monarchomeimprovement · Market: Vancouver / Clark County, WA (+ Portland metro)
Goal: local homeowner followers → free-inspection requests. Likes are nice. Leads are the point.

## How the daily machine works

1. **~9:40 AM PT every day**, a scheduled session wakes up, clones this repo, reads
   `GAMEPLAN.md`, `content/voice.md`, `content/calendar.md` and `content/log.md`.
2. It takes the next unused topic from the calendar, writes the reel with the `ig-reel`
   skill (3 hooks scored, script timed), and builds an animated 1080x1920 MP4.
3. It commits the MP4 to `videos/YYYY-MM-DD-slug.mp4` and pushes.
4. It sends Logan the video + caption and **waits for "yes"**. Nothing posts without it.
5. On "yes" it posts through Windsor, logs it in `content/log.md`, and pushes the log.
6. **Sundays** it also pulls last week's numbers from Windsor, writes a 5-line scorecard
   at the top of `content/log.md`, and re-orders next week's calendar toward what worked.

Windsor can't delete posts. Deleting happens in the Instagram app.

## When to post (Pacific time)

The studies disagree on the minute, but they agree on the shape: weekday late morning to
early afternoon is strongest, Wednesday and Thursday most of all, and evening is a solid
second window. Our audience is working homeowners 30–65, so:

| Window | Who's scrolling |
| --- | --- |
| **11:00 AM – 1:00 PM** (primary) | lunch break, job-site breaks |
| **6:00 – 8:00 PM** (backup) | couch scroll after dinner |
| Weekends **9:00 – 11:00 AM** | coffee scroll, "should I look at the roof" mood |

Avoid 2–5 PM and after 10 PM. If Logan approves outside a window, post anyway: consistency
beats timing. After 30 posts, Instagram Insights (via Windsor) replaces these guesses.

## The formula for this account

**Funny gets the view. Useful gets the save. Local gets the follow. The offer gets the lead.**
Every reel needs at least two of the four.

### Content pillars (rotate in this order)

1. **Homeowner comedy** (2/week) — relatable pain, PNW weather, roof personified.
   "POV: your roof in month 7 of Vancouver rain." "My roof has a better moss lawn than my yard."
2. **Red flags & myths** (2/week) — "3 red flags in a roofing quote", "Myth: a new roof
   over the old one is fine." Useful + a little spicy. Saves and shares.
3. **What it actually costs / what you're paying for** (1/week) — box vents vs ridge vents,
   why ice & water shield, what a 20-year workmanship warranty means. Builds trust before the call.
4. **Seasonal / local timely** (1/week) — atmospheric rivers, windstorm season, Christmas lights
   ("please do not staple them into your shingles"), moss season, summer reroof timing.
5. **Offer reel** (1/week) — owner-operated, free inspection, no-pressure estimate, no payments
   for a full year (with approved credit). Funny setup, straight offer.

### What makes homeowners laugh (use these, rotate them)

- **The roof as a character.** The roof talks, complains, files a complaint, writes a Yelp review
  of the homeowner.
- **POV / "things only PNW homeowners know".** Rain, moss, gutters as birdbaths, the one
  sunny Saturday everyone books.
- **Contractor stereotypes, aimed at no one specific.** "The guy who quotes from the driveway."
  "The brother-in-law who has a ladder." Never name or picture a real company.
- **Rating things.** "Rating your roof like a Zillow listing." "Roof red flags, ranked."
- **The brand pun, sparingly:** Malarkey shingles → "no malarkey." Use about once a month, not more.

Humor rules: punch at situations, never at customers. No mocking real competitors. No scare
tactics that aren't true. Never show unsafe roof work as a joke.

### What turns viewers into leads

- **One ask per reel**, rotated: "Free inspection: link in bio" · "Comment ROOF and I'll
  send you the checklist" · "Save this for your next quote" · "Follow for one Vancouver roof
  tip a day."
- Every 3rd reel uses the free-inspection ask.
- Comment-keyword reels: the daily session checks comments and drafts replies for Logan to
  approve. Windsor can reply to DMs only within 24 hours of the person's last message.
- Bio must say: owner-operated roofing, Vancouver WA, free inspection, link to monarchome.com.
- Never use the word "financing". Say "no payments for a full year (OAC)" or "easy monthly
  payments".

### Captions

- First 125 characters do the work (that's what shows before "more").
- Say "Vancouver, WA" or "Clark County" in the first two lines (local search).
- 3–5 hashtags, local first: #VancouverWA #ClarkCounty #PNWHomes #RoofingTips + one topical.
- End with the single ask. No hashtag walls.

### Trial reels

Use a Trial Reel (non-followers only, auto-share if it performs: `SS_PERFORMANCE`) for the
riskiest joke of the week and any brand-new format. Everything else posts normally.

## Weekly scorecard (Sunday)

Track per reel: views, reach, avg watch time, shares, saves, follows, profile visits,
comments with a keyword, DMs. **The ranking metric is shares + saves per 1,000 reach**,
not views. Double down on the top pillar; drop any format that loses three weeks running.

Lead tracking: ask every new lead "how did you find us?" and tell Claude when one says Instagram.

## What we will never do

- Post without Logan's "yes".
- Invent reviews, jobs, numbers, or customer quotes. Missing number → `{{fill in}}` + flag.
- Use real people's photos or other companies' footage.
- Put anything private in this repo (it's public).

## Posting accounts (Windsor.ai, connected Dec 8 2026) - every reel goes to all of these after Logan's "yes"
- Instagram `17841477751145299` (monarchomeimprovement): action `create_video_post`, video_url = raw.githubusercontent URL. `delete_media` exists now.
- Facebook Page `843085972228338` (Monarc Home), connector `facebook_organic`: action `create_reel` (3-90 s, 9:16), `description` = caption. `delete_post` exists.
- TikTok @monarc.home: post through the BUFFER connector (Windsor's TikTok refuses GitHub URLs). Buffer org `6b189e39b4c0f57301a8bad6`,
  TikTok channel `6b189ec05ead0a865d63efd8`. `upload_asset` with the raw.githubusercontent URL -> `create_post` with
  schedulingType automatic, mode shareNow, assets [{video:{id}}], text = caption. Publishes publicly on its own (tested Dec 8 2026).
  Buffer free plan: 3 channels, 10 queued posts.
- Same caption everywhere; "Vancouver, WA" in the first two lines; one ask (free roof inspection / link in bio).

## Every reel, no exceptions (Logan, Dec 8 2026)
- Say "Clark County" in the voiceover, ideally the first line ("In Clark County, Washington, ..."), and the video opens with the
  📍 Clark County, WA tag (automatic in the pipeline).
- End with two voiced lines over the end card (mark the first with "endcard" in lines.json):
  "Clark County's number one roofer." / "Free roof inspections. Tap my profile."  (Dec 9 2026: Logan wants the #1 line straight, no mom joke)
  The "#1" claim is ONLY ever made as this joke (no proof of a ranking exists, so never state it straight). Vary the punchline
  sometimes (e.g. "according to my mom", "my dog agrees") but always keep it obviously a joke.
- End card (automatic): logo, "Clark County's #1 Roofer*" + "*according to my mom", 360-889-2532 (GHL tracking line, forwards to cell) in the script font,
  FREE ROOF INSPECTION, "Tap my profile to book · monarchome.com".
- Caption: Clark County, WA in the first line, the free inspection + 360-889-2532 + monarchome.com, and end with a
  comment question (e.g. "Staples or clips? Be honest 👇") to drive engagement.

## Weekly posting schedule (Logan, Dec 9 2026) - 5 reels a week, all 3 platforms. ON HOLD until Logan says go.
| Day | Time (Pacific) | Type |
|---|---|---|
| Mon | 12:00 PM | Info / homeowner-question reel (Monarc Pro) |
| Tue | 12:00 PM | Funny "In this town v2" (Roblox Town, NEW town each time - STYLES.md) |
| Wed | 12:00 PM | Before & after + the info behind it (illustrated, labeled "Illustration"; real Monarc photos only if Logan sends them) |
| Thu | 12:00 PM | Info / homeowner-question reel (Monarc Pro) |
| Sat | 10:00 AM | Funny "In this town v2" (Roblox Town, NEW town each time) |
Fri and Sun off. Swap in a storm/leak reel on the day after a big storm. Thu Dec 25: short Merry Christmas post instead of the info reel.
No real job photos/clips needed from Logan. Weekly flow: Sunday - build the week's 5 reels and send to Logan; he approves the
batch once; each reel posts at its slot (Instagram + Facebook via Windsor, TikTok via Buffer).
Funny reels: Roblox Town look + locked voice, exactly as the last one (gutters), but the town/houses/lighting change every reel.
Credits: ~9-10k ElevenLabs credits a week (40k/month plan). If a month runs short, Thursday switches to a cheaper style.
Banked Roblox Town reels (old 15-25 s shape, ready): buckets, raccoons, wind, gutters.

## Google Business Profile posts (Logan, Dec 8 2026) - every TUESDAY + THURSDAY until Logan says stop
Runs automatically: scheduled task "Monarc Google Business posts (Tue + Thu)" (trig_01UHMJuBqwzbEnLwc45nRPqE), 10:17 AM Pacific.
Tue = roof tip (LEARN_MORE button), Thu = trust/offer post (CALL button). First post went live Tue Dec 8 2026 (windstorm check).
Windsor connector `google_my_business`
Location `locations/10314826982740968088` (Monarc Home), action `create_local_post` (summary, photo_url = raw.githubusercontent
URL of a JPG/PNG in `gbp/`, cta_type). Posts publish immediately, so they go out from the scheduled posting task.
| Day | Time | Post | Photo | Button |
|---|---|---|---|---|
| Tue | 10:17 AM | Roof tip of the week | Logan's real photo first; realistic AI photo (~290 credits) only as fallback | LEARN_MORE -> https://monarchome.com |
| Thu | 10:17 AM | Trust or offer post (owner-operated, free honest roof health report) | Logan's real photo first | CALL |
Rules: mention Clark County, WA; end with "Free roof inspection · 360-889-2532"; 3-5 short helpful sentences; AI images only
illustrate tips, never pretend to be Logan's jobs; never the word "financing".
(Original first-4-weeks plan; the scheduled task now posts Logan's approved queue first.) (1) 3 things to check after a windstorm / free inspection offer (2) moss: cute or a problem? / real job
(3) granules in your gutters = an aging roof / free inspection before the holidays (4) check your attic during an atmospheric river / real job + 20-year workmanship warranty.

## Approval -> posting (Logan: "I just say yes and you handle the rest")
Sunday: send the week (5 reels; Google posts run on their own task). After Logan's yes: create one scheduled task per post slot that posts it on
every platform, logs it in content/log.md, and checks a post did not already go live before any retry. Nothing posts without the yes.

## EVERY post, every platform, every style (Logan, Dec 8 2026)
Mention: owner-operated, no salespeople, free honest roof health report. Captions end with
"Owner-operated · No salespeople · Free honest roof health report · 360-889-2532". Company voice is "we", never "I".
The Google Tue/Thu task follows this too.
