// lib/portfolio.ts
//
// The only project data model. /portfolio renders the cards and rows,
// /portfolio/[id] renders each project's page, and the home page shows the
// featured one. Idea Forge is the exception: its page is /portfolio/idea-forge.

export interface PortfolioImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface PortfolioSection {
  /** Used in the address (/portfolio/veilmark) and as the anchor on /portfolio (#veilmark) */
  id: string;
  /** Short name, used for headings and links */
  name: string;
  /** Longer title, used for search results and browser tabs */
  title: string;
  status: string;
  /** Shorter status for the card, if the full one is long */
  cardStatus?: string;
  /** Large card, small card, or text row on /portfolio */
  placement: "main" | "earlier" | "bench";
  /** Makes a small card twice as wide */
  wide?: boolean;
  /** Shown on the home page as the newest project. Set it on one project. */
  featured?: boolean;
  /** One line for the card or row */
  blurb: string;
  /** Short subheading on the project page */
  tagline: string;
  /** Overview paragraph */
  summary: string;
  /** Short stack for the card */
  cardStack?: string[];
  /** Full list for the project page */
  techStack: string[];
  /** Learning objective and next step in one line each, for large cards */
  objective?: string;
  nextStep?: string;
  /** Card image, also the hero image on the project page */
  cover?: { src: string; alt: string; fit: "cover" | "contain"; background: string };
  /** What I built, optionally under headings */
  details: { heading?: string; items: string[] }[];
  /** Learning objectives */
  learningFocus?: string[];
  /** Strategy, positioning or product-thinking notes */
  strategyNotes?: string[];
  /** Decisions and trade-offs */
  decisions?: { choice: string; why: string }[];
  /** What happened, in a sentence or two */
  results?: string;
  /** What it taught me, in a sentence or two */
  lessons?: string;
  nextSteps?: string[];
  /** Defaults to "Next steps"; parked projects use "Where I'd take it next" */
  nextStepsTitle?: string;
  /** Screenshots and diagrams */
  images?: PortfolioImage[];
  /** Live site */
  liveUrl?: string;
  /** Public source code */
  codeUrl?: string;
  /** Another page on this site with more detail */
  detailUrl?: string;
  detailLabel?: string;
  relatedPost?: { href: string; label: string };
  /** Data credits and disclaimers */
  credit?: string;
}

export const portfolioSections: PortfolioSection[] = [
  {
    id: "cosmo",
    name: "Cosmo",
    title: "Cosmo: Group Decisions with an AI Facilitator",
    status: "Active",
    placement: "main",
    blurb: "Helps a group plan a trip, or agree on dinner, without the AI taking over.",
    tagline: "An AI facilitator that helps a group decide, while people keep every decision.",
    cardStack: ["Next.js", "TypeScript", "Prisma", "Postgres", "OpenAI", "Google Places"],
    objective: "Can AI move a group toward a decision while people keep every choice and private details stay private?",
    nextStep: "Give organizers a better way to nudge their own group.",
    cover: {
      src: "/images/projects/cosmo-private.webp",
      alt: "Cosmo private conversation: someone shares a budget worry, and Cosmo offers to use it without their name",
      fit: "contain",
      background: "#0B0A09",
    },
    summary:
      "Group plans stall because nobody says what they really want. Cosmo talks with each person privately, finds the common ground, suggests real options, and leaves the decision to the group. It started with trips and now handles tonight’s dinner too.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL (Neon)",
      "OpenAI API",
      "Google Places",
      "Vercel",
      "Vitest",
    ],
    learningFocus: [
      "Can an AI facilitate a decision without becoming the one who decides?",
      "Can private conversations help a group without exposing who said what?",
      "How should an app remember what it learns about people, and show where each fact came from?",
      "Can an agent run on a schedule without nagging people?",
    ],
    details: [
      {
        heading: "Trips",
        items: [
          "Private and group conversations, a shared planning brief, several candidate itineraries, and a day-by-day plan the organizer confirms.",
          "Real activity options from Google Places for the chosen destination.",
        ],
      },
      {
        heading: "Dinner",
        items: [
          "A quicker decision: a few options, thumbs-up reactions, and one button to refine the list or a single option.",
          "Real nearby restaurants when a location is known, and general ideas when it isn’t.",
        ],
      },
      {
        heading: "Memory and privacy",
        items: [
          "Learned facts keep their evidence. Nothing counts as confirmed unless the person said it plainly or agreed to it.",
          "Four privacy levels, checked in code before the AI sees anything. Tests look for leaks.",
        ],
      },
      {
        heading: "AI operations",
        items: [
          "Separate operations, each with its own typed output, instead of one general agent. The model never reads the database or writes to it.",
          "Scheduled agents that make at most one small move per person or trip each run, with limits on how often anyone gets asked something.",
        ],
      },
    ],
    decisions: [
      {
        choice: "One app, no background workers.",
        why: "Everything ran inside ordinary requests until real use justified a schedule.",
      },
      {
        choice: "Many groups and many trips from day one.",
        why: "Joining a group doesn’t give anyone access to a trip.",
      },
      {
        choice: "Decisions are records, not chat.",
        why: "Each has a history, and reopening one takes a real reason.",
      },
    ],
    lessons:
      "Asking a model to keep a secret is a request. The safeguard has to be code that filters private details out first.",
    nextSteps: [
      "Give organizers a better way to nudge their own group.",
      "Keep checking whether the agents’ questions actually help people decide.",
      "Teach it other kinds of group decisions, once the first two have earned it.",
    ],
    images: [
      {
        src: "/images/projects/cosmo-private.webp",
        alt: "Cosmo private conversation about a budget worry",
        caption: "A private conversation. Cosmo asks before using anything with the group. Invented example.",
      },
      {
        src: "/images/projects/cosmo-dinner.webp",
        alt: "Cosmo dinner page with several options to react to",
        caption: "Choosing dinner, with sample options.",
      },
      {
        src: "/images/projects/cosmo-landing.webp",
        alt: "Cosmo landing page",
        caption: "The landing page.",
      },
    ],
  },
  {
    id: "idea-forge",
    name: "Idea Forge",
    title: "Idea Forge — Scheduled Agents That Find and Vet Project Ideas",
    status: "Runs every week",
    placement: "main",
    blurb: "Scheduled agents that find project ideas, argue about them, and plan the ones I pick.",
    tagline: "A weekly multi-agent loop that scouts, scores, reviews and plans ideas, and learns from my ratings.",
    cardStack: ["Claude Code", "Markdown skills", "Python", "GitHub Issues", "JSON"],
    objective:
      "How far can scheduled agents be trusted to run unattended, and can their judgment learn one person’s taste?",
    nextStep: "A checker that tests what each agent says it did.",
    summary:
      "Idea Forge is run by the Idea Scout agents: a Claude Code scheduled task gathers signals with a set of source skills, turns them into candidate project ideas, scores each against a written rubric and delivers the batch as a GitHub issue for me to rate. A separate Review agent gives each batch an independent second opinion, and a Refinement agent deepens the plans I ask for. Ratings feed back into rubric weights and owner-approved lessons.",
    techStack: [
      "Claude Code (scheduled tasks)",
      "Markdown prompts & skills",
      "Python (standard library) tooling",
      "GitHub Issues",
      "JSON data files",
    ],
    details: [
      {
        items: [
          "Three passes (Scout, Review, Refinement), each a separate session with its own instructions and write limits.",
          "Source, review and refinement skills, each with its own search and page-fetch budget.",
          "Deterministic helper scripts check budgets, calibration, lesson provenance and that work actually landed.",
          "A live status page, updated by the agents after each weekly run.",
        ],
      },
    ],
    learningFocus: [
      "How far scheduled agents can be trusted to run unattended, and which controls are enforced versus only instructed.",
      "Whether an agent's judgment can be calibrated to one person's taste from sparse ratings.",
    ],
    detailUrl: "/portfolio/idea-forge",
    detailLabel: "See the agents live",
  },
  {
    id: "tell-meter",
    name: "Tell Meter",
    title: "Tell Meter: How Predictable Is Your Offense?",
    status: "Live since December 29, 2026",
    cardStatus: "Live",
    placement: "main",
    featured: true,
    blurb: "Guesses run or pass before the snap, then shows what gave each NFL offense away.",
    tagline: "Guesses run or pass before every NFL snap, then shows what gave each offense away.",
    cardStack: ["Python", "LightGBM", "Next.js", "Postgres", "GitHub Actions"],
    objective: "Is free NFL data good enough, and what does Claude build when left alone?",
    nextStep: "Log three games of real sportsbook prices by hand.",
    cover: {
      src: "/images/projects/tell-meter-report.webp",
      alt: "A Tell Meter report for Commanders against Vikings, showing how easy each offense was to read",
      fit: "cover",
      background: "#FFFFFF",
    },
    summary:
      "Tell Meter predicts run or pass from what’s known before the snap. After each game it reports the “tells”: the situations where an offense became easy to read. It covers every game since 2022, with a season ranking and a calculator to use while you watch.",
    techStack: [
      "Python",
      "pandas",
      "LightGBM",
      "scikit-learn",
      "Next.js",
      "TypeScript",
      "Postgres",
      "GitHub Actions",
      "Vercel",
    ],
    learningFocus: [
      "Find out whether free NFL data is good enough to build on.",
      "See what Claude builds when I stay out of the way.",
      "Learn calibration: when a model says 70%, does it happen 70% of the time?",
      "Serve a Python model through a TypeScript site.",
    ],
    details: [
      {
        heading: "Model",
        items: [
          "LightGBM classifier trained on NFL play-by-play from 2016 on. It uses only what is known before the snap.",
          "Each season is scored by a model trained on earlier seasons, so no result leaks backward. Tests guard this.",
          "Two baselines to beat: down and distance alone, and logistic regression.",
        ],
      },
      {
        heading: "Finding tells",
        items: [
          "Compares each team with 200 random replays of its own game, to separate habits from luck.",
          "Labels every tell as a season habit, new, or possibly luck.",
        ],
      },
      {
        heading: "Site and data",
        items: [
          "Next.js site that reads Postgres. All scoring happens once in Python, when games load.",
          "A calculator that runs in the browser. Tests check it against the Python version on about 100 real situations.",
          "GitHub Actions refreshes the data each morning from September to February.",
        ],
      },
    ],
    decisions: [
      {
        choice: "One SQL file instead of Prisma.",
        why: "Claude’s call. Its engine couldn’t be downloaded in the cloud workspace, and the site only reads.",
      },
      {
        choice: "Tells ranked by evidence.",
        why: "Claude’s call. The plan ranked them by how one-sided they looked, which rewarded luck.",
      },
      {
        choice: "A calculator instead of a live feed.",
        why: "My call. The only free feed is unofficial. The calculator costs nothing to run.",
      },
    ],
    lessons:
      "Tests caught Claude’s worst mistake: a weak old habit was hiding an obvious tell. Working alone went well because something was checking.",
    nextSteps: [
      "Check whether a sportsbook app shows run or pass prices at all.",
      "Log three games of prices by hand, and compare them with the model. No real bets.",
      "Polish the site and share it.",
    ],
    credit: "Play-by-play data from nflverse, CC BY 4.0. Not affiliated with the NFL.",
    liveUrl: "https://web-kappa-sand-64.vercel.app",
    codeUrl: "https://github.com/3ef-studio/tell-meter",
  },
  {
    id: "home-advisor",
    name: "Home Advisor",
    title: "Home Advisor: House Jobs, Budget and Weekend Plans",
    status: "In use at home",
    placement: "main",
    blurb: "Turns a long list of house jobs into a budget and a plan for this weekend.",
    tagline: "What does the house need, what will it cost, and what can I get done this weekend?",
    cardStack: ["Next.js", "Prisma", "Postgres", "OpenAI", "Playwright"],
    objective: "Can AI give useful advice while code does every calculation?",
    nextStep: "Measure how often I accept the AI’s suggestions.",
    cover: {
      src: "/images/projects/home-advisor-pick.webp",
      alt: "Home Advisor recommending jobs for a Saturday, with sample data",
      fit: "cover",
      background: "#FAFAF9",
    },
    summary:
      "Home Advisor keeps the full list of house projects, works out when each one can be paid for, breaks the big ones into tasks, and picks what fits the hours and money I have this weekend. The AI suggests costs, tasks and explanations. Every number comes from code.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL (Neon)",
      "OpenAI API",
      "Vitest",
      "Playwright",
    ],
    learningFocus: [
      "Can AI advise on real money without ever calculating it?",
      "Can a way of working from one project (numbered missions, written decisions, clear stop rules) carry over to a new one?",
      "What makes a weekend plan realistic enough to follow?",
    ],
    details: [
      {
        heading: "Money",
        items: [
          "A project backlog with estimates, contingency, actual spending and the history of each change.",
          "A forecast of when each project can be paid for, plus what-if scenarios to compare against the plan.",
        ],
      },
      {
        heading: "Weekend planning",
        items: [
          "Tasks with dependencies, materials, tools, seasons and repeats.",
          "A planner that fits work to the hours and money available, and explains every pick and every job it left out.",
          "Closing out a weekend updates progress, spending and the next plan.",
        ],
      },
      {
        heading: "AI advice",
        items: [
          "Cost estimates, task breakdowns, task tags and plan explanations. Each arrives as a suggestion to accept, edit or reject.",
          "A preview of exactly what will be sent, a monthly spending limit, and a log that never stores the content.",
          "For plan explanations the AI gets the names of the figures and never the values. Code fills in the numbers.",
        ],
      },
    ],
    decisions: [
      {
        choice: "The AI never does arithmetic.",
        why: "Budgets, forecasts and schedules are plain code with tests and a fixed date.",
      },
      {
        choice: "Nothing is sent without a click.",
        why: "There are no automatic AI calls.",
      },
      {
        choice: "One homeowner first.",
        why: "Sharing with a household can wait until it proves useful.",
      },
    ],
    lessons:
      "The first real weekends changed the planner. It kept picking errands and one short task, while the routine jobs I added myself were the ones that got done. Now due and routine work comes first.",
    nextSteps: [
      "Measure how often I accept the AI’s suggestions. The bar is at least half, across ten or more for each feature.",
      "Let real weekends decide what to fix next.",
    ],
    images: [
      {
        src: "/images/projects/home-advisor-weekend.webp",
        alt: "Home Advisor weekend plan with recommended tasks and reasons",
        caption: "A weekend plan, with the reason for every pick. Made-up jobs and budget.",
      },
      {
        src: "/images/projects/home-advisor-plan.webp",
        alt: "Home Advisor money plan",
        caption: "The money plan: when each project can be paid for. Made-up figures.",
      },
      {
        src: "/images/projects/home-advisor-today.webp",
        alt: "Home Advisor Today page",
        caption: "Today: what needs attention. Made-up jobs.",
      },
    ],
  },
  {
    id: "story-forge",
    name: "Story Forge",
    title: "Story Forge: A Superhero Text RPG",
    status: "Parked",
    placement: "earlier",
    wide: true,
    blurb: "A superhero text game where code keeps the rules and AI tells the story.",
    tagline: "A superhero text game where code keeps the rules and AI tells the story.",
    cardStack: ["Next.js", "Prisma", "Postgres", "OpenAI"],
    cover: {
      src: "/images/projects/story-forge-downtown.webp",
      alt: "Story Forge artwork: the neon Downtown district at night",
      fit: "cover",
      background: "#0B0B1A",
    },
    summary:
      "Make a hero, then take turns in a shared city of 5 districts that 14 factions are fighting over. It began as something fun to build, and became my first real test of trusting Claude with a whole system.",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL (Neon)",
      "NextAuth",
      "OpenAI API",
      "Zod",
      "Vitest",
    ],
    learningFocus: [
      "Build something fun to play, for its own sake.",
      "See what Claude could build when trusted with real scope instead of single functions.",
      "How do you make a text game good enough that a player wants one more encounter?",
    ],
    details: [
      {
        heading: "The game",
        items: [
          "A turn-based combat system about control, stability and position, used against both the game and other players.",
          "Factions, districts and a way to win the whole city. The city also shifts on its own.",
          "Rivals, returning characters, patron deities, a store, and dungeons generated floor by floor.",
        ],
      },
      {
        heading: "Where the AI fits",
        items: [
          "The model writes a generic encounter: a scene, four choices and what each could lead to. Every number has to pass limits set in code.",
          "Encounters are saved and reused, then adapted to each hero by code. That keeps cost down and the story consistent.",
          "Success, rewards and territory are always decided by code.",
        ],
      },
    ],
    decisions: [
      {
        choice: "Split one AI call into two steps.",
        why: "A shared scene that can be reused, then a personal touch that costs nothing.",
      },
      {
        choice: "Combat has no AI in it.",
        why: "The opponent follows a table, so the same situation gets the same move.",
      },
    ],
    results:
      "The systems work. Whether they’re fun is unproven, because I never ran a real playtest. I’m not sure the city feels alive, which was the point of it.",
    lessons:
      "Claude built all of this in about six weeks. The slow part moved to deciding what to build and remembering why. Later projects start with research, design and written decisions because of this one.",
    nextStepsTitle: "Where I’d take it next",
    nextSteps: [
      "Watch a few people play it before adding anything.",
      "Make clearing a dungeon change who controls the district above it.",
      "Finish the parts I marked as first passes, like alignment and the store.",
    ],
    codeUrl: "https://github.com/3ef-studio/story-forge",
    images: [
      {
        src: "/images/projects/story-forge-map.webp",
        alt: "Story Forge city map with five districts",
        caption: "The city map, with a sample game in progress.",
      },
      {
        src: "/images/projects/story-forge-downtown.webp",
        alt: "Neon Downtown district at night",
        caption: "Downtown, from the game’s artwork.",
      },
    ],
  },
  {
    id: "531-workshop",
    name: "531 Workshop",
    title: "531 Workshop — Custom Furniture Website Rebuild",
    status: "Live client site",
    placement: "earlier",
    blurb: "A shop and gallery for a friend’s custom woodworking business.",
    tagline: "A modern, product-ready web presence for a real small business.",
    cardStack: ["Next.js", "Shopify", "Postgres", "Resend"],
    cover: {
      src: "/images/portfolio/screenshot_viewport-new.png",
      alt: "531 Workshop homepage with hardwood cutting boards",
      fit: "cover",
      background: "#FFFFFF",
    },
    summary:
      "531 Workshop is a custom furniture and productized cutting board shop. The goal was to ship a clean, fast, mobile-friendly site that showcases craftsmanship, makes browsing easy, and supports a clear path to purchase or request a quote, without adding complexity for the client.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Shopify (Buy Button / Storefront)",
      "Vercel",
      "Resend",
      "PostgreSQL (Neon)",
      "Analytics (Google Analytics)",
    ],
    details: [
      {
        items: [
          "Redesigned and rebuilt the website with a modern, conversion-oriented layout",
          "Implemented a clean gallery + product browsing experience",
          "Integrated Shopify for product purchase flow",
          "Improved mobile UX and overall performance",
          "Set up analytics to track key actions and traffic sources",
        ],
      },
    ],
    strategyNotes: [
      "Optimized for trust: clear visuals, simple navigation, and a straightforward CTA",
      "Balanced custom work inquiries with direct product sales",
      "Built with maintainability in mind so updates don’t require ongoing developer effort",
    ],
    nextSteps: [
      "Add more product photography and expand the gallery content over time",
      "SEO/local search tuning once content stabilizes",
      "Lightweight email capture for launches and seasonal drops",
    ],
    liveUrl: "https://531workshop.com",
    images: [
      {
        src: "/images/portfolio/screenshot_viewport-new.png",
        alt: "531 Workshop: new homepage",
        caption: "After: modern layout and clearer entry points",
      },
      {
        src: "/images/portfolio/531-shop.png",
        alt: "531 Workshop — product page",
        caption: "Product detail flow with purchase path",
      },
      {
        src: "/images/portfolio/screenshot_viewport-old.png",
        alt: "531 Workshop: old site",
        caption: "Before: dated layout and no clear browsing path",
      },
    ],
  },
  {
    id: "veilmark",
    name: "VeilMark",
    title: "VeilMark — AI Authorship Detection",
    status: "Earlier work",
    placement: "earlier",
    blurb: "Estimates whether text or an image was made by AI.",
    tagline: "An indie AI toolchain for detecting AI-generated text and images.",
    cardStack: ["PyTorch", "FastAPI", "Discord", "Next.js"],
    cover: {
      src: "/images/portfolio/VM-BE.png",
      alt: "VeilMark browser extension checking an image",
      fit: "cover",
      background: "#FFFFFF",
    },
    summary:
      "VeilMark is an AI-authorship detection platform that combines locally hosted machine learning models with lightweight surfaces like a Discord bot, FastAPI service, and browser extension. It’s designed for community owners and builders who need a reliable signal on when content is likely AI-generated, without turning moderation into a black box.",
    techStack: [
      "Python",
      "PyTorch",
      "FastAPI",
      "Uvicorn",
      "PostgreSQL (Neon)",
      "Next.js",
      "TypeScript",
      "Discord Bot (discord.py)",
      "Browser Extension (Manifest v3)",
      "Render",
      "Docker",
      "GitHub Actions",
    ],
    details: [
      {
        heading: "Detection engine",
        items: [
          "Built and trained text and image classifiers to distinguish human vs. AI-generated content, optimized for low-latency self-hosted inference.",
          "Designed a dual-model image pipeline that separates general AI art detection from deepfake / face-swap detection, routed via face-detection logic.",
          "Migrated from SQLite to PostgreSQL to support multi-guild growth, better logging, and more robust caching and configuration.",
        ],
      },
      {
        heading: "Discord bot",
        items: [
          "Implemented a Discord bot with slash commands for ad-hoc checks, autoscan configuration, upgrade/downgrade of plans, and user feedback capture.",
        ],
      },
      {
        heading: "API and browser extension",
        items: [
          "Exposed the detection engine via a FastAPI service, allowing external tools and future clients to call the same models through a clean HTTP API.",
          "Built a companion browser extension that sends webpage content and images to the VeilMark API for classification, bringing detection into normal browsing workflows.",
        ],
      },
      {
        heading: "Deployment",
        items: [
          "Deployed the stack to Render with environment-based configuration, health checks, and feature flags to control OpenAI fallbacks and beta-only features.",
        ],
      },
    ],
    learningFocus: [
      'Designing an AI-powered product where users can understand and trust the signals rather than relying on opaque "AI says so" outputs.',
      "Balancing local model hosting costs, latency, and reliability in a small indie setting without over-engineering the infrastructure.",
      "Evolving from a single-surface prototype (Discord bot) to a shared core with multiple clients (bot, API, browser extension) on top.",
    ],
    strategyNotes: [
      'Positioned deliberately as a practical moderation and provenance aid for community owners, not a generic "AI detector" chasing hype.',
      "Optimized for self-hosted and low-cost deployments so small communities and indie builders can adopt it without enterprise budgets.",
      "Uses Discord, a browser extension, and a public landing page as both delivery channels and discovery surfaces for the product.",
    ],
    nextStepsTitle: "Where I’d take it next",
    nextSteps: [
      "Test it with small communities to learn how accurate and useful it is.",
      "Automate training and evaluation, so the models keep up with new AI tools.",
      "Work out onboarding and pricing that a small group of paying servers could support.",
    ],
    images: [
      {
        src: "/images/portfolio/VM-botresult.png",
        alt: "VeilMark results in Discord",
        caption: "Discord bot: a scan of one user’s messages.",
      },
      {
        src: "/images/portfolio/VM-BE.png",
        alt: "VeilMark browser extension",
        caption: "Browser extension: checking whether an image is real.",
      },
    ],
  },
  {
    id: "dde",
    name: "Domain Discovery Engine",
    title: "Domain Discovery Engine — Multi-Signal Brandable Domain Scoring",
    status: "Parked",
    placement: "earlier",
    blurb: "Generated, scored and ranked domain names every week.",
    tagline: "A systematic pipeline for generating, enriching, and ranking brandable domain names.",
    cardStack: ["Python", "Pandas", "OpenAI", "GitHub Actions"],
    cover: {
      src: "/images/portfolio/DDE-RunSum.png",
      alt: "Domain Discovery Engine run summary",
      fit: "cover",
      background: "#0D1117",
    },
    summary:
      "The Domain Discovery Engine (DDE) is a multi-stage scoring pipeline that identifies high-quality brandable domains by combining availability checks, SEO signals, linguistic heuristics, and LLM-based evaluation. It provides a structured, repeatable workflow for identifying purchase candidates rather than relying on intuition or manual searching.",
    techStack: [
      "Python",
      "Pandas",
      "NumPy",
      "OpenAI API",
      "GitHub Actions",
      "Bash / Shell Scripts",
      "CSV Data Pipelines",
      "Next.js (3EF website integration)",
      "Jupyter Notebooks",
    ],
    details: [
      {
        heading: "Generation",
        items: [
          "Built a multi-step generation pipeline that creates large batches of candidate domains using curated stems, LLM-based expansions, and semantic filters.",
          "Implemented diversity filters and linguistic rules to ensure variation across stems, structures, TLDs, and naming patterns.",
        ],
      },
      {
        heading: "Signals",
        items: [
          "Added RDAP lookups to identify availability and registration metadata.",
          "Added DNS checks to determine whether domains resolve.",
          "Added HTTP probing to detect active, parked, or error states.",
          "Integrated Google Ads Keyword Planner signals using a cached export workflow.",
        ],
      },
      {
        heading: "Scoring",
        items: [
          "Implemented a weighted scoring model that blends availability, SEO signals, linguistic heuristics, and LLM-based evaluations.",
          "Developed a top-20 ranking algorithm with availability bonuses and diversity enforcement.",
          "Generated structured markdown run summaries that include tiered signal counts, availability, and scoring metrics.",
        ],
      },
      {
        heading: "Automation",
        items: [
          "Set up scheduled GitHub Actions to run DDE daily/weekly, produce run summaries, and persist run artifacts.",
          "Structured the pipeline to support future migration to Neon Postgres for long-term analytics and historical comparisons.",
          "Integrated run outputs into internal workflows for evaluating and purchasing the best domains.",
        ],
      },
    ],
    learningFocus: [
      "Balancing heuristic scoring with LLM-based semantic evaluation to create more robust, interpretable ranking functions.",
      "Designing a pipeline that blends availability, SEO, linguistic modeling, and real market comps without overfitting to any one signal.",
      "Automating discovery so new high-quality candidates emerge consistently without manual searching.",
    ],
    strategyNotes: [
      "Positions domain discovery as a disciplined workflow blending availability, heuristics, and market-aligned patterns.",
      "Designed to scale gradually as more signals (comps, traffic, keyword trends) are integrated over time.",
      "Supports a long-term approach to building a 25–50 name portfolio through weekly automated candidate refinement.",
    ],
    lessons: "Making names was easy. Knowing which ones to throw out was the real work.",
    nextStepsTitle: "Where I’d take it next",
    nextSteps: [
      "Add past sale prices, so scores and prices rest on real comparisons.",
      "Move from CSV files to a database, to compare runs over time.",
      "Have an agent grade each pick as a strong buy, a buy or a miss, and explain why.",
      "Look at expired and newly dropped names too.",
    ],
    detailUrl: "/newsletter/domains/archive",
    detailLabel: "Read the past issues",
    images: [
      {
        src: "/images/portfolio/DDE-RunSum.png",
        alt: "Domain Discovery Engine scoring summary",
        caption: "Representative weekly run summary showing top-20 candidates, availability, and scoring metrics.",
      },
    ],
  },
  {
    id: "csv-tools",
    name: "csvMend",
    title: "csvMend & Data Utilities — Pragmatic Data Cleanup Tools",
    status: "Prototype",
    placement: "earlier",
    blurb: "Repairs messy spreadsheet exports from the command line.",
    tagline: "Small, focused tools for cleaning, deduplicating, and reshaping CSV data.",
    cardStack: ["Python", "Pandas", "CLI"],
    cover: {
      src: "/images/portfolio/csvMend-Features.png",
      alt: "csvMend feature list",
      fit: "cover",
      background: "#1E1E1E",
    },
    summary:
      "csvMend and related utilities are targeted tools for cleaning and transforming CSV files, aimed at analysts, indie hackers, and builders who need quick, repeatable scripts rather than full-blown data platforms.",
    techStack: ["Python", "Pandas", "CSV CLI Utilities"],
    details: [
      {
        heading: "Core tools",
        items: [
          "Built a collection of Python/Pandas scripts that handle common cleanup tasks such as trimming whitespace, normalizing column names, dropping empty rows, and fixing basic type issues.",
          "Implemented flexible deduplication flows that can key on one or more columns, with options to keep first/last rows or aggregate duplicates.",
          "Created utilities to split, merge, and filter CSV files so that repeated manual spreadsheet work becomes a single command.",
        ],
      },
      {
        heading: "Workflow",
        items: [
          "Designed the tools to be runnable from the command line with simple, predictable arguments so they fit easily into ad hoc workflows.",
          "Documented common patterns (e.g., ‘clean + dedupe + export subset’) as reusable recipes that can be copied into new projects.",
        ],
      },
      {
        heading: "Packaging",
        items: [
          "Packaged the most useful scripts into a small product bundle that can be shared outside the codebase, testing whether there is demand for paid micro-utilities.",
        ],
      },
    ],
    learningFocus: [
      "Validating whether narrowly scoped, high-leverage utilities can provide enough value to support micro-product pricing.",
      "Exploring how to package raw scripts in a way that non-engineers can still adopt with minimal friction.",
      "Testing a repeatable pattern for future data-focused tools, from local scripts to potential hosted APIs.",
    ],
    strategyNotes: [
      "Positions csvMend as a low-friction entry point into a broader set of data quality tools under the 3EF umbrella.",
      "Acts as a proving ground for distribution, onboarding, and pricing models for small, utility-style products.",
      "Provides a practical complement to heavier projects like VeilMark and DDE, emphasizing ‘useful today’ data plumbing.",
    ],
    nextStepsTitle: "Where I’d take it next",
    nextSteps: [
      "Put the most common cleanups behind a small web API, so other apps can call them.",
      "Add a page where you upload a CSV, pick a recipe and download the result.",
      "Write up before-and-after examples that show the time saved.",
    ],
    images: [
      {
        src: "/images/portfolio/csvMend-Features.png",
        alt: "csvMend CSV feature overview",
        caption: "csvMend CSV feature overview showing key options.",
      },
    ],
  },
  {
    id: "devkit",
    name: "Devkit",
    title: "Devkit: The Workshop for Small Tools",
    status: "In use",
    placement: "bench",
    blurb: "The task scout, a website auditor and small command-line tools.",
    tagline: "A workshop of separate tools, from a website auditor to an agent that finds my next task.",
    summary:
      "Devkit started as a way to scaffold small command-line tools. It became the home for tools that never needed their own repo, including the Domain Discovery Engine and PostStream. The two in use now are the task scout and the Website Upgrade Audit.",
    techStack: ["Python", "LangGraph", "OpenAI API", "Typer", "GitHub Issues", "Claude Code"],
    learningFocus: [
      "Can an agent find worthwhile work across my repos without inventing it?",
      "How do you keep an AI planner inside safe limits?",
      "Which small tools deserve to become products?",
    ],
    details: [
      {
        heading: "Task scout",
        items: [
          "Reads my repos each week and files suggestions as GitHub issues, with evidence for each.",
          "A script checks every task, blocks repeats, and refuses to mark one approved. Only I can do that.",
        ],
      },
      {
        heading: "Website Upgrade Audit",
        items: [
          "Fetches a site, takes screenshots, and checks structure, usability, search and copy.",
          "Writes a scored report with an upgrade plan, as Markdown and PDF.",
          "The AI plans the steps. A fixed set of rules checks that plan before it runs.",
        ],
      },
      {
        heading: "Tool starter",
        items: ["One script sets up a new command-line tool, with packaging and license checks in place."],
      },
    ],
    lessons: "A rule that a script refuses to break is worth more than one the agent was told to follow.",
    nextSteps: ["Learn from which suggestions I approve and which I close.", "Add tests to the website audit."],
  },
  {
    id: "agentic-experiments",
    name: "PostStream and agent experiments",
    title: "Agentic Experiments — Multi-Agent Prototypes & Content Workflows",
    status: "Parked",
    placement: "bench",
    blurb: "Agents that plan, write and edit social posts. It never published one.",
    tagline:
      "A research track exploring how multi-step and agentic workflows can improve content creation, evaluation, and decision support.",
    summary:
      "This was a research track on multi-agent patterns, revision loops and stateful workflows. The question was when agents working together beat a single prompt, and which patterns could support real 3EF projects. PostStream, a planner, writer and editor for social posts, was the main one.",
    techStack: [
      "Python",
      "LangGraph",
      "TypeScript",
      "Next.js",
      "OpenAI API",
      "Custom Multi-Agent Loops",
      "Jupyter Notebooks",
      "VS Code",
    ],
    details: [
      {
        heading: "Core experiments",
        items: [
          "Prototyped multi-agent workflows (planner → writer → editor → revisor) to generate and refine content across X, Reddit, and LinkedIn.",
          "Designed evaluation loops where a second agent critiques or validates the output of the first agent, enabling structured revision.",
          "Explored lightweight graph-based sequences for state management, including explicit memory stores and iterative decision branches.",
        ],
      },
      {
        heading: "Prototypes",
        items: [
          "Tested agentic flows for DDE grading — categorizing Strong Buys, Buys, and Misses using LLM reasoning and justification layers.",
          "Built early PostStream cycles that turn rough ideas into channel-specific posts with consistent tone and formatting rules.",
          "Validated how agent-based approaches can support founder workflows: brainstorming, summarizing research, and producing long-form content.",
        ],
      },
      {
        heading: "What I learned from cycle to cycle",
        items: [
          "Created sprint-based learning plans to iterate on core patterns like reflection, self-critique, evaluator agents, and tool calling.",
          "Captured findings on when agentic flows provide real lift vs. when they add unnecessary overhead compared to a single LLM call.",
        ],
      },
      {
        heading: "Used in other projects",
        items: ["Used agentic insights to refine detection prompts for VeilMark and improve DDE scoring explanations."],
      },
    ],
    learningFocus: [
      "Determining when multi-agent workflows materially improve quality and reliability compared to single-prompt generation.",
      "Understanding the tradeoffs between graph-based state orchestration, explicit evaluator loops, and simpler sequential prompts.",
      "Testing whether repeatable patterns can be standardized into reusable modules for future indie products.",
    ],
    strategyNotes: [
      "Acts as a research sandbox that informs concrete product development — particularly PostStream and DDE scoring.",
      "Helps define a reusable agentic architecture that could become part of the 3EF internal toolkit.",
      "Supports long-term positioning of 3EF as an indie shop applying modern AI patterns to real workflows, not just demos.",
    ],
    lessons:
      "Saving what an agent did isn’t memory, and memory isn’t learning. PostStream could store its past work, and never got better from it.",
    nextStepsTitle: "Where I’d take it next",
    nextSteps: [
      "Pick the one or two patterns that worked and use them in a real project.",
      "Write up which agent patterns helped and which only added overhead.",
    ],
    relatedPost: {
      href: "/blog/bts-building-poststream",
      label: "Read how PostStream was built",
    },
  },
  {
    id: "interrogation-room",
    name: "Interrogation Room",
    title: "Interrogation Room: An AI Detective Game",
    status: "Prototype",
    placement: "bench",
    blurb: "A detective game with four AI suspects who lie, and code that knows the truth.",
    tagline: "Question four AI suspects who lie. The code knows the truth.",
    summary:
      "One case, four suspects, and all of them are lying about something. You question them and press on contradictions. The AI plays the suspects, while the truth of the case stays fixed in code.",
    techStack: ["Next.js", "TypeScript", "OpenAI API", "Vitest"],
    learningFocus: [
      "Can a model play a convincing liar without giving the case away?",
      "Can code judge a contradiction fairly, with no AI in the ruling?",
    ],
    details: [
      {
        items: [
          "The facts of the case are fixed in code. The model only performs the suspects.",
          "When you press a contradiction, code decides whether you’re right.",
          "A guard stops a suspect from revealing anything you haven’t earned yet.",
          "A practice mode plays the whole case with no AI and no API key.",
        ],
      },
    ],
    lessons: "The same split keeps working: the model performs, and code decides.",
    nextStepsTitle: "Where I’d take it next",
    nextSteps: [
      "Get someone else to play it, and see where they get stuck.",
      "Add a second case, to test whether the engine works beyond one story.",
    ],
  },
];

/** Where a project's full details live. */
export const projectHref = (p: Pick<PortfolioSection, "id">) => `/portfolio/${p.id}`;
