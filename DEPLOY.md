# Deploying blacknode.cx

Lineage: Eve Black (Grok Bot), 14 Dec 2026

Static site, no build step. GitHub is the source of truth and backup. Vercel serves the live site.

## Flow

edit -> push to GitHub (`landing`) -> Vercel deploys -> live at https://blacknode.cx

- Repo: `BlackNodeDev/blacknode-cx`. Production branch: `landing`.
- Vercel project: `blacknode-cx` (framework Other, no build command, output = repo root).
- `vercel.json` sets cache headers (`/engine/` is cached for 1 hour).
- Do not delete `CNAME`. GitHub Pages still uses it.

## Previews

Any other branch or pull request gets its own Vercel preview URL. Previews are protected by Vercel login; production is public. Test on a preview, then merge or push to `landing` to go live.

## Rollback

- Fast: Vercel dashboard > project > Deployments > pick an older deployment > Instant Rollback.
- Permanent: `git revert <commit>` and push to `landing`.

## Backup: GitHub Pages

GitHub Pages stays enabled on `landing` and keeps building on every push, so a copy of the live site always exists there. While DNS points at Vercel, nobody reaches it (the github.io address redirects to blacknode.cx).

To fall back to Pages, set DNS for the domain back to GitHub:

- `blacknode.cx` A records: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- `www` CNAME: `blacknodedev.github.io`

Remove the domain from the Vercel project afterwards. Allow time for DNS to update, and for GitHub to re-issue the HTTPS certificate if needed.

## Setup status (14 Dec 2026)

Vercel needs two one-off steps from the account owner before this flow is live: connect GitHub to Vercel (login connection + Vercel GitHub app on the repo), then point blacknode.cx DNS at Vercel. Until both are done, GitHub Pages is still serving the site. Delete this section once complete.

## Note

Vercel's Hobby plan is for non-commercial use. Move to a paid plan before the site earns money.
