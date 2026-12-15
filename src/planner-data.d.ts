declare module 'virtual:terminus-planner' {
  const planner: ReturnType<typeof import('./lib/site').plannerData>;
  export default planner;
}
