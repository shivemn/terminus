import type { Concept, Content } from './schema';
import { withPrerequisites } from './graph';

const aliases: Record<string, string> = {
  'programming-basics': 'learn coding beginner python', 'python-depth': 'python advanced py',
  javascript: 'js ecmascript', typescript: 'ts', 'c-and-memory': 'c programming', csharp: 'c sharp dotnet',
  cpp: 'cplusplus c plus plus', go: 'golang', 'r-lang': 'r programming', 'bi-tools': 'powerbi dax',
  spreadsheets: 'excel google sheets', 'shell-tools': 'bash terminal cli', 'ci-cd': 'cicd github actions',
  'infrastructure-as-code': 'iac terraform', 'aspnet-core': 'asp.net dotnet', orchestration: 'airflow dag',
  messaging: 'kafka pubsub', 'web-analytics': 'ga4', 'test-automation': 'automated testing',
  'load-testing': 'performance testing', 'game-engines': 'unity godot', 'scikit-learn': 'sklearn',
  'ruby-rails': 'ruby on rails', observability: 'prometheus grafana', 'hugging-face': 'huggingface transformers',
  'cloud-basics': 'cloud computing', sql: 'postgres postgresql', 'html-css': 'html5 css3', nextjs: 'next.js',
};

export function toolTerms(tool: Concept) {
  return [tool.id.replace(/-/g, ' '), aliases[tool.id], ...tool.covers.map(x => x.topic)].join(' ');
}

export const firstSentence = (intro: string) => intro.split(/(?<=\.)\s/)[0]!;

// Count shared prerequisites only once, just as the planner does with no previous knowledge.
export function totalHours(c: Content, id: string) {
  const ids = withPrerequisites(c.concepts, [id]);
  return c.concepts.reduce((sum, x) => sum + (ids.has(x.id) ? x.hours : 0), 0);
}

export function relatedTools(c: Content, tool: Concept) {
  const shelf = c.toolGroups.find(g => g.tools.includes(tool.id))!;
  const tools = new Set(c.toolGroups.flatMap(g => g.tools));
  return c.concepts.filter(x => tools.has(x.id) && x !== tool && !tool.requires.includes(x.id))
    .map(x => {
      const builds = x.requires.includes(tool.id);
      const same = shelf.tools.includes(x.id);
      const shared = x.requires.find(id => tool.requires.includes(id));
      const reason = builds ? 'Builds on ' + tool.title : shared
        ? 'Also uses ' + c.concepts.find(t => t.id === shared)!.title : shelf.title;
      return { ...x, reason, score: Number(builds)*4 + Number(same)*2 + Number(!!shared) };
    }).filter(x => x.score > 0).sort((a,b) => b.score - a.score || a.hours - b.hours || a.title.localeCompare(b.title)).slice(0, 3);
}
