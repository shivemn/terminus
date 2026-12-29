declare module 'virtual:terminus-planner' {
  const planner: ReturnType<typeof import('./lib/site').plannerData>;
  export default planner;
}
declare module 'virtual:terminus-skill-names' {
  const names: import('./lib/match').SkillNames;
  export default names;
}
declare module 'virtual:terminus-usual-jobs' {
  const jobs: ReturnType<typeof import('./lib/site').usualJobs>;
  export default jobs;
}
