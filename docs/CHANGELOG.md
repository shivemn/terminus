# Changelog

## 31 December 2026

- **Twelve new tools, 152 in all.** AI coding agents, MySQL, DynamoDB, Iceberg, Trino, Ray, Slurm, Temporal, eBPF, HashiCorp Vault, Okta and Bazel. They were chosen by how many of 37,530 job listings ask for them and whether anybody can practise them free. NetSuite and Workday are asked for often, but have no free place to practise, so they were left out. Job ads still say Cursor, which was renamed Grok Build in November, so the page gives both names.
- **Seven new routes and one draft finished.** Engineering manager, ML and AI infrastructure engineer, strategy and operations, recruiter, IT systems engineer, supply chain and procurement, and AI research. AI safety now has evidence too. The eight rest on 442 listings from companies' own job boards, and each new route has an interview guide. Words that every company repeats in its ads, such as "our hiring process", aren't counted. Nine routes are still drafts. Analog design stays one, because its 21 listings came from only eight companies.
- **Five new topics and six projects** for those routes: managing people, recruiting, supply chain, company laptops and phones, and doing research. The projects include a structured interview kit, a reorder plan, a small training cluster and reproducing one result from a paper.
- **191 more books, readings, videos and practice places,** 1,363 resources in all. They went to the thinnest pages first. Every tool and topic now has something to read and to watch, and only Laravel has nowhere to practise. 101 pages still have no book.
- **A smaller search file.** It leaves out words a search never needs, which saves about 13 kB. Some of that went to the headings under "What it covers", so searching "bullwhip" now finds supply chain.
- **14 more papers, 503 in all.** Among them is the 2025 trial in which experienced developers were 19% slower with AI, on the page about AI coding agents.
- **Twelve new system designs, 86 in all.** A coding agent, training large models, a password manager, software updates, a data warehouse, an A/B testing platform, a serverless platform, a database spread over many machines, content moderation, protection from traffic floods, code hosting and a package registry. What each says about a real company comes from that company's own page. Three labels in older designs that were cut off or ran over a box are fixed, and the content check now catches cut-off labels.
- **Five new interview guides, 19 in all.** Sales development, product marketing, accounting and financial crime checks, flight software with simulation and hardware test, and networks with data centers. The steps come from employers' own pages where they publish them, and the guide says so where they don't. Technical account managers and fraud data scientists joined existing guides, so every job route now has one.
- **Ten new routes and five drafts finished.** Fraud data scientist, network software engineer, data center technician, technical account manager, flight software engineer, product marketing manager, sales development representative, accountant, hardware test engineer and simulation engineer. Quant researcher, quant developer, VLSI engineer, KYC and AML analyst and solutions architect now have evidence too. The 15 rest on 707 listings from companies' own job boards. 41 more job titles sit on these and existing routes, each posted by at least three companies. Ten routes are still drafts, because fewer than 20 listings were found or nobody has looked yet.
- **Nine new tools.** Laravel, Cypress, Polars, BigQuery, ClickHouse, Flink, vLLM, CUDA and LTspice, each with a short lesson and an exercise. The job matcher now sends these words to their own page. BigQuery has no video, because no good one turned up.
- **98 more books and readings.** Most go to topics that had no book, from The Book of Proof and Dive into Systems to Learn Go with Tests and the CS 161 security textbook. Each points at exact chapters.
- **75 more videos and 46 more practice places.** The videos are mostly a second voice for topics that had one. The practice page now lists 319 places, and the thin groups for testing, design and mobile apps have grown. Pages say when something is insecure on purpose, needs an account or can cost money.
- **59 more certifications,** 121 in all. Each issuer's own page was opened, and exams that end soon were left out.
- **17 more repos, 324 in all,** with new groups for flight software, networks, chips, money and data engines. Two more papers, on ClickHouse and Flink.
- **Papers for the remaining pages.** 146 more free papers, 487 in all. Papers now show on 474 of the 479 topic, tool and project pages. Many projects share a paper with the skill they practise, and their section says you can finish the project without reading it. SAS, Render and three projects (a demo app, a building's electrical installation, market sizing) have none, because no good free paper turned up. Every arXiv paper on the list was also checked for withdrawal, and none has been withdrawn.
- **A Research page.** Every paper in one place, by subject, with search, a subject filter, and Save and Mark as done. It is in the menu before Certifications and opens with a link to the machine learning research guide. With eight links, the menu button now appears up to 940 pixels wide.
- **Research papers on topic pages.** 341 free papers, two or three on each of 203 topic and tool pages. Corporate finance has one. Each says what it found, which parts to read first and what to know beforehand. Every one was opened, and its title, authors and main figures were checked against the paper itself. Links go only to arXiv, publishers, authors, or copies that carry permission. A link below searches arXiv for more, and says those results aren't checked. The papers are in search too. Topics without a good free paper don't have the section.

## 30 December 2026

- **Machine learning research.** A guide to starting research: how to read a paper, one paper worked through, our own small test of its claim with the code and results, eight papers in order, how to write up what you find, where to share it, and ways in from India. Topics and three machine learning jobs link to it, and so does search.
- **SQL interview question fixed.** The Top Three Salaries question on the SQL page had lost its last words, and a test now catches text cut short like this anywhere in the content.
- **Subject colours no longer look like warnings.** Algorithms, Theory, Web development, Security, Games and Electronics have new colours, and so do the Data and Infrastructure lines on the Roles map and “Outside services” in system diagrams. Red, orange and brown now only mean that something needs attention.

## 29 December 2026

- **The home page answers on the page.** Choose From and To and your route appears under the ticket: the first stops, the time, what was left out and how the route was checked. Each stop opens directly. Until then it shows one real example. The map of jobs is now a view on the Roles page, with its own “Starting as” choice. The example animation, the sample stop and the scrolling maths-to-data-science explainer are gone, and the page downloads a third of what it did.
- **A simpler interface.** Every page has one plain heading per section, one filter bar design, one set of type sizes and one name for each action (“Save”, “Mark as done”). Repeated facts, count tiles and decoration are gone. Long groups open with two rows and a “Show all” button, and a role page starts you on your next stop with a real button. Menu links fit on one row from 900 pixels. See the [audit](UI-AUDIT-2026-12.md).
- **Match a job (prototype).** Choose any of the 376 job titles, or paste one ad, to see which skills are missing and get a route through only those stops. For a job title it uses Terminus's own hiring list and says whether that list was checked against real listings. It asks before reading a résumé, and hides emails, phone numbers, links and lines like “Address:” when you paste one. You can tick your skills instead. For an ad, it separates required from nice to have, knows that “AWS, Azure or GCP” means any one, shows the line behind each match and lets you correct it. It matches words in the browser, so neither text is uploaded or saved. On 12 real ads it hadn't seen, it found 124 of 138 skills, and 10 of its 158 matches were wrong: see `research/matching-2026-12.md`.
- **A résumé button on the homepage.** “Check my résumé” now sits under “Plan my route”, in place of a small line of text further down.
- **SQL, step by step.** The SQL page now teaches the subject: nine lessons on one small shop, each with the idea, a query and its result, a mistake that looks right, exact places to read and watch, and exercises from warm-up to stretch. A five-question checkpoint says when to move on, then come seven interview questions. Ticks stay in the browser. Every result shown is checked by running its query. This is a trial on one page before any other topic gets it.
- **Fixed:** on tool pages, the bar for moving between topics slid under the header when the menu took two rows. Links into a page could also still stop a few pixels too high now and then, because the header's height wasn't known yet.

## 28 December 2026

- **Practice for every topic and tool.** The last 97 without any now have some: 85 more places, each with an exercise and answer. They include Spring PetClinic, Stanford’s parallel computing assignment, Splunk’s Boss of the SOC data, a self-driving racing car course, the RPA Challenge and a live SAP trial. The page now lists 273 places, with new groups for mobile apps and business software. Pages say when something needs an account, runs out or costs money.
- **Fixed:** the Exponent question bank has moved to Aced, so the link and name changed.
- **Fixed:** on tablet-width screens the two-row header covered the top edge of whatever a link jumped to. Links now stop below the header at every width, and the site check tests it.
- **A smaller search index.** Results that carry their own link no longer repeat it as an id.

## 27 December 2026

- **Thirteen new routes.** Forward deployed engineer, solutions engineer, developer advocate, technical program manager, GPU performance engineer, Linux kernel engineer, database engineer, search and recommendation engineer, detection and response engineer, GRC analyst, identity engineer and perception engineer, each checked against 32 to 60 listings on companies' own job boards. AI safety engineer is a draft, because only 16 listings matched. 29 new job titles sit on these and existing routes.
- **A Topics page.** Every study topic and project by subject, with search and filters. Until now a topic could only be reached through a role, a tool or the search box.
- **25 new topics, 22 tools and 27 projects**, with 138 new resources. New ground includes kernels, storage engines, ML compilers, detection engineering, digital forensics, privacy, quantum computing and customer discovery.
- **A video for every topic and tool that had none.** 82 stops had nothing to watch. Each now has a talk or course that was opened first, with the exact lectures or chapters to watch. Where a video covers only part of a topic, the page says which part.
- **Practice: 188 places, up from 96.** 92 new ones, each with an exercise and answer: MIT problem sets for maths, electrical engineering and economics, Pac-Man projects for AI, live malware traffic, cloud permission puzzles, SRE workshops, and test apps to automate. Two new groups, for testing and for circuits.
- **22 more readings**, including Speech and Language Processing, High Performance Browser Networking, Beej’s network guide, How To Scale Your Model and the Site Reliability Workbook.
- **307 repos, up from 200.** All 100 from a list of free alternatives to paid tools, each with a reading exercise and checked start files, plus a shelf for specialist fields. Repos can say which paid tool they replace, and the page can filter by it. Archived and stale repos are labelled.
- **74 designs, up from 64:** CI/CD, access control, LLM serving, vector search, fraud detection, change data capture, a DNS resolver, a secrets manager, a cluster scheduler and a feature store.
- **62 certifications, up from 43**, each priced from the issuer's own page. Several well-known ones are missing because their price couldn't be confirmed: CISSP, CISA, PMP, AWS Security Specialty and eJPT.
- **Kept light.** The home page now loads each job's hiring list when its card opens, so it stays under its size limit with 13 more routes. The search index lost its repeated words; its limit went from 95 to 110 kB.
- **Fixed:** eight chapter references to Dive into Deep Learning that a new edition had renumbered; a test that failed on a cold disk; and How routes are checked, which described only one way of collecting listings. Design diagrams no longer scroll sideways on a 1280-pixel screen.

## 4 December 2026

- **200 repos, picked from GitHub's most-starred of all time.** 100 more, each opened and its start files checked, in six new topics (machine learning libraries, apps built on language models, coding agents, browsers and scraping, self-hosted apps, component and chart libraries) and the existing ones: from TensorFlow, scikit-learn and the TypeScript compiler (now in Go) to Bun, Zed, Ladybird, FFmpeg, Home Assistant and Playwright. A literal top 200 would include activation scripts, VPN clients and leaked AI prompts, so those were skipped. Long repo names now wrap on phones.
- **Practice: 88 places, up from 56.** Seventeen new ones, including Codewars, Advent of Code, the USACO Guide, SQL Murder Mystery, SQLZoo, Deep-ML, JavaScript30, SadServers, CryptoHack, OWASP Juice Shop and Nandgame, and fifteen already-checked ones that were missing from the page, such as NeetCode 150, DataLemur and Gandalf. A new group for aptitude and quick maths.
- **Tools: 109, up from 96.** New stops for AWS, Playwright and Cypress, load testing with k6 and JMeter, Ruby and Rails, PowerShell and SAS, and seven existing stops now on the shelves: Python in depth, HTML and CSS, mainframes, design verification, microcontrollers, real-time operating systems and embedded Linux.
- **Certifications: 43, up from 34.** CKAD, KCNA, AWS Developer, Data Engineer and AI Practitioner, Databricks Data Engineer Associate, Google Professional Data Engineer and Associate Cloud Engineer, and Google IT Support, each priced from the issuer's own page.
- **Smaller fixes.** Design tiles drop the word "Design" ("URL shortener", not "Design a URL shortener"); the designs page suggests five to start with instead of a note; job role cards no longer say "Real listings summarised"; the footer keeps only "How routes are checked" and GitHub, since the page links are already in the header.

## 3 December 2026

- **Twenty-two more system designs, 64 in all.** Apps: nearby friends, a digital wallet, dating matches, live comments, an online auction, a stock broker, a price tracker, a news aggregator, fitness tracking, shopping cart and checkout, Pastebin, calendar scheduling, Reddit-style voting and ranking, a multiplayer game server, ad serving and link previews. Building blocks: a distributed lock, logging and tracing, an API gateway, feature flags, webhook delivery, and like and view counters. Each cites what a real company published: Snap, Square, Tinder, LinkedIn, eBay, Zerodha, Google, Strava, Amazon, GitHub, Reddit, Riot Games, Uber, Netflix, Meta, Stripe, Razorpay and Slack.
- **Ten more system designs, 42 in all.** The classic questions that were missing: a unique ID generator, a load balancer, a content delivery network, object storage, full-text search and trending topics (top K) as building blocks, and ride hailing, a payment gateway, an email service and a game leaderboard as apps. Each has a diagram with flows to follow, our numbers, key decisions and what breaks first, and "How the real ones built it" from the companies' own posts and docs, every one opened and checked: X (Twitter) on Snowflake, search indexing and trends, Discord, GitHub's GLB, Meta's Katran, Cloudflare, Netflix Open Connect, Amazon S3, Dropbox's Magic Pocket, LinkedIn's Galene, Uber's Ringpop and H3, Stripe, Razorpay, Fastmail, AWS and Redis.

- **50 more repos, 100 in all, in 27 topics.** New topics: small projects to start with (app ideas, 30 Days of Python, 30 seconds of code, first pull requests), lists to keep open while you build (free APIs, free tiers, public datasets), AI from scratch (micrograd, minbpe, llm.c, nanochat), running models for real (PyTorch, vLLM, Ollama, LangChain), infrastructure you'll run at work (Kubernetes, Docker's engine, Ansible, Grafana, Elasticsearch, Protocol Buffers), how front-end tools work (Next.js, Vite, Svelte, Tailwind, three.js, D3), editors and apps (VS Code, Neovim, Electron, Flutter), games, graphics and vision (Godot, Dear ImGui, OpenCV), and security from the attacker's side (PayloadsAllTheThings, SecLists, Ghidra). Node.js, Rust, Git, SQLite, Express, Gin, NestJS, json-server and Hugo joined existing topics. Every start path was checked against the repo's file list, and the claims that depend on a README (line counts, sample data) against it. The page now says most, not all, are among the most-starred.
- **Two new job routes, as drafts: KYC and AML analyst, and Pega developer.** Each has new stops (anti-money laundering and KYC, read from the FATF Recommendations and RBI's KYC Direction; Pega Platform, from Pega Academy's free System Architect mission) and new projects, two of them on IBM's synthetic AMLSim transactions. Pega is on the tools page.
- **Eight new job titles:** KYC analyst, transaction monitoring analyst, credit analyst, Pega system architect, AI agent developer, ML platform engineer, cloud support associate and low-latency C++ developer.
- **Gaps filled in existing roles.** Certificates for routes that had none: ServiceNow CSA, SAP Certified Associate, dbt Analytics Engineering, Azure Database Administrator (DP-300) and AWS Machine Learning Engineer. Solutions architect, agentic AI engineer and inference engineer now have an interview guide, and Pega developer joins the IT services one.
- **Fixed after a walk through the site:** where a role's route check and its listing summary used different samples (30 and 40 listings), the summary now says so; the planner's controls line up at the top; chip rows wrap on wide screens instead of hiding chips past the edge; repo file links with spaces in their path are encoded; a search for "plumb" finds the repo topics Plumb can explain; licence names on repos are written one way; and the README and design notes had old counts (184 titles, 41 routes, 78 tools and so on), now current.

- **A Repos section.** A new menu item after Tools, built the same way: shelves, topics, and a page per topic. It holds 50 repositories picked from GitHub's most-starred, keeping the ones that teach: study plans, algorithms in code, system design, languages, AI courses and model code, and famous codebases from Linux and CPython to Redis, Flask and React. Each repo says what reading it gives you, the files to start at (each one checked to exist), its kind, language and licence, and when it was checked. Code in Python, Java, JavaScript or TypeScript gets an "Explain it with Plumb" button; other code says which language Plumb can't read yet. Topics show in search, and the monthly link check covers every repo and start path.

## 28 November 2026

- **Every page is built from the same kit as the home and tool pages.** All roles, each role page, Tools, each stop, Practice, Certifications, Designs, each design, How routes are checked and the not-found page now open with the yellow sign and an at-a-glance card, use a row of chips to jump between sections, and number their sections like the home page. Lists became cards that lift on hover, with a coloured bar for their line or area; short lists of jobs and topics became small tiles. Role pages put what the job looks like, real openings, and interviews and certificates in their own boxes, with the skills from listings as yellow bars. Stop pages now use the tool page layout. The shared styles are the k- classes in global.css, and the topic boxes, learn tiles and role tiles are components the tool and stop pages share.

## 27 November 2026

- **Tool pages are boxes now.** A card at the top gives the study time, what the tool builds on and leads to (as links), and how many job titles ask for it. The sections are numbered like the home page. Each topic in "What it covers" is a numbered box, with a bar that fills as you go through them. "Where to learn it" is one framed card of Read, Watch and Practise tiles, plus any other options. "Which roles ask for it" is tiles grouped by when the job needs it, coloured by line; long groups show 24 and fold the rest away. Concept pages keep their old picks layout.

## 26 November 2026

- **The home page's List view is now tiles.** Pick a line and its jobs appear as small boxes under a coloured heading, one job name each, rippling in. With All lines picked, the list points to the All roles page instead of repeating it. A search still shows matching tiles from every line. Phones open on that pointer, with the line chips just above it.

## 25 November 2026

- **Home page in six numbered sections.** 01 the ticket and the ride, with a strip of what's on offer. 02 "Where could you go?": a search box, a Map/List switch and one chip per line. All lines shows the full network map. One line opens three panels: what the line is, its stops (with where you can change to other lines) branching into its jobs, and a card for the job you pick. The card works out your own route from the ticket: how many stops are behind you and how long the rest takes. On a phone the page opens on the list, and the card slides up from the bottom. The list says which routes are checked against listings and which are drafts, and searching finds every job title, not only routes. 03 one real stop opened up (pandas, stop 3 of 7 from a maths degree to data scientist): why it's there, then what to read, watch, practise and build. 04 "How it works" on a dark band, the same three scrolling steps. 05 "Recommendations with reasons": listings checked against, routes checked, free resources and chapter references, all counted at build time. 06 a yellow closing band that takes you back up to the ticket.
- **How routes are checked**, a new short page at /method, linked from the home page and the footer.

## 15 November 2026

- **A redesign with motion.** Warm paper background with a faint dot grid instead of plain white, in light and dark. The light/dark button is now a switch whose sun turns into a moon, and the new theme spreads out in a circle from it. Every button gives a small press when clicked, sections rise into place as you scroll, and moving between pages fades instead of flashing.
- **Home page.** The ticket is at the top, and both lists are now ones you can type into, so "data sci" finds Data scientist without scrolling 300 jobs. Fill it in and the ride beside it plays your own route. The network map draws itself in and can be filtered to one line, zoomed and dragged; picking a job opens a card with the stations it calls at and where it meets other lines. "How the route is worked out" is now three steps with a real route that rearranges itself as you scroll. On a phone the masthead is one row with a menu, and the job list folds by family.
- **Role pages.** How long is left and how far you've come stay pinned under the masthead with a progress bar. The route is one unbroken line with slim week labels instead of boxes. Ticks spring in, the next stop pulses, and the stop panel has Previous and Next, with Mark as done always at the bottom. The calendar and the link for another device fold away until you want them. A job's name flies from the link you clicked into the role page's board.
- **Fixed:** links shared from the site, and the sitemap, pointed to terminus.pages.dev instead of terminus-317.pages.dev, where the site lives.

- **Stochastic processes, Go and vector search.** Lorig's open lecture notes on applied probability and stochastic processes (CC BY-SA, with solutions), Go by Example, and the SIGMOD 2027 DYLAN paper on filtered vector search.
- **LLM serving gaps filled.** Prefix caching, chunked prefill, disaggregated prefill and decode, parallelism for serving, and benchmarking, each from vLLM's own docs.
- **Free tiers for projects.** Software project briefs point to free-for.dev for free hosting and databases.
- **AWS Skill Builder rechecked.** Its Cloud Practitioner Essentials course is free with an account and now sits under cloud basics.
- **Checked and left out.** From the latest X posts: a 'PhD-level' cybersecurity dataset (anonymous, gated, its own page contradicts the post), a YouTube playlist list whose links are all empty, and diagram images with no source or licence.

## 14 November 2026

- **New stops and topics.** Authentication and authorisation (OWASP, OAuth 2.0 Simplified, OktaDev, PortSwigger); embedded Linux (Bootlin, Buildroot, Yocto) and startup code and linker scripts for microcontrollers (Memfault), plus an Embedded Linux engineer title; A2A and a production checklist for agents (A2A docs, OWASP LLM06, Anthropic, OpenTelemetry); LoRA variants from their papers, correcting two errors in the post that suggested them.
- **New resources.** Karpathy's training recipe, llm.c and nanochat (not nanoGPT, which its author has deprecated); four Claude Academy courses; two OpenAI Academy Builder Bootcamp recordings; two IBM SkillsBuild courses, noted as needing a free account.
- **Light and dark mode button** at the top right of every page. It remembers your choice; without one, your system setting decides.
- **23 new designs, 32 in all.** Fifteen apps (photo sharing, video on demand, music, video calls, file sync, collaborative editing, autocomplete, notifications, flash sales, hotel booking, maps, nearby search, fantasy sports, a code runner and recommendations) and eight building blocks (message queue, key-value store, distributed cache, web crawler, metrics, stock exchange, job scheduler and ad click counting). Each has the same diagram, flows and right-hand panel as the rebuilt nine. Every company claim was checked against that company's own post, paper or docs. The designs page now lists building blocks in their own section, and each design suggests up to eight related ones instead of listing all of them.
- **Every design rebuilt around a diagram.** All nine designs now open with an architecture diagram you can follow request by request: pick a flow and each step lights up its path, and every box links to the stop that teaches it. The text is shorter. Numbers we assumed are labelled and sit next to real figures with their sources, and a panel on the right shows what each company published about its own system, from its own posts only. Every company link was opened before it went in, and the build refuses unchecked ones.
- **24 more routes checked against job postings.** 644 Naukri listings, each opened and tagged, for routes from Salesforce developer to PLC engineer. Only listings matching the role count; thin markets were widened to 0–2 years and say so. Main changes: threat detection onto the hiring list for security engineers, monitoring for MLOps, accounting for risk analysts, APIs and cryptography for blockchain developers; a few tools that under 20% of listings name moved to the first year. Mainframe developer stays a draft because entry-level listings are too few. Method in research/postings/README.md.

## 11 November 2026

- **Every section is now checked, and the build enforces it.** The last eight unchecked sections were opened in a browser and fixed where they were wrong. Trailhead's hands-on work happens in a free Trailhead Playground, not a Developer Edition org. Apex and integration now point to Trailhead's Apex Integration Services module, because the Admin Beginner trail doesn't cover them. ServiceNow's integration learning path couldn't be found, since its learning has moved behind a sign-in at ServiceNow University, so that link now goes to ServiceNow's public Scripted REST APIs guide. The SAP course moved to a new address; its lessons are reading, not video, and open without an account. The Atlassian agile pages and MIT 16.660J were confirmed as they were. `npm run validate` and the build now fail on any section that isn't `verified: true`.

## Every stop says what it covers; gaps from cheat-sheets.org

- **Every stop now lists its subtopics**, more than 1,500 of them across 240 stops, from proofs and Kubernetes to accounting and power systems. Validation now fails if a stop lists fewer than four.
- **Six new tools that were missing:** regular expressions, Vim, LaTeX, Maven and Gradle, MATLAB (with Octave as the free alternative) and Scala. They're on the Tools page and on the routes that use them, such as MATLAB in the first year for electrical, power electronics and telecom, and LaTeX for statisticians, economists and actuaries.
- **Cheat sheets to keep open,** linked straight from each tool's own publisher: Git (GitHub), Docker, kubectl, pandas, matplotlib, Posit's R sheets, Vim, MDN's regex sheet, GitHub's Markdown guide and Paul Dawkins's calculus sheet.
- Other topics from cheat-sheets.org now appear as subtopics where they belong: UML and design patterns under object-oriented design, VHDL under Verilog, VBA under spreadsheets, PowerShell under the shell, GraphQL and gRPC under API styles.

## Designs

- **A new Designs section** with nine worked system designs: a URL shortener, a rate limiter, a chat app, a news feed, live streaming for a cricket final, a UPI payments app, ticket booking for a rush, food delivery dispatch and an AI chat assistant. Each one covers requirements, back-of-the-envelope numbers with the working shown, the API, the data model, the architecture, how requests flow, deep dives, trade-offs and what breaks first.
- **What they actually built:** each design ends with what real companies did, every point numbered to the company's own write-up: Discord's move from Cassandra to ScyllaDB, Twitter's timeline fan-out, Instagram's IDs, Stripe's and Cloudflare's rate limiters, Hotstar's 25-million-viewer match, NPCI's UPI volumes, DoorDash's dispatch optimiser, Uber's H3 and vLLM's PagedAttention. Every source was opened and read before anything was taken from it.
- Stop pages link to the designs that use them, designs show up in search, and the monthly link check covers design sources.

## Three project levels on every route

- **Pick a beginner, intermediate or advanced project** on any route. The beginner one is small and quick, the intermediate one is what most freshers should show at an interview, and the advanced one is for standing out. The planner swaps your choice in and keeps it as the last stop.
- **96 new projects, each with a full brief.** Beginner ones include a URL shortener, a personal site, an Excel dashboard, a Postgres load, a ladder-logic set and an SEO audit. Advanced ones include a chat service that scales across servers, a component library, a streaming pipeline, an end-to-end ML system, training a small language model from scratch, Kubernetes with GitOps, a detection lab, a responsible disclosure, a RISC-V core, an SDR receiver, a rooftop solar design and a real consulting engagement.
- **Advanced AI projects with measurable targets:** a production-grade agent (the AI engineer default), and for related titles an MCP server suite, a cost-aware model router, and an evaluation harness that blocks bad releases.

## Deeper stops: AI engineering and system design

- **Stops now say what they cover.** Each one lists its subtopics in the order you'd learn them, with what you should be able to do for each. It's on the stop's page and in the stop panel. AI and system design come first; the other areas follow.
- **Seven new AI stops:** Python in depth, AI agents and tool use (including MCP), fine-tuning (LoRA, QLoRA, DPO), serving LLMs fast and cheaply (KV cache, batching, quantisation, vLLM), securing AI systems (OWASP's LLM Top 10), multimodal models, and designing AI systems. The AI engineer route picks up Python in depth and agents in the first year, and the rest as extras.
- **System design is now six stops plus the capstone:** scaling and load balancing, caching, replication and sharding, API styles (REST, GraphQL, gRPC, WebSockets), microservices patterns, and designing for failure. Distributed systems, messaging, Redis and database internals list consistency models, consensus, delivery guarantees and isolation levels.
- **Parallel and GPU programming,** with Stanford CS149, NVIDIA's CUDA guide and the GPU MODE lectures.
- **Two free courses we were missing:** Stanford CS229 (Andrew Ng, 2018) and Berkeley CS285 on deep reinforcement learning.
- New free picks include Anthropic's Building effective agents, Hugging Face's agents, smol and audio courses, Chip Huyen on generative AI platforms, Amazon's Builders' Library on retries and caching, microservices.io, Martin Kleppmann's distributed systems notes and Hello Interview's system design guide. Every one was opened before it went in.

## Every route ends in a project; every link checked

- **Every job route now ends in a project,** placed last so it's what you finish before you apply. 30 new projects for the routes that didn't have one, from an order book in C++ and a VaR report to a dbt project, a COBOL batch job, a PLC sequence, a DC-DC converter, a building's electrical design, a design case study, a campaign and an attrition analysis. `npm run validate` now fails if a route's hiring list has no project.
- **Each project has a brief:** what to build, with ideas that fit India; a checklist of what it has to show; what to add if you have time; and how to present it. It's on the project's page and in the stop panel.
- **All 632 older resource sections have been opened and checked** (five sections on the new projects are still marked not checked). Nine links had moved and were fixed (3Blue1Brown, Figma, Valvano, the FreeRTOS book, Kimball, Feature Engineering, MIT 18.650, AWS Cloud Practitioner, Khan Academy).
- **A monthly link check.** On the 1st of each month a GitHub workflow checks every resource and certificate link, and opens an issue listing anything broken. Another opens a reminder each November to re-check routes against job listings. `docs/ROLES.md` explains both.

## Checked against real listings; electronics, electrical and business routes; 321 jobs

- **25 routes checked against 749 real listings.** For each, the first 30 entry-level Naukri listings were opened and tagged with the stops they ask for. The hiring lists changed where the listings disagreed: Python and a BI tool for data analysts, Java before Kotlin for Android, Kubernetes, Terraform and monitoring for DevOps, Azure for cloud engineers, C++ and RTOS for embedded, Node for full stack, TypeScript moved to the first year for frontend. Where a route keeps something the listings rarely name (data structures for SDEs), the page says why. Each checked route says so at the top and links to its listings in `research/postings/`; job titles on those routes say their route was checked.
- **Electronics and electrical (ECE, EEE):** analog design, robotics, PLC and automation, telecom and RF, power electronics and electrical engineer routes, and GATE EC and GATE EE. 13 new stops, from circuit analysis and signals to machines, power systems, PLCs and ROS, with free courses from MIT, Caltech, Northwestern and Virginia Tech. 33 new job titles, every salary and interview page checked. ECE and EEE graduates are new starting points, and there's an interview guide for core engineering jobs.
- **Business, consulting and marketing:** management consultant, marketing analyst, digital marketing executive, HR analyst, operations analyst and sales operations analyst, with 30 titles such as SEO analyst, MIS analyst, payroll executive and revenue operations analyst. New stops for case interviews, Lean and Six Sigma, marketing, Google Analytics, digital marketing and HR, and free Google Analytics and HubSpot certificates.
- 321 jobs and 8 exams in all. The map has a Business line, and the Chips line is now Electronics.
- Fixed the background picker running off the edge of a phone screen.

## Calendars, closest jobs, interviews, certifications and 248 jobs

- **Put your route in your calendar.** Pick the days and time you study and a start date; Terminus lays the remaining stops out as dated sessions at your weekly hours and downloads a calendar file for Google Calendar, Outlook or Apple Calendar. Each session names its stop and links to it.
- **Carry your progress to another device** with a link: ticks, skips, background and study time, no account. Opening it asks before adding anything.
- **Closest jobs from where you are,** on every route and in a "Welcome back" box on the home page: the jobs with the least left to learn, given what you've ticked and your background.
- **Interviews on the Practice page:** how interviews usually go for eleven kinds of job, round by round, with free places to practise each round and the stops worth revising. Questions people were actually asked link out to Glassdoor and AmbitionBox for every job, so they stay current on their own. Every role page says how many rounds to expect.
- **A Certifications page:** free certificates, and paid ones Indian recruiters ask for by name, with each issuer's own price as of November 2026 and the jobs each helps. ISC2's free entry certificate is listed as no longer free. Role pages list the certificates for that job.
- **Eight new routes and a new exam:** SAP consultant, mainframe developer, RPA developer, VLSI design engineer, game developer, blockchain developer, operations research analyst, actuarial analyst, and GATE mathematics. Two new lines on the map, Enterprise IT and Chips. 56 new job titles on these routes (SAP modules, verification and physical design, Unity and Unreal, actuarial trainee and more), for 248 jobs and 6 exams. 19 new stops, 43 new free resources, all opened before they went in; every new salary and interview-questions page was checked on AmbitionBox.

## 184 job titles

- **Job titles on top of routes.** A title like Java developer, Power BI developer or SOC analyst (L1) is a route plus the skills that title adds, and drops what it doesn't need (a Python developer is the backend route with Python and Django instead of Java). 143 titles are new, for 184 jobs and 5 exams in all. Each has its own page, planner, job searches and salary link.
- **All roles groups titles under their route,** with a box to find a job by any word ("java", "analyst", "security"). Matching titles light up.
- **Search finds jobs** as well as topics and books.
- **Every title page** says which route it's on and what it changes, and lists the other titles on the same route.
- **Salary links for 120 titles,** each checked on AmbitionBox. Where AmbitionBox only has a nearby title (FastAPI developer → Python developer), the link says so.

## More job sites and a wider page

- **More places to look on every job role:** Glassdoor, Internshala jobs and internships, Wellfound and YC startup jobs where they have a page for the role, and AmbitionBox for salaries, beside Naukri, LinkedIn and Indeed. Every address was checked in a browser.
- **An "At startups" note** on roles that match startup postings: how many openings YC-funded startups in India had in November 2026, how many took new graduates, and the skills they named most. It says plainly that only 23 of 132 startup openings took new graduates. The counts are in `content/startups/yc-india.json`, the method in `research/postings/yc-india-2026-11.md`.
- Fixed two broken searches: "UI / UX designer" searched for "UI" and "AI / LLM engineer" for "AI".
- **The page is wider:** up to 1440 px instead of 1160, while paragraphs keep a readable width. All roles shows three boxes to a row on a big screen, and the bottom of the home page uses two columns.

## A home page that explains itself

- **The home page opens with what Terminus is,** not a pre-filled ticket. A short introduction, the three parts of a ticket (from, to, the ride), and a button to plan your route.
- **A ride plays beside it:** real tickets, one after another, worked out by the planner at build time. Maths graduate to data scientist, commerce graduate to financial analyst, data analyst to data engineer, CS graduate to backend engineer. The route draws itself, what the starting point covers greys out and is struck through, and a coach rides the rest to the terminus. It pauses off screen, has a pause button and picks for each ticket, and stays still for anyone who prefers reduced motion.
- **Then the map, then the ticket.** "Plan your route" comes after the map, with nothing picked: no more backend engineer by default. The preview fills in once you choose a job, and choosing where you're starting greys out the map above.
- **Interchange names sit inside their bars** on the map, instead of off to the left with dotted leaders, which also gives the map more room.

## Wider map, role boxes and any first language

- **The network map is wider.** It now uses up to 1500 px of the screen instead of the page column, with more room between lines and bigger station names.
- **All roles is a grid of boxes,** two to a row, with each family's line colour, a row of line chips at the top to jump to a family, and how many stops are on each role's hiring list.
- **"Coach 1, Coach 2" is gone** from the route. Each box is headed by the weeks it covers ("Weeks 1–3", or "Week 11" for one week), and the summary no longer counts coaches.
- **The end of a route no longer says it's everything you need to get hired.** It says it's the end of the hiring list, and that projects you can show and interview practice count too.
- **Programming basics in any language.** "Programming in Python" is now "Programming basics". The main picks still use Python, and Java (MOOC.fi), C++ (learncpp) and C# (Microsoft Learn) courses are listed as other options. On a route the stop has an "I already code in another language" button that skips it in one tap. Any concept can offer this with `skipLabel`.

## The network map and switching jobs

- **The home page now has a map of the whole network.** Each family of jobs is a line in its own colour, and every job is a terminus at the end of its line. A line stops at what most of its jobs need. Where two or more lines share a stop (Git, SQL, Python, spreadsheets, statistics) there's an interchange: that's where one career can change to another.
- Hover or focus a job and its stops light up. Pick where you're starting from in the ticket and what's already behind you turns grey.
- On a phone the map gives way to a list, with each line's colour down the side.
- **Switching jobs.** The From list has a new group, "Already working as". Pick your current job and the route leaves out that job's hiring and first-year lists and everything under them, and says how many stops are already behind you. It works on the home page ticket, every role page and every tool page.
- Exams get their own line of links under the map.

## What the job looks like

- **Every job role now ends with "What the job looks like".** Live searches on Naukri (freshers), LinkedIn and Indeed for that job, so you can read real openings today. A link under the role's summary jumps there.
- **Five roles summarise real listings:** software engineer, backend engineer, data analyst, data scientist and DevOps engineer. Each says what you'd do, the titles you'll see, the experience asked for, and how many of about 40 entry-level listings named each skill, written in our own words from Naukri in November 2026. The counts are in `research/postings/naukri-2026-11.md`.
- **Official descriptions** from O*NET on the software and data roles.

## Your train: study time, coaches and the terminus

- **Study time.** Pick how many hours a week you can give (5, 10, 15, 20 or full time). The route then says how long it takes in weeks or months and roughly when you'll arrive, instead of a bare number of hours.
- **The next stop comes first.** The summary leads with how long and when, then "Next stop", then the total as a range of hours, since the per-topic hours are estimates.
- **Coaches.** The route is split into coaches of about a month each at your pace, in order, with the weeks each one covers. A coach turns yellow when every stop in it is done. Coaches are worked out over the whole route, so ticking a stop never reshuffles them (`src/lib/coaches.ts`, with property tests).
- **The train.** A strip above the route shows the engine, a carriage per coach that fills in as you go, and the role's terminus board. Tap a carriage to jump to it.
- **The terminus.** The route ends at a station board with the role's name.
- A line explains why it takes longer than a YouTube course promises: the video is in there too, and the rest is practice.
- The home page preview gives months at 10 hours a week instead of total hours.
- The header now shows the end-of-the-line mark; the browser tab keeps the T.

## Pregraph is now Terminus

- New name: Terminus, after the station every Mumbai local runs towards, and the job at the end of your route. The site now lives at terminus.pages.dev and the repository at github.com/shivemn/terminus.
- New logo: a T on a yellow station board. On a metro map a terminus is a line meeting a bar, which is the shape of a T. It's the favicon too, and the share image has the new tagline: "Roadmaps are the same for everyone. This one starts from you."
- Progress saved in the browser carries over: the planner reads the old saved keys if it doesn't find the new ones.

## Practice, hosting and eighteen more roles

- **A practice page** at `/practice`: 43 free places to practise in eleven groups (coding, SQL and data, ML, web, systems from scratch, DevOps, security, maths and quant puzzles, finance, design, embedded). Each lists the stops it tests, worked out from the graph. "Practice" is in the header.
- **23 new practice sets,** including LeetCode's Top Interview 150 and SQL 50, Codeforces, Project Euler, PostgreSQL Exercises, Frontend Mentor, Type Challenges, MIT's xv6 and distributed systems labs, BusTub, Maelstrom, TryHackMe, Khan Academy, Brainstellar, Kaggle competitions, TidyTuesday, QuantConnect, Wokwi, GitHub Skills and Daily UI. Practice picks now cover 83 of 191 stops, up from 60.
- **A hosting and deployment shelf** on the tools page: GitHub Pages, Cloudflare Pages and Workers, Vercel, Netlify, Render, Neon, Supabase and Firebase. Project pages point to it.
- **Databricks** on the data engineering shelf and **Hugging Face** on the ML shelf.
- **A new Product and design area:** Agile and Scrum, product management, UX and UI design, and technical writing.
- **Eighteen new roles:** iOS developer, Salesforce administrator/developer, ServiceNow developer, MLOps engineer, BI developer, analytics engineer, product analyst, platform engineer, system administrator, database administrator, penetration tester, security engineer, solutions architect, product manager, UI/UX designer, business analyst, technical writer, and scrum master.

## Deep learning, finance and more exams

- **Dark mode fixes.** Dropdown lists now use the dark colours instead of light grey on white, the route preview's header is readable, and finished stops show their tick.
- **Deep learning in depth.** The single deep learning stop is now nine: neural networks and backpropagation, convolutional networks, RNNs and LSTMs, attention and transformers, computer vision, NLP, generative models (VAEs, GANs, flows, diffusion), reinforcement learning, and deep learning in practice. Picks include Dive into Deep Learning, Understanding Deep Learning and its notebooks, 3Blue1Brown, Karpathy, Stanford CS231n, CS224n and CS236, MIT 6.S191, fast.ai, Sutton and Barto, and David Silver's course.
- **A new Economics and finance area** and the maths under it: calculus, multivariable calculus, optimisation, stochastic processes and stochastic calculus, real analysis, time series, Bayesian statistics, mathematical statistics, linear models and multivariate analysis; micro and macroeconomics, econometrics, financial markets, accounting, corporate finance and valuation, derivatives, portfolio theory and risk management, plus two projects. Picks include MIT 18.S096, Aswath Damodaran, Robert Shiller, CORE Econ, Zerodha Varsity (with Hindi versions), OpenStax, Hyndman's forecasting book, Statistical Rethinking and Penn State's statistics courses.
- **Seven new roles:** deep learning engineer, quant researcher, quant developer, risk analyst, financial analyst, economist and statistician.
- **Four new exams,** mapped from their official syllabi: GATE data science and AI, GATE statistics, IIT JAM mathematical statistics, and UGC NET computer science. GATE CS now includes its engineering maths and follows the GATE 2027 syllabus.
- **Classical AI** (search, logic, Bayes nets) from Berkeley's CS 188 and Mausam's NPTEL course, for GATE DA and UGC NET.
- **Economics graduates** are a new starting point. Starting points now know calculus where the degree covers it, and commerce graduates know accounting.

## Every common tool

- **The tools page now has 68 tools on eleven shelves:** languages, web frameworks, mobile, data science and ML libraries, databases and search, BI and data engineering, DevOps, cloud, testing, security, and workplace platforms. A row of links at the top jumps to each shelf.
- **35 new tools:** C#, PHP, Swift and iOS, R, Django, FastAPI, ASP.NET Core, Angular, Vue, Next.js, Flutter, React Native, scikit-learn, TensorFlow and Keras, Elasticsearch, dbt, Snowflake, Jenkins, Ansible, Nginx, Microsoft Azure, Google Cloud, Selenium, Postman, JUnit, pytest, Wireshark, Nmap, Burp Suite, Splunk, Jira, Figma, Salesforce administration and ServiceNow. Each has a free book or official guide and a video course, opened and checked first. PHP and Angular also have CodeWithHarry's Hindi courses, and Excel has Rishabh Mishra's.
- Spreadsheets and observability now have video picks.
- A new area, Workplace tools, for platforms like Jira, Figma, Salesforce and ServiceNow.
- Some of the new tools are on role lists too: Selenium and Postman for QA, Wireshark and Splunk for security analysts, dbt and Snowflake for data engineers, Azure and Google Cloud for cloud engineers, ServiceNow for application support.

## No assumed background

- Nothing is preselected any more. The ticket and every planner start at "Select your background", and until you choose, the route is the full one from the very beginning, with a note saying so.
- Seven starting points in three groups: a science, tech, engineering or maths degree (CS or IT, maths or stats, engineering, science), another degree (commerce or business, arts or anything else), or no degree yet. Science and commerce graduates are new.
- The route preview on the home page now re-plans as you change the ticket, in the browser, from the same engine.

## Tools

- **A tools page** at `/tools`, for people who need one thing rather than a whole job: 33 languages, frameworks, databases, BI and DevOps tools on five shelves, each showing its hours, which picks it has and what comes first. "Tools" is in the header next to "All roles".
- **A page for each tool** with its three picks and the route to it from your background, worked out by the same planner as the role pages. Progress is shared, so Java ticked on a role page counts on the Spring Boot page.
- **Nine new tools:** Go, C++, Rust, Redis, MongoDB, Spring Boot, Node.js and Express, Tableau and PyTorch. Every pick was opened and checked first. C++ also has CodeWithHarry's Hindi playlist as an alternative. Dashboards and BI tools is now Power BI, with Alex The Analyst's course, and message queues is now Kafka and message queues. Redis is on the backend engineer's good-to-have list.
- **`npm run check-sections`** loads each unchecked resource and looks for the names in its chapter or lecture reference, then sorts them into likely fine, worth a look, numbers only, and didn't load. It never marks anything checked on its own.
- Every pick list now ends with a link for reporting a wrong chapter or a dead link.
- Licences: MIT for the code, CC BY-SA 4.0 for the content.

## Checked links and more practice

- **Links.** `npm run check-links` now sorts what it finds into broken links, sites that block scripts (401, 403, 429) and certificate problems, so a 403 from a site that works fine in a browser no longer looks like a dead link. Linux Journey now redirects to a paid site, so the Linux pick is the Linux Upskill Challenge. The AWS Cloud Practitioner link moved, and the NPTEL course authors were corrected after checking each course page.
- **Checked sections.** 61 chapter and lecture references were opened and checked against the source, mostly for the stops that the most roles share: Think Python, CS50x, CS50P, CS50W, MIT 6.0001, MIT 6.006, Open Data Structures, Pro Git, Software Engineering at Google, OSTEP, Nand to Tetris, MIT 6.042 and the Missing Semester. Checked sections no longer show "Section not checked yet". The Missing Semester references now use the 2026 lecture names.
- **Sixteen more stops have somewhere to practise:** Nand to Tetris projects, the OSTEP homework simulators, MIT 6.042 problem sets, 18.06SC's Check Yourself problems, Cryptopals, Killercoda's Kubernetes labs, and freeCodeCamp's Responsive Web Design and Back-End courses.
- **Four more video picks:** Docker and Kubernetes from TechWorld with Nana, Corey Schafer's pandas playlist, and freeCodeCamp's TypeScript course.

## Ready to deploy

- Sitemap, `robots.txt`, canonical URLs and social share tags with a preview image (`public/og.png`), so a shared link shows a proper card on LinkedIn or WhatsApp.
- `public/_headers` caches built assets for a year and the JSON data for an hour.
- `npm run check-links` tries every resource URL from your own machine and lists the ones to look at.

## Week 7, later: new heading font

- Signs, headings and station names now use Teko, by the Indian Type Foundry, in place of Anek Latin. Mukta stays for reading text. Teko is self-hosted with a corrected size and vertical metrics, and fonts are now about 80 KB on a first visit instead of about 165 KB.

## Week 7: more roles, three picks per stop, and a new look

- **Six new roles:** data scientist, AI/LLM engineer, cloud engineer, application support engineer, security analyst (SOC) and embedded engineer. That's sixteen roles plus GATE. They brought 18 new concepts, tools and projects (LLMs and RAG, cloud networking and IAM, incident handling, log analysis, threat detection, microcontrollers and RTOS, and more) and a new Security area.
- **Read, watch, practise.** Every resource now says whether you read it, watch it or practise with it, and every stop shows one pick of each. New video sources include NPTEL courses (Madhavan Mukund's PDSA, Naveen Garg's DSA, IIT Kharagpur's DBMS, networks and Java, Y. N. Srikant's compilers, Sorav Bansal's OS, Balaraman Ravindran's ML), MIT 6.0001 and 6.042, CS50P, CS50W, Kurose's networking lectures, 3Blue1Brown and Karpathy. Practice comes from CSES, Exercism, Kaggle Learn, SQLBolt, Learn Git Branching, OverTheWire, picoCTF and PortSwigger's Web Security Academy. Missing picks say so and link to a pre-filled issue.
- **Stop panel.** Click any stop, in the list or on the map, to open a panel with the three picks, why it's on your route, what it needs and leads to, and done/skip buttons. Its data loads from `/stops.json` on first use. Links can point straight at one stop.
- **New look, based on the Mumbai local:** yellow station boards for page names, a ticket-style From/To picker, routes drawn as train lines, and type by Ek Type (Anek Latin and Mukta). Overpass is gone.
- `npm run validate -- --gaps` lists stops without a pick.

## Week 6: roles

Pregraph now starts from a job instead of a subject: "I'm a maths graduate and I'm aiming for Backend engineer."

- Ten tech roles plus GATE CS, in families (software, data, infrastructure, exams). Each role lists what it needs in three tiers: to get hired, first year on the job, and good to have. A "How far" switch picks the tier.
- Four starting points: maths graduate, engineering graduate (not CS), CS or IT graduate, and starting from zero.
- The graph grew to 57 concepts, 14 tools and 8 projects, with 68 resources. New areas: web development, infrastructure and operations, and mobile.
- Your ticks and skips are now shared across every role. The tier and view are remembered per role. Background and tier are kept in the link.
- Concept pages show which roles ask for each concept, and at which tier. Tools and projects are labelled, and projects are drawn as squares on the map.
- Every role is marked as a draft until it's backed by job postings. `docs/ROLES.md` describes how to collect them, and `npm run evidence -- <role>` counts them and suggests tiers.
- The old Maths to CS and From zero pages are gone; the roles replace them.

## Week 5: map and search

- Map view of the route. Stops sit in rows, each row below what it depends on. Selecting a stop lights up its whole chain. The layout is written from scratch in `src/lib/layout.ts` (longest-path rows, dummy nodes, barycentre sweeps, neighbour pull) and tested on random graphs.
- The map code only downloads when someone opens the map.
- Search in the header. It covers concept titles, summaries and the resources behind them, including the names people actually use (OSTEP, CLRS, 6.006). Press `/` to jump to it. It's plain TypeScript and costs about 1 KB per page.

## Week 4: redesign and planner

- New look based on transit maps. Each area is a coloured line, each concept a stop, and the route fills in as you finish stops. Overpass is self-hosted, and the light and dark themes were checked separately.
- Switch between a route's goals. The choice is kept in the URL, so a link opens the same plan.
- "Why?" on each stop says what needs it and what it opens up.
- Skip a stop you already know, and put it back later.
- Progress by area.
- New home page with a live preview of the route, reworked concept pages, and a 404 page.

## Weeks 2–3: the graph

- Grew from 15 to 40 concepts across seven areas, with 31 free resources.
- Goals: Core CS, GATE CS and Machine learning. Routes: Maths to CS, and CS from zero.
- Better ordering. Shortest-first put Git and Big-O before learning to program. Concepts are now picked by critical path, and the planner stays in the same area when something there is at least half as urgent.
- Areas moved into `content/areas.yaml`, so adding one is a content change.

## Week 1: start

- Design notes, the concepts guide, and the path engine (pruned backward walk, topological sort, cycle detection) with unit and property tests.
- Content schema and validator, a sample graph, a first version of the site, and CI.
