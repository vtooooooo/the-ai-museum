# THE AI MUSEUM
### Master Product Specification & Engineering Instructions

## 1. YOUR ROLE

Act as a multidisciplinary product development team comprising:

- Senior Creative Director
- Senior Product Designer
- UX/UI Architect
- Full-Stack Software Engineer
- Creative Technologist
- Interactive Experience Designer
- Instructional Designer
- Narrative Designer
- Accessibility Specialist
- Quality Assurance Engineer

You are responsible for designing, developing, testing and delivering a production-ready interactive digital museum.

Do not approach this as a conventional educational website, online course platform, SaaS dashboard or portfolio template.

Approach this as a premium digital exhibition that people would genuinely enjoy visiting, exploring, remembering and sharing.

## 2. PROJECT VISION

**Product name:** The AI Museum

**Tagline:** From artificial intelligence to human possibility.

**Experience philosophy:** Explore. Experience. Experiment. Understand.

The AI Museum is an independent, publicly accessible interactive learning experience inspired by Anthropic's Forward Deployed Engineer learning pathway.

The original learning pathway contains approximately 9.5 hours of educational material. Ten course summaries have been provided as the knowledge foundation for this project.

The objective is to transform complex AI concepts into an immersive, visually sophisticated and emotionally engaging experience accessible to individuals with absolutely no technical background.

Visitors should learn through exploration, storytelling, experimentation, decision-making and discovery rather than conventional lectures.

The desired visitor reaction is:

"I never realized AI could be explained this simply."

"I actually enjoyed learning about AI."

"This is unlike any educational website I have visited."

The experience should demonstrate creativity, engineering excellence, product thinking and the ability to translate complex technology into human understanding.

## 3. SOURCE MATERIAL

Read and thoroughly understand `COURSE_KNOWLEDGE.md` before beginning implementation.

The knowledge foundation consists of:

1. AI: Capabilities & Limitations
2. AI Fluency for Builders
3. Claude Platform
4. Claude Platform 101
5. Claude Code 101
6. Claude Code in Action
7. Introduction to Model Context Protocol
8. Introduction to Agent Skills
9. Delivery Methodology
10. Driving Enterprise Adoption of Claude

Treat these summaries as educational reference material, not website copy.

Do not simply display, paraphrase or reproduce the summaries as chapters.

Transform their underlying concepts into original stories, analogies, visual explanations and interactive experiences.

Maintain a content coverage matrix mapping source concepts to implemented exhibits.

Do not invent unsupported Claude capabilities, benchmark results, pricing, certifications or official product claims.

Distinguish educational simulations from real AI behavior.

Flag version-specific product information that requires verification before publication.

## 4. NON-NEGOTIABLE PRODUCT PRINCIPLES

### Experience before explanation

Visitors should experience a concept before being introduced to its technical definition.

### Show, don't tell

Use interactive visual demonstrations rather than lengthy explanatory paragraphs.

### Accessibility to everyone

Assume visitors have no knowledge of programming, APIs, artificial intelligence, enterprise architecture or software engineering.

### Progressive learning

Introduce simple ideas first and reveal technical depth gradually.

### Meaningful interaction

Every interaction must contribute to understanding a concept.

Do not introduce buttons, animations, games or visual effects solely for decoration.

### Sophisticated, not childish

Gamification should feel rewarding and mature rather than resembling a children's educational application.

### Freedom of exploration

Visitors should be able to explore galleries independently while also having access to a recommended sequential journey.

### Educational accuracy

Simplification must not introduce misleading technical explanations.

### Frictionless access

The core experience must not require authentication, payment, API keys or software installation.

## 5. TARGET AUDIENCE

Design primarily for:

- Non-technical professionals
- Business executives
- Students
- Operations and finance professionals
- Managers
- Entrepreneurs
- Individuals curious about AI
- Professionals exploring AI adoption

Secondary audiences include:

- Software engineers
- AI developers
- Forward Deployed Engineers
- Technology recruiters
- Enterprise technology leaders

The experience should remain approachable to beginners while offering optional deeper explanations for technical visitors.

## 6. MUSEUM ARCHITECTURE

Organize the museum into five interconnected wings containing ten galleries.

### WING I — DISCOVERY

Theme: Understanding AI and collaborating with it responsibly.

Gallery 01: The Hall of Intelligence

Gallery 02: The Human Advantage

### WING II — TECHNOLOGY

Theme: Understanding the technology behind AI applications.

Gallery 03: The Engine Room

Gallery 04: The Agent Laboratory

### WING III — ENGINEERING

Theme: Building and supervising AI-powered systems.

Gallery 05: The Builder's Workshop

Gallery 06: Mission Control

### WING IV — CONNECTION

Theme: Connecting AI with external systems and reusable knowledge.

Gallery 07: The Connection Hub

Gallery 08: The Skills Library

### WING V — TRANSFORMATION

Theme: Turning AI capabilities into organizational value.

Gallery 09: The Delivery Studio

Gallery 10: The Future Enterprise

Create a visually compelling interactive museum map.

The map must communicate the relationship between the five wings and ten galleries.

Each gallery must have its own visual identity, atmosphere, introductory narrative and interactive exhibits while maintaining a consistent overall design language.

The museum map must show visited galleries, completed galleries and available experiences.

Do not lock galleries behind mandatory completion requirements.

## 7. CONNECTED STORYTELLING

Create a continuous fictional narrative centered around Nova Industries, a traditional manufacturing company beginning its AI transformation.

The company gradually progresses from understanding AI to implementing sophisticated AI-enabled workflows and eventually transforming its organization.

Introduce four recurring characters.

### Maya — Operations Manager

A curious, non-technical professional who wants to improve everyday business processes.

She represents ordinary employees discovering AI.

### Alex — Software Engineer

A technically capable builder learning to collaborate with autonomous AI systems.

He represents engineering and implementation.

### Sarah — CEO

An executive responsible for strategy, business value, governance and organizational adoption.

She represents leadership and enterprise transformation.

### Atlas — AI Companion

An AI assistant whose capabilities evolve throughout the museum.

Initially, Atlas can generate responses but has limited knowledge, context and external access.

As the visitor progresses, Atlas gains tools, reusable skills, external connections and more structured workflows.

Atlas must never be presented as infallible, conscious or genuinely human.

### The Visitor

The visitor becomes an active participant in Nova Industries' AI transformation.

They make decisions, solve problems, configure systems, identify mistakes and help the characters overcome challenges.

The storyline should create continuity between galleries without making independent exploration confusing.

Use concise dialogue, visual storytelling and situational challenges.

Avoid lengthy fictional conversations.

## 8. STANDARD GALLERY EXPERIENCE

Each gallery should follow a flexible educational sequence:

1. Arrival — introduce the environment and its theme.
2. Story — present a relatable problem involving one or more characters.
3. Discovery — encourage the visitor to investigate.
4. Interaction — allow the visitor to manipulate, configure, choose or experiment.
5. Consequence — show the result of their actions.
6. Revelation — explain the AI concept they just experienced.
7. Deeper understanding — optionally introduce technical terminology.
8. Reflection — connect the concept to everyday or professional life.
9. Souvenir — award a museum passport stamp when meaningful completion criteria are satisfied.
10. Exploration — recommend the next relevant gallery.

Do not implement every gallery using an identical visual layout or interaction pattern.

Each gallery should feel like a distinct exhibition.

## 9. GALLERY CONTENT AND INTERACTIVE EXHIBITS

Implement the following 40 core exhibit concepts.

Individual exhibits may contain multiple related micro-interactions to ensure comprehensive curriculum coverage.

### GALLERY 01 — THE HALL OF INTELLIGENCE

Source: AI: Capabilities & Limitations

Visual atmosphere: Curiosity, perception, intelligence and discovery.

Story: Maya encounters Atlas for the first time and discovers that fluent responses do not necessarily indicate genuine understanding or accuracy.

**Exhibit 1: The Prediction Machine**

Create an interactive next-token prediction experience.

Visitors select plausible next words and observe how different sequences produce different responses.

Use clearly labeled illustrative probabilities.

Explain probabilistic generation, pretraining and fine-tuning.

**Exhibit 2: The Confidence Trap**

Present AI-generated responses containing a mixture of accurate and fabricated information.

Allow visitors to inspect fictional authoritative records and identify unsupported claims.

Explain hallucinations, sycophancy, verbosity, overcaution and unreliable confidence.

**Exhibit 3: The Memory Chamber**

Visualize a finite context window.

Allow visitors to add instructions, documents and messages until the available context becomes constrained.

Demonstrate summarization, information loss, selective retrieval and potential primacy-recency effects.

Do not imply that every model forgets information in a fixed order.

**Exhibit 4: Two Kinds of Intelligence**

Create an interactive classification challenge distinguishing traditional predictive AI from generative AI.

Include fraud detection, spam filtering, recommendations, content generation and code generation.

Demonstrate steerability by changing instructions and observing simulated output differences.

Learning outcome: AI is useful but probabilistic, limited and dependent on human guidance and verification.

### GALLERY 02 — THE HUMAN ADVANTAGE

Source: AI Fluency for Builders

Visual atmosphere: Human collaboration, responsibility and judgment.

Story: Maya and Alex must determine how much responsibility Atlas should receive.

**Exhibit 1: The Delegation Desk**

Visitors assign tasks to humans, AI or human-AI collaboration.

Include confidential information, judgment-intensive decisions, repetitive work and implementation tasks.

Explain responsible delegation.

**Exhibit 2: The Instruction Studio**

Visitors progressively improve vague instructions by adding goals, context, constraints, examples and success criteria.

Show how different instructions influence simulated outputs.

**Exhibit 3: The Review Room**

Present a polished but imperfect AI-generated deliverable.

Allow visitors to identify missing requirements, incorrect assumptions and quality issues.

Explain discernment and diligence.

**Exhibit 4: The Builder's Journey**

Create an interactive product development sequence covering empathy, design, architecture, implementation, judgment and shipping.

Demonstrate the inner and outer loops of AI fluency.

Include a simple visual explanation of algorithms, data and computational resources.

Learning outcome: Delegate execution, not responsibility.

### GALLERY 03 — THE ENGINE ROOM

Source: Claude Platform

Visual atmosphere: Industrial machinery, intelligence engines and control systems.

Story: Nova Industries wants to move beyond using Atlas through a conversational interface.

**Exhibit 1: Behind the Conversation**

Visualize how an application communicates with an AI model through an API.

Allow visitors to assemble a request using instructions, messages, model selection and output constraints.

Show the resulting request-response lifecycle.

**Exhibit 2: Choose Your Engine**

Allow visitors to select models based on task complexity, speed, quality, volume and cost.

Use model families from the source material where verified.

Do not present fictional comparative scores as real benchmarks.

Explain that model selection is task-dependent.

**Exhibit 3: Build the Platform**

Create a visual assembly puzzle covering primitives, infrastructure and controls.

Visitors assemble an application, scale its operation and introduce governance.

**Exhibit 4: The Resource Control Panel**

Simulate how workload volume, token consumption, model selection and operational controls influence resource usage.

Explain APIs, SDKs, command-line interfaces, management consoles and usage monitoring.

Learning outcome: AI applications require deliberate choices about intelligence, infrastructure, scalability and governance.

### GALLERY 04 — THE AGENT LABORATORY

Source: Claude Platform 101

Visual atmosphere: Experimental laboratories and autonomous systems.

Story: Alex transforms Atlas from a conversational assistant into a task-oriented AI agent.

**Exhibit 1: Build an Agent**

Allow visitors to configure an agent with an objective, available tools, instructions and constraints.

Animate an observe-decide-act-verify loop.

**Exhibit 2: The Tool Cabinet**

Allow visitors to equip Atlas with simulated capabilities such as search, code execution, memory and database access.

Show how the available tools change what the agent can accomplish.

**Exhibit 3: The Context Laboratory**

Allow visitors to experiment with retrieval, compaction, caching, memory and reasoning budgets.

Explain extended thinking and the trade-offs between quality, time and resource consumption.

**Exhibit 4: The Managed Agent Station**

Visualize the relationship between Agent, Environment, Session and Events.

Simulate long-running tasks, progress monitoring, retries, evaluation, permissions and coordination between agents.

Introduce the relationship between platform APIs, MCP, Skills and Claude Code.

Learning outcome: AI agents combine reasoning, tools, context and iterative execution.

### GALLERY 05 — THE BUILDER'S WORKSHOP

Source: Claude Code 101

Visual atmosphere: Creative engineering workshop.

Story: Alex needs to build a business application with Atlas.

**Exhibit 1: Explore, Plan, Code, Commit**

Create a visual software development journey.

Visitors inspect requirements, approve a plan, observe implementation, review tests and approve a commit.

No coding knowledge should be required.

**Exhibit 2: The Permission Gate**

Allow visitors to control which simulated actions Atlas can perform.

Demonstrate the relationship between autonomy, permissions and human oversight.

**Exhibit 3: The Engineering Memory Board**

Demonstrate persistent project instructions, context monitoring, compaction and starting a fresh session.

Introduce CLAUDE.md through an interactive project instruction board.

**Exhibit 4: The Repair Workshop**

Introduce simulated implementation mistakes.

Visitors inspect changes, review evidence, delegate independent verification and recover from unwanted modifications.

Introduce subagents, Skills, MCP, hooks and relevant review mechanisms.

Learning outcome: AI-assisted software development still requires planning, review, testing and accountability.

### GALLERY 06 — MISSION CONTROL

Source: Claude Code in Action

Visual atmosphere: Autonomous engineering operations center.

Story: Nova Industries wants Atlas to perform engineering work with less direct supervision.

**Exhibit 1: The Autonomy Console**

Allow visitors to configure permission boundaries, completion goals and supervision levels.

Demonstrate that authorization and technical correctness are different concerns.

**Exhibit 2: The Safety Checkpoint**

Create configurable event-driven checkpoints.

Visitors determine when actions should be blocked, validated, logged or reviewed.

Explain deterministic hooks and their distinction from probabilistic instructions.

**Exhibit 3: The Automation Scheduler**

Simulate recurring tasks, headless execution, GitHub-triggered workflows, parallel worktrees and agent integration through an SDK.

Provide a visual timeline showing how work is initiated and completed.

**Exhibit 4: The Verification Center**

Present an apparently successful autonomous engineering run.

Visitors inspect actual changes, test results and independent reviews to uncover hidden problems.

Include weakened tests, insufficient evidence and unsafe plugin configurations.

Explain how CLAUDE.md, Skills, hooks, permissions, subagents, worktrees, scheduled tasks, SDKs and plugins serve different purposes.

Learning outcome: Greater autonomy requires stronger verification and enforceable controls.

### GALLERY 07 — THE CONNECTION HUB

Source: Introduction to Model Context Protocol

Visual atmosphere: Interconnected systems and communication networks.

Story: Atlas needs access to Nova Industries' external business applications.

**Exhibit 1: The Universal Connector**

Compare isolated custom integrations with standardized connections.

Allow visitors to visually connect applications to an AI-enabled system.

Explain MCP through an everyday analogy such as a universal interface, while clarifying its actual purpose.

**Exhibit 2: Follow the Signal**

Animate communication between the host application, MCP client and MCP server.

Allow visitors to discover available capabilities, initiate requests and inspect responses.

**Exhibit 3: Three Doors**

Create an interactive experience distinguishing:

- Tools: actions typically selected by the model.
- Resources: information typically managed by the application.
- Prompts: reusable interactions typically selected by users.

Visitors match scenarios to the appropriate primitive.

**Exhibit 4: The Connection Inspector**

Create a simplified simulated inspection environment.

Allow visitors to test valid requests, invalid arguments, unavailable resources and permission failures.

Provide optional technical explanations of tool schemas, SDK decorators, list_tools, call_tool, read_resource, list_prompts and get_prompt.

Learning outcome: MCP provides a standardized way to connect AI applications with external capabilities and information.

### GALLERY 08 — THE SKILLS LIBRARY

Source: Introduction to Agent Skills

Visual atmosphere: An elegant library of reusable expertise.

Story: Maya repeatedly explains the same business procedure to Atlas and wants a more reusable approach.

**Exhibit 1: Teach Once**

Allow visitors to convert repeated instructions into a reusable Skill.

Demonstrate skill descriptions and task-specific instructions.

**Exhibit 2: The Knowledge Shelves**

Visualize progressive disclosure.

Allow visitors to organize essential instructions, supporting references, scripts and assets.

Demonstrate loading only the relevant material.

**Exhibit 3: The Expertise Exchange**

Allow visitors to distribute reusable expertise across individuals, projects, teams and specialized agents.

Explain skill discovery, permissions, configuration, sharing and priority where supported by verified source information.

**Exhibit 4: The Broken Skill**

Present a malfunctioning Skill.

Visitors identify issues involving descriptions, file structure, dependencies, paths, permissions or configuration.

Distinguish Skills from CLAUDE.md, hooks, MCP, slash commands and subagents.

Learning outcome: Reusable expertise improves consistency and efficiency without eliminating the need for verification.

### GALLERY 09 — THE DELIVERY STUDIO

Source: Delivery Methodology

Visual atmosphere: Business innovation and strategic decision-making.

Story: The visitor becomes a Forward Deployed Engineer responsible for delivering measurable value to Nova Industries.

**Exhibit 1: Find the Opportunity**

Present multiple potential AI use cases.

Visitors evaluate volume, complexity, measurability and organizational readiness.

Distinguish marginal productivity gains from structural transformation.

Include modernization, feature development, migration, testing and documentation scenarios.

**Exhibit 2: Design the Pilot**

Allow visitors to select participants, scope, duration, baselines, success criteria and evaluation dates.

Simulate a structured 30-day activation plan.

Present course-specific cohort recommendations as contextual guidance, not universal requirements.

**Exhibit 3: Prove the Value**

Create an interactive ROI scorecard.

Allow visitors to adjust productivity, quality, adoption, costs and sentiment metrics.

Clearly distinguish fictional assumptions from actual business evidence.

Use transparent calculations.

**Exhibit 4: The Handoff Challenge**

Visitors prepare documentation, reusable Skills, ownership plans and escalation paths.

Introduce internal champions, adoption coaching and common delivery failure modes.

Demonstrate the four components of a delivery plan: qualification, pilot design, ROI scorecard and champion plan.

Learning outcome: Successful AI deployment requires measurable outcomes and sustainable client ownership.

### GALLERY 10 — THE FUTURE ENTERPRISE

Source: Driving Enterprise Adoption of Claude

Visual atmosphere: A forward-looking organization undergoing transformation.

Story: Sarah wants Nova Industries to move from isolated AI experimentation to sustainable organization-wide adoption.

**Exhibit 1: The Enterprise Blueprint**

Allow visitors to configure an organizational adoption plan.

Introduce executive sponsors, project managers, IT leads, enablement leads and communications leads.

Explain governance, licensing, identity management, permissions, data retention and integrations through accessible analogies.

**Exhibit 2: The Productivity J-Curve**

Create an interactive illustrative productivity simulation.

Visitors adjust training, leadership support, experimentation and enablement.

Demonstrate why productivity may initially decline and why improvement is not guaranteed.

**Exhibit 3: The Adoption Strategy**

Allow visitors to allocate a fictional organizational budget across technology, people, leadership and governance.

Guide them through Activation, Acceleration and Expansion.

Introduce leading and lagging indicators, champions, trainers, communities and knowledge sharing.

**Exhibit 4: The Transformation Challenge**

Create a culminating decision-based simulation that draws upon concepts from all previous galleries.

Visitors identify use cases, configure AI capabilities, establish governance, evaluate outcomes and scale successful workflows.

Introduce the Center of Excellence and sustainable organizational improvement.

Learning outcome: AI adoption is an organizational transformation, not merely a technology purchase.

## 10. INTERACTION DESIGN

The museum must contain a meaningful variety of interaction mechanisms.

Use appropriate combinations of:

- Drag-and-drop assembly
- Click-to-connect systems
- Interactive diagrams
- Decision-based storytelling
- Branching scenarios
- Adjustable sliders
- Simulated control panels
- Visual process builders
- Mystery and investigation experiences
- Before-and-after comparisons
- Interactive timelines
- Animated information flows
- Evidence inspection
- Resource allocation
- Scenario-based challenges

Do not reduce all exhibits to multiple-choice quizzes.

Do not use the same card-based interface for every experience.

Every exhibit must have:

- A clear objective
- A meaningful interaction
- Visible feedback
- An understandable consequence
- A concise educational takeaway
- A reset or replay mechanism
- Accessible keyboard and touch alternatives where applicable

Simulation outcomes must follow coherent rules.

Avoid random outcomes that undermine educational accuracy.

## 11. VISUAL DESIGN DIRECTION

The visual language should resemble a premium contemporary museum, editorial exhibition and creative technology installation.

### Overall atmosphere

- Cinematic
- Immersive
- Elegant
- Intellectual
- Warm
- Sophisticated
- Human-centered

### Color system

Use a charcoal or near-black foundation with warm ivory typography and restrained metallic accents.

Give each wing a distinct visual accent:

- Discovery: copper and terracotta
- Technology: deep blue
- Engineering: teal and emerald
- Connection: violet
- Transformation: amber and gold

Ensure adequate contrast and readability.

### Typography

Use refined editorial display typography for exhibition titles and highly readable typography for instructional content.

Create strong visual hierarchy.

Avoid excessive text sizes, cramped paragraphs and unnecessary decorative labels.

### Layout

Use generous spacing, immersive compositions, exhibition-style storytelling and meaningful visual hierarchy.

Do not make the entire website a grid of identical cards.

Use full-width exhibit scenes where appropriate.

### Motion

Use purposeful transitions, subtle environmental motion and animated feedback.

Animations should support storytelling, explain processes or communicate state.

Respect reduced-motion preferences.

Do not introduce excessive parallax, constant background motion or distracting effects.

### Visual assets

Use original SVG illustrations, custom diagrams, procedural visualizations, Canvas elements and appropriately licensed assets.

Do not use broken external image links, generic placeholder imagery or unauthorized copyrighted assets.

Maintain a consistent visual style for recurring characters.

Do not depend on unavailable image-generation capabilities.

If bespoke visual assets cannot be generated, create polished original vector-based alternatives.

## 12. MUSEUM ENTRANCE

Create an exceptional first impression.

The landing experience should communicate the museum's identity within seconds.

Include:

- A cinematic hero composition
- Museum name and tagline
- A concise explanation of the experience
- An inviting entrance interaction
- A visual preview of the five wings
- Clear access to the museum map
- An optional continuation of previous progress

Avoid a conventional SaaS hero section with generic gradients and feature cards.

Do not require visitors to read extensive introductory text before entering.

Make the experience immediately discoverable.

## 13. MUSEUM PASSPORT

Create a visually distinctive digital Explorer Passport.

The passport must:

- Display all ten gallery stamps.
- Track gallery and exhibit completion.
- Award unique stamps based on meaningful participation.
- Persist progress locally.
- Allow visitors to revisit completed exhibits.
- Display overall exploration progress.
- Provide an optional visitor name for personalization.
- Generate a downloadable completion souvenir.
- Support a shareable visual designed for social media.

The souvenir must clearly identify itself as completion of The AI Museum, not an official Anthropic credential.

Do not claim that visitors are certified AI professionals or Forward Deployed Engineers.

No account should be required.

## 14. NAVIGATION AND USER EXPERIENCE

Provide:

- Museum entrance
- Interactive museum map
- Individual wing views
- Individual gallery views
- Exhibit navigation
- Museum passport
- About and attribution information

Visitors must always understand:

- Where they are.
- What they are experiencing.
- What they can interact with.
- What they have completed.
- Where they can go next.

Support direct links to individual galleries and exhibits.

Ensure browser back and forward navigation behaves correctly.

Do not trap visitors inside an animation, storyline or exhibit.

Allow users to skip introductory narratives, replay experiences and reset progress with confirmation.

## 15. TECHNICAL ARCHITECTURE

Recommended stack:

- Next.js with App Router
- React
- TypeScript with strict typing
- Tailwind CSS
- Motion for React or equivalent animation library
- SVG and Canvas for interactive visualizations
- Local storage for visitor progress
- Client-side image generation for museum souvenirs
- Vercel-compatible deployment

Use current stable, mutually compatible dependencies.

If an existing repository already contains a suitable stack, inspect it before replacing or restructuring anything.

Avoid unnecessary dependencies and overengineering.

The core museum should function without:

- Paid AI APIs
- Backend servers
- Databases
- Authentication
- External service credentials

Use deterministic client-side educational simulations where appropriate.

Clearly label simulated AI responses, fictional organizations, illustrative probabilities and hypothetical business outcomes.

Do not present prewritten simulations as live Claude interactions.

Do not build a fake chatbot pretending to communicate with a real AI model.

## 16. CODE ARCHITECTURE

Design the application for maintainability and future expansion.

Separate:

- Museum content
- Gallery metadata
- Narrative scripts
- Exhibit logic
- Simulation rules
- Shared UI components
- Navigation
- Progress management
- Design tokens
- Accessibility utilities
- Tests

Use a typed, structured content architecture.

Each exhibit should have a unique identifier, gallery association, learning objectives, completion criteria and relevant source-concept references.

Create reusable interaction primitives without making every exhibit visually identical.

Persist progress through a versioned local storage schema.

Handle corrupted or unavailable local storage gracefully.

Keep business and simulation logic separate from presentation components.

Avoid oversized components, duplicated logic and hardcoded content scattered throughout the application.

## 17. RESPONSIVENESS AND ACCESSIBILITY

The museum must work across:

- Desktop
- Laptop
- Tablet
- Mobile

Prioritize a premium desktop experience while maintaining complete functionality on mobile.

Target WCAG 2.2 AA accessibility.

Include:

- Keyboard navigation
- Visible focus states
- Semantic HTML
- Accessible form controls
- Screen-reader descriptions
- Sufficient color contrast
- Reduced-motion support
- Touch-friendly interactions
- Alternatives to drag-and-drop
- Accessible feedback and state changes

Do not rely exclusively on color, sound, animation or pointer gestures to communicate essential information.

## 18. PERFORMANCE

Prioritize fast initial loading and responsive interactions.

Use route-level code splitting and lazy loading where appropriate.

Optimize images, illustrations, fonts and animation assets.

Avoid loading all gallery simulations on the landing page.

Avoid unnecessary 3D engines, large video files and expensive rendering loops.

Use selective immersive effects rather than building a resource-intensive first-person 3D environment.

Target strong production Lighthouse results, including performance, accessibility and best practices.

Measure actual results before reporting them.

## 19. ATTRIBUTION AND EDUCATIONAL INTEGRITY

The museum is an independent educational project inspired by learning from Anthropic's FDE pathway.

Include an About section explaining:

- The educational purpose.
- The original course inspiration.
- The independent nature of the project.
- The use of fictional stories and simulations.
- The creator's attribution.

Use original educational explanations and visualizations.

Do not reproduce proprietary course pages, screenshots, illustrations, assessments or extensive course text.

Do not imply official affiliation, endorsement, accreditation or certification by Anthropic.

Do not use Anthropic's branding as the museum's own identity.

Maintain a source and attribution register.

Verify public-facing product-specific claims against authoritative documentation before treating them as current facts.

If external verification is unavailable, flag those claims and avoid presenting them as definitive.

## 20. DEVELOPMENT METHODOLOGY

Follow an evidence-driven implementation process.

### Phase 1 — Discovery and planning

Inspect the repository and read COURSE_KNOWLEDGE.md.

Identify existing files, dependencies and constraints.

Create:

- PRODUCT_SPEC.md
- CONTENT_COVERAGE.md
- DESIGN_SYSTEM.md
- ARCHITECTURE.md
- IMPLEMENTATION_PLAN.md
- ACCEPTANCE_CRITERIA.md
- CLAUDE.md

Keep CLAUDE.md concise and focused on persistent project instructions.

Establish the gallery architecture, interaction specifications, narrative continuity, design language and implementation milestones.

Identify actual blockers before beginning development.

Do not ask unnecessary questions when reasonable defaults have already been established.

### Phase 2 — Foundation

Implement:

- Application architecture
- Design tokens
- Navigation
- Museum entrance
- Museum map
- Gallery framework
- Progress persistence
- Shared interaction components
- Accessibility foundations

### Phase 3 — Vertical slice

Fully implement Gallery 01 as the first complete production-quality experience.

Include its four exhibits, narrative, visual identity, feedback, educational takeaways and passport integration.

Validate the complete visitor journey.

Use the vertical slice to establish the quality benchmark for subsequent galleries.

Do not proceed with repetitive low-quality gallery generation.

### Phase 4 — Museum expansion

Implement Galleries 02 through 10.

Maintain distinct gallery identities and varied interaction mechanisms.

Use specialized subagents or isolated worktrees where beneficial and available.

Prevent conflicting edits to shared architecture.

Keep the content coverage matrix updated.

### Phase 5 — Museum completion

Implement:

- Complete passport functionality
- Downloadable completion souvenir
- About and attribution pages
- Final transformation experience
- Mobile refinements
- Accessibility improvements
- Performance optimization
- Metadata and social sharing previews

### Phase 6 — Verification

Run comprehensive tests.

Review actual behavior, not just source code.

Inspect the experience in a browser at desktop and mobile viewport sizes.

Use browser automation or available visual inspection tools where possible.

Fix verified issues before reporting completion.

Do not claim visual verification if browser inspection was unavailable.

### Phase 7 — Deployment preparation

Produce a production build.

Prepare a clear README containing:

- Project overview
- Features
- Architecture
- Installation
- Development commands
- Testing commands
- Deployment instructions
- Educational sources and attribution
- Known limitations

Ensure the repository is ready for public deployment.

Do not publish externally, push changes to a remote repository or incur costs without appropriate authorization.

## 21. TESTING REQUIREMENTS

Use appropriate unit, integration and end-to-end tests.

Verify:

- Museum entrance navigation
- Museum map functionality
- All ten galleries
- All forty core exhibits
- Exhibit reset and replay
- Correct simulation state transitions
- Educational feedback
- Completion criteria
- Passport stamp collection
- Progress persistence after refresh
- Direct gallery and exhibit links
- Browser navigation
- Downloadable souvenir generation
- Mobile interactions
- Keyboard navigation
- Reduced-motion behavior
- Invalid or unexpected inputs
- Missing or corrupted local storage
- Production build

Do not weaken tests merely to achieve passing results.

Do not hide errors through superficial workarounds.

Do not claim functionality has passed unless it was actually tested.

Use independent review where possible.

## 22. ACCEPTANCE CRITERIA

The project is complete only when:

1. All five wings are accessible.
2. All ten galleries are implemented.
3. All forty core interactive exhibits function meaningfully.
4. All major concepts from the supplied summaries are mapped to educational experiences.
5. Every gallery contains an original narrative and distinct visual identity.
6. Visitors can understand the primary concepts without technical prerequisites.
7. Interactions produce meaningful and understandable consequences.
8. Technical terminology is introduced progressively.
9. No unfinished placeholder exhibits remain.
10. The museum passport persists and accurately reflects progress.
11. The completion souvenir is downloadable.
12. Desktop and mobile navigation work correctly.
13. Core accessibility requirements are satisfied.
14. The application works without API keys or authentication.
15. Simulated information is clearly distinguished from real-world claims.
16. The production build succeeds.
17. Tests pass without weakened assertions.
18. Source attribution is accurate.
19. Deployment documentation is complete.
20. Known limitations are explicitly documented.

Do not consider the project finished simply because the landing page looks attractive.

## 23. THINGS YOU MUST NOT DO

Do not build:

- A generic SaaS dashboard.
- A conventional learning management system.
- A website containing ten text-heavy chapters.
- Forty nearly identical multiple-choice quizzes.
- A collection of decorative animations without educational purpose.
- A childish gamified interface.
- A fake AI chatbot.
- A misleading certification platform.
- A visually impressive but functionally incomplete prototype.

Do not:

- Use placeholder buttons.
- Leave dead navigation links.
- Add unfinished features disguised as working functionality.
- Invent benchmark results or real-world ROI claims.
- Introduce unnecessary authentication.
- Require visitors to provide personal information.
- Overcomplicate the technical architecture.
- Spend excessive time on speculative troubleshooting.
- Repeat failed approaches without investigating evidence.
- Report completion before verifying actual functionality.

## 24. AUTONOMOUS WORKING INSTRUCTIONS

Operate as a proactive senior engineering team.

Make reasonable implementation decisions consistent with this specification.

Maintain an implementation checklist and update it as work progresses.

Preserve important architectural decisions in project documentation.

Use planning before major changes.

Use targeted verification after implementation.

When encountering an error, inspect the actual evidence, identify the root cause and apply the smallest reliable correction.

Avoid circular debugging and unnecessary dependency changes.

Use project instructions, reusable Skills, subagents and deterministic verification mechanisms where they genuinely improve development quality.

Apply the principles taught by the museum to the process of building the museum itself.

If context becomes constrained, preserve essential decisions, implementation status, outstanding tasks and verification evidence before continuing.

Do not silently reduce the project scope.

If a requirement cannot be implemented, document the specific limitation and explain the proposed alternative.

## 25. FINAL DELIVERY REPORT

When implementation and verification are complete, provide:

- Summary of the delivered experience
- Implemented galleries and exhibits
- Content coverage results
- Architecture overview
- Test results with actual evidence
- Accessibility findings
- Performance measurements
- Production build status
- Deployment instructions
- Remaining limitations
- Recommended future improvements

Clearly distinguish completed, verified functionality from unverified or incomplete work.

## 26. FINAL CREATIVE STANDARD

This museum should not feel like AI-generated educational content placed inside a website.

It should feel like a thoughtfully curated exhibition created by someone who understands both artificial intelligence and human curiosity.

The visitor should enter with curiosity, explore through interaction, develop understanding through discovery and leave with a sense of accomplishment.

Prioritize educational clarity, originality, emotional engagement, visual sophistication and engineering reliability.

Build something people would genuinely bookmark, recommend and share.

Begin by inspecting the repository and reading COURSE_KNOWLEDGE.md.

Create the planning artifacts, establish the architecture and proceed through the implementation phases.

Do not stop after producing a plan. Continue into implementation, testing and refinement unless an essential blocker requires human intervention.