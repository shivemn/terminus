# How well does the job matcher read an ad?

Tested on 28 December 2026 with 24 public job ads from company job boards, all for jobs in India.

## Method

1. Twelve ads were used to build the matcher.
2. The matcher and its name list were then frozen.
3. Claude read the other twelve ads and wrote down the stops each one asks for, plus stops that would be arguable. Arguable ones count neither way.
4. Only then did the frozen matcher run on those twelve.

## Result

- **Found:** 124 of 138 skills (90%).
- **Wrong:** 10 of 158 matches (6%). Two of those, RAG and evals in the data scientist ad, were really there and had been missed by the reader. The score was left as first counted.
- **Required or nice to have:** right for 117 of the 124.

The mistakes were then used to improve the matcher. It now finds 135 of 138 on the same ads, but that isn't a fair score, because it has seen them. The next fair score needs new ads.

## Limits

- One reader, no second opinion, and only twelve ads. Most were for people with some experience, not freshers.
- These ads are well written. Short or badly formatted listings, such as many on Naukri, haven't been tested.
- Résumés weren't scored. Real ones are private, so only made-up ones were tried.
- The older tags in `postings/*.csv` came from phrase lists, so they can't be used to grade another phrase list.

The ads themselves aren't copied here.

## The unseen ads

| Job | Company | Link | Found | Stops expected | Wrong matches |
| --- | --- | --- | --- | --- | --- |
| Senior Data Scientist | Celonis | [ad](https://job-boards.greenhouse.io/celonis/jobs/8198058003?gh_jid=8198058003) | 21 of 23 | machine-learning, programming-basics, pandas, numpy, sql, spark, databricks, tableau, bi-tools, statistics, pytorch, tensorflow, scikit-learn, llm-basics, llm-apis, embeddings, langgraph, hugging-face, mlops, mlflow, docker, kubernetes, ai-agents | rag, llm-evaluation |
| GRC Analyst | Fam | [ad](https://jobs.lever.co/fampay/d092c2d9-334c-454d-a11e-131369b9446e) | 2 of 2 | security-compliance, privacy-engineering | none |
| Security Engineer 2 | Fam | [ad](https://jobs.lever.co/fampay/df8548ac-a0e4-4cd6-a97c-427231b4b3e9) | 5 of 8 | incident-management, security-compliance, burp-suite, metasploit, web-security, aws, azure, security-fundamentals | cloud-basics, web-http, sql |
| DevSecOps Engineer II | Zeta | [ad](https://jobs.lever.co/zeta/a83bd184-4c9b-42b8-a6d4-7be310774a6a) | 19 of 19 | aws, azure, gcp, kubernetes, docker, ci-cd, web-security, infrastructure-as-code, programming-basics, shell-tools, cloud-iam, enterprise-identity, cloud-networking, security-compliance, security-fundamentals, jenkins, github-actions, argo-cd, threat-detection | reliability-patterns, git |
| AI Product Engineer | Mindtickle | [ad](https://jobs.lever.co/mindtickle/864ac315-d7c5-4cd5-ab44-0e33d08f48f1) | 14 of 15 | rest-apis, ai-agents, rag, llm-basics, llm-apis, sql, programming-basics, fastapi, django, data-warehousing, snowflake, salesforce, jira, orchestration, api-styles | none |
| Lead Database Administrator | Razorpay | [ad](https://job-boards.greenhouse.io/razorpaysoftwareprivatelimited/jobs/4744101005) | 14 of 16 | sql, postgresql, database-internals, query-performance, observability, incident-management, aws, gcp, cloud-basics, caching, redis, scaling-load-balancing, programming-basics, infrastructure-as-code, ansible, ci-cd | none |
| Lead Software Development Engineer | Razorpay | [ad](https://job-boards.greenhouse.io/razorpaysoftwareprivatelimited/jobs/4767143005) | 10 of 13 | go, java, programming-basics, oop-design, system-design, distributed-systems, caching, messaging, reliability-patterns, testing-debugging, rest-apis, web-http, ai-agents | ux-design |
| Finance and Strategy Data Analyst | Stripe | [ad](https://stripe.com/jobs/search?gh_jid=8364868) | 3 of 3 | corporate-finance, accounting, data-visualization | none |
| Application engineer | MongoDB | [ad](https://www.mongodb.com/careers/job/?gh_jid=8333589) | 18 of 18 | java, mongodb, sql, agile-scrum, spring-boot, ci-cd, git, testing-debugging, query-performance, llm-apis, programming-basics, docker, kubernetes, microservices, aws, azure, gcp, llm-basics | system-design |
| IT System Administrator I | Rubrik | [ad](https://www.rubrik.com/company/careers/departments/job.8398152?gh_jid=8398152) | 5 of 6 | jira, enterprise-identity, incident-management, programming-basics, shell-tools, ai-agents | none |
| Accounting Analyst | Stripe | [ad](https://stripe.com/jobs/search?gh_jid=8401662) | 7 of 8 | accounting, corporate-finance, spreadsheets, salesforce, sql, bi-tools, tableau, programming-basics | ux-design |
| AM/M - Risk Analytics - User Lending | Meesho | [ad](https://jobs.lever.co/meesho/1969c4c1-fbcc-455a-850b-092d1d83eb2b) | 6 of 7 | risk-management, experiments, sql, spark, bi-tools, programming-basics, pandas | none |

## The ads used to build it

| Job | Company | Link |
| --- | --- | --- |
| Analytics Engineer | Celonis | [ad](https://job-boards.greenhouse.io/celonis/jobs/8198070003?gh_jid=8198070003) |
| Full stack AI Engineer | Celonis | [ad](https://job-boards.greenhouse.io/celonis/jobs/7885808003?gh_jid=7885808003) |
| Quality Assurance Engineer | GitLab | [ad](https://job-boards.greenhouse.io/gitlab/jobs/8970804002) |
| Data Analyst | Fam | [ad](https://jobs.lever.co/fampay/811d4537-ade2-43fa-83c5-e2d07839b402) |
| SDE 2 Infra | Fam | [ad](https://jobs.lever.co/fampay/9b8d4eaa-cd29-4aec-8dcc-a33fd78d5657) |
| SME Engineer IT | Mindtickle | [ad](https://jobs.lever.co/mindtickle/3ce036e8-d4f9-4086-bec4-186676ea109e) |
| Analyst II - SIEM/SecOps | Zeta | [ad](https://jobs.lever.co/zeta/38accd53-250f-4e8f-b635-261f31f78b65) |
| Machine Learning Engineer (L3) | Twilio | [ad](https://job-boards.greenhouse.io/twilio/jobs/8258587) |
| Associate Technical Services Engineer, Cloud | MongoDB | [ad](https://www.mongodb.com/careers/job/?gh_jid=8511249) |
| Product Designer II | Razorpay | [ad](https://job-boards.greenhouse.io/razorpaysoftwareprivatelimited/jobs/4757185005) |
| Analyst, Financial Operations | Razorpay | [ad](https://job-boards.greenhouse.io/razorpaysoftwareprivatelimited/jobs/4764211005) |
| Automation Lead Engineer | Meesho | [ad](https://jobs.lever.co/meesho/e76198e4-cf6f-44c4-94bc-5cddca50ecf2) |
