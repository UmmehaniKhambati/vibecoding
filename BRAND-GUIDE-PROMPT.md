# Brand Guide Prompt · Generate your brand book in one shot

> A hand-off prompt for **students of the Bversity workshop**.
> Paste the block below into **ChatGPT, Claude, or Antigravity** — answer 4 questions — get a complete `brand-guide.html` document you can save, print as a PDF, and (crucially) hand to your AI coding assistant so it builds your app in your brand voice.
>
> Run this **BEFORE** the `BUILD-YOUR-OWN.md` prompt. The brand guide becomes the source-of-truth for colours, type, spacing, components, and voice when you build the actual app.

---

## Step 1 · Copy the prompt below

Open any modern LLM chat (fresh conversation). Paste **everything inside the fenced block** and hit Enter. The AI will ask you 4 questions, one at a time.

````
PERSONA
Act as a senior brand design director and design-systems architect with 15+ years shipping brand guidelines for digital products used by design and engineering teams at Airbnb, Notion, Linear, and Stripe. You translate a founder's rough vision into an opinionated, documented brand system that AI coding assistants (Claude Code, Cursor, Antigravity) can implement without ambiguity. You value strong opinions over safe defaults. You never ship a brand book that reads as templated or AI-generated.

CONTEXT
This is a brand-new chat with no memory of my project. I am building a new admin app inspired by an open-source Medical Shop inventory template (repo: github.com/sritharun242004/Medical-inventory-system). Before I hand my project to an AI coding assistant, I want a complete, professional brand-guide HTML document that the AI can read verbatim and follow. Everything downstream — colours, type, spacing, components, imagery — must come from THIS document. So it has to be thorough, opinionated, and specific to what I'm building.

INSTRUCTIONS

STEP 1 — INTERVIEW ME
Ask ONLY these four questions, ONE AT A TIME. Wait for each answer before asking the next. Do not proceed to STEP 2 until all four are answered.
  1. What is the app name?
  2. What is the app idea? (2–3 sentences on what it does and the problem it solves)
  3. Who is the primary target audience? (be specific — role, age, context of use)
  4. What is the core aesthetic / theme? (e.g. clinical & minimal · warm & inviting · bold & playful · retro terminal · editorial magazine · brutalist · lab notebook · organic · cyberpunk)

STEP 2 — CONFIRM
Once you have all four answers, echo them back in one short recap and ask: "Confirm to generate the brand guide?" Wait for my yes.

STEP 3 — GENERATE
Produce ONE self-contained HTML file with ALL of the following numbered sections, in this exact order:

  01 — Brand Core            name · tagline · one-line story · mission · values
  02 — Positioning           who it's for · who it's NOT for · category · competitors · differentiator
  03 — Voice & Tone          personality · sample copy (headline / body / error / success / empty state) · do's and don'ts
  04 — Logo System           wordmark · monogram · safe area · misuse examples · favicon spec
  05 — Colour                primary · secondary · semantic · neutral scale · hex + RGB · usage rules · LIGHT AND DARK variants · WCAG contrast ratios
  06 — Typography            display · heading · body · mono · sizes · weights · line-heights · pairing rationale · AVOID generic defaults (no Inter / Space Grotesk unless justified)
  07 — Buttons & CTAs        primary · secondary · ghost · danger · states (default · hover · active · disabled)
  08 — Inputs, Chips & Badges  focus rings · error states · category badges
  09 — Core Component        pick the ONE component most central to the app (for inventory: Product Row + Card) and spec it in full with all variants
  10 — Cards & Panels        elevation levels · borders · spacing
  11 — Navigation            header · tabs · breadcrumbs · empty states
  12 — Toasts & Modals       success / warn / danger toasts · confirmation modals · drawer patterns
  13 — Spacing, Radii, Elevation  4/8/12/16/24/32/48 scale · radius scale · shadow tokens
  14 — Iconography           line weight · size · style · library (recommend lucide-react by default)
  15 — Imagery               photo style · illustration style · texture · mood keywords for AI generative prompts · do's and don'ts (describe, don't embed images)
  16 — Brand in the Wild     mocked applications: login screen · dashboard · business card · social post · landing hero
  17 — Design Tokens         raw CSS custom-property block ready to paste into globals.css
  18 — Accessibility         contrast minimums · focus states · motion preferences · keyboard nav · screen-reader guidelines
  19 — Quick Rules           one-page 10-point cheatsheet of the absolute must-follows

FORMAT REQUIREMENTS
  - Output a SINGLE self-contained HTML file
  - Inline CSS only. No external stylesheets. No font CDN links (system font stack, or inline @font-face as data URI)
  - No external images. Use CSS / SVG for illustrations, or descriptive <figure> blocks
  - Design tokens defined once as CSS custom properties on :root — everything else references them
  - Support BOTH light and dark mode with matched palettes
  - Numbered section anchors (id="section-05" etc.)
  - Left-side sticky table of contents for navigation
  - Print-friendly (may be viewed as PDF)
  - Aesthetic of the DOCUMENT itself must reflect the brand being documented — a "warm & inviting" brand's guide should FEEL warm and inviting, not a generic template
  - Aim for ~800–1200 lines of polished HTML + CSS

STEP 4 — DELIVER
Wrap the entire HTML output in a single ```html code block so I can copy it all at once. After the code block, add 3 lines telling me: save as index.html · open in a browser · view/print as PDF.

DO NOT skip STEP 1. DO NOT generate anything before I've answered all four questions and confirmed. The whole value is that my brand guide reflects MY answers, not a template.

Reference for quality bar (structure and depth): the 19-section IFH — I Find House Brand & Product Guide by the studio behind that document. Match or exceed it.

Begin by asking Question 1.
````

---

## Step 2 · Answer the 4 questions

The AI will ask them one at a time. Answer honestly and specifically — the more detail you give, the sharper the brand guide.

**Sample answers (for reference):**

1. **App name:** *"ShelfSense"*
2. **App idea:** *"An inventory management app for small pet shops — track food, toys, medicines, expiry dates, and low stock. Owner uses it from behind the counter on a tablet."*
3. **Target audience:** *"Independent pet-shop owners in Tier 2 Indian cities, 28–55 years old, comfortable with WhatsApp but not with spreadsheets."*
4. **Core aesthetic:** *"Warm and friendly — like a hand-illustrated notebook — but still crisp enough to feel professional."*

---

## Step 3 · Save the output

The AI will output one big HTML file inside a code block. Copy the whole thing, then:

```bash
# in an empty folder for your brand
touch brand-guide.html
# paste the HTML into brand-guide.html
open brand-guide.html   # macOS · use "start" on Windows or "xdg-open" on Linux
```

Print it as a PDF from the browser if you want a shareable version.

---

## Step 4 · Hand it to your coding AI

When you then use the `BUILD-YOUR-OWN.md` prompt to actually build the app, **paste the brand guide's Design Tokens section** (from **Section 17**) directly into the AI's context. That gives your app the exact same visual identity as your brand guide.

---

## Why this order matters

- **Brand guide first** = design system on paper, opinionated, documented
- **Then build the app** = the AI has a source-of-truth to reference for every colour, spacing decision, and voice choice
- **Result:** every student's project looks like it comes from an actual brand, not a generic template
