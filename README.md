# Emerald AI Workspace

Build a clean, frontend-only AI Productivity Workspace in Lovable using a strict green, black, and white color palette (deep black backgrounds, crisp white surfaces/cards or high-contrast borders, vibrant emerald green accents, primary buttons, and active states). Keep the implementation simple, lightweight, and suitable for a Lovable free account with limited credits. Do not over-engineer or add a backend, database, authentication, or paid integrations.



Layout & Navigation:

- Fixed left sidebar with navigation for: Dashboard, Email Generator, Research Assistant, Meeting Notes Condenser, and Settings.

- Dashboard: Overview of what the workspace does, quick-launch cards for the 3 tools, and a short Responsible AI disclaimer explaining that AI outputs should be reviewed before professional or public use.

- Settings: Frontend-only preferences (default tone, output length, optional client-side API key input stored only in React state/localStorage if used, plus a clear note that no data is saved to a server).



3 Core AI Features (each with inputs, a Generate button, loading states, error handling, editable output box, and Copy-to-Clipboard button):

1. Email Generator: Enter recipient, purpose/topic, key points, and tone; generate a polished, editable email draft with subject line.

2. Research Assistant: Enter a topic, question, or paste source text; generate an AI summary with key insights, important points, and practical recommendations.

3. Meeting Notes Condenser: Paste raw meeting notes or transcripts; select output format (Executive Summary, Action Items, or Decisions); generate structured, editable notes.



AI Behavior & Requirements:

- Use dynamic AI-generated responses with structured prompt templates per tool (include a clean fallback/demo mode with a visible badge if no API key is configured, while avoiding static canned replies as the main experience).

- Fully responsive on desktop and mobile.

- Include the Responsible AI review disclaimer in the footer or output area.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9648526b-6e90-4415-8714-c635c7f4355d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
