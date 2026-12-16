# Abricot frontend

The frontend is built with Next.js, React, TypeScript, and Sass.

## Development

```bash
npm install
# Configure the backend URL (copy .env.example to .env.local)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
The backend API URL is configured with `NEXT_PUBLIC_API_URL` (default: `http://localhost:8000`).

## Production

```bash
npm run build
npm start
```
