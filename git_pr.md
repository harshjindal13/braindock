# Git and Pull Request Guide

> **From "I edited a file" to "it is merged on GitHub".** The complete, step-by-step reference for the **braindock** repository, written for someone raising their first pull requests (PRs).

| Quick facts | |
|---|---|
| **Repository** | [`harshjindal13/braindock`](https://github.com/harshjindal13/braindock) |
| **Layout** | One repository (a *monorepo*) holding `backend/` and `frontend/` |
| **Default branch** | `main`. You never commit to it directly |
| **Workflow** | feature branch → commits → push → pull request → merge → clean up |
| **Last updated** | 2026-12-20 |

> [!TIP]
> **Diagrams not showing in VS Code?** They are written in Mermaid. GitHub renders them automatically. In VS Code, install the extension **Markdown Preview Mermaid Support** (`bierner.markdown-mermaid`) and open the preview with `Ctrl+Shift+V`.

> [!NOTE]
> **Which terminal?** Every command works in Git Bash, PowerShell and the VS Code terminal. In Windows PowerShell 5.1, do not chain commands with `&&`. Run them on separate lines (this guide always does).

**Legend used in the tables:** ✅ recommended · ❌ avoid · ⚠️ can destroy work, read first

---

## Contents

| # | Section | You need it when… |
|---|---|---|
| 1 | [The whole flow on one page](#1-the-whole-flow-on-one-page) | you want the short version |
| 2 | [The mental model](#2-the-mental-model) | Git feels like magic |
| 3 | [Your repository at a glance](#3-your-repository-at-a-glance) | you want to know what lives where |
| 4 | [One-time setup checklist](#4-one-time-setup-checklist) | you are on a new machine |
| 5 | [The workflow, step by step](#5-the-workflow-step-by-step) | you are about to ship a change |
| 6 | [The life of a pull request](#6-the-life-of-a-pull-request) | you wonder what the PR states mean |
| 7 | [Choosing a merge strategy](#7-choosing-a-merge-strategy) | you are staring at the Merge button |
| 8 | [While your PR is open](#8-while-your-pr-is-open) | you need to change something after pushing |
| 9 | [Resolving merge conflicts](#9-resolving-merge-conflicts) | GitHub says "This branch has conflicts" |
| 10 | [Undo and rescue](#10-undo-and-rescue) | you made a mistake |
| 11 | [Troubleshooting](#11-troubleshooting) | you hit an error message |
| 12 | [Rules of the road](#12-rules-of-the-road) | you want the house rules |
| 13 | [Case study: your first PR](#13-case-study-your-first-pr) | you want to see a real example |
| 14 | [Level up (optional)](#14-level-up-optional) | you want safety nets and automation |
| 15 | [Cheat sheets and checklists](#15-cheat-sheets-and-checklists) | you need a quick reference |
| A, B | [Glossary](#appendix-a-glossary), [Terminal vs VS Code](#appendix-b-terminal-vs-vs-code) | you want definitions or the mouse-driven route |

---

## 1. The whole flow on one page

```mermaid
flowchart LR
    A["1 Sync main"]:::local --> B["2 Create branch"]:::local --> C["3 Code and test"]:::local --> D["4 Stage and commit"]:::local --> E["5 Push"]:::local --> F["6 Open PR"]:::web --> G["7 Review diff"]:::web --> H["8 Merge"]:::web --> I["9 Clean up"]:::local
    I -.->|next feature| A
    classDef local fill:#0969da,stroke:#0550ae,color:#ffffff
    classDef web fill:#1a7f37,stroke:#116329,color:#ffffff
```

**Blue = you are in the terminal or editor. Green = you are on github.com.** Steps 3 and 4 repeat as often as you like before you push.

```bash
# 1-2  Start clean, on your own branch
git switch main
git pull
git switch -c feat/my-change

# 3-4  Work, then save your work as commits
git status
git add frontend/src/pages/Landing.tsx
git commit -m "feat(fe): add landing hero"

# 5  Publish the branch to GitHub
git push -u origin feat/my-change

# 6-8  On github.com: "Compare & pull request" → read "Files changed" → "Merge pull request"

# 9  Tidy up
git switch main
git pull
git branch -d feat/my-change
```

---

## 2. The mental model

Git keeps your work in **four places**. Almost every Git command simply moves changes from one place to the next.

```text
 working folder ──git add──► staging area ──git commit──► local repo ──git push──► GitHub branch ──PR + merge──► main (on GitHub)
                                                               ▲                                                  │
                                                               └──────────────────── git pull ────────────────────┘
```

| # | Place | What is in it | How changes get there |
|---|---|---|---|
| 1 | **Working folder** | The real files you edit in VS Code | You type |
| 2 | **Staging area** (also called the *index*) | The exact changes you selected for the next commit | `git add` |
| 3 | **Local repository** (the hidden `.git/` folder) | Permanent snapshots called *commits* | `git commit` |
| 4 | **Remote** (`origin`, which is GitHub) | The shared copy everybody sees | `git push` sends, `git fetch` and `git pull` receive |

Four words that carry the whole workflow:

| Word | Plain meaning | Analogy |
|---|---|---|
| **Commit** | A saved snapshot of the whole project plus a message | A save point in a video game |
| **Branch** | A movable label on a commit. It lets you work without touching `main` | A parallel draft of a document |
| **Pull request** | A GitHub page that says "please merge branch A into branch B", with the diff, a discussion and checks | A review-and-approve form |
| **Merge** | Combining the commits of one branch into another | Accepting the draft into the final document |

**Why bother with a PR when you work alone?**

- **A checkpoint.** The *Files changed* tab shows everything you are about to ship, which catches leaked secrets and leftover debug code.
- **A safety net.** `main` always contains finished, working code. Half-done work lives on a branch.
- **A readable history.** Every PR is a labelled chapter you can find, understand and revert later.
- **Ready for growth.** Automated checks (CI) and teammates plug into PRs without changing how you work.

---

## 3. Your repository at a glance

| Item | Value |
|---|---|
| **GitHub repo** | `harshjindal13/braindock` (currently **Public**) |
| **Remote `origin`** | `https://github.com/harshjindal13/braindock.git`. This is where you push |
| **Remote `source`** | `https://github.com/harshjindal13/brainly-be`. The old backend repo that was imported into `backend/`. ❌ **Never push here** |
| **Default branch** | `main` |
| **Backend** | `backend/`: Express + TypeScript API (`npm run dev` compiles with `tsc -b`, then runs with nodemon) |
| **Frontend** | `frontend/`: React + Vite + TypeScript (`npm run dev`, `npm run build`, `npm run lint`) |

Check your remotes at any time with `git remote -v`. You should see:

```text
origin  https://github.com/harshjindal13/braindock.git (fetch)
origin  https://github.com/harshjindal13/braindock.git (push)
source  https://github.com/harshjindal13/brainly-be (fetch)
source  https://github.com/harshjindal13/brainly-be (push)
```

```text
Combined-Project/
├── backend/               Express + TypeScript API
│   ├── src/
│   ├── .env.example       ← template, committed
│   └── .env               ← real secrets, NEVER committed
├── frontend/              React + Vite app
│   ├── src/
│   ├── .env.example       ← template, committed
│   └── .env               ← real values, NEVER committed
├── .gitignore             repo-wide ignore rules
├── skills-lock.json       pins the versions of the AI skills you use
└── git_pr.md              this guide
```

**What Git tracks and what it ignores**

| Path | In Git? | Why |
|---|---|---|
| `backend/src/**`, `frontend/src/**` | ✅ | Your code |
| `backend/.env.example`, `frontend/.env.example` | ✅ | Safe templates showing which variables exist |
| `skills-lock.json` | ✅ | Lets you restore the same skills later |
| `.env`, `*.env`, `atlas-credentials.env` | ❌ | Secrets |
| `node_modules/`, `dist/` | ❌ | Generated, can be rebuilt |
| `.agents/`, `.devin/`, `.claude/skills/`, `.claude/settings.local.json` | ❌ | Reinstallable tooling and personal settings |
| `frontend/hero-show-design-ispo/`, `frontend/guide.md` | ❌ | Local reference material |

---

## 4. One-time setup checklist

You only do this once per machine. Everything below is already working on your computer, so use it as a diagnostic list if something ever breaks.

| Check | Command | Expected result |
|---|---|---|
| Git is installed | `git --version` | `git version 2.x` |
| Your name is set | `git config user.name` | Your name |
| Your email is set | `git config user.email` | The email linked to your GitHub account |
| The remote is right | `git remote -v` | `origin` points to `braindock.git` |
| You are on the default branch | `git branch --show-current` | `main` |
| Secrets are ignored | `git status` | No `.env` file listed |
| You can push | `git push` (on a branch) | The first push opens a browser to sign in to GitHub |

**Set your identity** (once, for every repository on this computer):

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

> [!TIP]
> To keep your real email out of public commits, use GitHub's private address. Find it under **GitHub → Settings → Emails → "Keep my email addresses private"**. It looks like `12345+username@users.noreply.github.com`.

**Two things worth knowing about your machine**

| Setting on your PC | What it means |
|---|---|
| `core.autocrlf=true` | Git converts line endings between Windows (CRLF) and Git (LF). It is why you see `warning: LF will be replaced by CRLF`. The warning is harmless |
| `init.defaultBranch=master` | **New** repositories you create with `git init` will start on `master`. This repo uses `main`. For future projects run `git config --global init.defaultBranch main` |

---

## 5. The workflow, step by step

### Steps at a glance

| Step | Where | What you do | Result |
|---|---|---|---|
| 0 | Terminal | `git status` | You know where you are |
| 1 | Terminal | `git switch main`, then `git pull` | Your `main` is up to date |
| 2 | Terminal | `git switch -c feat/name` | You have your own branch |
| 3 | Editor | Write code, run it, test it | A working change |
| 4 | Terminal | `git add <files>` | Changes are staged |
| 5 | Terminal | `git commit -m "..."` | A saved snapshot |
| 6 | Terminal | `git push -u origin feat/name` | The branch exists on GitHub |
| 7 | GitHub | **Compare & pull request** | A PR exists |
| 8 | GitHub | Read **Files changed** | You have self-reviewed |
| 9 | GitHub | **Merge pull request** | The change is in `main` |
| 10 | Terminal | `git switch main`, `git pull`, delete the branch | Everything is tidy |

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant Local as Local repo (your PC)
    participant GH as GitHub (origin)

    You->>Local: git switch main, then git pull
    Local->>GH: fetch the newest main
    GH-->>Local: new commits, if any
    You->>Local: git switch -c feat/my-change
    loop Until the feature is done
        You->>Local: edit and test
        You->>Local: git add, then git commit
    end
    You->>GH: git push -u origin feat/my-change
    GH-->>You: link to create a pull request
    You->>GH: open the PR (base main, compare feat/my-change)
    You->>GH: read Files changed and review
    You->>GH: click Merge pull request
    Note over GH: main now contains your commits
    You->>Local: git switch main, then git pull
    You->>Local: git branch -d feat/my-change
```

---

### Step 0. Look around (always safe)

Run this whenever you are unsure. None of these commands change anything.

```bash
git status                  # which branch am I on? what has changed?
git branch --show-current   # just the branch name
git log --oneline -5        # the last five commits
git remote -v               # where does "origin" point?
```

How to read `git status`:

```text
On branch feat/my-change
Changes to be committed:                  ← STAGED: will go into the next commit
        modified:   frontend/src/App.tsx

Changes not staged for commit:            ← MODIFIED but not staged yet
        modified:   backend/src/index.ts

Untracked files:                          ← NEW files Git has never seen
        frontend/src/pages/Landing.tsx
```

### Step 1. Start from the latest `main`

```bash
git switch main
git pull
```

Starting from an up-to-date `main` keeps your PR small and avoids conflicts later.

| Command | Downloads new commits | Changes your files |
|---|---|---|
| `git fetch` | ✅ | ❌ (look-only, always safe) |
| `git pull` | ✅ | ✅ (it is `git fetch` plus a merge into the current branch) |

> [!NOTE]
> If `git switch main` says *"Your local changes would be overwritten"*, you have unfinished edits. Commit them, or park them with `git stash` (see [Section 10](#10-undo-and-rescue)).

### Step 2. Create a branch

```bash
git switch -c feat/dashboard-search      # -c means "create"
```

**Naming convention**

| Prefix | Use it for | Example |
|---|---|---|
| `feat/` | A new feature | `feat/share-link-copy` |
| `fix/` | A bug fix | `fix/signin-redirect-loop` |
| `chore/` | Tooling, config, cleanup (no behaviour change) | `chore/rename-frontend` (your first PR) |
| `docs/` | Documentation only | `docs/git-pr-guide` |
| `refactor/` | Restructuring code without changing behaviour | `refactor/auth-hooks` |
| `test/` | Adding or fixing tests | `test/auth-schema` |

Rules: lowercase, hyphens instead of spaces, short but descriptive, one topic per branch.

**Already started coding and forgot to branch? No problem.** Uncommitted edits travel with you:

```mermaid
flowchart TD
    S["I have edited files"] --> Q{"Which branch am I on?<br/>git branch --show-current"}
    Q -->|main| A["git switch -c feat/my-change<br/>your edits come with you"]
    Q -->|a feature branch| R{"Is this the right branch<br/>for this change?"}
    R -->|yes| C["Carry on: stage and commit"]
    R -->|no| D["Stash, branch from main, pop<br/>see Section 10"]
    A --> C
    D --> C
```

### Step 3. Make changes and test them

Run the checks for the folder you touched **before** you commit:

| Folder | Command | What it does |
|---|---|---|
| `frontend/` | `npm run dev` | Starts the Vite dev server so you can try the app |
| `frontend/` | `npm run build` | Type-checks (`tsc -b`) and builds. **Must pass before you push** |
| `frontend/` | `npm run lint` | Runs ESLint |
| `backend/` | `npm run dev` | Compiles with `tsc -b`, then runs the API with nodemon |

Run these from inside the folder (`cd frontend` or `cd backend`).

### Step 4. Stage the changes you want to commit

```bash
git status                                   # what changed?
git diff                                     # show unstaged changes line by line
git add frontend/src/pages/Landing.tsx       # stage one file
git add frontend/src/components/landing      # stage a whole folder
git add -p                                   # stage piece by piece (interactive)
git diff --staged                            # review exactly what the commit will contain
```

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Untracked: create a new file
    [*] --> Modified: edit a tracked file
    Untracked --> Staged: git add
    Modified --> Staged: git add
    Staged --> Modified: git restore --staged
    Staged --> Committed: git commit
    Committed --> Modified: edit again
    Committed --> Pushed: git push
    Pushed --> [*]
```

> [!WARNING]
> Prefer naming files over `git add .` or `git add -A`. They stage everything, including things you did not mean to include. If you do use them, run `git status` first and `git diff --staged` after.

### Step 5. Commit

```bash
git commit -m "feat(fe): add landing hero section"
```

A commit is a snapshot **plus a message** that explains it. This repo uses the *Conventional Commits* style:

```text
feat(fe): add landing page and shared library view
 │   │    └── summary: imperative mood, lowercase, no full stop, 72 characters or fewer
 │   └─────── scope: fe or be (leave it out when a commit touches both)
 └─────────── type: what kind of change this is
```

| Type | Meaning | Example |
|---|---|---|
| `feat` | New behaviour users can see | `feat(fe): add theme toggle` |
| `fix` | A bug fix | `fix(be): return 401 when the token is expired` |
| `chore` | Housekeeping, tooling, config | `chore: add gitignore, env examples and skills lockfile` |
| `refactor` | Restructure code, same behaviour | `refactor(fe): extract useLogout hook` |
| `docs` | Documentation only | `docs: add git and PR guide` |
| `style` | Formatting only | `style(fe): format with prettier` |
| `test` | Tests only | `test(be): cover signup validation` |
| `perf` | Performance improvement | `perf(fe): lazy-load the landing demo` |

**Good habits**

| ❌ Avoid | ✅ Prefer |
|---|---|
| `update` | `fix(fe): redirect to /signin when the token expires` |
| `changes` | `feat(be): add the content delete endpoint` |
| `final version 2` | `refactor(fe): split Dashboard into smaller components` |
| One giant commit with everything | One commit per logical change (your first PR had six) |
| A commit that mixes a rename with edits | A pure rename commit, then the edits |

Need a longer explanation? Use a body: `git commit -m "feat(fe): add landing page" -m "Adds hero, steps, FAQ and a library demo."`

### Step 6. Push the branch to GitHub

The **first** push of a new branch:

```bash
git push -u origin feat/dashboard-search
```

| Part | Meaning |
|---|---|
| `git push` | Send my commits to a remote |
| `-u` | Remember this pairing, so later you can type just `git push` and `git pull` |
| `origin` | The nickname for the GitHub URL (see `git remote -v`) |
| `feat/dashboard-search` | The branch to send |

Later pushes on the same branch are simply:

```bash
git push
```

What a successful first push looks like. Note the link GitHub prints for you:

```text
remote: Create a pull request for 'feat/dashboard-search' on GitHub by visiting:
remote:      https://github.com/harshjindal13/braindock/pull/new/feat/dashboard-search
To https://github.com/harshjindal13/braindock.git
 * [new branch]      feat/dashboard-search -> feat/dashboard-search
branch 'feat/dashboard-search' set up to track 'origin/feat/dashboard-search'.
```

### Step 7. Open the pull request

| Way | How | Best for |
|---|---|---|
| **A. The banner** | Open the repo on GitHub. A yellow banner says *"feat/dashboard-search had recent pushes"*. Click **Compare & pull request** | The easiest, right after a push |
| **B. The link** | Click the `pull/new/...` link printed by `git push` | Staying in the terminal flow |
| **C. The tab** | **Pull requests → New pull request**, then choose the branches | Branches pushed earlier |
| **D. GitHub CLI** | `gh pr create` | Not installed on this PC. Install later with `winget install GitHub.cli` if you want it |

The page that opens. **The direction matters: the arrow points from your branch into `main`.**

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ Open a pull request                                                      │
│                                                                          │
│ ┌────────────────────┐          ┌──────────────────────────────┐         │
│ │ base: main  v      │  <-----  │ compare: feat/my-change  v   │         │
│ └────────────────────┘          └──────────────────────────────┘         │
│ (ok) Able to merge. These branches can be automatically merged.          │
│                                                                          │
│ Title                                                                    │
│ ┌────────────────────────────────────────────────────────────────────┐   │
│ │ feat(fe): add landing hero section                                 │   │
│ └────────────────────────────────────────────────────────────────────┘   │
│ Description                                                              │
│ ┌────────────────────────────────────────────────────────────────────┐   │
│ │ What / Why / How to test ...  (Markdown allowed)                   │   │
│ └────────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│ [ Create pull request  v ]    v = menu with 'Create draft pull request'  │
└──────────────────────────────────────────────────────────────────────────┘
```

| Field | What to put |
|---|---|
| **base** | The branch that **receives** the change. Almost always `main` |
| **compare** | **Your** branch |
| **Title** | Same style as a commit: `feat(fe): add landing hero section` |
| **Description** | What changed, why, how to test it (template below) |
| **Assignees** | Assign yourself |
| **Labels** | Optional (`bug`, `enhancement`, `documentation`) |
| **Linked issue** | Write `Closes #12` in the description to auto-close issue 12 on merge |
| **Draft** | Use the arrow next to the green button to **Create draft pull request** when the work is not finished |

> [!TIP]
> *"There isn't anything to compare"* means the two branches are identical or you picked the wrong pair. Check that you pushed your commits and that base and compare are not swapped.

**A description template you can paste into every PR:**

```markdown
## What
<!-- One or two sentences: what does this PR do? -->

## Why
<!-- The problem or the goal. -->

## Changes
- `frontend/...`: ...
- `backend/...`: ...

## How to test
1. `cd frontend` then `npm run build`
2. ...

## Screenshots
<!-- For UI changes: before and after. -->

## Checklist
- [ ] `npm run build` passes in `frontend/`
- [ ] The backend still starts with `npm run dev` (if I touched it)
- [ ] No secrets or `.env` values in the diff
- [ ] Only related changes are included
```

### Step 8. Review your own PR

Yes, even when you are the only developer. Open the **Files changed** tab and read every line like a stranger would.

| Look for | Why |
|---|---|
| API keys, passwords, Mongo URLs, JWT secrets, anything from a `.env` | The repo is **public**. Anything pushed must be treated as leaked |
| `console.log` leftovers and commented-out code | Noise |
| Files you did not mean to change (lockfile churn, formatting-only edits) | Keeps the PR focused |
| Large or binary files (videos, zips, big images) | Repository bloat that never goes away |
| Personal paths such as `C:\Users\...` | Private information |

Useful buttons: hover a line and click **+** to leave yourself a comment, tick **Viewed** on each file as you go, and open the **Commits** tab to see the story in order.

> [!NOTE]
> GitHub does not let you *approve* your own PR. For a solo project, review, then merge.

Found a problem? Fix it locally, commit, and `git push`. **The PR updates itself.**

### Step 9. Merge

Click the green **Merge pull request** button, then **Confirm merge**. The PR turns purple and GitHub offers a **Delete branch** button. Click it, since the branch has done its job. Which merge option to choose is covered in [Section 7](#7-choosing-a-merge-strategy).

### Step 10. Clean up your computer

```bash
git switch main
git pull                          # download the merged result
git branch -d feat/dashboard-search
git fetch --prune                 # forget remote branches that were deleted on GitHub
```

| Command | Effect |
|---|---|
| `git branch -d <name>` | Deletes the local branch **only if it is fully merged** (the safe version) |
| `git branch -D <name>` | ⚠️ Deletes it no matter what. Use only when you are sure |
| `git push origin --delete <name>` | Deletes the branch on GitHub (the button does the same) |

Your next feature starts again at Step 1.

---

## 6. The life of a pull request

```mermaid
stateDiagram-v2
    [*] --> Draft: Create draft PR
    [*] --> Open: Create pull request
    Draft --> Open: Ready for review
    Open --> ChangesRequested: reviewer asks for changes
    ChangesRequested --> Open: you push fixes
    Open --> Approved: review approved
    Approved --> Merged: Merge pull request
    Open --> Merged: Merge pull request (solo, no review)
    Open --> Closed: Close without merging
    Draft --> Closed: Close without merging
    Closed --> Open: Reopen
    Merged --> [*]
    Closed --> [*]
```

| State | Badge colour | Meaning | What you do |
|---|---|---|---|
| **Draft** | Grey | Work in progress, not ready | Keep pushing, then **Ready for review** |
| **Open** | Green | Ready to be reviewed and merged | Self-review, then merge |
| **Merged** | Purple | The commits are now in `main` | Clean up |
| **Closed** | Red | Abandoned without merging | Reopen it, or delete the branch |

---

## 7. Choosing a merge strategy

The green button has a small arrow with three options. They differ in **what the history of `main` looks like afterwards**.

| Strategy | What GitHub does | History afterwards | Choose it when |
|---|---|---|---|
| **Create a merge commit** | Adds all your commits and one extra "Merge pull request #n" commit | Every commit is kept, with a visible merge point | Your commits are clean and meaningful (what you did in PR #1) |
| **Squash and merge** | Squashes all commits into **one** new commit | One commit per PR. Your individual commits disappear from `main` | The branch is full of messy "wip" or "fix typo" commits |
| **Rebase and merge** | Replays your commits on top of `main`, one by one | A straight line with no merge commit. The commits get new hashes | You want a perfectly linear history |

**Merge commit**

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch "feat/x"
    checkout "feat/x"
    commit id: "c1"
    commit id: "c2"
    checkout main
    merge "feat/x" id: "Merge PR"
```

**Squash and merge**

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch "feat/x"
    checkout "feat/x"
    commit id: "c1"
    commit id: "c2"
    checkout main
    commit id: "c1 + c2 as one"
```

**Rebase and merge**

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "c1 copy"
    commit id: "c2 copy"
```

**Recommendation for braindock:** use **Create a merge commit** when you wrote tidy topic commits, and **Squash and merge** when a branch got messy. Pick one habit and stick to it.

> [!NOTE]
> After a **squash** or **rebase** merge, `git branch -d` may complain *"not fully merged"*, because `main` holds new copies of your commits. If the PR shows **Merged** on GitHub, `git branch -D <name>` is safe.

---

## 8. While your PR is open

| Situation | What to do |
|---|---|
| You spot a bug or typo in your own PR | Edit, commit, `git push`. The PR updates itself |
| A reviewer asks for changes | Same: commit and push, then reply to the comment |
| You want to start a **different** feature | `git switch main`, `git pull`, `git switch -c feat/other`. Do **not** pile unrelated work onto the open branch |
| GitHub says *"This branch is out-of-date with the base branch"* | Click **Update branch** on the PR page, or locally: `git fetch origin`, `git merge origin/main`, `git push` |
| GitHub says *"This branch has conflicts"* | See [Section 9](#9-resolving-merge-conflicts) |
| You want a different title or description | Click **Edit** next to the title on GitHub |
| You opened the PR too early | Use **Convert to draft** (right sidebar), finish, then **Ready for review** |
| You want to abandon it | **Close pull request**. Nothing is lost, and you can reopen it |

---

## 9. Resolving merge conflicts

A **conflict** means two branches changed the **same lines** and Git cannot decide which version to keep. It is normal, not an error.

```mermaid
flowchart TD
    A["PR says: This branch has conflicts"] --> B["git fetch origin"]
    B --> C["git switch your-branch"]
    C --> D["git merge origin/main"]
    D --> E{"Conflict reported?"}
    E -->|no| H["git push"]
    E -->|yes| F["Open the files listed as both modified"]
    F --> G["Keep the right lines and delete the markers"]
    G --> G2["git add the-file"]
    G2 --> G3["git commit to finish the merge"]
    G3 --> H
    H --> I["The conflict banner on the PR disappears"]
```

Inside a conflicted file Git leaves markers:

```text
<<<<<<< HEAD
const API = "http://localhost:5000/api";
=======
const API = import.meta.env.VITE_API_URL;
>>>>>>> origin/main
```

| Part | Meaning |
|---|---|
| Between `<<<<<<< HEAD` and `=======` | **Your** version (the branch you are on) |
| Between `=======` and `>>>>>>> origin/main` | The **incoming** version from `main` |
| What you do | Keep one side, or combine them, then **delete all three marker lines** |

In VS Code, small buttons appear above each block: **Accept Current Change**, **Accept Incoming Change**, **Accept Both Changes** and **Compare Changes**. After resolving every file, run `git add <file>` for each one and `git commit` to finish.

> [!TIP]
> Stuck in the middle? `git merge --abort` puts everything back exactly as it was before you started the merge.

---

## 10. Undo and rescue

Almost everything in Git can be undone as long as it was **committed**. The dangerous commands are the ones that throw away **uncommitted** work.

| Situation | Command | Risk |
|---|---|---|
| I staged the wrong file | `git restore --staged <file>` | ✅ Safe |
| I want to throw away my edits to a file | `git restore <file>` | ⚠️ **Edits are gone for good** |
| My last commit message has a typo (**not pushed yet**) | `git commit --amend -m "new message"` | ✅ Fine before pushing |
| I forgot a file in the last commit (**not pushed yet**) | `git add <file>`, then `git commit --amend --no-edit` | ✅ Fine before pushing |
| Undo the last commit but keep the changes staged | `git reset --soft HEAD~1` | ✅ Safe |
| Undo the last commit but keep the changes unstaged | `git reset HEAD~1` | ✅ Safe |
| Undo a commit that is **already pushed or merged** | `git revert <hash>` | ✅ Safe: it adds a new commit that reverses the old one |
| Undo a whole merged PR | **Revert** button on the merged PR page, or `git revert -m 1 <merge-hash>` | ✅ Safe |
| Park unfinished work to switch branches | `git stash` (add `-u` to include new files), later `git stash pop` | ✅ Safe |
| I deleted a branch by mistake | `git reflog`, find the commit, then `git switch -c <name> <hash>` | ✅ Safe |
| Show everything Git has done recently | `git reflog` | ✅ Read-only |

**I committed on `main` by mistake (and have not pushed):**

```bash
git switch -c feat/my-change      # new branch keeps your commits: nothing is lost
git switch main
git reset --hard origin/main      # ⚠️ puts local main back to GitHub's main
```

> [!WARNING]
> `git reset --hard` also deletes uncommitted edits. Commit or `git stash` them first.

**I pushed a secret (password, API key, Mongo URL):**

1. **Rotate it immediately** (generate a new key or password and revoke the old one). The repo is public, so assume the old one is already compromised.
2. Remove it from the code and load it from `.env` instead.
3. Deleting the file in a new commit **does not** remove it from history. Scrubbing history needs `git filter-repo` or BFG plus a force-push, and rotating comes first regardless.

**The five commands that can destroy work. Run `git status` right before each one:**

| Command | What it can destroy |
|---|---|
| `git restore <file>` | Uncommitted edits to that file |
| `git reset --hard` | All uncommitted edits |
| `git clean -fd` | Untracked files and folders |
| `git branch -D <name>` | A branch that was never merged |
| `git push --force` | Other people's commits on the remote. **Never** use it on `main` |

---

## 11. Troubleshooting

| Message or symptom | What it means | Fix |
|---|---|---|
| `! [rejected] ... (fetch first)` or `Updates were rejected because the remote contains work that you do not have locally` | GitHub has commits you do not | `git pull`, resolve conflicts if any, then `git push` again. Never reach for `--force` |
| `fatal: The current branch X has no upstream branch` | First push of a new branch | Run the command Git prints: `git push -u origin X` |
| `Your local changes to the following files would be overwritten by checkout` | Unsaved edits collide with the branch you are switching to | Commit them, or `git stash`, then retry |
| `Authentication failed`, `Permission denied` or a 403 error | Stale or missing GitHub login | Push again to trigger the browser sign-in. If it keeps failing, open **Windows Credential Manager → Windows Credentials**, delete `git:https://github.com`, and retry |
| `warning: LF will be replaced by CRLF` | Windows line-ending conversion (`core.autocrlf=true`) | Harmless, ignore it |
| `remote: This repository moved. Please use the new location` | The repo was renamed (`brainly-fe-f` became `braindock`) | `git remote set-url origin https://github.com/harshjindal13/braindock.git` (already done) |
| `error: The branch 'x' is not fully merged` | The safe delete found commits that are not in your current branch | If the PR shows **Merged** on GitHub (typical after a squash merge), use `git branch -D x` |
| `fatal: not a git repository` | You are in the wrong folder | `cd` to the project root (the folder containing `.git`) |
| `HEAD detached at <hash>` | You checked out a commit, not a branch | `git switch main`, or `git switch -c new-branch` to keep any work |
| `CONFLICT (content): Merge conflict in <file>` | Two branches edited the same lines | [Section 9](#9-resolving-merge-conflicts) |
| `There isn't anything to compare` (on GitHub) | No difference between base and compare, or they are swapped | Check you pushed, and that base is `main` and compare is your branch |
| `Everything up-to-date` | Nothing new to push | Fine, no action needed |
| `nothing to commit, working tree clean` | No changes since the last commit | Fine, no action needed |
| `error: pathspec 'x' did not match any file(s)` | A typo in a path or branch name | Check the spelling with `git status` or `git branch` |
| `fatal: refusing to merge unrelated histories` | The two sides share no common ancestor (this is how separate repos look when combined) | Do not guess. Only add `--allow-unrelated-histories` when you are deliberately combining two repositories |

---

## 12. Rules of the road

| ✅ Do | ❌ Don't |
|---|---|
| Start every task from a fresh `main` and a new branch | Commit directly to `main` |
| Keep each PR about **one** topic | Mix a refactor, a feature and formatting in one PR |
| Run `npm run build` in `frontend/` before pushing | Push code that does not compile |
| Read **Files changed** before you merge | Merge blind |
| Keep `.env` local and update `.env.example` when you add a variable | Commit `.env`, `atlas-credentials.env`, tokens or passwords |
| Write meaningful commit messages | `update`, `fix`, `asdf` |
| Delete branches once they are merged | Let dozens of stale branches pile up |
| Use `git revert` to undo shared history | Use `git push --force` on `main` |
| Push only to `origin` | Push to the `source` remote |

**A healthy rhythm**

| Action | How often |
|---|---|
| **Commit** | Each time one logical thing works. Several times an hour while coding is normal |
| **Push** | At the end of every work session. It is also your backup |
| **Open a PR** | When the change is coherent, even if it is small |
| **Merge** | Soon after your self-review. Avoid branches that live more than a few days |
| **Pull `main`** | Before you start every new branch |

A good PR is one you could read and understand in about ten minutes.

---

## 13. Case study: your first PR

PR #1 turned the project from the old `brainly-fe/` layout into the current one. It is a model of the workflow in this guide.

| # | Commit | What it did and why |
|---|---|---|
| 1 | `84f6e9d` `chore: rename brainly-fe to frontend` | A **pure rename** with zero content changes, so Git follows the history through the move |
| 2 | `91dbd19` `chore: add gitignore, env examples and skills lockfile` | The safety net first: ignore secrets, commit the templates |
| 3 | `cec24a7` `feat(be): update db config and server entry` | Backend changes isolated from frontend ones |
| 4 | `5a0da2d` `feat(fe): add theme, stageshow kit and generation styles` | The design-system foundation |
| 5 | `943ac5c` `feat(fe): add landing page and shared library view` | The landing page |
| 6 | `b111715` `feat(fe): auth flow, dashboard and component updates` | Everything else in the app |
| ↳ | `5465262` `Merge pull request #1 from harshjindal13/chore/rename-frontend` | The merge commit GitHub created |

```mermaid
gitGraph
    commit id: "9776ed0 backend subtree"
    branch "chore/rename-frontend"
    checkout "chore/rename-frontend"
    commit id: "84f6e9d rename"
    commit id: "91dbd19 gitignore"
    commit id: "cec24a7 backend"
    commit id: "5a0da2d theme"
    commit id: "943ac5c landing"
    commit id: "b111715 app"
    checkout main
    merge "chore/rename-frontend" id: "5465262 PR 1"
```

**The commands behind it**

```bash
git switch -c chore/rename-frontend       # new branch
# ... renamed the folder, wrote .gitignore, committed in topics (git add, git commit) ...
git fetch origin                          # check main had not moved
git push -u origin chore/rename-frontend  # publish
# github.com: Compare & pull request → Files changed → Merge pull request
git switch main
git pull                                  # fast-forwarded to the merge commit
git branch -d chore/rename-frontend
git remote set-url origin https://github.com/harshjindal13/braindock.git
```

**Lessons worth repeating**

| Lesson | Why it mattered |
|---|---|
| Commit the rename **alone** | Git shows `{brainly-fe => frontend}` and keeps file history |
| Write `.gitignore` before adding more files | `.env` and `atlas-credentials.env` never reached GitHub |
| Split work into topic commits | The history reads like a changelog |
| Choose **merge commit** | It preserved all six commits |
| Read the message after pushing | GitHub announced that the repo had moved, so the remote URL got updated |

---

## 14. Level up (optional)

Do these when the basics feel natural.

| Upgrade | Why | Where |
|---|---|---|
| **Branch protection or a ruleset on `main`** | Forces every change through a PR and blocks force-pushes | GitHub → Settings → Branches (or Rules → Rulesets) |
| **Auto-delete merged branches** | No more manual **Delete branch** clicks | Settings → General → Pull Requests → *Automatically delete head branches* |
| **Allow only the merge methods you use** | Prevents accidental squash or rebase | Settings → General → Pull Requests |
| **A PR template** | Every PR opens with the description skeleton filled in | Save the template from [Step 7](#step-7-open-the-pull-request) as `.github/pull_request_template.md` |
| **A `README.md`** | Explains `backend/` and `frontend/` to visitors. GitHub is already nudging you to add one | Repository root |
| **Make the repo private** | Keeps unfinished work out of sight | Settings → General → Danger Zone → Change visibility |
| **Continuous integration** | Builds every PR automatically (sample below) | `.github/workflows/ci.yml` |
| **Issues and Projects** | Track tasks, and link them with `Closes #n` | The **Issues** and **Projects** tabs |

**A minimal CI workflow.** It builds the frontend on every PR into `main`. It is an untested starting point, so try it on a branch first.

```yaml
name: CI
on:
  pull_request:
    branches: [main]

jobs:
  frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
      - run: npm run build
```

---

## 15. Cheat sheets and checklists

### Commands

| Goal | Command |
|---|---|
| Where am I and what changed? | `git status` |
| Current branch name | `git branch --show-current` |
| List local branches | `git branch` |
| Recent history | `git log --oneline -10` |
| History with a branch picture | `git log --oneline --graph --all` |
| See unstaged changes | `git diff` |
| See staged changes | `git diff --staged` |
| Switch to an existing branch | `git switch <branch>` |
| Create and switch | `git switch -c <branch>` |
| Stage files | `git add <path>` |
| Commit | `git commit -m "type(scope): summary"` |
| Download without changing files | `git fetch` |
| Download and merge | `git pull` |
| Publish a new branch | `git push -u origin <branch>` |
| Publish later commits | `git push` |
| Delete a merged local branch | `git branch -d <branch>` |
| Delete a remote branch | `git push origin --delete <branch>` |
| Drop stale remote references | `git fetch --prune` |
| Park unfinished work | `git stash`, later `git stash pop` |
| Cancel a merge in progress | `git merge --abort` |

### Checklists

**Before you push**

- [ ] `git status` shows only what I expect (no `.env`, no stray files)
- [ ] `git diff --staged` was read once
- [ ] `npm run build` passes in `frontend/` (and the backend starts, if I touched it)
- [ ] Commit messages follow `type(scope): summary`
- [ ] I am on a feature branch, **not** `main`

**Before you click Merge**

- [ ] I read **Files changed** end to end
- [ ] No secrets, tokens, personal paths or debug logs
- [ ] The PR contains one topic
- [ ] No *"This branch has conflicts"* banner
- [ ] I chose the merge strategy on purpose ([Section 7](#7-choosing-a-merge-strategy))

**After you merge**

- [ ] `git switch main` and `git pull`
- [ ] `git branch -d <branch>` and `git fetch --prune`
- [ ] Remote branch deleted (button or auto-delete)
- [ ] Next task starts from a **new** branch

---

## Appendix A. Glossary

| Term | Meaning |
|---|---|
| **Repository (repo)** | A project folder plus its full history, stored in the hidden `.git/` folder |
| **Monorepo** | One repository holding several projects (here `backend/` and `frontend/`) |
| **Commit** | A saved snapshot with a message and an author. It is identified by a *hash* such as `5465262` |
| **Hash** | The unique ID of a commit. The first 7 characters are enough in practice |
| **Branch** | A movable label pointing at a commit |
| **`HEAD`** | "Where you are now": the commit or branch you currently have checked out |
| **Working folder** | The files on disk that you edit |
| **Staging area (index)** | The waiting room for changes chosen for the next commit |
| **Remote** | A copy of the repo on a server, such as GitHub |
| **`origin`** | The default nickname of your main remote |
| **Upstream** | The remote branch your local branch is paired with (set by `-u`) |
| **Push** | Send your commits to a remote |
| **Fetch** | Download new commits without touching your files |
| **Pull** | Fetch, then merge into your current branch |
| **Merge** | Combine two branches. It may create a *merge commit* |
| **Fast-forward** | A merge where Git just moves the label forward because nothing diverged |
| **Squash** | Combine several commits into one |
| **Rebase** | Replay commits on top of another base, producing new commits |
| **Conflict** | Two changes to the same lines that Git cannot combine automatically |
| **Stash** | A shelf for unfinished changes |
| **Pull request (PR)** | A GitHub proposal to merge one branch into another, with a diff and discussion |
| **Base branch** | The branch a PR merges **into** (`main`) |
| **Compare branch** | The branch with **your** changes |
| **Draft PR** | A PR marked as not ready for review |
| **CI** | Continuous integration: automatic builds and tests that run on every PR |
| **`.gitignore`** | A list of files Git must never track |
| **Subtree** | A way to copy another repo's history into a folder. It is how `backend/` arrived |

---

## Appendix B. Terminal vs VS Code

Everything above also works with the mouse. Open **Source Control** with `Ctrl+Shift+G`.

| Terminal | VS Code |
|---|---|
| `git status` | The Source Control panel lists **Staged Changes** and **Changes** |
| `git diff` | Click a file in the panel to see a side-by-side diff |
| `git add <file>` | Click **+** beside the file |
| `git add` (everything) | Click **+** beside the **Changes** heading |
| `git restore --staged <file>` | Click **−** beside a staged file |
| `git restore <file>` | Click the **↶ Discard Changes** icon (⚠️ destructive) |
| `git commit -m "..."` | Type the message in the box, press **✓ Commit** |
| `git switch main` | Click the branch name in the bottom-left status bar, choose `main` |
| `git switch -c <name>` | Status bar branch name → **Create new branch…** |
| `git pull` and `git push` | The **↻ Sync** button in the status bar, or the `…` menu → **Pull** or **Push** |
| Open a PR | The yellow banner on github.com, or the optional **GitHub Pull Requests** extension |

> [!TIP]
> To *see* the branch diagrams from this guide in your own repo, install the **Git Graph** extension (`mhutchie.git-graph`). It draws your real commit history.

---

*Keep this file next to your code. When you learn a new trick or hit a new error, add it to the right section.*
