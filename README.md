<div align="center">

<img src="frontend/public/brain-mark.svg" alt="Braindock logo" width="84" height="84" />

# Braindock

**Your second brain for the internet.**

Save the YouTube videos and X posts you want to remember, find them again by the name you gave them,<br />
and share your whole library with one read-only link.

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="TypeScript 5.9" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="TanStack Query 5" src="https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white" />
  <br />
  <img alt="Express 5" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" />
  <img alt="MongoDB with Mongoose 9" src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white" />
  <img alt="Node.js 20.19 or newer" src="https://img.shields.io/badge/Node.js-20.19%2B-5FA04E?logo=nodedotjs&logoColor=white" />
</p>

[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [API reference](#api-reference) · [Getting started](#getting-started) · [Workflow](#development-workflow)

</div>

<br />

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-dark.jpg" />
    <img src="docs/screenshots/dashboard-light.jpg" alt="The Braindock dashboard: saved YouTube videos and X posts in a grid, with source filters, search and buttons to share the library or add a save" width="100%" />
  </picture>
</p>
<p align="center"><sub>The dashboard. This image follows your GitHub theme: switch GitHub to dark mode to see the dark version.</sub></p>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [API reference](#api-reference)
- [Calling the API from the frontend](#calling-the-api-from-the-frontend)
- [Getting started](#getting-started)
- [Development workflow](#development-workflow)
- [Design notes](#design-notes)
- [Contributing](#contributing)
- [License](#license)

---

## Features

A video in Watch Later. A thread lost in your likes. A link you sent to yourself and never opened. **Braindock gives them one place to stay.** You paste a link, give it a name, and it stays put until you need it again.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Videos play where you saved them</h3>
      Each saved YouTube video keeps its player on the card, so you can watch without leaving your library.
    </td>
    <td width="50%" valign="top">
      <h3>X posts show up in full</h3>
      Saved posts appear as embedded posts that match your theme, not bare links you have to open one by one.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Find anything by its name</h3>
      Search the names you gave your saves, or show only YouTube videos or only X posts.
    </td>
    <td width="50%" valign="top">
      <h3>Share your library with one link</h3>
      Copy a read-only link to everything you have saved. Anyone with it can look through your library. Only you can change it.
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/features.jpg" alt="The landing page's feature grid: a saved video with its player, an embedded X post, search with source filters, and a shared library" width="88%" />
</p>

### Everything else that is built in

| Area | What you get |
|---|---|
| **Accounts** | Sign up with an email, a username and a password, or continue with Google. [Clerk](https://clerk.com) sends the verification code, handles "Forgot password" and keeps your sessions. The API checks Clerk's short-lived session token on every request |
| **Abuse protection** | Clerk locks an account for 60 minutes after 10 failed sign-in attempts and rejects passwords that appear in known data breaches (both are Clerk settings). The public share page is limited per IP: over the limit the API answers `429` |
| **Limits** | Up to 1,000 saves per account. A name can be up to 200 characters and a link up to 2,048 (`http` or `https` only). Saves from before these limits that are larger are shown shortened, with a warning card, and can still be deleted |
| **Validation** | The API checks every save with zod, and the save dialog shows its errors next to the field they belong to. Clerk validates the sign-up and sign-in forms |
| **Sessions** | `/dashboard` is protected. If the server rejects your token, the app signs you out with a "session expired" message. Logging out also clears every cached query, so the next person on that browser never sees your library |
| **Always fresh** | Your library refreshes in the background every 10 seconds, and straight after you add or delete a save |
| **Reliable embeds** | Pulse skeletons while videos and posts load. X posts load only as they approach the screen, and a post that cannot load within 10 seconds is replaced by a fallback that links to the original. A link the app cannot read gets the same fallback |
| **Smooth filtering** | Filters and search hide cards instead of removing them, so videos and posts never reload when you switch views |
| **Smart sources** | The source is read from each link's hostname (`youtube.com`, `youtu.be`, `x.com`, `twitter.com`), so a save always gets the right embed |
| **Light and dark themes** | Follows your system until you pick one. Your choice is remembered, applied before the first paint (no flash), synced across tabs, and switched with a 250 ms cross-fade (in browsers that support view transitions; others switch instantly) |
| **Responsive layout** | A sidebar on large screens (1024 px and up) and a compact top bar on smaller ones |
| **Accessibility** | A skip link on the landing page, labelled form fields, a modal dialog (focus moves into it, Tab and Shift+Tab stay inside it, Escape closes it and focus returns to the button that opened it), and support for reduced motion |
| **Landing page** | A pausable animated product demo, the feature grid, a how-it-works section and an FAQ |

> [!NOTE]
> Braindock stores the **link and the name** you give it, not the video or post itself. Videos and posts load from YouTube and X when you open your library.

---

## Screenshots

<table>
  <tr>
    <th width="50%">Landing page</th>
    <th width="50%">Sign in</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing.png" alt="Landing page hero: 'Your second brain for the internet.' above an animated demo of the library" /></td>
    <td><img src="docs/screenshots/signin.png" alt="Sign-in page with Clerk's form (Continue with Google, or an email address or username) beside the line 'Good ideas deserve a place to land.'" /></td>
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
  <img src="docs/screenshots/mobile-dashboard.jpg" alt="The dashboard on a phone, with the sidebar turned into a top bar" width="280" />
  <br />
  <sub>On a phone, the sidebar becomes a compact top bar.</sub>
</p>

<sub>Screenshots were taken from the production build with demo data. The saved items are public YouTube talks and X posts.</sub>

---

## Tech stack

| Layer | Technology | What it does here |
|---|---|---|
| **UI** | [React 19](https://react.dev) + [TypeScript 5.9](https://www.typescriptlang.org) | Components and pages, with strict type checking |
| **Build** | [Vite 7](https://vite.dev) | Dev server with hot reload, and the production build |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com), `clsx`, `tailwind-merge` | Design tokens in `index.css` and utility classes |
| **Routing** | [React Router 7](https://reactrouter.com) | Pages, the lazy-loaded shared page and the sign-in guard |
| **Server state** | [TanStack Query 5](https://tanstack.com/query) | Fetching, caching, background polling and refetching after changes |
| **HTTP** | [axios](https://axios-http.com) | One shared API client that adds the Clerk token and handles 401 |
| **Forms** | [react-hook-form](https://react-hook-form.com) | State of the save dialog |
| **Feedback** | [react-hot-toast](https://react-hot-toast.com), [lucide-react](https://lucide.dev) | Toast messages and icons |
| **API** | [Express 5](https://expressjs.com) on Node.js (ES modules), [zod 4](https://zod.dev) | REST endpoints under `/api/v1`, and validation of what they receive |
| **Database** | [MongoDB](https://www.mongodb.com) + [Mongoose 9](https://mongoosejs.com) | Users, saves and share links |
| **Auth** | [Clerk](https://clerk.com) (`@clerk/react`, `@clerk/express`) | Sign-up, sign-in, sessions and account management in the browser, and session-token checks in the API |
| **Tooling** | ESLint 9, Prettier 3 (with the Tailwind plugin), nodemon | Linting, formatting and restarts |

---

## Architecture

Braindock is a **monorepo** with two independent apps: a React single-page app in `frontend/` and a REST API in `backend/`. They talk over JSON. The API keeps no sessions of its own: the browser gets a short-lived token from Clerk and sends it with each request to say who you are.

```mermaid
flowchart LR
    subgraph Browser["Browser: React app (frontend/)"]
        direction TB
        Pages["Pages<br/>Landing, Sign in, Sign up,<br/>Dashboard, Shared library"]
        Query["TanStack Query<br/>cache key: content"]
        Client["axios client<br/>lib/axios.ts"]
        Session["Clerk session<br/>short-lived token"]
        Pages --> Query --> Client
        Pages --> Client
        Session -.->|Authorization header| Client
    end

    subgraph API["Express 5 API (backend/)"]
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

    Client -->|JSON over HTTP| Http
    Routes -->|Mongoose| DB
    Pages -.->|embeds load directly| YT
    Pages -.->|embeds load directly| X
    Pages -.->|sign-in and sign-up forms| Clerk
    Clerk -.->|session token| Session
    Guard -.->|username lookup<br/>for a new user| Clerk
```

| Principle | How it shows up |
|---|---|
| **Stateless API** | Clerk issues a short-lived session token (about a minute). Every protected request carries it in the `Authorization` header, and `userMiddleware` verifies it and turns it into a user id |
| **One API client** | Every call goes through the axios instance in `frontend/src/lib/axios.ts`, so the base URL, the token header and the "session expired" handling live in one place |
| **Server state in one cache** | The library is a single TanStack Query entry (`["content"]`). Saving or deleting invalidates it, and it refetches every 10 seconds |
| **Links, not copies** | The database stores links and names. The browser loads the videos and posts straight from YouTube and X |

---

## Project structure

```text
braindock/
├── backend/                        Express 5 + TypeScript REST API
│   ├── src/
│   │   ├── index.ts                App setup and every /api/v1 route
│   │   ├── middleware.ts           userMiddleware: verifies the Clerk token, finds or creates the user, sets req.userId
│   │   ├── rateLimit.ts            Per-IP limit for the public share page
│   │   ├── errorHandling.ts        Generic JSON errors and 404, safe error logging
│   │   ├── config/db.ts            MongoDB connection
│   │   ├── model/content.ts        User, Content and Link schemas (Mongoose)
│   │   ├── validation/content.ts   zod schema and limits for saving content
│   │   ├── utils.ts                random(): older share-link helper, no longer used
│   │   └── override.ts             Adds userId to Express's Request type
│   ├── .env.example                PORT, MONGO_URL, CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY, TRUST_PROXY_HOPS (optional)
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                       React 19 + Vite 7 single-page app
│   ├── public/brain-mark.svg       Logo and favicon
│   ├── src/
│   │   ├── main.tsx                Providers: TanStack Query, router, Clerk, toasts
│   │   ├── App.tsx                 Routes
│   │   ├── lib/                    axios client, Clerk theme, query keys, link parsing, X loader,
│   │   │                           page loading (pagination.ts), generation animation scripts
│   │   ├── hooks/                  useContent, useLogout and small UI hooks
│   │   ├── pages/                  Landing, Signin, Signup, Dashboard, SharedBrain
│   │   ├── components/             Card, embeds, save dialog, sidebar, account menu, skeletons,
│   │   │                           OversizedCard
│   │   │   └── landing/            Landing-page sections and the animated demo
│   │   ├── theme/                  Light and dark theme store
│   │   ├── stageshow/              Kit that renders the landing page's product demo
│   │   └── index.css               Tailwind v4 theme tokens and global styles
│   ├── index.html                  Fonts, meta tags and the no-flash theme script
│   ├── design.md                   Design references
│   ├── .env.example                VITE_API_URL, VITE_CLERK_PUBLISHABLE_KEY
│   ├── vite.config.ts
│   └── package.json
│
├── docs/screenshots/               Images used in this README
├── git_pr.md                       Step-by-step Git and pull-request guide
└── README.md
```

**Where to look**

| I want to… | Go to |
|---|---|
| Add or change an API route | `backend/src/index.ts` |
| Change who may call a route | `backend/src/middleware.ts` |
| Change what is stored | `backend/src/model/content.ts` |
| Change how the app calls the API | `frontend/src/lib/axios.ts`, `frontend/src/hooks/useContent.tsx` |
| Change how sign-in and sign-up look | `frontend/src/lib/clerkAppearance.ts` |
| Add a page | `frontend/src/pages/`, then register it in `frontend/src/App.tsx` |
| Change colours, fonts or spacing tokens | `frontend/src/index.css` |
| Support a new kind of link | `frontend/src/lib/content.ts`, plus an embed component in `frontend/src/components/` |

---

## How it works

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

### Pages and routes

| Path | Page | Who can open it | What it shows |
|---|---|---|---|
| `/` | `Landing` | Everyone | The product page. Signed-in visitors get an "Open your dock" button |
| `/signup` | `Signup` | Everyone | Create an account (Clerk's sign-up form) |
| `/signin` | `Signin` | Everyone | Sign in (Clerk's sign-in form) |
| `/dashboard` | `Dashboard` | Signed in (`RequireAuth`) | Your library: add, filter, search, delete and share |
| `/share/:shareLink` | `SharedBrain` | Everyone | Someone's library, read-only. The page is lazy-loaded |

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

Signing in again takes your email or username and your password. On a device Clerk hasn't seen before it also emails a code (Clerk calls this Client Trust). Signing in with Google skips the password. The API never sees a password: Clerk keeps the accounts, passwords and sessions, and the API only stores one row per account (the `clerkId` and a copy of the username) so that saves have something to point at.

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
    SignedIn --> SignedOut: the API answers 401, session expired
    SignedOut --> SignedOut: opening /dashboard redirects to /signin
```

Clerk keeps the session (at most 7 days by default) and the app asks it for a fresh token before every API call; the app keeps no token of its own. Signing out ends the Clerk session, goes to `/signin` and drops the query cache.

---

## API reference

| | |
|---|---|
| **Base URL** | `http://localhost:5000/api` (set the frontend's `VITE_API_URL` to this) |
| **Version prefix** | Every endpoint lives under `/api/v1` |
| **Format** | JSON request and response bodies (`Content-Type: application/json`) |
| **Auth** | `Authorization: Bearer <token>`, where the token is a Clerk session token. The web app asks Clerk for a fresh one before every request: it is valid for about a minute. Cookies are ignored |

### Endpoints

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `GET` | `/api/v1/content` | 🔒 | List your saves |
| `POST` | `/api/v1/content` | 🔒 | Add a save |
| `DELETE` | `/api/v1/content` | 🔒 | Delete a save by its link or id |
| `POST` | `/api/v1/brain/share` | 🔒 | Turn sharing on (returns the hash) or off |
| `GET` | `/api/v1/brain/:shareLink` | | Read a shared library |

🔒 Requires a Clerk session token. Without a valid one (missing, expired or wrongly signed) these endpoints answer `401 { "message": "Unauthorized" }`. The public share page is rate limited: see [Rate limits](#rate-limits). Signing up and signing in are Clerk's, not part of this API.

<details>
<summary><b>GET</b> <code>/api/v1/content</code> 🔒: list your saves</summary>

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

`nextOffset` is the `offset` for the next page, or `null` on the last page. The web app keeps asking until it gets `null`. A save made before the current size limits that is too large is returned with `"oversized": true`, any of `title`, `link` and `type` that is over its limit cut to the limit, and its `link` set to `""`. Nothing stored is changed.

An out-of-range `limit` or `offset` returns `400 { "message": "Invalid pagination parameters." }`.

</details>

<details>
<summary><b>POST</b> <code>/api/v1/content</code> 🔒: add a save</summary>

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
| `link` | The URL of the video or post. An `http://` or `https://` URL of at most 2,048 characters |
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
<summary><b>DELETE</b> <code>/api/v1/content</code> 🔒: delete a save</summary>

<br />

**Request body**

```json
{ "link": "https://www.youtube.com/watch?v=zjkBMFhNj_g" }
```

Or, for a save that has no usable link (an oversized one), send its id instead:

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
<summary><b>POST</b> <code>/api/v1/brain/share</code> 🔒: turn sharing on or off</summary>

<br />

**Request body**

```json
{ "share": true }
```

| `share` | Response `200` |
|---|---|
| `true` | `{ "hash": "GbkwWVMo7Rzx5CNoGUVq3zTKjnzDsgUcaL3ezr1EVIw" }` (43 characters from a 256-bit random value). Calling it again returns the **same** hash, so your link stays stable |
| `false` | `{ "message": "Link Removed" }`. The old link stops working, and turning sharing on again creates a new hash. Links made before this format existed keep their old 10-character hash until you do this |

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

`nextOffset` is `null` on the last page. Oversized saves are flagged and blanked the same way as in `GET /api/v1/content`. A library that belongs to an account from before the move to Clerk is not served: its link answers like an unknown hash (`411`).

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
| `401` | The Clerk session token is missing, expired or invalid |
| `404` | The save you tried to delete does not exist, or the route does not exist (`{ "message": "Not found" }`) |
| `409` | Saving: the library already holds 1,000 saves |
| `411` | Shared library: the share link does not exist |
| `429` | A rate limit was hit. See `Retry-After` and `retryAfterSeconds` |
| `500` | Unexpected server error. The body is always the generic `{ "message": "Internal Server Error" }`, never a stack trace |

A request the server cannot read at all, such as malformed JSON, gets `{ "message": "Invalid request" }`.

### Rate limits

The limit is counted in the server's memory, so it resets when the server restarts. A blocked request is not counted, so hammering a blocked endpoint does not extend the wait.

| Endpoint | Limit | Counted per |
|---|---|---|
| `GET /api/v1/brain/:shareLink` | 120 requests per minute | IP address |

Sign-in and sign-up protection belongs to Clerk: by default it locks an account for 60 minutes after 10 failed sign-in attempts, and you can change that in the Clerk Dashboard. Behind a reverse proxy, set `TRUST_PROXY_HOPS` (see [the backend variables](#3-start-the-backend)), otherwise every visitor looks like the proxy and shares one limit.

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
| `users` | `UserModel` | One row per Clerk account, created the first time that account calls the API. `clerkId` is the Clerk user id (unique and sparse). `username` is a copy of the Clerk username, shown on shared pages and refreshed when you share. Rows from before Clerk have no `clerkId` and still hold an old `username` and `password` hash: nothing reads them |
| `contents` | `ContentModel` | One document per save. `userId` must point at an existing user. `title` is at most 200 characters, `link` 2,048 and `type` 50. Indexed on `userId` and `_id` |
| `links` | `LinkModel` | At most one per user (`userId` is unique). `hash` is the public part of the share URL and has a unique index |

#### Cleaning up accounts from before Clerk

Accounts made before the move to Clerk were not migrated: they cannot sign in, their share links no longer work, and their rows stay in MongoDB until you remove them. In `mongosh`, connected to your database, look at the counts first and delete only when they look right:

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

---

## Calling the API from the frontend

Every request goes through one axios instance, and the library itself is one TanStack Query cache entry.

| UI action | Code | Request |
|---|---|---|
| Sign up, sign in | `pages/Signup.tsx` and `pages/Signin.tsx` render Clerk's `<SignUp />` and `<SignIn />` | Clerk's servers, not this API |
| Load the library (polls every 10 s) | `hooks/useContent.tsx` → `useQuery` with the key `["content"]`, which loads every page | `GET /v1/content?limit=20&offset=…` |
| Add a save | `components/CreateComponent.tsx` → `useMutation`, then invalidate `["content"]` | `POST /v1/content` |
| Delete a save | `pages/Dashboard.tsx` → `deleteContent()` (by link) or `deleteOversizedContent()` (by id), then invalidate `["content"]` | `DELETE /v1/content` |
| Share the library | `pages/Dashboard.tsx` → `shareLibrary()`, then copy the link | `POST /v1/brain/share` |
| Open a shared library | `pages/SharedBrain.tsx` → `api.get()` for each page | `GET /v1/brain/:shareLink?offset=…` |

**The client** (`frontend/src/lib/axios.ts`) sets the base URL, adds the Clerk token to every request and watches for rejected tokens (simplified):

```ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
});

// A Clerk session token lives about a minute, so ask Clerk for one on every
// request. Signed out (the public pages): no header.
api.interceptors.request.use(async (config) => {
  const token = await window.Clerk?.session?.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 on a request that carried a token means the session is over.
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config?.headers?.Authorization) {
    onUnauthorized?.(); // RequireAuth registers this: sign out, "session expired"
  }
  return Promise.reject(error);
});
```

**Reads** use `useQuery`, and **writes** use `useMutation` and then invalidate the cache (simplified from `useContent.tsx` and `CreateComponent.tsx`):

```ts
// Read: cached under ["content"], refetched every 10 seconds.
// (The real hook loops over pages until nextOffset is null; see lib/pagination.ts.)
const { data } = useQuery({
  queryKey: CONTENT_QUERY_KEY,
  queryFn: async () => {
    const res = await api.get("/v1/content");
    return withContentTypes(res.data.content); // read each source from its link
  },
  refetchInterval: 10_000,
});

// Write: send the change, then let the list refetch
const addSave = useMutation({
  mutationFn: (save: { title: string; link: string; type: "youtube" | "twitter" }) =>
    api.post("/v1/content", save),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: CONTENT_QUERY_KEY }),
});
```

**Adding a new API call**

1. Add the route in `backend/src/index.ts`. Put `userMiddleware` in front of it if it needs a signed-in user, and read the user from `req.userId`.
2. On the frontend, call it through `api` from `lib/axios.ts`. It adds the Clerk token for you, so protected routes need no extra headers.
3. For data you display, use `useQuery` with a key from `lib/queryKeys.ts`. For changes, use `useMutation` and invalidate the keys whose data changed.

---

## Getting started

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 20.19+ or 22.12+ | Required by Vite 7. npm comes with it |
| [MongoDB](https://www.mongodb.com) | Any recent version | A local MongoDB Community Server, or a free MongoDB Atlas cluster |
| [Git](https://git-scm.com) | Any | To clone the repository |

### 1. Clone

```bash
git clone https://github.com/harshjindal13/braindock.git
cd braindock
```

### 2. Create a Clerk application

Sign-in is handled by [Clerk](https://clerk.com), which has a free plan. You need an application of your own:

1. In the [Clerk Dashboard](https://dashboard.clerk.com), create an application and open its **development** instance.
2. Under **User & authentication**, turn on **Email address** (required, verified with an email code), **Password**, **Username** (required, and usable to sign in) and **Google**. Google works in development on Clerk's shared credentials; production needs your own Google OAuth client.
3. Open **API keys** and copy the two keys: the publishable key (`pk_test_…`) goes into both `.env` files below, and the secret key (`sk_test_…`) only into the backend's.

In a development instance Clerk accepts test emails that end in `+clerk_test@example.com`, with the verification code `424242`, so you can try sign-up without a real mailbox.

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
| `MONGO_URL` | ✅ | `mongodb://localhost:27017/brainly` | MongoDB connection string. For Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>` |
| `CLERK_PUBLISHABLE_KEY` | ✅ | `pk_test_…` | Identifies your Clerk application (step 2). It is not a secret |
| `CLERK_SECRET_KEY` | ✅ | `sk_test_…` | Lets the API verify Clerk's tokens and look up usernames. A secret: never commit it. The API refuses to start without it |
| `CLERK_JWT_KEY` | | `-----BEGIN PUBLIC KEY-----…` | Optional. Your instance's public key (Clerk Dashboard, **API keys**, **Show JWT public key**). With it the API checks tokens without calling Clerk, so a Clerk outage does not sign everyone out. Put it in double quotes, with `\n` for the line breaks |
| `TRUST_PROXY_HOPS` | | `1` | How many reverse proxies sit in front of the API. The rate limits use the client's IP address, so behind a proxy leave this unset and every visitor shares one limit. If nothing sits in front of the API, leave it unset: trusting `X-Forwarded-For` then lets anyone choose their own IP address |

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
| `VITE_API_URL` | | `http://localhost:5000/api` | Where the API lives. Include the `/api` prefix. Restart `npm run dev` after changing it |
| `VITE_CLERK_PUBLISHABLE_KEY` | ✅ | | Your Clerk publishable key (`pk_test_…`). Public by design. Restart `npm run dev` after changing it |

> [!IMPORTANT]
> Never commit a real `.env` file. Only the `.env.example` templates belong in Git, and the root `.gitignore` already ignores the rest.

### Scripts

| Folder | Command | What it does |
|---|---|---|
| `backend/` | `npm run dev` | Compiles TypeScript once (`tsc -b`), then runs `dist/index.js` with nodemon |
| `frontend/` | `npm run dev` | Vite dev server with hot reload on port 5173 |
| `frontend/` | `npm run build` | Type-checks (`tsc -b`) and builds into `frontend/dist` |
| `frontend/` | `npm run preview` | Serves the production build locally |
| `frontend/` | `npm run lint` | Runs ESLint |

### Troubleshooting

| Symptom | Fix |
|---|---|
| The backend prints `Error connecting to MONGODB` and exits | Check `MONGO_URL`. On Atlas, allow your IP address under **Network Access** and check the database user's password. The backend resolves MongoDB hostnames through public DNS (1.1.1.1 and 8.8.8.8, see `config/db.ts`), so a network that blocks outside DNS will also cause this |
| The dashboard says "Could not load your saved content" | Make sure the backend is running and `VITE_API_URL` ends in `/api`, then restart the frontend dev server |
| You are signed out right after signing in, or with "Your session has expired" | The API rejected Clerk's token. Check that `CLERK_SECRET_KEY` (backend) and `VITE_CLERK_PUBLISHABLE_KEY` (frontend) belong to the same Clerk application, and that your computer's clock is right |
| The backend exits at start and names a missing Clerk key | Add `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to `backend/.env` (step 2) |
| The page stays blank and the console says `VITE_CLERK_PUBLISHABLE_KEY is missing` | Add the publishable key to `frontend/.env` (step 2), then restart `npm run dev` |
| Backend changes do not show up | `npm run dev` compiles only once. Run `npx tsc -b --watch` in another terminal so nodemon restarts on every change |
| A port is already in use | Stop the other process, or change `PORT` (and update `VITE_API_URL` to match) |
| The shared page says "Too many requests. Try again later." | The per-IP limit (120 requests a minute) was hit. Wait a minute, or restart the backend while developing. Behind a proxy, check `TRUST_PROXY_HOPS` |
| Sign-in says the account is locked | Clerk locks an account for 60 minutes after 10 failed sign-in attempts. Wait it out, or unlock the user under **Users** in the Clerk Dashboard |

---

## Development workflow

Run the two apps side by side while you work:

| Terminal | Folder | Command |
|---|---|---|
| 1 | `backend/` | `npm run dev` |
| 2 (optional) | `backend/` | `npx tsc -b --watch`, so backend edits reach nodemon |
| 3 | `frontend/` | `npm run dev` |

Changes reach `main` through a branch and a pull request:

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
| Branch names | `feat/`, `fix/`, `chore/`, `docs/`, `refactor/` plus a short description | `feat/share-link-copy` |
| Commit messages | `type(scope): summary`, where the scope is `fe` or `be` | `feat(fe): add landing page and shared library view` |
| Pull requests | One topic each, into `main`, self-reviewed in **Files changed** before merging | |

New to branches and pull requests? [**git_pr.md**](git_pr.md) walks through the whole flow step by step, with diagrams, checklists and fixes for common errors.

---

## Design notes

| Topic | Details |
|---|---|
| **Brand** | A navy `#12395f` tile with a sky `#bae6fd` brain, the same in both themes. It is also the favicon |
| **Type** | Instrument Serif for display headings, Newsreader for editorial headlines, DM Sans for the app's text and Public Sans for the landing page, all loaded from Google Fonts |
| **Tokens** | Colours, fonts and surfaces are Tailwind v4 `@theme` tokens in `frontend/src/index.css`, with light and dark values |
| **Motion** | Quick and purposeful. The save dialog draws itself in dots only the first time it opens per page load (about 0.8 s), the theme switch is a 250 ms cross-fade, and reduced-motion settings get calmer versions |
| **References** | `frontend/design.md` collects the visual references behind the landing page |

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

<sub><a href="#braindock">Back to top</a></sub>

</div>
