# SkillSwap web app

React 18 + Vite. Bilingual (English / Arabic, right-to-left), light and dark themes, responsive.

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # production build in dist/

    VITE_API_URL=http://localhost:5080 npm run dev   # use the C# API and SQL Server (see ../backend/README.md)

Demo accounts (password `demo1234`): `omar.aloush1@skillswap.app` (member), `layla.haddad2@skillswap.app` (admin).

| Path | What it is |
|---|---|
| `src/data/seed.js` | Bilingual sample data. The same file generates `database/02_seed_data.sql`. |
| `src/store.jsx` | App state and actions. Offline mode keeps the data in localStorage and checks the rules in the browser. API mode calls the backend and reloads from `GET /api/bootstrap`. |
| `src/api.js` | API client: JWT token, error codes, and the mapping from database rows to the app's data. |
| `src/i18n.js` | English and Arabic strings, plural rules. |
| `src/components/` | Layout (header, footer, phone nav), shared UI, 3D art and image loading. |
| `src/pages/` | Sign in, Home, Explore, Teacher, My learning, Teaching, Wallet, Wishlist, Profile, Admin, Notifications, Brand. |
| `public/assets/` | Generated 3D artwork. Missing files fall back to built-in SVG art. |
