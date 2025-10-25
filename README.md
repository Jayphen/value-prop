# Value Proposition Generator

An AI-powered tool to help you craft compelling value propositions through an interactive chat interface.

## Features

- Interactive chat-based questionnaire
- AI-powered value proposition generation
- Real-time updates with Convex
- Modern UI with Tailwind CSS and shadcn-svelte
- Supports multiple AI providers (OpenRouter, OpenAI, Anthropic)

## Tech Stack

- **Frontend**: SvelteKit + TypeScript
- **UI**: Tailwind CSS v4 + shadcn-svelte
- **Backend**: Convex (real-time database + serverless functions)
- **AI**: OpenRouter / OpenAI / Anthropic

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Convex account (free at [convex.dev](https://convex.dev))
- An AI API key (OpenRouter recommended, or OpenAI/Anthropic)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up Convex:

```bash
npx convex dev
```

This will:
- Create a new Convex project (or link to existing)
- Generate the Convex URL
- Start watching for changes

3. Create a `.env` file with your configuration:

```bash
cp .env.example .env
```

Then edit `.env` and add:

```env
# Get this from the output of `npx convex dev`
VITE_CONVEX_URL=https://your-project.convex.cloud

# Add your AI API key (choose one)
OPENROUTER_API_KEY=sk-or-v1-...
# OR
OPENAI_API_KEY=sk-...
# OR
ANTHROPIC_API_KEY=sk-ant-...
```

4. Add the AI API key to Convex environment variables:

```bash
npx convex env set OPENROUTER_API_KEY sk-or-v1-your-key-here
```

5. Start the development server:

```bash
npm run dev
```

Visit `http://localhost:5173` to see your app!

## How It Works

1. The app creates a new chat session when you visit
2. It asks you 5 questions about your business:
   - Who is your target audience?
   - What problem does your product solve?
   - What makes your solution unique?
   - Who are your competitors and how do you differ?
   - What's your business model?
3. After answering all questions, the AI generates:
   - A compelling value proposition
   - 3-5 actionable next steps

## Development

### Running Convex in Dev Mode

The Convex dev server must be running for the app to work:

```bash
npx convex dev
```

### Project Structure

```
├── convex/           # Convex backend code
│   ├── schema.ts     # Database schema
│   ├── sessions.ts   # Session/message mutations & queries
│   └── ai.ts         # AI generation actions
├── src/
│   ├── lib/
│   │   ├── components/ui/  # shadcn-svelte components
│   │   ├── convexClient.ts # Convex client setup
│   │   └── utils.ts        # Utility functions
│   └── routes/
│       └── +page.svelte    # Main chat interface
└── .env              # Environment variables
```

## Deployment

### Deploy Convex

```bash
npx convex deploy
```

Then update your `.env` with the production Convex URL.

### Deploy SvelteKit

The app can be deployed to any platform that supports SvelteKit (Vercel, Netlify, etc).

For Vercel:

```bash
npm run build
vercel deploy
```

Don't forget to add your environment variables to your deployment platform!

## License

MIT
