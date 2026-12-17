/** Original warm-ups. These are examples, not previous exam questions. */
export const examDrills: Record<string, { question: string; answer: string }> = {
  'gate-cs': {
    question: 'An undirected graph has four vertices with degrees 1, 2, 2 and 3. How many edges does it have?',
    answer: 'Each edge has two ends. The degrees add up to eight, so there are four edges.',
  },
  'gate-da': {
    question: 'A classifier labels every example negative. Of 100 examples, five are positive. What are its accuracy and positive recall?',
    answer: 'It gets 95 of 100 labels right, so accuracy is 95%. It finds none of the five positives, so recall is zero.',
  },
  'gate-st': {
    question: 'Two independent fair coins are tossed. What is the variance of the number of heads?',
    answer: 'Each indicator has variance 0.5 × 0.5 = 0.25. Independence lets us add the two variances to get 0.5.',
  },
  'jam-ms': {
    question: 'Does the sequence n / (n + 1) ever reach its limit for a positive integer n?',
    answer: 'Write it as 1 − 1 / (n + 1). The gap is positive for every finite n and tends to zero, so the limit is 1 and is never reached.',
  },
  'ugc-net-cs': {
    question: 'A binary relation on {1, 2} contains only (1, 2) and (2, 1). Is it transitive?',
    answer: 'No. Following 1 to 2 and then 2 to 1 would require (1, 1). That pair is missing.',
  },
  'gate-ma': {
    question: 'A linear map from a five-dimensional space has rank three. How many dimensions does its kernel have?',
    answer: 'Rank plus the dimension of the kernel equals the dimension of the domain. Subtract three from five to get two.',
  },
  'gate-ec': {
    question: 'For a two-input XOR gate, which input pairs make the output high?',
    answer: 'XOR is high when exactly one bit is high. The pairs are (0, 1) and (1, 0).',
  },
  'gate-ee': {
    question: 'An ideal 12 V source feeds two series resistors of 2 Ω and 4 Ω. What voltage appears across the 4 Ω resistor?',
    answer: 'The resistances add to 6 Ω. The same 2 A flows through both, so the voltage across 4 Ω is 2 × 4 = 8 V.',
  },
};
