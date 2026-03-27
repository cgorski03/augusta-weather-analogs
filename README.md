# Augusta Weather Analogs

Basic, basic prototype for ranking historical Masters years by Augusta weather similarity.

The analog terminology is borrowed from meteorology, where analog forecasting - looking for a similar atmospheric setup for a given storm in history - is very common.

It builds:

- a 30-day pre-tournament conditioning profile
- a tournament-week playability profile
- ranked analogs plus excluded weak fits

It pulls from the OpenMeteo API, and does not store any data in any database. It calculates scoring in-memory on the server side. All calculations are very rough hueristics.

Run locally:

```bash
pnpm install
pnpm dev
```
