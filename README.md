# Receipts

A local receipt book. Add a photo or type the amounts, check them, then confirm. Receipts and photos stay in `data/` on this computer.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Copy `.env.example` to `.env.local` and set `XAI_API_KEY` if you want **Read receipt** to fill the form from a photo. Without that key, type the fields yourself.

```bash
npm test
npm run build
npm start
```
