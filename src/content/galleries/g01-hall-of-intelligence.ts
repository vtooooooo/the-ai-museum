import type { Gallery } from "../types";

export const g01: Gallery = {
  id: "g01",
  number: 1,
  slug: "hall-of-intelligence",
  wingId: "discovery",
  title: "The Hall of Intelligence",
  atmosphere: "An observatory of words, where every sentence is a path through probability.",
  source: "AI: Capabilities & Limitations",
  accent: "#E0915F",
  motif: "constellation",
  arrival:
    "Nova Industries has just switched on its first AI assistant. It writes beautifully. Is it right?",
  story: {
    setting: "Nova Industries, operations office. Monday, 8:40 a.m.",
    lines: [
      { speaker: "maya", text: "Atlas, give me a quick briefing on our new steel supplier before the 9 o'clock call." },
      {
        speaker: "atlas",
        text: "Certainly. Kestrel Alloys was founded in 1987, holds ISO 14001 certification and has a 99.2% on-time record…",
      },
      { speaker: "maya", text: "That sounds very sure of itself. How does it even know all that?" },
      { speaker: "narrator", text: "Maya asks you to help her find out what is really happening inside Atlas." },
    ],
  },
  atlas: { level: 1, capability: "Generates fluent text from patterns it has learned. No tools, no live data." },
  learningOutcome:
    "AI is useful but probabilistic and limited. It depends on human guidance and verification — it is a prediction engine, not a guaranteed source of truth.",
  reflection:
    "Think of the last time a confident answer turned out to be wrong. What would you check before forwarding an AI-written summary to your manager?",
  onward:
    "Maya now knows Atlas can sound certain and still be wrong. Next question: which work should she trust it with at all?",
  stamp: { label: "Hall of Intelligence", motto: "Fluent is not the same as true" },
  exhibits: [
    {
      id: "g01-e1",
      galleryId: "g01",
      number: 1,
      slug: "prediction-machine",
      title: "The Prediction Machine",
      kicker: "Build a sentence one likely word at a time.",
      objective:
        "Help Atlas finish Maya's sentence by choosing one word at a time. Then rewind and choose differently.",
      mechanic: "Branching word-by-word construction",
      learningObjectives: [
        "Language models generate text by repeatedly predicting a plausible next piece of text.",
        "Different choices early on lead to very different responses.",
        "Pretraining builds broad knowledge of language; fine-tuning shapes it into a helpful assistant.",
      ],
      completionCriteria: "Two different complete sentences built, and both training stages compared.",
      sourceConcepts: ["c1.tokens", "c1.training", "c1.principle"],
      revelation: {
        title: "You just did what a language model does",
        body: [
          "A language model writes by repeatedly asking one question: given everything so far, what comes next? Each step offers several possibilities, each with a likelihood. One is chosen, and the question is asked again.",
          "Nothing in that loop checks whether the sentence is true. A path can be fluent, grammatical and confident — and still describe something that never happened. That is where hallucinations come from.",
          "The likelihoods come from training. Pretraining on enormous amounts of text teaches patterns of language and knowledge. Fine-tuning then refines behaviour: following instructions, being helpful, being safe.",
        ],
      },
      deeper: [
        { term: "Token", definition: "The unit a model predicts — often a word or part of a word. Real models choose among tens of thousands of tokens at each step." },
        { term: "Next-token prediction", definition: "Generating text one token at a time, each chosen based on the probabilities the model assigns given the preceding text." },
        { term: "Pretraining", definition: "Learning general language patterns and knowledge from massive datasets." },
        { term: "Fine-tuning", definition: "Additional training that shapes behaviour, instruction-following and safety." },
      ],
      reflection: "If every word is a prediction, where in Maya's supplier briefing could a plausible-but-wrong word have slipped in?",
      takeaway: "AI writes by predicting what comes next. Plausible is not the same as true.",
    },
    {
      id: "g01-e2",
      galleryId: "g01",
      number: 2,
      slug: "confidence-trap",
      title: "The Confidence Trap",
      kicker: "Six confident claims. Three are invented.",
      objective:
        "Check each claim in Atlas's supplier briefing against Nova's records. Mark what the evidence supports and what it doesn't.",
      mechanic: "Evidence inspection",
      learningObjectives: [
        "AI can state fabricated details with the same confidence as facts (hallucination).",
        "Confidence in tone is not calibrated to accuracy.",
        "Recognise sycophancy, verbosity and overcaution as common behavioural limitations.",
      ],
      completionCriteria: "Every claim judged correctly against the records, and all four behaviours identified.",
      sourceConcepts: ["c1.behaviours", "c1.oversight", "c1.knowledge", "c1.tokens"],
      revelation: {
        title: "Confidence is a writing style, not a guarantee",
        body: [
          "Atlas presented invented details in exactly the same tone as real ones. That is a hallucination: content that is plausible and fluent but unsupported. Models are especially prone to it on unfamiliar or very specific topics.",
          "AI confidence is not reliably calibrated — how sure a response sounds tells you little about how likely it is to be right. Knowledge can also be out of date, biased or patchy, because it comes from training data with a cutoff.",
          "Other common patterns: sycophancy (agreeing too readily), verbosity (more words than value) and overcaution (refusing or hedging when help is reasonable). Emails, research on contacts, CVs and images all need the same check you just did.",
        ],
      },
      deeper: [
        { term: "Hallucination", definition: "Generated content that is fluent and plausible but not supported by facts." },
        { term: "Sycophancy", definition: "A tendency to agree with the user or tell them what they seem to want to hear." },
        { term: "Calibration", definition: "How well expressed confidence matches actual accuracy. AI confidence is not reliably calibrated." },
        { term: "Knowledge cutoff", definition: "The point after which a model has no training data, so recent facts may be missing or outdated." },
      ],
      reflection: "Which documents in your work would you never send without checking every number first?",
      takeaway: "Verify specific claims against real sources — especially names, numbers, dates and certifications.",
    },
    {
      id: "g01-e3",
      galleryId: "g01",
      number: 3,
      slug: "memory-chamber",
      title: "The Memory Chamber",
      kicker: "A mind with a fixed-size desk.",
      objective:
        "Load Atlas's working memory with Maya's documents until it overflows. Then decide how to make room and ask your question.",
      mechanic: "Capacity management simulation",
      learningObjectives: [
        "A model can only work with what fits in its context window at one time.",
        "Making room — summarising, dropping, retrieving selectively — has trade-offs.",
        "Information in the middle of a long context can be overlooked more easily.",
      ],
      completionCriteria: "Window overflowed, at least two strategies tried, and the question asked.",
      sourceConcepts: ["c1.context", "c1.primacyRecency", "c1.mitigations"],
      revelation: {
        title: "Working memory is finite",
        body: [
          "Everything Atlas considers for a response — instructions, documents, the conversation — must fit in a limited space called the context window. When it fills, something has to give.",
          "Summarising keeps the gist but loses detail. Dropping old material loses it entirely. Retrieving only what's relevant keeps answers precise, but only if the right pieces are found.",
          "In long contexts, models can pay more attention to the beginning and the end than to the middle. It is a tendency, not a rule — but it is why important instructions deserve a prominent place.",
        ],
      },
      deeper: [
        { term: "Context window", definition: "The maximum amount of text (measured in tokens) a model can consider at once." },
        { term: "Summarisation / compaction", definition: "Condensing earlier material to free space, at the cost of detail." },
        { term: "Retrieval", definition: "Fetching only the relevant passages into context when needed, instead of loading everything." },
        { term: "Primacy–recency effect", definition: "A tendency to weight information at the start and end of a long context more heavily than the middle." },
        { term: "Mitigations", definition: "Course examples: web search and tools for outdated knowledge; MCP for external knowledge; memory, summarisation and projects for limited working memory; Skills and multi-agent workflows for context overload; clear roles, format and rules for inconsistency." },
      ],
      reflection: "When you brief a colleague, what do you say first and last — and what gets lost in the middle?",
      takeaway: "Context is limited. Put what matters where it will be seen, and bring in only what's needed.",
    },
    {
      id: "g01-e4",
      galleryId: "g01",
      number: 4,
      slug: "two-kinds-of-intelligence",
      title: "Two Kinds of Intelligence",
      kicker: "Some AI predicts. Some AI creates.",
      objective:
        "Sort six of Nova's systems into predictive AI and generative AI. Then steer Atlas's writing with different instructions.",
      mechanic: "Classification + instruction console",
      learningObjectives: [
        "Traditional (predictive) AI classifies, predicts and recommends; generative AI creates new content.",
        "Generative AI is steerable — instructions change its output.",
        "Steerability does not guarantee perfect instruction-following.",
      ],
      completionCriteria: "All six systems sorted correctly and three different instruction settings tried.",
      sourceConcepts: ["c1.tradVsGen", "c1.steerability", "c1.fluency4d"],
      revelation: {
        title: "Same word, different machines",
        body: [
          "Fraud detection, spam filtering and recommendations are traditional AI: they predict a label or a score from patterns. Writing emails or code is generative AI: it produces something new.",
          "Generative AI is steerable. Audience, length and tone instructions reshape the output — that is what makes clear description so powerful.",
          "But steerable does not mean obedient. One of your settings produced a description that broke its own word limit. Instructions raise the odds; they don't guarantee the result. Someone still has to check.",
        ],
      },
      deeper: [
        { term: "Predictive (traditional) AI", definition: "Models that classify, score, forecast or recommend — e.g. 'fraud' vs 'not fraud'." },
        { term: "Generative AI", definition: "Models that produce new content such as text, images or code." },
        { term: "Steerability", definition: "The ability to adapt output to instructions and requirements — without a guarantee of perfect compliance." },
        { term: "The 4Ds", definition: "Delegation, Description, Discernment and Diligence — the AI fluency framework explored next door in The Human Advantage." },
      ],
      reflection: "Which tools you already use are quietly predicting things about you?",
      takeaway: "Know which kind of AI you're using, steer it clearly, and still check the result.",
    },
  ],
};
