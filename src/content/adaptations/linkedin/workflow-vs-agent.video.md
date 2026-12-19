---
status: draft
video: workflow-vs-agent
comments:
  - text: |
      The longer story of the workflow, and the grid of requests and account states it couldn't fill: https://danielfridljand.de/post/workflow-vs-agent
  - text: |
      Anthropic's case for one agent loop, with hard limits inside the tools: https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop
---
Build an LLM automation as one agent, and put the guardrails in its tools. Early 2026, I built a support automation the other way round, as a workflow: code decided every next step.

The workflow looked safest where the rules were strict. For a locked account, code checked the security flag before any unlock steps went out, every time.

But a workflow only answers what someone wrote a branch for: every kind of request, in every state its account can be in. Each new branch answered fewer new tickets than the last.

A workflow doesn't make a model reliable, though. The guarantee was never the workflow. It was the flag check, and that fits inside the unlock tool: asked to unlock a flagged account, the tool refuses and tells the agent why. Anthropic now argues the same: hard limits move into the tools.

How to handle a request goes in a skill, the written instructions the agent loads for that kind of request, and a good model follows a well-written one. So I'd give one agent only the tools I'm comfortable with it having, with the checks inside them. A rejection from the experts then becomes a line in that skill rather than a new branch, and the experts start grading real drafts sooner.

The video walks through it in a minute.
