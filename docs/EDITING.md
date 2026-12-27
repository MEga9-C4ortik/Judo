# Editing the About page (for club admins)

You do not need to install anything or write code. All club information lives in small text files in the repository.

## Where things are

| What | File                          |
| --- |-------------------------------|
| University club: schedule, coaches, how to join, contacts | `src/Data/clubs/uni.json`     |
| Private club: the same | `src/Data/Clubs/private.json` |
| FAQ and dojo etiquette (shared) | `src/Data/about.json`         |
| Examples with every field explained by example | `docs/examples/`              |

A new club is a new file in `src/Data/clubs/`. Nothing else has to change.

## How to change something (in the browser)

1. Open the file on GitHub and click the pencil icon ("Edit this file").
2. Change only the text inside the quotes. Keep every `"`, `,`, `[` `]` `{` `}` where it is.
3. Click "Commit changes...", choose **"Create a new branch ... and start a pull request"**, then "Propose changes".
4. Wait for the preview link of the pull request (a Vercel comment appears after a minute or two). Open it and check the About page.
5. If it looks right, press **Merge**. The live site updates within a couple of minutes.

## Rules for the fields

- `day`: `Monday` ... `Sunday` (English, capital letter).
- `start` / `end`: 24-hour time with two digits, e.g. `07:30`, `19:00`. `end` must be later than `start`.
- Links must start with `https://` (phone: `tel:+60...`, email: `mailto:...`).
- `updatedAt`: change it to today's date (`2026-12-20` format) whenever you edit a club.
- `coachId` in a session must match the `id` of one of the club's coaches.

## If something goes wrong

- A typo in the file usually makes the preview fail or look wrong: **do not merge**, fix it in the same pull request.
- The live site went wrong after a merge: in Vercel open Deployments, pick the previous good one and "Promote" / "Instant Rollback", or ask the developer to revert the commit on GitHub.

## Who to ask

TODO: name and contact of the person who looks after the website.
