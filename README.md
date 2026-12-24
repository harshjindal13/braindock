<div align="center">

<img src="frontend/public/brain-mark.svg" alt="Braindock logo" width="84" height="84" />

# Braindock

**Your second brain for the internet.**

Save YouTube videos and X posts, find them again by the names you gave them,<br />
and share your whole library with one read-only link.

### [braindock.harshjindal.dev](https://braindock.harshjindal.dev)

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="TypeScript 5.9" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="TanStack Query 5" src="https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white" />
  <br />
  <img alt="Express 5" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" />
  <img alt="MongoDB with Mongoose 9" src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white" />
  <img alt="Clerk authentication" src="https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white" />
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white" />
</p>

[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [API reference](#api-reference) · [Getting started](#getting-started) · [Deployment](#deployment)

</div>

<br />

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-dark.jpg" />
    <img src="docs/screenshots/dashboard-light.jpg" alt="The Braindock dashboard: saved YouTube videos and X posts in a grid, with source filters, search and buttons to share the library or add a save" width="100%" />
  </picture>
</p>

---

## Overview

Videos and posts worth keeping tend to get lost in watch-later lists, likes and messages to yourself. Braindock keeps them in one place: paste a link, give it a name, and find it again when you need it.

The repository is a monorepo with a React single-page app in [`frontend/`](frontend/) and a REST API in [`backend/`](backend/).

> [!NOTE]
> Braindock stores the **link and the name** you give it, not the video or post itself. Videos and posts load from YouTube and X when you open a library.

---

## Features

| Area | What you get |
|---|---|
| **Library** | Save YouTube and X links under your own names. Search by name or filter to one source. Videos play on their cards and X posts appear as embedded posts |
| **Sharing** | One read-only link to your whole library. Viewers need no account |
| **Accounts** | Sign up with an email, a username and a password, or continue with Google. [Clerk](https://clerk.com) sends the verification code, handles password resets and keeps sessions. Account settings open from the account menu |
| **Sessions** | A rejected token signs you out with a "session expired" message. If the API cannot check a token (for example, Clerk is unreachable), it answers `503` and you stay signed in. Logging out clears cached data |
| **Abuse protection** | Clerk locks an account for 60 minutes after 10 failed sign-in attempts and rejects passwords found in known data breaches. The public share page is rate limited per IP |
| **Limits and validation** | Up to 1,000 saves per account, names up to 200 characters and `http`/`https` links up to 2,048. Errors appear next to the field they belong to. Older oversized saves are shortened with a warning card and can still be deleted |
| **Embeds** | Skeletons while content loads. X posts load as they approach the screen, and a post that cannot load within 10 seconds becomes a link to the original. Filtering hides cards, so embeds never reload |
| **Themes** | Light and dark. Follows your system until you choose, remembers the choice, stays in step across tabs and applies before the first paint |
| **Accessibility** | Skip link, labelled form fields, a focus-trapped save dialog that closes on Escape, and reduced-motion support |
| **Public pages** | Landing page with an animated product demo and FAQ, [Privacy Policy](https://braindock.harshjindal.dev/privacy), [Terms of Service](https://braindock.harshjindal.dev/terms) and a custom 404 page |

<p align="center">
  <img src="docs/screenshots/features.jpg" alt="The landing page's feature grid: a saved video with its player, an embedded X post, search with source filters, and a shared library" width="88%" />
</p>

---

## Screenshots

<table>
  <tr>
    <th width="50%">Landing page</th>
    <th width="50%">Sign in</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing.png" alt="Landing page hero: 'Your second brain for the internet.' above an animated demo of the library" /></td>
    <td><img src="docs/screenshots/signin.png" alt="Sign-in page with Continue with Google, an email or username field and links to the Terms of Service and Privacy Policy, beside the line 'Good ideas deserve a place to land.'" /></td>
  </tr>
  <tr>
    <th>Dashboard, light theme</th>
    <th>Dashboard, dark theme</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard-light.jpg" alt="Dashboard in the light theme with six saved items" /></td>
    <td><img src="docs/screenshots/dashboard-dark.jpg" alt="Dashboard in the dark theme with six saved items" /></td>
  </tr>
  <tr>
    <th>Saving a link</th>
    <th>Shared library (read-only)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/save-dialog.jpg" alt="The 'Save something good' dialog with a name, a YouTube link and a source picker" /></td>
    <td><img src="docs/screenshots/shared-library.jpg" alt="A shared library titled 'maya's collection' showing six saved items without delete buttons" /></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/not-found.png" alt="The 404 page: an empty save card marked 404 above 'This page isn't in your dock.' with buttons to go home, sign in or go back" width="68%" />
  &nbsp;
  <img src="docs/screenshots/mobile-dashboard.jpg" alt="The dashboard on a phone, with the sidebar turned into a top bar" width="21%" />
  <br />
  <sub>The 404 page, and the dashboard on a phone.</sub>
</p>

<sub>Library screenshots use demo data. The saved items are public YouTube talks and X posts.</sub>

---

## Tech stack

| Layer | Technology | Role |
|---|---|---|
| **UI** | [React 19](https://react.dev) + [TypeScript 5.9](https://www.typescriptlang.org) | Components and pages, with strict type checking |
| **Build** | [Vite 7](https://vite.dev) | Dev server and production build |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com), `clsx`, `tailwind-merge` | Design tokens in `index.css` and utility classes |
| **Routing** | [React Router 7](https://reactrouter.com) | Pages, the lazy-loaded shared page and the sign-in guard |
| **Server state** | [TanStack Query 5](https://tanstack.com/query) | Fetching, caching, background polling and refetching after changes |
| **HTTP** | [axios](https://axios-http.com) | One API client that adds the Clerk token and handles `401` |
| **Forms** | [react-hook-form](https://react-hook-form.com) | State of the save dialog |
| **Feedback** | [react-hot-toast](https://react-hot-toast.com), [lucide-react](https://lucide.dev) | Toast messages and icons |
| **API** | [Express 5](https://expressjs.com) on Node.js (ES modules), [zod 4](https://zod.dev) | REST endpoints under `/api/v1` and input validation |
| **Database** | [MongoDB](https://www.mongodb.com) + [Mongoose 9](https://mongoosejs.com) | Users, saves and share links |
| **Auth** | [Clerk](https://clerk.com) (`@clerk/react`, `@clerk/express`) | Sign-up, sign-in, sessions and account management, plus token checks in the API |
| **Hosting** | [Vercel](https://vercel.com), [Azure App Service](https://azure.microsoft.com/products/app-service), GitHub Actions | Frontend, API and API deployment |
| **Tooling** | ESLint 9, Prettier 3 (Tailwind plugin), nodemon | Linting, formatting and restarts |

---

## Architecture

The two apps talk over JSON. The API keeps no sessions of its own: the browser gets a short-lived token from Clerk and sends it with each request.

```mermaid
flowchart LR
    subgraph Browser["Browser: React app (frontend/, on Vercel)"]
        direction TB
        Pages["Pages<br/>Landing, Sign in, Sign up,<br/>Dashboard, Shared library"]
        Query["TanStack Query<br/>cache key: content"]
        Client["axios client<br/>lib/axios.ts"]
        Session["Clerk session<br/>short-lived token"]
        Pages --> Query --> Client
        Pages --> Client
        Session -.->|Authorization header| Client
    end

    subgraph API["Express 5 API (backend/, on Azure App Service)"]
        direction TB
        Http["cors and JSON body parser"]
        Routes["Routes under /api/v1"]
        Guard["userMiddleware<br/>verifies Clerk's token"]
        Schemas["zod schemas<br/>validate saved content"]
        Http --> Routes
        Routes --> Guard
        Routes --> Schemas
    end

    DB[("MongoDB<br/>users, contents, links")]
    Clerk["Clerk<br/>sign-in, sessions,<br/>user profiles"]
    YT["YouTube<br/>iframe player"]
    X["X<br/>widgets.js"]

    Client -->|JSON over HTTPS| Http
    Routes -->|Mongoose| DB
    Pages -.->|embeds load directly| YT
    Pages -.->|embeds load directly| X
    Pages -.->|sign-in and sign-up forms| Clerk
    Clerk -.->|session token| Session
    Guard -.->|username lookup<br/>for a new user| Clerk
```

| Principle | How it shows up |
|---|---|
| **Stateless API** | Every protected request carries a Clerk session token (valid for about a minute) in the `Authorization` header, and `userMiddleware` turns it into a user id |
| **Honest failures** | A token that was checked and refused gets `401`. A token that could not be checked gets `503`, so an outage does not sign people out |
| **One API client** | All calls go through `frontend/src/lib/axios.ts`, which holds the base URL, the token header and the "session expired" handling |
| **One server cache** | The library is a single TanStack Query entry (`["content"]`). Saving or deleting invalidates it, and it refetches every 10 seconds |
| **Links, not copies** | The database stores links and names. The browser loads videos and posts straight from YouTube and X |

---

## Project structure

```text
braindock/
├── .github/workflows/              Builds and deploys the API to Azure
├── backend/                        Express 5 + TypeScript REST API
│   ├── src/
│   │   ├── index.ts                App setup and every /api/v1 route
│   │   ├── middleware.ts           Verifies the Clerk token, finds or creates the user
│   │   ├── rateLimit.ts            Per-IP limit for the public share page
│   │   ├── errorHandling.ts        Generic JSON errors and 404, safe error logging
│   │   ├── config/db.ts            MongoDB connection
│   │   ├── model/content.ts        User, Content and Link schemas (Mongoose)
│   │   ├── validation/content.ts   zod schema and limits for saving content
│   │   ├── utils.ts                Older share-link helper, no longer used
│   │   └── override.ts             Adds userId to Express's Request type
│   └── .env.example                Backend variables
│
├── frontend/                       React 19 + Vite 7 single-page app
│   ├── public/brain-mark.svg       Logo and favicon
│   ├── src/
│   │   ├── main.tsx                Providers: TanStack Query, router, Clerk, toasts
│   │   ├── App.tsx                 Routes
│   │   ├── lib/                    API client, Clerk theme, query keys, link parsing, X loader,
│   │   │                           pagination and the dotted loading animations
│   │   ├── hooks/                  useContent, useLogout and small UI hooks
│   │   ├── pages/                  Landing, Signin, Signup, Dashboard, SharedBrain,
│   │   │                           Privacy, Terms, NotFound
│   │   ├── components/             Cards, embeds, save dialog, sidebar, account menu,
│   │   │   │                       auth and legal page layouts
│   │   │   └── landing/            Landing-page sections and the animated demo
│   │   ├── theme/                  Light and dark theme store
│   │   ├── stageshow/              Kit that renders the landing page's product demo
│   │   └── index.css               Tailwind v4 theme tokens and global styles
│   ├── design.md                   Design references
│   ├── vercel.json                 Sends every path to the app, so deep links work
│   └── .env.example                Frontend variables
│
├── docs/screenshots/               Images used in this README
└── README.md
```

| To change | Go to |
|---|---|
| An API route | `backend/src/index.ts` |
| Who may call a route | `backend/src/middleware.ts` |
| What is stored | `backend/src/model/content.ts` |
| How the app calls the API | `frontend/src/lib/axios.ts`, `frontend/src/hooks/useContent.tsx` |
| How sign-in and sign-up look | `frontend/src/lib/clerkAppearance.ts` |
| Pages and routes | `frontend/src/pages/`, registered in `frontend/src/App.tsx` |
| The privacy policy or terms | `frontend/src/pages/Privacy.tsx`, `Terms.tsx` |
| Colours, fonts or spacing | `frontend/src/index.css` |
| Supported link types | `frontend/src/lib/content.ts`, plus an embed in `frontend/src/components/` |

---

## How it works

### Pages and routes

| Path | Page | Access | What it shows |
|---|---|---|---|
| `/` | `Landing` | Everyone | The product page. Signed-in visitors get an "Open your dock" button |
| `/signup` | `Signup` | Everyone | Create an account |
| `/signin` | `Signin` | Everyone | Sign in |
| `/dashboard` | `Dashboard` | Signed in | Your library: add, filter, search, delete and share |
| `/share/:shareLink` | `SharedBrain` | Everyone | Someone's library, read-only. Lazy-loaded |
| `/privacy` | `Privacy` | Everyone | Privacy policy |
| `/terms` | `Terms` | Everyone | Terms of service |
| any other path | `NotFound` | Everyone | The 404 page, with a way home, to sign in or back |

### The user journey

```mermaid
flowchart TD
    L["Landing page<br/>/"] -->|Register| SU["Sign up<br/>/signup"]
    L -->|Sign in| SI["Sign in<br/>/signin"]
    SU -->|email code verified,<br/>signed in| D["Dashboard<br/>/dashboard"]
    SI -->|signed in| D
    D --> A1["Add a save<br/>name, link and source"]
    D --> A2["Filter by source<br/>or search by name"]
    D --> A3["Delete a save"]
    D --> A4["Share library<br/>link copied to clipboard"]
    A4 --> SH["Shared library<br/>/share/:shareLink<br/>read-only, no account needed"]
    D -->|Log out, or the token is rejected| SI
```

### Signing up and signing in

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant FE as React app
    participant CL as Clerk
    participant API as Express API
    participant DB as MongoDB

    U->>FE: Open /signup
    FE->>CL: Clerk's sign-up form sends email, username and password
    CL-->>U: Emails a verification code
    U->>CL: Enters the code
    CL-->>FE: Creates the account and a session
    FE->>U: Go to /dashboard
    FE->>CL: Ask for a session token before each API call
    CL-->>FE: A token that is valid for about a minute
    FE->>API: Request with Authorization: Bearer token
    API->>API: Verify the token's signature and expiry
    API->>DB: Find the user by clerkId
    Note over API,DB: First request of a new account: ask Clerk for the username and create the user
    API-->>FE: 200 with this user's data
```

Signing in takes your email or username and your password. On a device Clerk has not seen before, it also emails a code (Clerk calls this Client Trust). Signing in with Google skips the password. The API never sees a password: it stores only one row per account, holding the `clerkId` and a copy of the username.

### Loading, saving and deleting

```mermaid
sequenceDiagram
    autonumber
    participant D as Dashboard
    participant Q as TanStack Query
    participant API as Express API
    participant DB as MongoDB

    D->>Q: useContent() with the key content
    Q->>API: GET /api/v1/content?limit=20&offset=0 with the token
    API->>API: userMiddleware verifies the Clerk token
    API->>DB: Find one page of saves for this user id
    API-->>Q: 200 with a page of saves and nextOffset
    Note over Q,API: Repeats with offset=nextOffset until it is null
    Q-->>D: Saves, each source read from its link
    Note over Q,API: Refetches every 10 seconds
    D->>API: POST /api/v1/content with title, link and type
    API-->>D: 200 Content added
    D->>Q: Invalidate content, so the list refetches
    D->>API: DELETE /api/v1/content with the link (the id for an oversized item)
    API-->>D: 200 Content deleted (404 if it was not found)
    D->>Q: Invalidate content again
```

### Sharing a library

```mermaid
sequenceDiagram
    autonumber
    actor O as Owner
    participant D as Dashboard
    participant API as Express API
    actor V as Visitor
    participant S as Shared page

    O->>D: Click Share library
    D->>API: POST /api/v1/brain/share with share set to true
    API-->>D: The share hash (the same one every time)
    D->>D: Copy origin/share/hash to the clipboard
    O-->>V: Send the link
    V->>S: Open /share/:shareLink
    S->>API: GET /api/v1/brain/:shareLink (no token), one page at a time
    API-->>S: Username and saves
    S->>V: Show the library, read-only
```

### The session

```mermaid
stateDiagram-v2
    direction LR
    [*] --> SignedOut
    SignedOut --> SignedIn: sign in or sign up with Clerk
    SignedIn --> SignedOut: Log out from the account menu
    SignedIn --> SignedOut: API answers 401, session expired
    SignedIn --> SignedIn: API answers 503, token not checked
    SignedOut --> SignedOut: opening /dashboard redirects to /signin
```

Clerk keeps the session (7 days at most by default) and the app asks it for a fresh token before every API call. The app stores no token of its own. Signing out ends the Clerk session, goes to `/signin` and drops the query cache.

---

## API reference

| | |
|---|---|
| **Base URL** | `http://localhost:5000/api` in development |
| **Version prefix** | Every endpoint lives under `/api/v1` |
| **Format** | JSON request and response bodies (`Content-Type: application/json`) |
| **Auth** | `Authorization: Bearer <token>`, where the token is a Clerk session token, valid for about a minute. Cookies are ignored |

### Endpoints

| Method | Endpoint | Token | Description |
|---|---|:---:|---|
| `GET` | `/api/v1/content` | Required | List your saves |
| `POST` | `/api/v1/content` | Required | Add a save |
| `DELETE` | `/api/v1/content` | Required | Delete a save by its link or id |
| `POST` | `/api/v1/brain/share` | Required | Turn sharing on (returns the hash) or off |
| `GET` | `/api/v1/brain/:shareLink` | Not needed | Read a shared library |

Where a token is required, a missing, expired or wrongly signed one gets `401 { "message": "Unauthorized" }`. If the API cannot check the token at all, it answers `503 { "message": "Sign-in check unavailable. Try again." }`. Sign-up and sign-in are handled by Clerk, not by this API.

<details>
<summary><b>GET</b> <code>/api/v1/content</code>: list your saves</summary>

<br />

Saves come back one page at a time, oldest first.

| Query parameter | Rules |
|---|---|
| `limit` | 1 to 20. Defaults to 20 |
| `offset` | 0 to 10000. Defaults to 0 |

**Response `200`**

```json
{
  "content": [
    {
      "_id": "66a1b2c3d4e5f6a7b8c9d0e0",
      "title": "Intro to large language models",
      "link": "https://www.youtube.com/watch?v=zjkBMFhNj_g",
      "type": "youtube",
      "tags": [],
      "userId": "6650f1a2c3d4e5f6a7b8c9d0"
    }
  ],
  "nextOffset": 20
}
```

`nextOffset` is the `offset` for the next page, or `null` on the last page. The web app keeps asking until it gets `null`. A save made before the current size limits that is too large is returned with `"oversized": true`, with any over-long `title`, `link` or `type` cut to its limit and its `link` set to `""`. Nothing stored is changed.

An out-of-range `limit` or `offset` returns `400 { "message": "Invalid pagination parameters." }`.

</details>

<details>
<summary><b>POST</b> <code>/api/v1/content</code>: add a save</summary>

<br />

**Request body**

```json
{
  "title": "Intro to large language models",
  "link": "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  "type": "youtube"
}
```

| Field | Meaning |
|---|---|
| `title` | The name you give the save. 1 to 200 characters. Search matches against it |
| `link` | An `http://` or `https://` URL of at most 2,048 characters |
| `type` | `"youtube"` or `"twitter"` (1 to 50 characters). The app also reads the source from the link itself |

**Responses**

| Status | Body |
|---|---|
| `200` | `{ "message": "Content added" }` |
| `400` | `{ "message": "<the first problem>", "errors": { "link": ["..."] } }` |
| `409` | `{ "message": "Your library is full (1000 saved items). Delete something to save more.", "limit": 1000 }`. Only saving is blocked: you can still read and delete |
| `500` | `{ "message": "Internal Server Error" }` |

The same link can be saved more than once.

</details>

<details>
<summary><b>DELETE</b> <code>/api/v1/content</code>: delete a save</summary>

<br />

**Request body**

```json
{ "link": "https://www.youtube.com/watch?v=zjkBMFhNj_g" }
```

Or, for a save that has no usable link (an oversized one), send its id:

```json
{ "id": "66a1b2c3d4e5f6a7b8c9d0e0" }
```

Only your own save is deleted. If both are sent, a valid `id` is used.

**Responses**

| Status | Body |
|---|---|
| `200` | `{ "message": "Content deleted" }` |
| `400` | `{ "message": "A content link or id is required." }` |
| `404` | `{ "message": "Saved content was not found." }` |
| `500` | `{ "message": "Internal Server Error" }` |

</details>

<details>
<summary><b>POST</b> <code>/api/v1/brain/share</code>: turn sharing on or off</summary>

<br />

**Request body**

```json
{ "share": true }
```

| `share` | Response |
|---|---|
| `true` | `200 { "hash": "GbkwWVMo7Rzx5CNoGUVq3zTKjnzDsgUcaL3ezr1EVIw" }` (43 characters from a 256-bit random value). Calling it again returns the **same** hash, so your link stays stable |
| `false` | `200 { "message": "Link Removed" }`. The old link stops working, and turning sharing on again creates a new hash |
| missing or not a boolean | `400 { "message": "Invalid share value." }` |

The web app turns sharing on and copies `<site>/share/<hash>` to the clipboard. Turning it off is currently available through the API only.

</details>

<details>
<summary><b>GET</b> <code>/api/v1/brain/:shareLink</code>: read a shared library</summary>

<br />

No token needed. Saves come back 20 at a time, oldest first. Pass `?offset=20`, `?offset=40` and so on (0 to 10000) for later pages.

**Response `200`**

```json
{
  "username": "maya",
  "content": [
    {
      "_id": "66a1b2c3d4e5f6a7b8c9d0e0",
      "title": "Intro to large language models",
      "link": "https://www.youtube.com/watch?v=zjkBMFhNj_g",
      "type": "youtube",
      "tags": []
    }
  ],
  "nextOffset": 20
}
```

`nextOffset` is `null` on the last page. Oversized saves are flagged and blanked as in `GET /api/v1/content`. A library that belongs to an account from before the move to Clerk is not served: its link answers like an unknown hash.

| Status | Body |
|---|---|
| `400` | `{ "message": "Invalid pagination offset." }` |
| `411` | `{ "message": "Sorry incorrect input" }` for an unknown hash |
| `429` | `{ "message": "Too many requests. Try again later.", "retryAfterSeconds": 41 }`, with a `Retry-After` header |

</details>

### Status codes

| Status | Meaning in this API |
|---|---|
| `200` | Success |
| `400` | The body or a query parameter failed validation, or a required field is missing |
| `401` | The session token is missing, expired or invalid |
| `404` | The save to delete does not exist, or the route does not exist (`{ "message": "Not found" }`) |
| `409` | The library already holds 1,000 saves |
| `411` | The share link does not exist |
| `429` | A rate limit was hit. See `Retry-After` and `retryAfterSeconds` |
| `500` | Unexpected server error. The body is always `{ "message": "Internal Server Error" }`, never a stack trace |
| `503` | The session token could not be checked. Try again |

A request the server cannot read at all, such as malformed JSON, gets `{ "message": "Invalid request" }`.

### Rate limits

| Endpoint | Limit | Counted per |
|---|---|---|
| `GET /api/v1/brain/:shareLink` | 120 requests per minute | IP address |

The count is kept in the server's memory, so it resets when the server restarts. A blocked request is not counted, so repeating it does not extend the wait. Behind a reverse proxy, set `TRUST_PROXY_HOPS` (see [the backend variables](#3-start-the-backend)), otherwise every visitor looks like the proxy and shares one limit. Sign-in protection belongs to Clerk and is configured in the Clerk Dashboard.

### Try it with curl

Run these in Git Bash, macOS or Linux, with the backend running.

```bash
API=http://localhost:5000/api/v1

# 1. Sign in to the web app, then run this in the browser console and copy the result.
#    The token lasts about a minute, so fetch a new one when the API answers 401.
#      await window.Clerk.session.getToken()
TOKEN="paste-the-token-here"

# 2. Save a video
curl -X POST "$API/content" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Intro to large language models","link":"https://www.youtube.com/watch?v=zjkBMFhNj_g","type":"youtube"}'

# 3. List your saves (the first 20; add ?offset=20 for the next page)
curl "$API/content" -H "Authorization: Bearer $TOKEN"

# 4. Turn sharing on, then read the library as a visitor would
curl -X POST "$API/brain/share" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"share":true}'
curl "$API/brain/<hash-from-the-previous-response>"

# 5. Delete the save
curl -X DELETE "$API/content" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"link":"https://www.youtube.com/watch?v=zjkBMFhNj_g"}'
```

### Data model

```mermaid
erDiagram
    USER ||--o{ CONTENT : saves
    USER ||--o| LINK : "shares through"

    USER {
        ObjectId _id PK
        string clerkId UK "Clerk user id, sparse"
        string username "copy of the Clerk username"
    }
    CONTENT {
        ObjectId _id PK
        string title
        string link
        string type "youtube or twitter"
        ObjectId[] tags "always empty for now"
        ObjectId userId FK
    }
    LINK {
        ObjectId _id PK
        string hash "43 characters, unique"
        ObjectId userId FK "unique"
    }
```

| Collection | Model | Notes |
|---|---|---|
| `users` | `UserModel` | One row per Clerk account, created on its first API call. `username` is a copy of the Clerk username, shown on shared pages and refreshed when you share |
| `contents` | `ContentModel` | One document per save. `userId` must point at an existing user. Indexed on `userId` and `_id` |
| `links` | `LinkModel` | At most one per user. `hash` is the public part of the share URL and has a unique index |

<details>
<summary><b>Removing accounts from before Clerk</b></summary>

<br />

Accounts made before the move to Clerk were not migrated. They cannot sign in, their share links no longer work, and their rows stay in MongoDB until you remove them. In `mongosh`, connected to your database, check the counts first and delete only when they look right:

```js
const old = db.users.find({ clerkId: { $exists: false } }, { _id: 1 }).toArray().map((u) => u._id);

db.users.countDocuments({ clerkId: { $exists: false } });
db.contents.countDocuments({ userId: { $in: old } });
db.links.countDocuments({ userId: { $in: old } });

// When the numbers look right:
db.contents.deleteMany({ userId: { $in: old } });
db.links.deleteMany({ userId: { $in: old } });
db.users.deleteMany({ clerkId: { $exists: false } });
```

</details>

---

## Calling the API from the frontend

Every request goes through one axios instance, and the library is one TanStack Query cache entry.

| UI action | Code | Request |
|---|---|---|
| Sign up, sign in | `pages/Signup.tsx` and `pages/Signin.tsx` render Clerk's forms | Clerk's servers, not this API |
| Load the library | `hooks/useContent.tsx`, `useQuery` with the key `["content"]`, loads every page | `GET /v1/content?limit=20&offset=…` |
| Add a save | `components/CreateComponent.tsx`, `useMutation`, then invalidate | `POST /v1/content` |
| Delete a save | `pages/Dashboard.tsx`, `deleteContent()` (by link) or `deleteOversizedContent()` (by id) | `DELETE /v1/content` |
| Share the library | `pages/Dashboard.tsx`, `shareLibrary()`, then copy the link | `POST /v1/brain/share` |
| Open a shared library | `pages/SharedBrain.tsx`, `api.get()` for each page | `GET /v1/brain/:shareLink?offset=…` |

To add a new API call:

1. Add the route in `backend/src/index.ts`. Put `userMiddleware` in front of it if it needs a signed-in user, and read the user from `req.userId`.
2. Call it through `api` from `lib/axios.ts`, which adds the Clerk token.
3. For data you display, use `useQuery` with a key from `lib/queryKeys.ts`. For changes, use `useMutation` and invalidate the affected keys.

---

## Getting started

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 24 | The version the backend declares, and the one used to build it for production |
| [MongoDB](https://www.mongodb.com) | Any recent version | A local Community Server, or a free Atlas cluster |
| [Git](https://git-scm.com) | Any | To clone the repository |

### 1. Clone

```bash
git clone https://github.com/harshjindal13/braindock.git
cd braindock
```

### 2. Create a Clerk application

Sign-in is handled by [Clerk](https://clerk.com), which has a free plan. You need an application of your own:

1. In the [Clerk Dashboard](https://dashboard.clerk.com), create an application and open its **development** instance.
2. Under **User & authentication**, turn on **Email address** (required, verified with an email code), **Password**, **Username** (required, and usable to sign in) and **Google**.
3. Open **API keys**. The publishable key (`pk_test_…`) goes into both `.env` files below, and the secret key (`sk_test_…`) only into the backend's.

A development instance labels its forms "Development mode" and accepts test emails ending in `+clerk_test@example.com` with the verification code `424242`, so you can try sign-up without a real mailbox.

### 3. Start the backend

```bash
cd backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
# Edit .env (see the table below), then:
npm run dev
```

You should see `MONGODB CONNECTED SUCCESSFULLY` and `Server started on PORT: 5000`.

| Variable | Required | Example | Purpose |
|---|:---:|---|---|
| `PORT` | | `5000` | Port the API listens on (defaults to 5000) |
| `MONGO_URL` | Yes | `mongodb://localhost:27017/brainly` | MongoDB connection string. For Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>` |
| `CLERK_PUBLISHABLE_KEY` | Yes | `pk_test_…` | Identifies your Clerk application. Not a secret |
| `CLERK_SECRET_KEY` | Yes | `sk_test_…` | Lets the API verify tokens and look up usernames. A secret: never commit it |
| `CLERK_JWT_KEY` | | `-----BEGIN PUBLIC KEY-----…` | Your instance's public key (**API keys**, **Show JWT public key**). With it the API checks tokens without calling Clerk, so requests keep working if Clerk is unreachable. Put it in double quotes, with `\n` for the line breaks |
| `TRUST_PROXY_HOPS` | | `1` | How many reverse proxies sit in front of the API, so rate limits see the client's IP address. Leave unset if clients connect directly, or anyone can choose their own IP address |

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run dev
```

Open **http://localhost:5173**, register, and save your first link.

| Variable | Required | Default | Purpose |
|---|:---:|---|---|
| `VITE_API_URL` | | `http://localhost:5000/api` | Where the API lives, including the `/api` prefix |
| `VITE_CLERK_PUBLISHABLE_KEY` | Yes | | Your Clerk publishable key. Public by design |

Restart `npm run dev` after changing either one.

> [!IMPORTANT]
> Never commit a real `.env` file. Only the `.env.example` templates belong in Git, and the root `.gitignore` ignores the rest.

### Scripts

| Folder | Command | What it does |
|---|---|---|
| `backend/` | `npm run dev` | Compiles TypeScript once, then runs `dist/index.js` with nodemon |
| `backend/` | `npm run build` | Compiles TypeScript into `backend/dist` |
| `backend/` | `npm start` | Runs the compiled server |
| `frontend/` | `npm run dev` | Vite dev server with hot reload on port 5173 |
| `frontend/` | `npm run build` | Type-checks and builds into `frontend/dist` |
| `frontend/` | `npm run preview` | Serves the production build locally |
| `frontend/` | `npm run lint` | Runs ESLint |

### Troubleshooting

| Symptom | Fix |
|---|---|
| The backend prints `Error connecting to MONGODB` and exits | Check `MONGO_URL`. On Atlas, allow your IP address under **Network Access** and check the database password. The backend resolves MongoDB hostnames through public DNS (see `config/db.ts`), so a network that blocks outside DNS also causes this |
| The backend exits at start and names a missing Clerk key | Add `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to `backend/.env` |
| The page stays blank and the console says `VITE_CLERK_PUBLISHABLE_KEY is missing` | Add the key to `frontend/.env`, then restart `npm run dev` |
| "Could not load your saved content" | Make sure the backend is running and `VITE_API_URL` ends in `/api`, then restart the frontend |
| "Your session has expired" right after signing in | The API refused the token. Check that both apps use keys from the same Clerk application and that your clock is right. The backend log shows `Rejected session token: <reason>` |
| "Sign-in check unavailable. Try again." | The API could not check the token. Check its connection to Clerk and `CLERK_SECRET_KEY`. The backend log shows `Could not verify a session token: <reason>` |
| Backend changes do not show up | `npm run dev` compiles only once. Run `npx tsc -b --watch` in another terminal |
| A port is already in use | Stop the other process, or change `PORT` and `VITE_API_URL` to match |
| "Too many requests" on a shared page | The per-IP limit was hit. Wait a minute. Behind a proxy, check `TRUST_PROXY_HOPS` |
| Sign-in says the account is locked | Wait 60 minutes, or unlock the user under **Users** in the Clerk Dashboard |

---

## Deployment

The live app runs at [braindock.harshjindal.dev](https://braindock.harshjindal.dev).

| Part | Host | How it ships |
|---|---|---|
| **Frontend** | Vercel | Pull requests get a preview build, and merging to `main` deploys. `vercel.json` sends every path to the app, so deep links and the 404 page work |
| **API** | Azure App Service | [GitHub Actions](.github/workflows/main_braindock-be.yml) builds and deploys when a push to `main` changes `backend/`. It can also be run by hand |
| **Auth** | Clerk production instance | Uses its own domain and its own Google OAuth client |

To run your own copy in production:

1. Create a Clerk **production** instance. It needs a domain you own, and your own Google OAuth client if you offer Google sign-in.
2. On the frontend host, set `VITE_API_URL` to your API's address ending in `/api`, and `VITE_CLERK_PUBLISHABLE_KEY` to the `pk_live_…` key. Rebuild after any change.
3. On the API host, set `MONGO_URL`, `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (the live keys), and `TRUST_PROXY_HOPS` if the host puts a proxy in front of the app.

---

## Development workflow

Run both apps side by side, and add `npx tsc -b --watch` in `backend/` so API edits reach nodemon. Changes reach `main` through a branch and a pull request:

```mermaid
flowchart LR
    A["Sync main<br/>git switch main<br/>git pull"] --> B["Branch<br/>git switch -c feat/name"]
    B --> C["Build the change<br/>in backend/ or frontend/"]
    C --> D["Check<br/>npm run build<br/>npm run lint"]
    D --> E["Commit<br/>type(scope): summary"]
    E --> F["Push<br/>git push -u origin feat/name"]
    F --> G["Pull request<br/>review, then merge"]
```

| Convention | Rule | Example |
|---|---|---|
| Branch names | `feat/`, `fix/`, `chore/`, `docs/` or `refactor/` plus a short description | `feat/share-link-copy` |
| Commit messages | `type(scope): summary`, where the scope is `fe` or `be` | `feat(fe): add landing page and shared library view` |
| Pull requests | One topic each, into `main`, reviewed in **Files changed** before merging | |

---

## Design notes

| Topic | Details |
|---|---|
| **Brand** | A navy `#12395f` tile with a sky `#bae6fd` brain, the same in both themes. It is also the favicon |
| **Type** | Instrument Serif for display headings, Newsreader for editorial headlines, DM Sans for app text and Public Sans for the landing page, from Google Fonts |
| **Tokens** | Colours, fonts and surfaces are Tailwind v4 `@theme` tokens in `frontend/src/index.css`, with light and dark values |
| **Motion** | Quick and purposeful. The save dialog draws itself in dots the first time it opens per page load, the theme switch is a 250 ms cross-fade, and reduced-motion settings get calmer versions |
| **References** | [`frontend/design.md`](frontend/design.md) collects the visual references behind the landing page |

---

## Contributing

1. Fork the repository, or create a branch if you have access.
2. Follow the [development workflow](#development-workflow): one topic per branch, with conventional commit messages.
3. Make sure `npm run build` and `npm run lint` pass in `frontend/`, and that the backend still starts.
4. Open a pull request into `main` that says what changed, why, and how to test it.

---

## License

This project does not have a license yet, so all rights are reserved by default. Please ask before reusing the code.

---

<div align="center">

Built by [@harshjindal13](https://github.com/harshjindal13) · Icons by [Lucide](https://lucide.dev) · Fonts from [Google Fonts](https://fonts.google.com)

[Privacy Policy](https://braindock.harshjindal.dev/privacy) · [Terms of Service](https://braindock.harshjindal.dev/terms)

<sub><a href="#braindock">Back to top</a></sub>

</div>
