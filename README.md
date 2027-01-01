# Hassan Mohamed Osman: portfolio

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Prisma 7 and Neon PostgreSQL.

## Run it

Needs Node.js 22.12 or later.

```bash
npm install
npm run dev
```

It runs without a database: on Netlify, projects come from the dashboard, and elsewhere from `src/content/projects.ts`.

## Dashboard

`/admin` (in Somali) adds, edits, orders and deletes projects for the services in `src/lib/services.ts`. Changes show on the site straight away, without a deploy. A service shows its sample from `src/content/projects.ts` until it has a real project.

- **Sign-in:** Netlify Identity. In the Netlify project, open Identity, enable it, set registration to invite only, and invite the address in `site.email`. Only that address gets in, or the one in the `ADMIN_EMAIL` environment variable if it is set.
- **Storage:** Netlify Blobs, in the stores `projects` and `project-media`. Nothing to set up. All deploys of the site share them.
- **Video:** link to YouTube or Vimeo, or upload an MP4 of up to 100 MB. Files are stored in 2 MB parts and count towards Netlify's bandwidth each time they play; YouTube and Vimeo links do not.

## Database (optional)

With a database connected, the site reads projects from it instead of the dashboard, so use one or the other.

## Connect Neon

1. Create a project at [neon.tech](https://neon.tech), then copy `.env.example` to `.env.local`.
2. Paste in the pooled and direct connection strings.
3. Create the tables and publish the projects:

```bash
npm run db:deploy
npm run db:seed
```

The site has no contact form: visitors use email, phone or WhatsApp. The `ContactMessage` table is unused, and kept in case a form returns.

## Add your content

| What | Where |
| --- | --- |
| Name, email, phone, social links, logo, photo | `src/content/site.ts` |
| Bio, experience, achievements, technologies | `src/content/site.ts` |
| Projects and case studies | `src/content/projects.ts`, then `npm run db:seed` |
| Project screenshots | `public/projects/<slug>/` |
| Logo and photo files | `public/brand/` |
| Colours, type and spacing | top of `src/app/globals.css` |
| Stats, client logos, education | `src/content/site.ts`, files in `public/clients/` |
| Favicon | `src/app/icon.svg` |

Project pages refresh within an hour of a database change, or straight away on a new deploy. The seed
script updates projects that are in the file. It never deletes a real project, so to remove one, delete
its row in Prisma Studio.

## Before launch

1. The three projects in the site are invented samples. Each goes away once its service has a real project in the dashboard. To hide them sooner, set `showSampleProjects` to `false` in `src/content/site.ts`. To see what is still missing, set `showPlaceholders` to `true` while you work.
2. Set `NEXT_PUBLIC_SITE_URL` to your domain. Netlify and Vercel addresses are picked up without it.
3. Optional: set `DATABASE_URL` and `DATABASE_URL_UNPOOLED` on your host, and run `npm run db:deploy`.

## Netlify

`netlify.toml` holds the build settings.

Prisma stays on version 7: version 8 is tagged `latest` on npm but is not generally available yet.
`npm install` reports four advisories in Prisma's command-line tooling, which the site does not run when
serving visitors. Don't run `npm audit fix --force`: it installs version 8 and breaks the build.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
