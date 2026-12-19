---
status: draft
video: workflow-vs-agent
comments:
  - text: |
      The full post, with the grid of requests and account states, and what an agent still gets wrong: https://danielfridljand.de/post/workflow-vs-agent
---
I'd now start an LLM automation with an agent and make code earn its place. Early 2026, I built a support automation the other way round, as a workflow.

The workflow was right where the rules were strict. For a locked account, code checked the security flag before any unlock steps went out, every time. A prompt can ask for that order; only code guarantees it.

But a workflow only answers what someone wrote a branch for: every kind of request, in every state its account can be in. Each new branch answered fewer new tickets than the last.

Anthropic has since reached the same conclusion, and Microsoft Research's Freehand goes further for coding agents.

So the agent would draft a reply for every kind of request first. Code would take a type over once it's common and the experts keep rejecting the agent's drafts, or once its action can't be undone. A rejection becomes a line in the agent's prompt rather than a new branch, and the experts start grading real drafts sooner.

The video walks through it in a minute.
