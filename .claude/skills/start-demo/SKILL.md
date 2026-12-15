---
name: start-demo
description: Start the full Mentora stack with fresh demo data dated from today, ready to present. Use when asked to start, run or bring up Mentora or the demo ("levantá mentora", "levantá el sistema", "prepará la demo"), or when the demo agenda is empty or its dates are in the past.
---

# Start the demo

Run from the repository root. Stop and report the error at the first step that fails.

1. **Docker.** Run `docker info`. If the daemon is not running, start Docker Desktop
   (`"/c/Program Files/Docker/Docker/Docker Desktop.exe"` on Windows, `open -a Docker` on macOS)
   and poll `docker info` every few seconds, up to two minutes.
2. **Stack.** `docker compose up --build -d`. Wait until `docker ps` shows `mongo`, `api`, `web`
   and `mailpit` as `healthy`. The build makes the API upsert the DSM-5 catalog on start.
3. **Fresh demo data.** `pnpm demo:reset`. It deletes only the demo account
   (`DEMO_EMAIL`, default `demo@mentora.test`) and everything it owns, runs the seed again
   with dates relative to today, sets the plan active until 2099, and adds past attended
   appointments so the earnings report has collected income. Other accounts stay.
   It ends with `demo:reset: N attended appointments added`.
4. **Check.** `pnpm smoke` must end with `smoke: all checks passed`. It works on its own
   throwaway account, so the demo account is not touched.
5. **Report** to the user, in their language:
   - Web <http://localhost:8080>, login `demo@mentora.test` / `Demo1234` (from `.env` if changed)
   - Swagger <http://localhost:3000/api/docs>, Mailpit <http://localhost:8025>
   - What the agenda shows today and in the next days, and the public booking link printed by
     the seed (`/book/<slug>`).

Never run `docker compose down -v` for this: it deletes every account, not only the demo.
The demo data is written in Spanish on purpose (the product is for Argentine psychologists).
Change it in `tools/seed/seed-demo.mjs`; the reset logic is in `tools/seed/reset-demo.mjs`.
