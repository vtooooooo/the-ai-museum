# The AI Museum — Product Specification

> *From artificial intelligence to human possibility.*
> Explore. Experience. Experiment. Understand.

Authoritative brief: `the-ai-museum/MASTER_PROMPT.md`. Knowledge foundation: `the-ai-museum/COURSE_KNOWLEDGE.md`.
This document turns the brief into concrete, buildable decisions.

## 1. Product in one paragraph

A free, no-login, browser-only digital exhibition. Visitors walk through five wings and ten galleries. Each gallery is one moment of an ordinary day (6:00 AM to 10:30 PM) with four small hands-on exhibits. Every exhibit lets the visitor *do something first*, shows the result, and only then names the concept. Progress lives in the browser. Completing a gallery's four exhibits earns that gallery's badge; all ten badges unlock a downloadable souvenir that is explicitly *not* a credential.

## 2. Audience promise

- A non-technical visitor can finish any exhibit without knowing what an API, token or repository is. Jargon appears only after the experience, in the "Revelation" and optional "Deeper" layers.
- A technical visitor finds the real terms (`list_tools`, `PreToolUse`, `SKILL.md`, `/compact`) in the Deeper layer, accurate to the course material.

## 3. Information architecture & routes

| Route | Purpose |
| --- | --- |
| `/` | Entrance: cinematic hero, tagline, "Step inside" interaction, five-wing corridor preview, continue-progress, map access |
| `/map` | Interactive floor plan (SVG) of 5 wings × 2 galleries, with visited/completed/available states + accessible list view |
| `/wings/[wing]` | Wing view: theme, its two galleries, how it connects to neighbours |
| `/galleries/[gallery]` | Gallery: time, title, one-sentence scene, Start/Continue, the four exhibits |
| `/galleries/[gallery]/badge` | The gallery's badge: earned after all four exhibits, then on to the next moment |
| `/galleries/[gallery]/[exhibit]` | Exhibit: objective → interaction → consequence → Revelation → Deeper → Reflection → next |
| `/passport` | Passport: 10 badges, name, progress, souvenir download/share, reset with confirmation |
| `/about` | Purpose, inspiration, independence, fiction & simulation disclosure, attribution, sources register |

All gallery and exhibit pages are statically generated; unknown slugs return the museum's 404 ("This room is not part of the collection").

## 4. Storyline — A Day in Your Life

The visitor is the main character, addressed as "you". One ordinary day, from waking up to going to sleep; each familiar moment is a gallery where AI turns up naturally. No company, no named characters, no AI companion.

## 5. Exhibit flow

Every exhibit: **Understand** (short title, at most one sentence, the action) → **Experience** (one interaction) → **Learn** (feedback, then one or two everyday sentences with the term last; optional "Go deeper") → **Next**. After the fourth exhibit: the gallery badge, then the next moment of the day. Any answer completes an exhibit.

## 6. The day (10 galleries, 40 exhibits)

**6:00 AM — Wake Up** · badge *Early Riser* — Your alarm rings, and you ask your phone a few questions while the kettle boils.

- g01-e1 **Guess the missing word** (choose one)
- g01-e2 **Sounds sure, but wrong** (spot the mistake)
- g01-e3 **Too much to remember** (choose one)
- g01-e4 **Predict or create?** (sort)

**6:30 AM — Work Out** · badge *Personal Best* — You want to get fit, so you ask an AI to help plan your workout.

- g02-e1 **Who does what?** (sort)
- g02-e2 **Say what you need** (pick several)
- g02-e3 **Check the plan** (spot the mistake)
- g02-e4 **It's your workout** (step through rounds)

**7:30 AM — Get Ready** · badge *Right Fit* — You shower, get dressed and pick the right things for the day ahead.

- g03-e1 **The right model for the job** (match)
- g03-e2 **Just enough** (pick a point)
- g03-e3 **Chat or code?** (choose one)
- g03-e4 **Build, scale, run** (sort)

**8:00 AM — Eat Breakfast** · badge *Breakfast Chef* — You're hungry, and you want to make breakfast from whatever is at home.

- g04-e1 **Look, decide, act** (put in order)
- g04-e2 **The right tools** (pick several)
- g04-e3 **Think first?** (step through rounds)
- g04-e4 **A tidy notepad** (choose one)

**9:00 AM — Start Work** · badge *First Build* — You sit down at your laptop and decide to build your own to-do list app — with an AI coding assistant.

- g05-e1 **Look before you build** (pick several)
- g05-e2 **Build in the right order** (put in order)
- g05-e3 **Say it clearly** (choose one)
- g05-e4 **How much freedom?** (pick a point)

**2:00 PM — Fix a Problem** · badge *Bug Hunter* — You tick off a task in your new app — and a different one disappears.

- g06-e1 **Too good to be true** (spot the mistake)
- g06-e2 **Fix it step by step** (step through rounds)
- g06-e3 **Notes or rules?** (sort)
- g06-e4 **While you sleep** (pick a point)

**5:30 PM — Travel Back Home** · badge *Connector* — Before you head home, you ask your assistant about traffic, the weather and your shopping list.

- g07-e1 **One plug for everything** (choose one)
- g07-e2 **Tool, information or instruction?** (sort)
- g07-e3 **Will I be late?** (put in order)
- g07-e4 **Test the connection** (pick several)

**7:00 PM — Cook Dinner** · badge *Home Chef* — You're cooking your favourite dinner, and your assistant already knows how you like it.

- g08-e1 **Teach it once** (choose one)
- g08-e2 **Which card fits?** (match)
- g08-e3 **Only what you need** (pick several)
- g08-e4 **The forgotten recipe** (spot the mistake)

**8:30 PM — Play a Game** · badge *Game Master* — Friends come over for game night, and you wonder if AI could make it even better.

- g09-e1 **Worth trying?** (choose one)
- g09-e2 **Plan a fair test** (put in order)
- g09-e3 **Did it help?** (pick several)
- g09-e4 **Keep it going** (step through rounds)

**10:30 PM — Get Ready to Sleep** · badge *Night Owl* — The house is quiet as you think back over your day and decide how AI should help tomorrow.

- g10-e1 **Slower before faster** (pick a point)
- g10-e2 **Early signs, later results** (sort)
- g10-e3 **Your rules for tomorrow** (pick several)
- g10-e4 **Learning together** (match)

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
