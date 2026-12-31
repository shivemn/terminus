# Job postings behind the routes

One CSV per route, `<route-id>.csv`: the entry-level listings it was checked
against, one row each, tagged with the Terminus stops each listing asks for.
`npm run evidence -- <route-id>` turns a file into shares per stop.

## November 2026: 25 routes, 749 listings

- **Where:** Naukri, India, searched with the experience filter at 0 years, on 9 November 2026. The search term is the route's usual title ("data analyst", "devops engineer", "soc analyst" for the security analyst route, "application support engineer" for support).
- **Which listings:** the first 30 results, skipping repeats of the same title at the same company. Ranking is Naukri's, so sponsored listings and large employers are over-represented.
- **How they were tagged:** each listing was opened and its key skills and description were matched against a fixed list of phrases for every stop ("Power BI", "Tableau" or "Looker" count as BI tools; "SIEM", "SOC" or "incident response" as threat detection). The phrase list is `phrases-2026-11.json` (regular expressions per stop) and is deliberately strict for vague words: "API", "reports" or "cloud" only count when they're listed as a key skill, not when they appear in the company blurb. Descriptions themselves were not copied.
- **What was thrown out:** the VLSI search returned mostly unrelated engineering jobs, so it isn't used. A "consulting" phrase matched company names rather than skills, so it was removed from every file. In the electrical and embedded files, "transformer" means the machine, not the AI model.
- **Limits:** a listing that doesn't name a skill may still test it (data structures in SDE interviews are the usual example), and 30 listings is a sample, not a census. Where a route keeps a stop against the numbers, its `evidence.note` in `content/roles.yaml` says why.

The earlier card-level counts are in `naukri-2026-11.md`.

## November 2026, batch 2: 24 routes, 644 listings

Same search, same order and the same rule of opening each listing, with three differences.

- **Only relevant listings count.** Naukri pads thin searches with unrelated jobs (an ASP.NET internship under "ServiceNow developer"), so a listing only counts if its title or key skills match the role. A route needs at least 20 such listings to leave draft; most have 30.
- **Thin markets go up to 2 years.** Where 0 years' experience gave too few relevant listings, the search was widened to Naukri's "1 year" filter, which returns roles open to 0–2 years. Those routes say "India, 0–2 years", and their notes say how many listings came from the wider search. Two routes also searched a common alternative title: "UiPath developer" for RPA and "RF engineer" for telecom.
- **Phrase list version b.** `phrases-2026-11b.json` adds phrases for 44 stops these routes use, and removes matches that turned out to be noise: "consulting" (every Naukri page footer says "IT Services & Consulting"), "ledger" in blockchain listings, "transformers" in machine-learning listings, "budget" and "forecast" as key skills, and the C in "Objective C". The page footer (role, industry, department) is no longer read at all. The first 25 routes were tagged with version a and are unchanged.

Mainframe developer stays a draft: neither "mainframe developer" nor "COBOL developer" returned 20 relevant entry-level listings. Indian freshers mostly reach mainframe work through employers' trainee programmes, which aren't posted under that title.

## November 2026, deep career paths

Some routes are second jobs, not first ones, and India has too few listings for them on Naukri. For these the plan is: search Naukri first, and only if it has fewer than 20 relevant listings at any level, use companies' own job boards worldwide, and say so on the route.

- **Where:** the public Greenhouse and Ashby job boards of AI and infrastructure companies, read on 15 November 2026. These are the companies' own listings with full descriptions.
- **Which listings:** every engineering listing whose title names the specialism, at most five per company so one large employer doesn't dominate, skipping managers, product, sales and support roles, and repeats of one role in several cities.
- **How they were tagged:** these listings have no separate key-skills field, so only the "anywhere" phrases are used, on the title and full description. `phrases-2026-11c.json` adds phrases these listings use (NCCL, KV cache, RDMA, torch.compile) and drops version-b phrases that matched company blurbs instead of skills ("valuation", "recruitment", "networking opportunities", ".NET" in cluster names).
- **Labelling:** the route's region says "Global" and how senior the listings are, and its note says why India wasn't used.

**AI inference engineer (52 listings, 19 companies).** Naukri, searched for "inference engineer" at every experience level, returned one real inference role (Persistent, 5–10 years); the rest were MLOps and general AI listings. The global sample has one listing in India (Sarvam, Bengaluru). 34 of the 52 are senior or staff.

**Agentic AI engineer (26 listings, India, entry level).** Naukri, 0 years, searched for "agentic AI engineer" (7 pages) and "AI agent developer" (2 pages). All 159 listings were opened; 26 counted, because only those had agents in the title or key skills and were engineering roles. Sales, teaching, testing, senior and staff roles were left out. Version c of the phrase list adds an "AI agents" set (agentic, LangGraph, CrewAI, AutoGen, tool calling, MCP) and counts "LLM" under LLM APIs rather than under transformers.

**Harness engineer: no route.** Across 4,129 open listings on the job boards of 23 AI companies (OpenAI, Anthropic, Cognition, Cursor, Replit, Perplexity, Cohere and others) on 15 November 2026, one title used the word "harness", and it was a product manager. It isn't a job title yet, so its topics went into the AI agents stop instead.

## December 2026: 12 specialist routes, 594 listings

Forward deployed, solutions, GPU performance, kernel, database, search and recommendation, detection and response, identity and perception engineers, developer advocate, technical program manager and GRC analyst.

- **Where:** the public Greenhouse, Ashby and Lever job boards of 176 companies, read on 27 December 2026: 22,418 open listings. Naukri was **not** searched first this time, which the November method asks for. India may have entry-level listings for some of these jobs, so check there at the next review.
- **Which listings:** those whose title names the job, at most five per company and 60 per route, skipping managers and repeats of one role in several cities.
- **How they were tagged:** by `phrases-2026-12.json`, which extends the November lists. It adds phrases for these fields and drops words that matched company blurbs. A script did the tagging, so a listing can carry a tag from a passing mention.
- **Level:** worked out from the title. Most of these are second or third jobs. Each route's note gives its own count of senior roles.
- **Weakest sample:** perception engineer has 37 listings but only nine companies.

**AI safety engineer: still a draft.** Only 16 listings from 8 companies matched, under the 20 a route needs. They are saved in `ai-safety-engineer.csv`.

**No route:** privacy, cryptography, quantum computing, bioinformatics, geospatial, FinOps and formal methods. They went in as study topics, some with a job title, because there were too few listings to back a route.

## 31 December 2026: 15 routes, 707 listings

Ten new routes: fraud data scientist, network software engineer, data center technician, technical account manager, flight software engineer, product marketing manager, sales development representative, accountant, hardware test engineer and simulation engineer. Five that were drafts: quant researcher, quant developer, VLSI engineer, KYC and AML analyst, and solutions architect.

- **Where:** the public Greenhouse, Ashby and Lever job boards of 256 companies, read on 31 December 2026: 37,530 open listings. Naukri was **not** searched, so entry-level listings in India are missing. 28 of the 707 name a place in India.
- **Which listings:** those whose title names the job, at most five per company and 60 per route, taking one from each company in turn. Managers were skipped.
- **How they were tagged:** by a script, with the phrases in `phrases-2026-12b.json`, which extends `phrases-2026-12.json`. A listing can carry a tag from a passing mention. Phrases that matched other words were tightened first: "unity" had matched "opportunity".
- **Weakest samples:** KYC and AML analyst has 26 listings, quant developer 31 from ten companies, and quant researcher 44 from only eleven.
- **Job titles:** 41 were added to `content/variants.yaml`. Each is posted by at least three of the companies.

**Still too few for a route:** AI safety (14), operations research (17), analog design (18), trust and safety (17) and malware analysis (2).

## 31 December 2026, second batch: 8 routes, 442 listings

Seven new routes: engineering manager, ML and AI infrastructure engineer, strategy and operations manager, recruiter, IT systems engineer, supply chain and procurement specialist, and AI research scientist. One that was a draft: AI safety and evaluations engineer.

- **Where:** the same 37,530 open listings on 256 companies' public job boards. Naukri was **not** searched. 13 of the 442 name a place in India.
- **Which listings:** those whose title names the job, one from each company in turn, at most five per company and 60 per route. Directors were skipped.
- **How they were tagged:** by a script, with the phrases in `phrases-2026-12c.json`. A listing can carry a tag from a passing mention.
- **Company blurbs:** the first count was too high for hiring, process, cost and evaluation, because many ads describe their own hiring process. The counts on the pages use stricter patterns that need the word beside the work it describes.
- **AI safety:** 22 listings from 13 companies this time. The first search counted 14. This one also took titles about evaluations and alignment. It is still the weakest sample here.

**Still a draft:** analog design, with 21 listings from only eight companies. Economist, statistician, scrum master, mainframe, Pega, operations research, actuarial and management consulting had too few on these boards. Naukri is the place to look.

**Not covered:** mechanical engineers (359 listings, 44 companies) and manufacturing engineers (343, 38 companies) are the largest jobs on these boards without a route. Terminus has no mechanical engineering topics yet, so they would need a new subject first.
