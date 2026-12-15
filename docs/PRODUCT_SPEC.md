# The AI Museum — Product Specification

> *From artificial intelligence to human possibility.*
> Explore. Experience. Experiment. Understand.

Authoritative brief: `the-ai-museum/MASTER_PROMPT.md`. Knowledge foundation: `the-ai-museum/COURSE_KNOWLEDGE.md`.
This document turns the brief into concrete, buildable decisions.

## 1. Product in one paragraph

A free, no-login, browser-only digital exhibition. Visitors walk through five wings and ten galleries. Each gallery is one moment of an ordinary day (6:00 AM to 10:30 PM) with four small hands-on exhibits. Every exhibit lets the visitor *do something first*, shows the result, and only then names the concept. Progress lives in the browser. Completing a gallery's four exhibits earns that gallery's badge; all ten badges unlock a downloadable souvenir that is explicitly *not* a credential.

## 2. Audience promise

- A non-technical visitor can finish any exhibit without knowing what an API, token or repository is. Jargon appears only after the experience, in the short takeaway and the optional "Go deeper" layer.
- A technical visitor finds the real terms (`list_tools`, `PreToolUse`, `SKILL.md`, `/compact`) in the Deeper layer, accurate to the course material.

## 3. Information architecture & routes

| Route | Purpose |
| --- | --- |
| `/` | Entrance: cinematic hero, tagline, "Step inside" interaction, five-wing corridor preview, continue-progress, map access |
| `/map` | Interactive floor plan (SVG) of 5 wings × 2 galleries, with visited/completed/available states + accessible list view |
| `/wings/[wing]` | Wing view: theme, its two galleries, how it connects to neighbours |
| `/galleries/[gallery]` | Gallery: time, title, one-sentence scene, Start/Continue, the four exhibits |
| `/galleries/[gallery]/badge` | The gallery's badge: earned after all four exhibits, then on to the next moment |
| `/galleries/[gallery]/[exhibit]` | Exhibit: title → activity → outcome → takeaway (optional Go deeper) → Next |
| `/passport` | Passport: 10 badges, name, progress, souvenir download/share, reset with confirmation |
| `/about` | Purpose, inspiration, independence, fiction & simulation disclosure, attribution, sources register |

All gallery and exhibit pages are statically generated; unknown slugs return the museum's 404 ("This room is not part of the collection").

## 4. Storyline — A Day in Your Life

The visitor is the main character, addressed as "you". One ordinary day, from waking up to going to sleep; each familiar moment is a gallery where AI turns up naturally. No company, no named characters, no AI companion.

## 5. Exhibit flow

Every exhibit: **Understand** (short title, at most one sentence, the action) → **Experience** (one real activity with a visible outcome) → **Learn** (feedback, then one or two everyday sentences with the term last; optional "Go deeper") → **Next**. After the fourth exhibit: the gallery badge, then the next moment of the day. There are no right or wrong answers: an exhibit completes when you have really done its activity.

## 6. The day (10 galleries, 40 exhibits)

Each gallery has one everyday goal; its four exhibits build on each other, and later galleries use what you did earlier (with defaults when you arrive out of order).

**6:00 AM — Wake Up** · badge *Early Riser* — Goal: Plan your morning.

- g01-e1 **Good morning** — ask in your own words; a morning plan appears
- g01-e2 **Make it your day** — wake time, work start, habits and commute reshape the plan, changes highlighted
- g01-e3 **Something isn't right** — open a weather app, spot the made-up forecast, use the real one
- g01-e4 **Take control** — the plan now makes you late; say what to change, then approve

**6:30 AM — Work Out** · badge *Personal Best* — Goal: Plan your workout.

- g02-e1 **Share the work** — plan it yourself or hand it to AI
- g02-e2 **Make it personal** — goal, body part, equipment and time (from your morning) → a workout
- g02-e3 **Make it better** — swap or remove exercises; alternatives fit the same muscles and equipment
- g02-e4 **Ready to go** — adjust sets, reps, rest and intensity; duration updates; approve

**7:30 AM — Get Ready** · badge *Right Fit* — Goal: Choose today's outfit.

- g03-e1 **What's in your wardrobe?** — pick the clothes and colours you own; a wardrobe fills up
- g03-e2 **Dress for the day** — an outfit from your wardrobe, plan and real weather
- g03-e3 **Something doesn't match** — a quick model and a thoughtful one answer at different speeds and costs; choose
- g03-e4 **Try it on** — an SVG mannequin wears it; change a piece and AI suggests the rest

**8:00 AM — Eat Breakfast** · badge *Breakfast Chef* — Goal: Make breakfast with an AI agent.

- g04-e1 **What's for breakfast?** — diet and wishes become the agent's goal
- g04-e2 **Open the fridge** — type what's in your kitchen; the agent checks the fridge and finds a recipe
- g04-e3 **We're out of something** — an ingredient your recipe needs runs out; the agent substitutes, switches recipe or asks you
- g04-e4 **Breakfast is ready** — scale servings, run a real timer (optionally sped up), serve; the fridge updates

**9:00 AM — Start Work** · badge *First Build* — Goal: Build your own task app.

- g05-e1 **I need an app** — describe the app you want
- g05-e2 **Watch it build** — watch it being built step by step into a working task app
- g05-e3 **Make it yours** — ask for deadlines, priorities, colours…; tasks are kept
- g05-e4 **Put it to work** — add, edit, tick, delete; save your rules as project instructions

**2:00 PM — Fix a Problem** · badge *Bug Hunter* — Goal: Fix your task app.

- g06-e1 **Something broke** — tick a task, refresh: it comes back; report it
- g06-e2 **Think before acting** — the assistant investigates and proposes a plan, changing nothing
- g06-e3 **Fix it safely** — grant only the permission the fix needs; apply it
- g06-e4 **Never again** — check the fix, switch on an automatic check, watch it catch the bug in a copy

**5:30 PM — Travel Back Home** · badge *Connector* — Goal: Get home and pick up groceries.

- g07-e1 **Time to go home** — ask for the fastest way home; without live data AI won't invent traffic
- g07-e2 **Connect your world** — connect maps, weather and groceries; the route recommendation changes
- g07-e3 **Change of plans** — a road closes; the connected map finds a new way
- g07-e4 **Pick up groceries** — dinner wish → missing ingredients → a stop at the market; the fridge updates

**7:00 PM — Cook Dinner** · badge *Home Chef* — Goal: Teach AI how you like to cook.

- g08-e1 **Let's cook** — ask for dinner; it uses your groceries and diet
- g08-e2 **That's not how I like it** — spice, style, diet and time — by controls or in words; changes highlighted
- g08-e3 **Remember my recipe** — your preferences become an editable skill; save it
- g08-e4 **Try something different** — ask for another dish: the skill is used, only relevant rules are read; cook it

**8:30 PM — Play a Game** · badge *Game Master* — Goal: Find out if AI makes the game better.

- g09-e1 **Play normally** — a real maze, timed and counted
- g09-e2 **Play with AI** — a similar maze with hints that fit where you are
- g09-e3 **Did it help?** — an honest comparison of your two rounds
- g09-e4 **Find a better way** — choose how AI helps (plan first, hints, none), play round 3, compare all three

**10:30 PM — Get Ready to Sleep** · badge *Night Owl* — Goal: Decide how AI fits into tomorrow.

- g10-e1 **Look back at your day** — a recap of what you actually did today
- g10-e2 **What worked for you?** — keep or switch off each use of AI for tomorrow
- g10-e3 **Set your boundaries** — what AI may see, what needs your OK, what to forget
- g10-e4 **Tomorrow starts here** — tomorrow's routine, built from your choices; review and set it

## 7. Passport & souvenir

- Ten unique badges (gallery motif in a dated ring), overall progress, optional visitor name (stored locally only).
- Souvenir: client-side Canvas PNG, 1200×630 (social) — name, badges collected, date, and the line *"Completed The AI Museum — an independent educational exhibition. Not an official Anthropic credential."* Download always; Web Share where the browser supports file sharing.
- Available at any progress level as a "journey card"; it becomes a "completion souvenir" only when all ten badges are collected. It never says "certified".

## 8. Integrity rules

- Every AI-like output: labelled "Educational simulation — prewritten, not a live AI response".
- Scenarios and figures are illustrative and labelled where they appear.
- Probabilities, costs, usage units, J-curves, ROI figures: labelled illustrative.
- Product-specific details (model names, permission mode names, slash commands, hook events, skill priority) are attributed to the course material and listed in `docs/SOURCES.md` as *verify before publication*.
- No chatbot, no free-text box pretending to be answered by an AI.

## 9. Out of scope

Accounts, servers, databases, live AI calls, analytics, 3D engines, video.
