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
};
