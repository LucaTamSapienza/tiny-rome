# Tiny Rome: agent instructions

## Context

- If `.agent-context.local.md` exists, read it before working. It points to the owner's private notes outside this repository: read them, never edit them, never copy their content here.
- At the end of a session, put a short summary in your final reply (decisions, results, open questions, next steps) so the owner can file it in those notes. Do not write it to a tracked file.

## What this is

A small open-world game in the browser that is also the owner's portfolio. Stylized, never realistic. The player walks or rides a scooter, breaks things and steps into real places.

## This repository is public

- Never commit text from the private notes, absolute local paths, names of clients, credentials, tokens or `.env*` files.
- Real people appear in the game, with a name or a recognisable character, only after the owner says each of them agreed. A removed file stays in the git history, so ask before the first commit.
- What the game says about the owner must be true. If a fact is missing, leave it out.
- `.agent-context.local.md` stays ignored. Do not remove it from `.gitignore`.
- Everything tracked is in English: README, code, comments, commit messages.

## Assets

- Only what can be redistributed in a public repository: made here, CC0, or CC BY with its line in `CREDITS.md`. Check the licence of models, sounds and fonts one by one.
- Heavy sources, renders, recordings and rejected attempts stay out of git.

## Checks

- Nothing is done until it has been played in a real browser, on a computer and at phone size, and looked at in screenshots and in motion.
- Never invent numbers. Say what was not tested.

## Git

- Commit every piece of work, however small, and push it to `origin` right away.
- One branch per feature, code split into modules. Merge into `main` when the piece can be played.
- Everyone can read the repository, history included: check every diff before you push it.
- A push does not publish the site. Do not deploy unless the owner asks.
- `docs/` holds the pictures of the README. They are not part of the site.
