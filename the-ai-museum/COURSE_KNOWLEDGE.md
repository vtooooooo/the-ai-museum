## **1. AI: Capabilities & Limitations — Short Summary**

- **AI Fluency (4Ds):** Delegation (what to assign to AI), Description (how to communicate requirements), Discernment (how to evaluate outputs) and Diligence (how to use AI responsibly).
- **Traditional AI vs. Generative AI:** Traditional AI predicts, classifies and recommends, such as fraud detection and spam filtering. Generative AI creates new content, including text, images and code.
- **AI Training:** Pretraining develops knowledge and language capabilities using massive datasets, while fine-tuning refines model behavior, instruction-following and safety.
- **AI Behavioral Limitations:** Sycophancy (excessive agreement), verbosity, overcaution, hallucinations and unreliable confidence calibration.
- **Human Oversight:** Tasks such as email drafting, resume optimization, contact research and image generation require verification and sometimes rework.

### **Four properties of Generative AI**

|   |
| - |

Property

|   |
| - |

Capability

|   |
| - |

Limitation

|   |
| - |

Next-token prediction

|   |
| - |

Generates, summarizes and reformats content

|   |
| - |

Can hallucinate, especially on unfamiliar topics

|   |
| - |

Knowledge

|   |
| - |

Understands learned facts, patterns and concepts

|   |
| - |

Knowledge cutoff, outdated information, bias and uneven coverage

|   |
| - |

Working memory

|   |
| - |

Processes information within a context window

|   |
| - |

Limited capacity; important information can get overlooked

|   |
| - |

Steerability

|   |
| - |

Adapts to instructions and user requirements

|   |
| - |

Does not guarantee perfect instruction-following

### **Overcoming AI limitations**

|   |
| - |

Limitation

|   |
| - |

Supporting mechanism

|   |
| - |

Outdated knowledge

|   |
| - |

Web search and tool use

|   |
| - |

Limited external knowledge

|   |
| - |

MCP integrations

|   |
| - |

Limited working memory

|   |
| - |

Memory, summarization and projects

|   |
| - |

Context overload

|   |
| - |

Skills and multi-agent workflows

|   |
| - |

Inconsistent responses

|   |
| - |

Clear roles, tone, format, word limits and rules

### **Primacy–Recency Effect**

Illustrative recreation of your handwritten diagram. AI can pay greater attention to information at the beginning and end of long contexts while overlooking information in the middle.

**Key takeaway:** Understanding how AI generates responses, stores knowledge, manages context and follows instructions enables more effective and responsible human–AI collaboration.



**Core principle:** AI is a prediction engine, not a guaranteed source of truth. Its usefulness depends on how effectively humans guide, evaluate and verify its outputs.



I will give the 2nd one next. wait until then without giving anything

## **2. AI Fluency for Builders — Short Summary**

- **Delegation:** Decide which responsibilities AI should handle and which require human involvement. Delegating implementation is reasonable, but delegating judgment is generally inadvisable.
- **Description:** Communicate requirements clearly and comprehensively. Builders must take ownership of specifications and implementation requirements.
- **Discernment:** Critically evaluate AI-generated outputs, recognize blind spots, identify gaps and verify accuracy.
- **Diligence:** Take full ownership of the outcome and be willing to discard or rebuild something when it fails to meet expectations.
- **Responsible Delegation:** Consider whether a task requires human nuance, judgment or access to confidential information before assigning it to AI.
- **Generative AI Foundations:** Algorithms, data and computational resources form the foundation of generative AI.

### **Two loops of AI fluency**

|   |
| - |

Loop

|   |
| - |

Components

|   |
| - |

Purpose

|   |
| - |

Inner Loop

|   |
| - |

Description + Discernment

|   |
| - |

Communicate, evaluate and refine outputs

|   |
| - |

Outer Loop

|   |
| - |

Delegation + Diligence

|   |
| - |

Determine AI's responsibilities and maintain accountability

### **Builder's Toolkit**

|   |
| - |

Capability

|   |
| - |

Purpose

|   |
| - |

Empathy

|   |
| - |

Understand what users need

|   |
| - |

Design

|   |
| - |

Determine what to build and why

|   |
| - |

Architecture

|   |
| - |

Decide how the solution should be structured

|   |
| - |

Implementation

|   |
| - |

Write and execute code — an AI strength

|   |
| - |

Judgment

|   |
| - |

Evaluate functionality and quality

|   |
| - |

Shipping

|   |
| - |

Communicate, collect feedback and iterate

**Key takeaway:** AI fluency for builders is about combining AI's implementation capabilities with human empathy, design, architectural thinking, judgment and accountability.



**Core principle:** Delegate execution, not responsibility.

## **3. Claude Platform — Short Summary**

- **Claude Platform:** Anthropic's infrastructure for building AI-powered applications programmatically rather than through conversational interfaces.
- **Programmatic Control:** Developers send structured requests through code and control model selection, token consumption, tool access and responses.
- **Platform Components:** REST APIs, SDKs, command-line interfaces and a management console for API keys, usage monitoring and prompt testing.

### **Three layers of the Claude Platform**

|   |
| - |

Layer

|   |
| - |

Components

|   |
| - |

Purpose

|   |
| - |

Primitives

|   |
| - |

Messages API, tools, files, web search, MCP

|   |
| - |

Build applications

|   |
| - |

Infrastructure

|   |
| - |

Managed agents, retries, queues, memory

|   |
| - |

Scale applications

|   |
| - |

Controls

|   |
| - |

Dashboards, evaluations, workspaces

|   |
| - |

Manage and govern applications

### **Model Selection**

|   |
| - |

Model

|   |
| - |

Characteristics

|   |
| - |

Best suited for

|   |
| - |

Haiku

|   |
| - |

Fastest, cheapest

|   |
| - |

High-volume, low-complexity tasks

|   |
| - |

Sonnet

|   |
| - |

Balanced intelligence, speed and cost

|   |
| - |

Everyday business tasks

|   |
| - |

Opus

|   |
| - |

Advanced intelligence, higher cost

|   |
| - |

Deep reasoning and complex coding

|   |
| - |

Fable

|   |
| - |

More expensive than Opus

|   |
| - |

Toughest challenges

**Key takeaway:** The Claude Platform enables developers to integrate AI into applications while maintaining control over intelligence, execution, scalability and operational costs.



**Core principle:** Build with primitives, scale with infrastructure and run with controls.

## **4. Claude Platform 101 — Short Summary**

- **Claude Platform:** Infrastructure for integrating Claude into applications using APIs, SDKs, tools and managed services.
- **API:** Enables applications to communicate with Claude programmatically using models, system prompts, messages and token limits.
- **Model Selection:** Choose between Haiku, Sonnet, Opus and Fable based on task complexity, speed, quality and cost.
- **Agent Loop:** Enables AI to observe, decide, act and repeat until a task is completed.
- **Tool Use:** Allows Claude to interact with databases, applications and external systems through predefined functions.
- **Extended Thinking:** Enables deeper reasoning for complex problems while balancing processing time and cost.
- **Built-in Tools:** Ready-made capabilities such as web search, code execution, web fetch, memory and Bash.
- **Skills:** Reusable instructions, scripts and resources that teach Claude how to perform specific tasks consistently.
- **MCP (Model Context Protocol):** Standardizes connections between AI and external applications, reducing integration effort.

* **Context Management:** Uses just-in-time retrieval, compaction, prompt caching and memory to manage information efficiently and reduce costs.
* **Managed Agents:** Anthropic-hosted infrastructure for executing long-running tasks, coordinating multiple agents, evaluating outcomes and managing permissions.
* **Building Managed Agents:** Four fundamental components — Agent, Environment, Session and Events — enable autonomous execution and real-time progress monitoring.
* **Claude Code:** An AI coding agent that writes, executes, tests and fixes code based on developer instructions.

**Key takeaway:** Claude Platform 101 teaches how to move beyond conversational AI and build intelligent, autonomous, scalable and cost-efficient AI applications.

## **5. Claude Code 101 — Short Summary**

- **Claude Code:** An agentic coding tool that understands codebases, edits files, executes commands, runs tests and connects to external tools.
- **Agentic Loop:** Follows a continuous cycle of gathering context, taking action, verifying results and correcting errors until the objective is achieved.
- **Installation & Accessibility:** Available through Terminal, VS Code, JetBrains, Desktop and Web.
- **Permission Modes:** Manual, Accept Edits, Plan and Auto modes allow users to control Claude's autonomy and oversight.
- **Development Workflow:** Explore → Plan → Code → Commit. Understand the codebase, plan the implementation, execute, test and review before committing changes.
- **Context Management:** Manages Claude's limited working memory using `/context` to monitor usage, `/compact` to summarize conversations and `/clear` to start fresh.
- **Code Review:** Uses `/diff` to inspect changes, `/code-review` for independent verification and `/rewind` to reverse unwanted changes. Human validation remains essential.
- **CLAUDE.md:** Provides persistent project instructions, coding standards, technical architecture, commands and team preferences across sessions.
- **Subagents:** Specialized agents that execute delegated tasks in isolated context windows, enabling parallel execution and efficient context management.
- **Skills & Slash Commands:** Reusable instructions that can be invoked manually or automatically when Claude identifies a relevant task.
- **MCP (Model Context Protocol):** Connects Claude Code to external applications, databases, documentation and services through local or remote servers.
- **Hooks:** Deterministic, event-driven automation that enforces rules without relying on AI judgment, including automatic formatting, compliance logging, notifications and blocking dangerous operations.

**Key takeaway:** Claude Code 101 teaches how to effectively collaborate with an autonomous coding agent by combining structured development workflows, context management, delegation, external integrations and deterministic safety controls.

## **6. Claude Code in Action — Short Summary**

- **Steering Long Sessions:** Use Plan Mode before execution, `/compact` with targeted instructions to preserve relevant context, and Rewind to recover from mistakes. Use `/goal` for measurable completion conditions, `/loop` for recurring checks and Git worktrees for isolated parallel development.&#x20;

  Claude Code in Action.pdf

- **CLAUDE.md Optimization:** Keep instructions concise, specific and verifiable. Organize instructions across managed, user, project and local levels. Use imports for organization and hooks for mandatory rules.&#x20;

  Claude Code in Action.pdf

- **Verification Skills:** Automate repeated validation procedures, including running tests, reviewing code changes, detecting weakened tests and reporting evidence-based results.&#x20;

  Claude Code in Action.pdf

- **Permission Modes:** Six modes — Manual, Accept Edits, Plan, Auto, Don't Ask and Bypass Permissions. Auto mode evaluates the safety of actions, not their technical correctness.&#x20;

  Claude Code in Action.pdf

- **Hooks:** Enforce mandatory rules through event-driven execution. The table on page 12 explains key events, including `PreToolUse` for preventing unsafe actions, `PostToolUse` for validation, `Stop` for completion checks and `SessionStart` for restoring context.&#x20;

  Claude Code in Action.pdf

- **Scheduled Tasks:** Automate recurring workflows through cloud-based execution triggered by schedules, API requests or GitHub events without maintaining dedicated infrastructure.&#x20;

  Claude Code in Action.pdf

- **Headless Mode:** Execute Claude Code non-interactively using `-p`, generate structured JSON outputs, resume previous sessions and integrate workflows into CI/CD pipelines.&#x20;

  Claude Code in Action.pdf

- **Agent SDK:** Embed Claude Code's agentic capabilities directly into Python or TypeScript applications with configurable tools, permissions and system prompts.&#x20;

  Claude Code in Action.pdf

- **GitHub Actions & Code Review:** Automate pull request reviews, issue implementation and CI workflows. The comparison table on page 20 distinguishes managed Code Review from customizable GitHub Actions.&#x20;

  Claude Code in Action.pdf

- **Verifying Unsupervised Runs:** Increase verification as human supervision decreases. Review actual code changes, enforce automated testing, validate execution results and obtain independent reviews through fresh sessions or subagents.&#x20;

  Claude Code in Action.pdf

- **Plugins:** Package and distribute skills, subagents, hooks and MCP configurations as reusable, version-controlled components. Inspect plugin source code and security implications before installation.&#x20;

  Claude Code in Action.pdf



### **Core conceptual distinction**

|   |
| - |

Component

|   |
| - |

Purpose

|   |
| - |

CLAUDE.md

|   |
| - |

How Claude should work

|   |
| - |

Skills

|   |
| - |

How Claude performs specific tasks

|   |
| - |

Hooks

|   |
| - |

Rules Claude cannot simply choose to skip

|   |
| - |

Permission modes

|   |
| - |

What Claude is authorized to do

|   |
| - |

Subagents

|   |
| - |

Who handles delegated work

|   |
| - |

Scheduled tasks

|   |
| - |

When work happens

|   |
| - |

Worktrees

|   |
| - |

Where parallel work happens

|   |
| - |

Agent SDK

|   |
| - |

How Claude integrates into applications

|   |
| - |

Plugins

|   |
| - |

How configurations are distributed

**Key takeaway:** While Claude Code 101 teaches you how to collaborate with an AI coding agent, Claude Code in Action teaches you how to transform that agent into a reliable, autonomous, secure and scalable engineering workflow.

## **7. Introduction to Model Context Protocol (MCP) — Short Summary**

- **Introduction to MCP:** A standardized communication layer that connects AI models to external services, data and tools without requiring developers to manually build and maintain every integration.&#x20;

  Introduction to Model Context Protocol.pdf

- **MCP Clients:** Act as communication bridges between applications and MCP servers. Handle tool discovery, execution requests and responses through transports such as standard input/output or HTTP.&#x20;

  Introduction to Model Context Protocol.pdf

- **Defining Tools:** Use the Python MCP SDK, `@mcp.tool` decorators, type hints and Pydantic fields to automatically generate tool schemas, validate arguments and register functions.&#x20;

  Introduction to Model Context Protocol.pdf

- **MCP Inspector:** A browser-based development environment for testing tools, resources, prompts, error conditions and interactions without connecting to a complete application.&#x20;

  Introduction to Model Context Protocol.pdf

- **Implementing a Client:** Establish client sessions, manage connections and implement `list_tools()` and `call_tool()` to discover and execute server-side functionality.&#x20;

  Introduction to Model Context Protocol.pdf

- **Defining Resources:** Expose read-only information through direct (static URI) or templated (parameterized URI) resources using `@mcp.resource`. Supports text, JSON and binary data.&#x20;

  Introduction to Model Context Protocol.pdf

- **Accessing Resources:** Implement `read_resource()` to retrieve information, populate autocomplete suggestions and inject relevant content directly into AI prompts without additional model-initiated tool calls.&#x20;

  Introduction to Model Context Protocol.pdf

- **Defining Prompts:** Create reusable, parameterized and tested instructions using `@mcp.prompt`, improving consistency, maintainability and accessibility for non-technical users.&#x20;

  Introduction to Model Context Protocol.pdf

- **Prompts in the Client:** Implement `list_prompts()` and `get_prompt()` to discover predefined workflows, supply arguments and retrieve formatted messages for Claude.&#x20;

  Introduction to Model Context Protocol.pdf



### **MCP architecture**

Simplified architecture based on the diagrams on pages 1–3.

### **Three core MCP primitives**

The comparison diagram on page 31 highlights the most important conceptual distinction in this course.&#x20;

Introduction to Model Context Protocol.pdf



|   |
| - |

Component

|   |
| - |

Controlled by

|   |
| - |

Purpose

|   |
| - |

Tools

|   |
| - |

AI model

|   |
| - |

Perform tasks and execute functions

|   |
| - |

Resources

|   |
| - |

Application

|   |
| - |

Retrieve data and provide context

|   |
| - |

Prompts

|   |
| - |

User

|   |
| - |

Trigger predefined workflows

### **Key technical functions**

|   |
| - |

Server-side

|   |
| - |

Client-side

|   |
| - |

`@mcp.tool`

|   |
| - |

`list_tools()`

|   |
| - |

Tool functions

|   |
| - |

`call_tool()`

|   |
| - |

`@mcp.resource`

|   |
| - |

`read_resource()`

|   |
| - |

`@mcp.prompt`

|   |
| - |

`list_prompts()`

|   |
| - |

Prompt functions

|   |
| - |

`get_prompt()`

**Key takeaway:** MCP transforms an AI model from an isolated conversational system into a connected system capable of accessing external information, executing tasks and supporting reusable workflows through standardized integrations.

## **8. Introduction to Agent Skills — Short Summary**

- **Agent Skills:** Reusable instructions and resources that teach Claude specialized tasks once and allow it to apply that knowledge automatically whenever relevant.&#x20;

  Introduction to Agent Skills.pdf

- **Skill Creation:** Each skill contains a `SKILL.md` file with metadata and task-specific instructions. Claude uses semantic matching to identify relevant skills based on their descriptions.&#x20;

  Introduction to Agent Skills.pdf

- **Skill Storage & Priority:** Personal skills work across projects, project skills are shared through repositories, and enterprise skills enforce organizational standards. Priority: Enterprise → Personal → Project. Plugin skills are separately namespaced.&#x20;

  Introduction to Agent Skills.pdf

- **Skill Configuration:** Frontmatter fields configure skill descriptions, model selection and tool permissions. `allowed-tools` pre-approves tools, while `disallowed-tools` restricts access.&#x20;

  Introduction to Agent Skills.pdf

- **Progressive Disclosure:** Load essential instructions first and supporting references, scripts and assets only when needed. Keep `SKILL.md` under 500 lines to optimize context usage.&#x20;

  Introduction to Agent Skills.pdf

- **Script Execution:** Execute predefined scripts for reliable operations, environment validation and data transformations without loading their entire source code into the context window.&#x20;

  Introduction to Agent Skills.pdf

- **Sharing Skills:** Distribute skills through Git repositories for teams, plugins for broader communities and managed settings for enterprise-wide standards and compliance.&#x20;

  Introduction to Agent Skills.pdf

- **Skills with Subagents:** Custom subagents can preload specialized skills for delegated tasks. Subagents with fresh contexts do not automatically inherit previously activated skills.&#x20;

  Introduction to Agent Skills.pdf

- **Troubleshooting Skills:** Validate file structure, YAML syntax, descriptions, priority conflicts, dependencies, permissions and paths using the skills validator and `claude --debug`.&#x20;

  Introduction to Agent Skills.pdf



### **Skills vs. other Claude Code features**

Based on the comparisons across pages 13–15:

|   |
| - |

Feature

|   |
| - |

Purpose

|   |
| - |

CLAUDE.md

|   |
| - |

Always-on instructions and standards

|   |
| - |

Skills

|   |
| - |

On-demand specialized knowledge

|   |
| - |

Slash Commands

|   |
| - |

Manually trigger workflows

|   |
| - |

Subagents

|   |
| - |

Delegate work in isolated contexts

|   |
| - |

Hooks

|   |
| - |

Automate event-driven operations

|   |
| - |

MCP

|   |
| - |

Connect external tools and services



Introduction to Agent Skills.pdf

Introduction to Agent Skills.pdf



**Key takeaway:** Agent Skills transform repetitive instructions into reusable, discoverable and shareable expertise, enabling AI agents to perform specialized tasks more consistently while optimizing context consumption.



**Core principle:** If you repeatedly explain the same thing to Claude, turn it into a skill.

## **9. Delivery Methodology — Short Summary**

- **Use Case Qualification:** Distinguish marginal gains (doing existing work faster) from structural gains (changing what work is possible). Evaluate use cases based on volume, complexity, measurability and developer readiness.&#x20;

  Delivery Methodology.pdf

- **Engagement Patterns:** Four use cases capable of delivering structural gains — code modernization, new feature development, code migration, and significant test coverage or documentation improvements.&#x20;

  Delivery Methodology.pdf

- **Pilot Design:** Select at least 15 developers who own the target use case. Define scope, duration, baseline metrics, measurable success thresholds and assessment dates before kickoff.&#x20;

  Delivery Methodology.pdf

- **ROI Measurement:** Measure developer productivity, code quality, usage and adoption, and developer sentiment. Translate objective before-and-after results into measurable business value.&#x20;

  Delivery Methodology.pdf

- **Change Management:** Gradually transition developers from supervised usage to autonomous task delegation. Anticipate initial productivity dips and adoption plateaus, and address them through targeted coaching.&#x20;

  Delivery Methodology.pdf

- **Champion Enablement:** Identify an internal owner responsible for maintaining CLAUDE.md, onboarding developers, managing skills, conducting office hours and escalating blockers.&#x20;

  Delivery Methodology.pdf

- **Failure Prevention:** Prevent missing baselines, absent champions, marginal use cases, supervised-mode stagnation, outdated CLAUDE.md, weak business narratives and delayed access approvals.&#x20;

  Delivery Methodology.pdf

- **Sustainable Handoff:** Equip clients with documentation, reusable skills, ROI evidence and an escalation path so they can independently maintain and expand the deployment.&#x20;

  Delivery Methodology.pdf



### **30-Day Claude Code Activation**

|   |
| - |

Phase

|   |
| - |

Objective

|   |
| - |

Pre-kickoff

|   |
| - |

Qualify use cases, select developers and capture baselines

|   |
| - |

Week 1

|   |
| - |

Onboarding, training and supervised usage

|   |
| - |

Weeks 2–3

|   |
| - |

Increase autonomy, monitor adoption and identify champions

|   |
| - |

Week 4

|   |
| - |

Evaluate metrics and prepare handoff

|   |
| - |

Day 30

|   |
| - |

Live demonstration, ROI presentation and renewal discussion

Delivery Methodology.pdf

### **Delivery Plan Pack**

The final client-ready deliverable contains four components:

- **Qualification:** Use case selection and evaluation.
- **Pilot Design:** Cohort, scope, duration and success criteria.
- **ROI Scorecard:** Baselines, performance metrics and business outcomes.
- **Champion Plan:** Internal ownership, documentation and post-engagement health checks.

Delivery Methodology.pdf

**Key takeaway:** Delivery Methodology teaches FDEs how to transform AI implementation into measurable business value through strategic use case selection, structured pilots, adoption management, ROI measurement and sustainable client ownership.



**Core principle:** Successful AI deployment is not about installing a tool. It is about transforming workflows, proving business value and enabling clients to succeed independently.

## **10. Driving Enterprise Adoption of Claude — Short Summary**

- **Enterprise Adoption Strategy:** Transform Claude from a purchased AI tool into an organizational capability through three phases: Activation, Acceleration and Expansion.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Administrative Preparation:** Establish a cross-functional team comprising a Project Manager, Executive Sponsor, IT Lead, Enablement Lead and Internal Communications Lead. Define licensing, governance and launch strategy.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Technical Configuration:** Configure SSO, SCIM provisioning, user permissions, data retention, integrations, usage limits and collaboration policies for secure enterprise deployment.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Change Management:** Establish three cultural pillars — executive-led adoption, organization-wide growth mindset, and consistent sharing and celebration of successes.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Productivity J-Curve:** Productivity may initially decline as employees learn and redesign workflows. Psychological safety, experimentation and continuous support help organizations achieve long-term gains.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Success Measurement:** Track leading indicators (active users, feature utilization and engagement) and lagging indicators (time savings, output quality, new capabilities and business impact).&#x20;

  Driving enterprise adoption of Claude.pdf

- **Employee Enablement:** Build AI fluency through training programs, internal champions, hackathons, innovation competitions and knowledge-sharing communities.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Launch Strategy:** Communicate the organizational purpose behind AI adoption, establish an internal enablement hub, set realistic expectations and publicize early successes.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Center of Excellence (CoE):** Establish a dedicated team to monitor adoption, identify workflow integration opportunities, address departmental adoption gaps and continuously improve training.&#x20;

  Driving enterprise adoption of Claude.pdf

- **Strategic Expansion:** Quantify ROI, replicate successful workflows and explore advanced capabilities through Claude Code, API integrations and transformational use cases.&#x20;

  Driving enterprise adoption of Claude.pdf



### **Three phases of enterprise adoption**

|   |
| - |

Phase

|   |
| - |

Timeline

|   |
| - |

Objective

|   |
| - |

Activation

|   |
| - |

Months 1–2

|   |
| - |

Establish infrastructure, culture and initial adoption

|   |
| - |

Acceleration

|   |
| - |

Months 2–6

|   |
| - |

Scale adoption and build internal expertise

|   |
| - |

Expansion

|   |
| - |

Month 6+

|   |
| - |

Maximize ROI and unlock new capabilities

### **Productivity J-Curve**

Adapted from the productivity J-curve diagram on page 13. Illustrative, not measured data.

### **Champions vs. Trainers**

|   |
| - |

Champions

|   |
| - |

Trainers

|   |
| - |

Drive cultural adoption

|   |
| - |

Deliver structured education

|   |
| - |

Provide daily peer support

|   |
| - |

Conduct skill-building workshops

|   |
| - |

Encourage experimentation

|   |
| - |

Develop organizational AI fluency

**Key takeaway:** Enterprise AI adoption is a combination of technology, people, culture, governance and measurable business transformation.



**Core principle:** Purchasing AI licenses is a technology decision. Getting people to fundamentally improve how they work is an organizational transformation.

