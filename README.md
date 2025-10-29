# BasiraPublishing
Publie tes post sur plusieurs plate-forme en même temps

## UI/UX Design Multi-Réseaux Sociaux
This project follows the "UI/UX Design Multi-Réseaux Sociaux" design.
Original Figma: https://www.figma.com/design/jJHY1Ifqh6RobsMMjo1e8L/UI-UX-Design-Multi-R%C3%A9seaux-Sociaux

## Running the code
Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

## Supabase setup
- Create a project in Supabase. Copy the Project URL and anon key.
- Create a `.env` file locally with:
  - `VITE_SUPABASE_URL=...`
  - `VITE_SUPABASE_ANON_KEY=...`
- In Vercel Project Settings → Environment Variables, add the same variables.
- Client is exported from `src/lib/supabase.ts`.
