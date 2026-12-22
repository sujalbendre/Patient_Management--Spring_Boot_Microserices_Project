# Hospital Management frontend

## Run locally

Install dependencies and start the development server:

```sh
npm install
npm run dev
```

The Vite dev server proxies API requests to the gateway at `http://localhost:4004`, so the browser uses the frontend origin for API calls and refresh-token cookies. No `VITE_API_BASE_URL` setting is required.

The built frontend uses nginx to proxy the same API paths to the `api-gateway` Docker service. This keeps local development and the container deployment on the same-origin request path.
