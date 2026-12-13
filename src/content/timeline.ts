/** "The Evolution of Intelligence" — the homepage timeline. Sources are listed on the About page. */

export interface Milestone {
  id: string;
  /** Display year, or "Today". */
  year: string;
  title: string;
  line: string;
  /** Short attribution shown on the About page. */
  source: { label: string; href: string };
}

export const TIMELINE = {
  title: "The Evolution of Intelligence",
  subtitle: "From a question about machines to a transformation of human possibility.",
  closing: "The next chapter is yours to explore.",
  milestones: [
    {
      id: "1950",
      year: "1950",
      title: "Can machines think?",
      line: "Alan Turing opens “Computing Machinery and Intelligence” with a question that still frames the field.",
      source: {
        label: "A. M. Turing, “Computing Machinery and Intelligence”, Mind 59 (236), 1950, pp. 433–460",
        href: "https://doi.org/10.1093/mind/LIX.236.433",
      },
    },
    {
      id: "1956",
      year: "1956",
      title: "The birth of AI",
      line: "A summer workshop at Dartmouth turns “artificial intelligence” into a formal field of research.",
      source: {
        label: "McCarthy, Minsky, Rochester & Shannon, Dartmouth proposal (1955), reprinted in AI Magazine 27 (4), 2006",
        href: "https://ojs.aaai.org/index.php/aimagazine/article/view/1904",
      },
    },
    {
      id: "1997",
      year: "1997",
      title: "Machines challenge humans",
      line: "IBM’s Deep Blue defeats reigning world chess champion Garry Kasparov in a six-game match.",
      source: { label: "IBM, “Deep Blue” (IBM Heritage)", href: "https://www.ibm.com/history/deep-blue" },
    },
    {
      id: "2017",
      year: "2017",
      title: "The Transformer revolution",
      line: "“Attention Is All You Need” introduces the architecture behind today’s large language models.",
      source: {
        label: "Vaswani et al., “Attention Is All You Need”, NeurIPS 2017",
        href: "https://arxiv.org/abs/1706.03762",
      },
    },
    {
      id: "2022",
      year: "2022",
      title: "AI enters everyday life",
      line: "Conversational generative AI becomes freely available to the public and reaches millions within weeks.",
      source: {
        label: "History.com, “ChatGPT is released” (30 November 2022)",
        href: "https://www.history.com/this-day-in-history/november-30/chatgpt-released-openai",
      },
    },
    {
      id: "today",
      year: "Today",
      title: "The agentic era",
      line: "AI moves beyond conversation — using tools, taking actions and carrying out multi-step work.",
      source: {
        label: "Anthropic Forward Deployed Engineer learning pathway (course material); a current direction, not a single dated event",
        href: "",
      },
    },
  ] satisfies Milestone[],
} as const;
