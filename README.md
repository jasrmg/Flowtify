# Flowtify

[![CI](https://img.shields.io/github/actions/workflow/status/jasrmg/Flowtify/pipeline-ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white&style=for-the-badge)](https://github.com/jasrmg/Flowtify/actions/workflows/pipeline-ci.yml) [![Release](https://img.shields.io/github/v/tag/jasrmg/Flowtify?label=release&style=for-the-badge)](https://github.com/jasrmg/Flowtify/tags)

[![Flowtify, from a pending report to a resolved one](docs/flowtify-cover.svg)](docs/flowtify-cover.svg)

Flowtify is a community-based flood monitoring web app. Residents report real-time flood updates with photos and location details, and administrators verify the reports so communities can rely on them and stay prepared. Live at https://flowtify-ph.vercel.app.

**Resident.** Searches the feed of verified reports, files a report with up to 5 photos, and browses the map. The sidebar shows the weather, active alerts, and emergency hotlines.

**Admin.** Approves or rejects pending reports and marks verified ones as resolved, which notifies the reporter. An admin can also file a report, which is verified right away, add alerts and hotlines, and see stats, monthly trends, and system logs on the dashboard.

## Screenshots

| Landing | Login |
| --- | --- |
| [![Flowtify landing page](docs/screenshots/landing.webp)](docs/screenshots/landing.webp) | [![Flowtify login form](docs/screenshots/login.webp)](docs/screenshots/login.webp) |

| Resident feed | Resident map |
| --- | --- |
| [![Feed of verified flood reports with weather and alerts](docs/screenshots/resident-feed.webp)](docs/screenshots/resident-feed.webp) | [![Map of flood reports with clustered markers](docs/screenshots/resident-map.webp)](docs/screenshots/resident-map.webp) |

| Admin map | Admin reports |
| --- | --- |
| [![Admin map with a report pop-up](docs/screenshots/admin-map.webp)](docs/screenshots/admin-map.webp) | [![Pending and verified reports tables](docs/screenshots/admin-reports.webp)](docs/screenshots/admin-reports.webp) |

| Admin alerts and hotlines | Admin statistics |
| --- | --- |
| [![Active flood alerts and emergency hotlines](docs/screenshots/admin-alerts.webp)](docs/screenshots/admin-alerts.webp) | [![Statistics cards and monthly trends](docs/screenshots/admin-statistics.webp)](docs/screenshots/admin-statistics.webp) |

## Tech stack

![Next.js, React, Firebase, Vercel, Docker, and GitHub Actions](https://skillicons.dev/icons?i=nextjs,react,firebase,vercel,docker,githubactions)

- **Frontend:** Next.js with React
- **Backend and database:** Firebase Authentication and Firestore
- **Storage:** Cloudinary for image uploads
- **Deployment:** Vercel

## Run locally

Install Node.js 22, then clone the repo and install the packages.

```bash
git clone https://github.com/jasrmg/Flowtify.git
cd Flowtify
npm ci
```

You need a Firebase project with email and password sign-in and a Firestore database, a Cloudinary cloud name with an unsigned upload preset, and an OpenWeather API key. Put your own values in `.env`. The file is gitignored. The server reads them on each request. The same names also work without the `NEXT_PUBLIC_` prefix.

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_OPENWEATHER_API_KEY=
```

```bash
npm run dev
```

Open http://localhost:3000. Sign-up creates a resident. To make an admin, set `role` to `admin` on your document in the Firestore `users` collection.

## Run with Docker

The image does not contain the Firebase, Cloudinary, or OpenWeather values. `docker-compose.yml` passes `.env` into the running container.

```bash
docker compose up --build
```

The image the pipeline builds has none of those values, so it serves the public pages but cannot sign anyone in. Set them on the host that runs the image.

## Pipeline

[![The pull request and main pipelines](docs/flowtify-pipeline.svg)](docs/flowtify-pipeline.svg)

Pull requests and merges to `main` call the [Sirius](https://github.com/jasrmg/Sirius) workflows, version 1.1.0. A pull request lints the project, builds the Docker image, scans it for high and critical vulnerabilities that have a fix, and tests it as dev. A merge to `main` does the same and tests it as qat. The tests are Playwright end-to-end tests that run against the built container with no Firebase values, so they need no secrets. Images are published to `ghcr.io/jasrmg/flowtify`, and a `vX.Y.Z` tag is added when the version changes. A weekly job deletes old images and keeps the 10 newest.

The pipeline does not deploy the image. After the image builds and its tests pass on a push to `main`, the CI workflow runs the Vercel CLI, which builds Next.js from source for that commit and deploys it to production. Pull requests never deploy. `vercel.json` turns off Vercel's own Git deploys, so this workflow is the only path to production. The Vercel token, org ID, and project ID are secrets in the `production` GitHub Environment. The container that the tests ran against and the Vercel build are two separate builds of the same commit.

To roll production back, open Actions, choose Rollback, and paste a deployment URL from the Vercel dashboard. The Vercel CLI used here requires that URL.

## Author

- **jasrmg** – Sole developer of Flowtify

## License

This project is private/restricted and not open-source.
