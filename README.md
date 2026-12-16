# PageBrief

PageBrief turns a webpage into a concise summary and a short list of key takeaways. Paste a public article, essay, or documentation URL and get a clear readout powered by Google Gemini.

## Features

- Extracts readable page content and summarizes it with Gemini 2.5 Flash
- Shows a concise summary with key takeaways
- Lets you expand and inspect the cleaned page text used for the summary
- Copies the result as plain text or Markdown
- Responsive, keyboard-accessible interface

## Requirements

- Node.js 22 or later
- npm
- A Google Generative AI API key ([create one in Google AI Studio](https://aistudio.google.com/apikey))

## Run locally

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Add your API key to `.env.local`:

   ```dotenv
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```

   Keep `.env.local` private; it is ignored by Git. Never commit API keys.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run lint` | Run ESLint on application source |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build locally |

## Deploy to Vercel

1. Import the repository into [Vercel](https://vercel.com/new), or deploy from the CLI:

   ```bash
   npx vercel
   ```

2. Add `GOOGLE_GENERATIVE_AI_API_KEY` to the Vercel project's environment variables for the environments you plan to use.
3. Deploy to production when ready:

   ```bash
   npx vercel --prod
   ```

## Push to GitHub

Create a GitHub repository, then set it as this repository's remote and push the `main` branch:

```bash
git remote add origin https://github.com/<your-account>/<your-repository>.git
git push -u origin main
```

Do not commit `.env.local`, API keys, or other credentials.

## Tech stack

- [Next.js](https://nextjs.org/) App Router
- [React](https://react.dev/) and TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Vercel AI SDK](https://ai-sdk.dev/) with Google Gemini
- [Cheerio](https://cheerio.js.org/) for readable page-text extraction
