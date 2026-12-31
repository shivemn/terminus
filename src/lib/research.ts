import type { Content, Paper, Research, TopicPaper } from './schema';

/** Where a paper sits on its guide, e.g. #paper-resnet. */
export const paperAnchor = (id: string) => `paper-${id}`;

/** The papers that build on a stop, for its topic page. */
export function papersFor(research: Content['research'], stop: string): { field: string; paper: Paper }[] {
  return Object.entries(research).flatMap(([field, guide]) => guide.papers.filter((p) => p.needs.includes(stop)).map((paper) => ({ field, paper })));
}

/** The other papers for a stop, from papers.yaml. */
export const topicPapers = (papers: TopicPaper[], stop: string) => papers.filter((p) => p.topics.includes(stop));

/**
 * Every paper once, under the subject of the first topic it names. Papers with
 * a reading guide come first, under the guide's own subject.
 */
export function paperShelves(c: Pick<Content, 'areas' | 'concepts' | 'papers' | 'research'>) {
  const area = new Map(c.concepts.map((x) => [x.id, x.area]));
  const rows = [
    ...Object.entries(c.research).flatMap(([field, guide]) => guide.papers.map((p) => (
      { id: p.id, title: p.title, by: p.by, url: p.url, found: p.found, read: p.read, topics: p.needs, guide: field as string | null, area: area.get(field) ?? area.get(p.needs[0]!) }))),
    ...c.papers.map((p) => ({ ...p, guide: null, area: area.get(p.topics[0]!) })),
  ];
  return c.areas.map((a) => ({ id: a.id, title: a.title, papers: rows.filter((p) => p.area === a.id) })).filter((a) => a.papers.length);
}

/** Search words for topics whose titles find little on arXiv, or the wrong thing ("Go", "Julia"). */
export const SEARCH_WORDS: Record<string, string> = {
  'discrete-math': 'discrete mathematics',
  optimization: 'numerical optimization',
  'operations-research': 'operations research',
  'higher-order-programming': 'functional programming',
  'reliability-patterns': 'fault tolerance',
  junit: 'Java unit testing',
  'software-engineering': 'code review',
  git: 'Git version control',
  rust: 'Rust programming language',
  go: 'Go programming language',
  cpp: 'C++ programming',
  'shell-tools': 'shell scripts',
  'build-tools': 'software build systems',
  nodejs: 'Node.js',
  julia: 'Julia programming language',
  'complexity-analysis': 'time complexity algorithms',
  'linear-structures': 'data structures',
  'trees-heaps': 'search trees data structure',
  'database-internals': 'database management systems',
  'algorithm-practice': 'competitive programming',
  interpreters: 'interpreter virtual machine',
  compilers: 'compilers',
  'c-and-memory': 'C memory safety',
  'security-fundamentals': 'computer security',
  'formal-methods': 'TLA+',
  'computer-architecture': 'computer architecture',
  'os-processes-memory': 'virtual memory operating system',
  'linux-kernel': 'Linux kernel',
  'file-systems': 'file systems',
  'system-design': 'large-scale distributed systems',
  'web-http': 'HTTP protocol',
  'embedded-protocols': 'CAN bus',
  'parallel-computing': 'parallel programming GPU',
  spark: 'Apache Spark',
  'scaling-load-balancing': 'load balancing',
  caching: 'cache replacement',
  redis: 'key-value store',
  'partitioning-replication': 'database replication',
  microservices: 'microservices',
  'incident-management': 'cloud incidents',
  messaging: 'Apache Kafka',
  'statistical-inference': 'statistical inference',
  'data-visualization': 'data visualization',
  'query-performance': 'query optimization database',
  'data-warehousing': 'data warehouse',
  experiments: 'online controlled experiments',
  'time-series': 'time series forecasting',
  'geospatial-data': 'geospatial data',
  'bioinformatics-basics': 'bioinformatics',
  pandas: 'dataframe',
  'r-lang': 'R programming language',
  'neo4j': 'graph database',
  snowflake: 'cloud data warehouse',
  databricks: 'data lakehouse',
  rnns: 'recurrent neural networks',
  embeddings: 'vector search embeddings',
  'deep-learning': 'deep learning',
  'linear-models': 'linear regression',
  'llm-apis': 'prompt engineering',
  'llm-evaluation': 'LLM evaluation',
  'classical-ai': 'heuristic search',
  'ai-agents': 'LLM agents',
  'inference-serving': 'LLM inference serving',
  'ai-security': 'prompt injection',
  'ml-compilers': 'deep learning compiler',
  'information-retrieval': 'information retrieval',
  mlops: 'MLOps',
  'ai-system-design': 'machine learning systems engineering',
  'ai-safety': 'AI safety',
  interpretability: 'mechanistic interpretability',
  tensorflow: 'TensorFlow',
  'web-accessibility': 'web accessibility',
  authentication: 'user authentication',
  'api-styles': 'GraphQL',
  'backend-framework': 'web application framework',
  'ruby-rails': 'Ruby programming language',
  'rest-apis': 'REST API',
  'cloud-iam': 'cloud access control',
  'cloud-architecture': 'serverless computing',
  finops: 'cloud cost optimization',
  aws: 'AWS Lambda',
  docker: 'Docker containers',
  observability: 'cloud observability',
  'ci-cd': 'continuous integration',
  'log-analysis': 'log parsing',
  splunk: 'security information and event management',
  'threat-detection': 'network intrusion detection',
  'detection-engineering': 'security operations center',
  'security-compliance': 'GDPR compliance',
  'ux-design': 'user interface design',
  'privacy-engineering': 'privacy by design',
  android: 'Android apps',
  derivatives: 'derivatives pricing',
  'aml-kyc': 'anti-money laundering',
  'loss-models': 'insurance claims reserving',
  'agile-scrum': 'agile software development',
  'enterprise-identity': 'zero trust',
  ghidra: 'binary reverse engineering',
  nmap: 'Internet scanning',
  'program-management': 'project management',
  'asic-flow': 'chip placement',
  computability: 'computability theory',
  'game-programming': 'video game development',
  'corporate-finance': 'corporate finance',
  'risk-management': 'financial risk management',
  'portfolio-theory': 'portfolio optimization',
  'actuarial-maths': 'mortality forecasting',
  'technical-writing': 'software documentation',
  'developer-education': 'programming education',
  'marketing-fundamentals': 'marketing',
  verilog: 'Verilog',
  scala: 'Scala programming language',
  'blockchain-basics': 'blockchain consensus',
  solidity: 'Solidity smart contracts',
  'power-systems': 'electric power systems',
  robotics: 'robotics',
  ros: 'ROS 2 robotics',
  'plc-scada': 'programmable logic controller',
  'neural-networks': 'backpropagation neural networks',
  cnns: 'convolutional neural networks',
  transformers: 'transformer attention',
  'llm-basics': 'large language models',
  'fine-tuning': 'language model fine-tuning',
  'product-management': 'software product management',
};

/** A search for free papers on a topic. Everything on arXiv is free to read. */
export const morePapers = (stop: string, title: string) =>
  `https://arxiv.org/search/?searchtype=all&query=${encodeURIComponent(SEARCH_WORDS[stop] ?? title)}`;

/** The guides that suit a job. */
export function guidesFor(research: Content['research'], job: string): { field: string; guide: Research }[] {
  return Object.entries(research).filter(([, guide]) => guide.jobs.includes(job)).map(([field, guide]) => ({ field, guide }));
}

/** Every link in a guide, for the monthly link check. */
export function researchLinks(guide: Research): { id: string; url: string }[] {
  const papers = guide.papers.flatMap((p) => [p, p.reply]).flatMap((p) => [
    { id: p.title, url: p.url },
    ...(p.code ? [{ id: `${p.title} (code)`, url: p.code }] : []),
  ]);
  const sources = [
    ...guide.steps.flatMap((s) => s.sources),
    ...guide.reportSources,
    ...guide.share.flatMap((s) => (s.link ? [s.link] : [])),
    ...guide.india.map((w) => w.link),
  ];
  return [...papers, ...sources.map((s) => ({ id: s.title, url: s.url }))];
}
