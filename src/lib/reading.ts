/** Reading prompts apply across a topic. Each repository supplies its own starting files. */
export const reading: Record<string, { question: string; answer: string }> = {
  'cs-degree': {
    question: "Pick a course you want to take. What do you need to know first?",
    answer: "Follow the prerequisite links back to a skill you already have. Choose the first missing skill and one assignment that demonstrates it.",
  },
  'build-to-learn': {
    question: "Choose a project and describe its smallest useful version.",
    answer: "Name one input, one observable output and one test. A tiny working example gives you a starting point for the next feature.",
  },
  'start-small': {
    question: "Pick a small exercise. What would a user do if the input were empty?",
    answer: "Write down a normal example and an empty one. Decide what each should display before reading the solution.",
  },
  'reading-lists': {
    question: "Choose a paper or chapter. What claim could you check yourself?",
    answer: "Record the claim, its assumptions and the example or experiment used to support it. Explain where the result might stop applying.",
  },
  'bookmarks': {
    question: "Choose one resource for a side project. What could prevent you from using it?",
    answer: "Check its licence, access requirements and usage limits at the original source. A place on a list does not grant permission.",
  },
  'algorithms-in-code': {
    question: "Trace a short input through one algorithm. What stays true after each step?",
    answer: "Write the values after each iteration. For insertion sort, for example, the processed prefix must stay sorted.",
  },
  'interviews': {
    question: "Choose a question and explain your approach aloud before opening the solution.",
    answer: "Name the constraint that drives your choice, walk through one example and identify an edge case.",
  },
  'design-patterns': {
    question: "Find the caller and two interchangeable implementations of one operation.",
    answer: "Identify the shared interface. What can vary without forcing the caller to change?",
  },
  'large-systems': {
    question: "Follow one request from arrival to storage. Where could a retry cause trouble?",
    answer: "Mark the first write. If the reply gets lost, a repeated request must not duplicate the effect.",
  },
  'real-product-code': {
    question: "Pick one visible feature. Which part of its behaviour can you verify from these files?",
    answer: "Separate what the code shows from what depends on missing data, deployment settings or other services.",
  },
  'javascript-deep': {
    question: "Choose a snippet and predict its output before running it.",
    answer: "Trace where each variable is declared and when each function runs. Find the first line where your prediction differs.",
  },
  'command-line': {
    question: "Pick a read-only example and identify the arguments, input and output.",
    answer: "Describe which part the shell interprets and which arguments the program receives. Check one option against the help text.",
  },
  'security-reading': {
    question: "Choose a risk category and explain the defensive control it calls for.",
    answer: "Describe the asset, the trust boundary and a safeguard. State how a team could confirm the safeguard is enabled.",
  },
  'ai-courses': {
    question: "Pick a lesson and describe what success would look like on an unseen example.",
    answer: "Identify the input, expected output and a metric. Check that the evaluation examples are separate from training.",
  },
  'ai-from-scratch': {
    question: "Choose a small function and work out its output by hand.",
    answer: "Use the smallest valid input and trace each operation. Compare the result with an example or test and explain any rounding difference.",
  },
  'ml-libraries': {
    question: "Follow one public method from an example into the library.",
    answer: "Locate where the input is checked and where the actual computation begins. Identify the shape of the result.",
  },
  'llm-inside': {
    question: "Find the boundary between text and numerical representations.",
    answer: "Describe how a token becomes a number or vector. Check whether the next function expects a single item or a batch.",
  },
  'ai-in-production': {
    question: "Trace one model request and identify work that can be reused.",
    answer: "Separate model setup from per-request work. Explain what a cold start might add to response time.",
  },
  'ai-apps': {
    question: "Where does user input become a model request?",
    answer: "Compare the input, added context and displayed answer. Identify which part of the application handles an unavailable model.",
  },
  'coding-agents': {
    question: "Find where a proposed action becomes a tool call.",
    answer: "Identify what the tool can access and which component grants permission. A model suggestion alone should not authorise an action.",
  },
  'using-llms': {
    question: "Pick an example and change one instruction. How would you compare outputs?",
    answer: "Keep the input fixed and define a success criterion before running either version. Repeat on an unfamiliar example.",
  },
  'runtimes': {
    question: "Follow one operation from its public name to its implementation.",
    answer: "Identify the state it reads and changes. Distinguish the entry point from the code that performs the work.",
  },
  'servers': {
    question: "Trace a request through parsing, handling and response writing.",
    answer: "Identify the request data at each boundary and find where an invalid input stops moving forward.",
  },
  'infra-inside': {
    question: "What is the difference between the requested state and the current state?",
    answer: "Identify where each is represented and what operation would bring them closer. Predict what happens on a second run.",
  },
  'web-frameworks': {
    question: "Trace a URL from a route declaration to a response.",
    answer: "Locate the match, the handler and the response conversion. Predict which stage handles an unknown path.",
  },
  'front-end-inside': {
    question: "Choose a source file and follow it through one build or render step.",
    answer: "Record what enters the step, what comes out and which change would require the work to run again.",
  },
  'ui-libraries': {
    question: "Choose a component option and find its default.",
    answer: "Follow the option from the public example to the rendered result. Check how the default differs from an explicit override.",
  },
  'apps-inside': {
    question: "Follow one user action to a visible change.",
    answer: "Identify the event, the state update and the part of the interface that reflects it. Look for a test of the same behaviour.",
  },
  'data-in': {
    question: "Where does an external document become structured data?",
    answer: "Identify one field and trace how its value is read. Find the behaviour when the field is missing.",
  },
  'self-hosted': {
    question: "Which data must survive a restart?",
    answer: "Separate temporary state from saved user data. Find the configured storage location and the documented recovery path.",
  },
  'graphics-vision': {
    question: "Trace a point or pixel through a transformation.",
    answer: "Note the coordinate origin, units and output dimensions. Predict where a corner of the original should appear.",
  },
  'small-tools': {
    question: "Follow one minimal example from input to output.",
    answer: "Name the entry function, the main transformation and the output step. Try explaining the path in three sentences.",
  },
  'history': {
    question: "Choose a design decision that reflects a constraint of its time.",
    answer: "Find evidence in a comment or implementation detail. Keep historical facts separate from your interpretation.",
  },
  'local-ai': {
    question: "A chat app says it works offline. How would you check that for yourself?",
    answer: "Download a model, disconnect from the network and ask a question. Then watch the app’s connections once you are back online, because update checks and usage reports can still send data.",
  },
  'speech-image-video': {
    question: "Choose one model. What goes in, what comes out, and what happens in between?",
    answer: "Write the shape of the data at each step, such as audio, then sound features, then text pieces, then words. The step where the shape changes most is the one to read first.",
  },
  'creative-apps': {
    question: "Pick one tool in an editor. What has to be remembered so that Undo works?",
    answer: "Record what changed and its earlier value, or save the affected part of the document. Find where the code stores that before it applies the change.",
  },
  'sites-and-stores': {
    question: "A customer pays, but saving the order fails. What should the shop do next?",
    answer: "It needs a record of the payment attempt so it can finish the order or return the money. Look for the code that retries or reverses earlier steps.",
  },
  'office-apps': {
    question: "Two people edit the same invoice at once. What should the second one see?",
    answer: "The app can lock the record, warn that it changed or merge the edits. Find a version number, a timestamp or an update rule that tells you which it chose.",
  },
  'customer-apps': {
    question: "Who should be able to read a customer’s phone number, and where is that checked?",
    answer: "The check belongs on the server, for every request. Hiding a field on the page does not protect it. Look for a policy or permission check before the data is returned.",
  },
  'automation-apps': {
    question: "A workflow sends an email and then crashes. What happens when it runs again?",
    answer: "Without a record of finished steps, the email goes out twice. Look for saved step results or a unique key for each action.",
  },
  'analytics-apps': {
    question: "One visitor opens a page twice. Is that one visit or two?",
    answer: "It is two page views and usually one visitor. Find how the tool recognises a returning visitor and how long a visit lasts, since both choices change the totals.",
  },
  'hosting-apps': {
    question: "You have a backup. How do you know it works?",
    answer: "Restore it somewhere else and open the data. A backup job that reports success only proves that something was written.",
  },
  'storage-engines-inside': {
    question: "The power fails halfway through a write. What does the database read first when it starts again?",
    answer: "It replays the write-ahead log, which was saved before the main files changed. An incomplete last entry fails its checksum and is ignored.",
  },
  'kernel-and-speed': {
    question: "Your change made a loop 5% faster. How do you know that is real?",
    answer: "Repeat the measurement and compare the spread of results before and after. If the ranges overlap, you may only be seeing noise.",
  },
  'search-and-ranking': {
    question: "A search returns ten good results, but the best one is ninth. Is that a problem?",
    answer: "Yes, if people only look at the first few. Use a measure that rewards putting good results near the top, such as NDCG, as well as counting relevant ones.",
  },
  'defence-and-identity': {
    question: "A detection rule fires 200 times a day and is right once. Would you keep it?",
    answer: "Narrow it with facts that separate the real case, such as the parent program or the account. An alert nobody has time to read protects no one.",
  },
  'ai-safety-code': {
    question: "A model passes every test in your set. What can you conclude?",
    answer: "Only that it passed those tests, under those prompts. Check whether the tests appeared in its training data and try new wordings before claiming more.",
  },
  'robots-in-code': {
    question: "A robot’s wheels say it moved one metre and its laser says 0.9. Which is right?",
    answer: "Neither is exact. Combine them, giving more weight to the sensor with the smaller error. That weighting is what a Kalman filter works out.",
  },
  'science-computing': {
    question: "Which part of this library is ordinary programming, and which needs the science?",
    answer: "Reading files, storing data and testing are ordinary. Write down the few terms you had to look up; those are what to study before contributing.",
  },
  'flight-and-simulation': {
    question: "A command to fire a thruster arrives while the craft is in safe mode. Where should the code refuse it?",
    answer: "In one place that every command passes through, before it reaches the thruster code. Find that place in the dispatcher or the commander, then see what is reported back.",
  },
  'networks-inside': {
    question: "A router loses its link to a neighbour. What must happen before traffic takes another way?",
    answer: "It has to notice the loss, drop the routes it learned from that neighbour and work out the best paths again. Find each step in the BGP states and the shortest-path code.",
  },
  'chips-in-code': {
    question: "A block passes all its tests in simulation. What could still be wrong?",
    answer: "The tests may have missed a case, the clock may be too fast for the real gates, or two clocks may meet unsafely. Look for how the design records what its tests covered.",
  },
  'money-in-code': {
    question: "Why do these projects avoid ordinary decimal numbers in floating point for money?",
    answer: "0.1 + 0.2 isn’t exactly 0.3 in floating point, and small errors add up. Ledgers count whole cents or use exact decimals. Pricing models do use floating point, because their answers are estimates anyway.",
  },
  'data-engines': {
    question: "A query filters on one day out of a year. How could each engine avoid reading the rest?",
    answer: "An index can jump to the rows, sorted storage can skip whole pieces, and a planner can move the filter into the file reader. Find which of these each project uses.",
  },
  'framework-and-tests': {
    question: "A request for a page that doesn’t exist comes in. Which code decides that, and which test would catch it breaking?",
    answer: "The router finds no match and raises a not-found error, which becomes a 404. A test should ask for a made-up address and check for that answer.",
  },
};
