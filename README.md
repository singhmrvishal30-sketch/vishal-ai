# vishal-ai
Vishal AI - Personal AI Assistant

## Setup

1. Deploy the backend:
   ```sh
   npx wrangler deploy
   npx wrangler secret put GITHUB_TOKEN
   ```
2. The deployed Worker URL is shown by Wrangler.
3. Open the website, paste that URL in **AI Backend**, and save it.

Never put the GitHub token in `index.html` or commit it to the repository.
