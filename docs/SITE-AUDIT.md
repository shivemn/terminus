# Terminus site audit

15 December 2026 · Local production builds at `/` and `/terminus/`

## What changed

| Area | Behaviour to check |
| --- | --- |
| Home | An empty ticket focuses the missing choice. Searchable pickers build their options on demand. The native selects remain in the form. Choosing a job variant carries the correct starting knowledge into the route. |
| Route explorer | The list includes all 269 alternate titles when searching, in addition to 65 base jobs. The job card and modified-click links carry the chosen starting point. Examples can be replayed after viewing a personal route. |
| Roles and exams | A filter survives reload in `?q=`. Clearing it hides temporarily revealed titles and keeps manual expansions. A variant identifies when job listings were checked for the base route. |
| Tools and concepts | Resource claims match availability. All 405 stops have a free pick. There are 387 with reading, 198 with video and 148 with practice. Tool links to a specific stop activate the planner below the fold. |
| Lesson panel | Each stop loads separately. Repeat visits reuse the same request. A late response cannot replace a newer stop. Failure offers retry and a direct lesson page. A native modal handles keyboard focus and Escape. Back closes a panel opened from a route. |
| Progress | The home page can resume a role or tool after study activity. Progress links use a fragment, so the new code stays out of ordinary HTTP requests. The code is readable by anyone with the link. Import requires acceptance. Legacy progress links and storage keys still work. |
| Calendar | Session generation starts when the section is opened. Dates use the visitor's local time. Study days share the specified weekly total, including schedules that cannot divide evenly into half-hour sessions. |
| Practice, repositories and certifications | The header search links directly to 88 practice resources, 200 repositories and 43 certifications. Exact titles get priority. Search recovers from a failed request on user input. |
| System designs | Fixed broken label references on related designs. Switching flows clears step selection. Steps respond to focus, Enter, Space and pointer actions. |
| Content maintenance | Replaced three moved source directories and one obsolete OpenPLC guide. Validation checks free coverage and warns when the oldest catalogue price review reaches three months. |

## Results

- Both builds generated 962 pages. Type checking, content validation and 76 unit tests passed. Both builds passed the main browser journeys.
- The full browser crawl inventoried 14,199 button instances, loaded 451 planners and checked 6,155 distinct internal references, including the search destinations. It found no missing internal targets. The inventory includes repeated navigation controls across pages.
- All 165 design flows and 582 diagram steps were exercised. The planner checks covered 3,948 stop completion controls, including repeated appearances of a lesson across routes.
- On the first complete click sweep, seven long routes exceeded React's nested update limit when the test fired over 50 synthetic clicks in one browser task. The runner now yields every eight mark and undo pairs. A separate rerun of all 49 routes with at least 17 stops passed all 1,095 controls. This rerun covered the affected routes, not another full crawl.

## What loads

Local file sizes in bytes, using Node's default gzip settings. These measurements do not predict loading times on a specific network.

| Resource | Earlier gzip | Current gzip |
| --- | ---: | ---: |
| Home HTML | 77,355 | 42,837 |
| Backend engineer HTML | 36,079 | 20,835 |
| Details requested for the first backend stop | 166,633 | 1,699 |
| Search on demand | 76,881 | 86,126 |

The shared planning module adds 29,945 compressed bytes on first use. It has a content-hashed filename. A fresh homepage with no choices or stored progress did not request it. The 405 individual lesson responses have a median of 769 bytes compressed and a maximum of 2,627. The search index grew to 1,175 entries. The old bulk data endpoints remain available to existing clients.

In one 390 px Chrome session the backend page and its initial assets totalled approximately 224,863 bytes across 19 distinct paths. Opening the first lesson brought that to 226,562 across 20 paths. These totals sum local gzip sizes for the requested paths and use the original size for WOFF2 fonts. They exclude headers, cache effects and CDN compression.

## Repeating the checks

Run `npm run check`, `npm test`, then `npm run build`. The build validates content. With Chrome installed, run `npm run check-site -- --smoke` for critical journeys or `npm run check-site` for the whole site. The browser script starts its own local preview, isolates storage, stubs clipboard writes and saves failure screenshots under `.astro/`. CI runs the shorter suite and checks size limits.

The browser inventory covers generated pages and controls in their initial states. It checks names, IDs, internal targets, fragment references, metadata and horizontal overflow at 1280 and 390 px. The smoke checks additionally cover 320 and 640 px on the home page. They simulate network failures, blocked storage, a calendar download and transfer between profiles. The entire external web, every combination of planner settings, real assistive technologies and third-party calendar imports are outside these automated checks.

## External links

The initial automated audit requested 1,290 URLs. There were 1,248 successful responses and four confirmed 404s whose replacements were checked individually. Another 38 were inconclusive, including 28 access refusals or rate limits, five certificate failures, four connection resets and one gateway timeout. Those links were kept in place. Run `npm run check-links -- --markdown .astro/link-results.md` to refresh the list. A refused automated request alone does not establish that a resource has moved.
