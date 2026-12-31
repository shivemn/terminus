# Terminus

A study plan that starts from what you already know.

*Roadmaps are the same for everyone. This one starts from you.*

I have a maths degree and had to work out computer science on my own. The material is all free. What I lost time on was everything around it: what a job actually needs, what I could skip, what order to learn the rest in, and how to know I'd really learned something.

Terminus starts from a ticket: *From a maths graduate, To Backend engineer.* Each role lists what it needs in three tiers: to get hired, in the first year, and good to have. Terminus keeps everything as a graph of concepts, tools and projects with their prerequisites. It drops what your background covers and puts the rest in order. Every stop comes with three picks: a good book or written guide, a good video course (YouTube, NPTEL, OCW) and, where there's a good one, somewhere to practise.

![The home page: a ticket picker, From your background To the role, with the route underneath](docs/img/home.png)

![A role page: the route drawn as a train line with three stations done, and progress by area](docs/img/route-list.png)

![The stop panel for System design: what the topic covers, with a button to mark it as done](docs/img/stop-panel.png)

## What's here

- **434 job titles on 95 job routes, and eight exams.** A title like Java developer or SOC analyst is a route plus the skills that title adds. The routes, by line:
  - Software: software engineer, backend, frontend, full-stack, Android, iOS, QA/SDET, embedded, game, blockchain, Salesforce, ServiceNow, Linux kernel, databases.
  - Data and ML: data analyst, data scientist, data engineer, analytics engineer, BI developer, product analyst, operations research analyst, ML engineer, MLOps engineer, deep learning engineer, AI/LLM engineer, agentic AI engineer, inference engineer, GPU performance, search and recommendations, AI safety, fraud, AI research.
  - Infrastructure and security: DevOps/SRE, platform engineer, cloud engineer, solutions architect, system administrator, database administrator, application support, security analyst, security engineer, penetration tester, detection and response, identity, GRC, data centers, ML infrastructure, company IT.
  - Finance, economics and quant: quant researcher, quant developer, risk analyst, financial analyst, KYC and AML analyst, actuarial analyst, economist, statistician.
  - Product, design and delivery: product manager, UI/UX designer, business analyst, technical writer, scrum master, technical program manager, forward deployed engineer, solutions engineer, developer advocate, engineering manager.
  - Enterprise IT: SAP consultant, mainframe developer, RPA developer, Pega developer.
  - Electronics and electrical: VLSI, analog design, electrical, power electronics, automation, robotics, perception and telecom engineers.
  - Business: management consultant, marketing analyst, digital marketing, HR analyst, operations analyst, sales operations analyst, strategy and operations, recruiter, supply chain.
  - Exams: GATE CS, DA, ST, MA, EC and EE, IIT JAM MS and UGC NET CS, each mapped from its official syllabus.
- **A network map** on the Roles page: every job is a terminus, each family of jobs is a line, and the stops that lines share are interchanges where one career can change to another.
- **Switching jobs.** Start from "Already working as" a job you have, and the route leaves out everything that job already covers.
- **What the job looks like** on every job role: live searches on Naukri, LinkedIn and Indeed, and for five roles a summary of real entry-level listings.
- **A practice page** with 358 free places to practise in nineteen groups, each listing the stops it tests.
- **A topics page** listing every study topic and project by subject, with filters for length, prerequisites, video and practice.
- **Match a job** (prototype): choose a job title or paste an ad, share a résumé without personal details or tick what you know, and get a route through only the missing stops. It runs in the browser, so nothing you paste is uploaded or saved.
- **A tools page** with 152 tools on fifteen shelves, including where to host your projects for free, for learning one thing on its own: languages from Python to Rust and Ruby, web and mobile frameworks, ML libraries, databases, BI, DevOps, cloud, testing, security, and platforms like Jira, Salesforce, SAP, Pega and SAS. Each tool page has the three picks and the route to it from your background. SQL also has nine step-by-step lessons with exercises and a checkpoint.
- **A repos page** with 324 GitHub repositories grouped into 49 topics, most of them picked because they teach something: study plans and small projects, algorithms, system design, languages, security, AI from scratch to production, coding agents, scraping and documents, self-hosted apps, UI libraries, free alternatives to paid tools, and famous codebases from Linux, CPython and SQLite to Kubernetes, VS Code and React. Each says what reading it gives you and which files to open first, and code in Python, Java, JavaScript or TypeScript links to [Plumb](https://shivemn.github.io/Plumb/) to have it explained.
- **A designs page** with 86 worked system designs, from a URL shortener and a load balancer to UPI payments, ride hailing and ad serving, each drawn as a diagram whose request flows you can follow step by step.
- **A certifications page** with 121 certificates: the free ones worth doing, and the paid ones job posts ask for, each with its price from the issuer's own page.
- **Ten starting points, nothing assumed:** CS or IT, maths or stats, electronics, electrical, other engineering or science graduates; commerce, economics or any other degree; or no degree yet. Or start from a job you already do. Until you pick one, the route starts from the very beginning.
- **One shared graph** of 189 concepts, 134 tools and 188 projects, linked to 1,363 resources, all but three of them free.
- **Read, watch, practise.** Each stop has one pick of each. Open a stop to see them, along with why it's on your route and what it leads to.
- **Ticking off progress.** What you finish counts for every role. Each stop can say why it's there, and you can skip what you already know.
- **A map of the route,** drawn by a layout algorithm written for this project.
- **Search** across concepts and the resources behind them ("ostep", "strang", "kafka").
- **No account.** Progress is saved in your browser.

Every role is a draft until its tiers have been checked against real job postings. [docs/ROLES.md](docs/ROLES.md) explains how, and `npm run evidence` does the counting.

The look is borrowed from the Mumbai local: yellow station boards on warm timetable paper, a ticket for picking your route, and routes drawn as train lines. Signs and headings are set in Teko, by the Indian Type Foundry in Ahmedabad. Reading text is set in Mukta, by Ek Type in Mumbai. The motion is small and quick (sections rising in, a press on every button, a sun-to-moon theme switch, a map that draws itself), and all of it switches off for anyone who asks their system for reduced motion.

## How the order is worked out

1. Walk back from the role's targets through the prerequisites, and stop wherever your background already covers the ground.
2. Topologically sort what's left (Kahn's algorithm).
3. When several things could come next, start the longest chains first, but stay in the same area if something there is nearly as urgent.

The same TypeScript runs at build time and in the browser, so ticking a box re-plans instantly with no server. The details are in the [design notes](docs/SYSTEM_DESIGN.md).

## Run it

You need Node 22.23.4 or newer.

```bash
npm install
npm run dev                          # http://localhost:4321
npm test                             # engine, layout and search tests, including property tests
npm run validate                     # checks content/ for typos, unknown ids and prerequisite loops
npm run validate -- --gaps           # also lists stops missing a read, watch or practise pick
npm run lessons                      # runs the SQL in content/lessons/ and writes in each result
npm run evidence -- backend-engineer # counts tagged job postings for a role
npm run build                        # validate, then build the static site into dist/
npm run check-links                  # every resource URL still answers (needs the internet)
npm run check-sections               # which unchecked chapter references look right (needs the internet)
```

## Deploying

It's a static site, so there's no server or database to run. It's published in two places from the same code:

- **GitHub Pages**, at https://shivemn.github.io/terminus/. `.github/workflows/pages.yml` builds and publishes it on every push to `main`. In the repo's settings, Pages has to be set to deploy from GitHub Actions.
- **Cloudflare Pages**, at https://terminus-317.pages.dev. Build command `npm run build`, output folder `dist`, Node version from `.nvmrc`. Every other branch gets its own preview URL, and `public/_headers` sets the caching (GitHub Pages ignores that file).

The site can be served from any path. `SITE_URL` and `BASE_PATH` set where it lives (they default to the Cloudflare address at the root), and every internal link goes through `withBase` in `src/lib/base.ts`, so a new link to a page or file on the site should too. `robots.txt` is generated from the same settings. If the site moves to a custom domain, change the default `site` in `astro.config.mjs`.

Before a release, run `npm run check-links` on your own machine. It tries every resource URL and lists the ones to look at. `npm run check-sections` does the same for chapter and lecture references that nobody has checked yet, and says which ones need a person.

## Adding to the graph

Concepts, tools and projects live in `content/concepts/`, one file per area:

```yaml
- id: docker
  title: Containers and Docker
  area: infra
  kind: tool                          # concept, tool or project
  summary: Packaging an app with everything it needs so it runs the same everywhere.
  hours: 12
  requires: [shell-tools]             # has to come first, pulled into plans
  resources:
    - resource: docker-docs           # an id from content/resources.yaml
      locator: "The getting-started guide, start to finish"
      why: "Short, official and kept up to date."   # optional, shown next to the pick
      verified: true                  # only once you've opened it and checked
```

Tools for the tools page are listed by shelf in `content/tool-groups.yaml`. Any concept can go on a shelf.

Roles live in `content/roles.yaml`:

```yaml
- id: devops-engineer
  title: DevOps / site reliability engineer
  family: infra
  summary: Keeps software building, deploying and running.
  tiers:
    hire: [shell-tools, linux-admin, git, networking, docker, ci-cd, cloud-basics]
    firstYear: [kubernetes, observability, infrastructure-as-code]
    extra: [distributed-systems]
```

Run `npm run validate` afterwards.

Every resource in `content/resources.yaml` has a `medium`: `read`, `watch` or `practice`. Each stop shows the first free one of each medium as its pick.

The most useful contributions right now:
- Checking chapter and lecture references. About a third are checked so far; `npm run validate` says how many are left, and `npm run check-sections` says where to start.
- Suggesting a tool that's missing from the tools page.
- Suggesting a video or practice pick where one is missing.
- Collecting job postings for a role.

## Layout

```
content/              the graph, the roles and the backgrounds, as YAML
research/postings/    hand-tagged job postings, one CSV per role
src/lib/graph.ts      the path engine
src/lib/layout.ts     layered graph layout for the map
src/lib/search.ts     search scoring
src/components/       role planner, stop panel and map (React), search box (plain TypeScript)
src/pages/            home, roles, topics, tools, repos, practice, designs, certifications
docs/                 design notes, how roles get checked, what this teaches, changelog
```

## Docs

- [System design](docs/SYSTEM_DESIGN.md): data model, algorithms, architecture, decisions
- [How roles get checked](docs/ROLES.md): turning a draft role into one backed by job postings
- [What building this teaches](docs/CONCEPTS.md): every technique used, with free places to learn it
- [Changelog](docs/CHANGELOG.md): what changed each week

Built with TypeScript, Astro, React, zod, Vitest and fast-check, and hosted on Cloudflare Pages.

## Licence

The code is under the [MIT licence](LICENSE). The content in `content/` (the graph, roles, picks and notes) is under [CC BY-SA 4.0](content/LICENSE): reuse it, with credit, under the same terms. The books, courses and videos it points to belong to their authors.
