# Static deployment

Run `npm ci && npm run build`; publish `dist/`. HTTPS is recommended for Web Crypto and clipboard support. There are no runtime environment variables, keys, backend functions, or required paid services.

- **Netlify:** Connect this repository. `netlify.toml` specifies `npm run build` and `dist`.
- **Vercel:** Import the repository as a Vite project. `vercel.json` specifies `npm run build` and `dist`.
- **Cloudflare Pages:** Set build command to `npm run build` and output directory to `dist`.

No SPA fallback rewrite is needed because the application has only one route. After publishing, test Web Crypto, a draw, CSV download, reload persistence, and mobile layout on the HTTPS URL.
