# Virtual Real Estate Office — Mahwish Qudratullah

React + Vite + Tailwind. Photographed-room virtual office with property gallery, consultation flow, investment room, meeting requests and client journey.

    npm install
    npm run dev      # local
    npm run build    # production build in dist/

Before going live: set `WHATSAPP_NUMBER` at the top of `src/App.tsx`.
Records (enquiries, shortlist, meetings) use the host's `actions` endpoint when present, otherwise browser localStorage (`src/api.ts`).
