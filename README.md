# GraphQL Profile

A profile page that shows a student's own Reboot01 data. It signs in to the school platform, reads the data with GraphQL, and draws the statistics as SVG graphs.

Built with plain HTML, CSS and JavaScript modules, without any libraries.

**Live page:** (https://moalabedbh.github.io/graphql/)

## Features

- Sign in with a username or an email, and log out
- Clear messages for wrong credentials, network errors and expired sessions
- Profile information: login, total XP, audit ratio and the latest results
- Two SVG graphs:
  - **XP over time:** the running total, as a line
  - **XP by project:** the 10 biggest projects, as bars

## Run it locally

The page uses JavaScript modules, which do not load from `file://`, so it needs a local server:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> and sign in with a Reboot01 account.

## How it works

1. `login()` sends the credentials to the sign-in endpoint with Basic authentication and receives a JWT.
2. The JWT is saved in `localStorage`, so a refresh keeps the user signed in. Logging out deletes it.
3. Each GraphQL request sends the JWT as a Bearer token.
4. The data is filtered, added up and drawn on the page.
5. If the server rejects the token, the user is logged out and sent back to the sign-in form.

### Files

| File | Role |
|---|---|
| `index.html` | Sign-in view and profile view |
| `style.css` | Design |
| `js/url.js` | Endpoint URLs and the module path |
| `js/auth.js` | Sign in, log out, read the token |
| `js/api.js` | GraphQL queries and the request function |
| `js/graphs.js` | Turns the data into SVG |
| `js/app.js` | Connects everything and updates the page |

### Queries

| Type | Query | Used for |
|---|---|---|
| Normal | `user` | Login and audit ratio |
| Nested | `result { object { name } }` | Latest results |
| With arguments | `transaction(where: ..., order_by: ...)` | Total XP and both graphs |

### Which XP counts

The total includes the XP earned in `/bahrain/bh-module`. The exercises inside `piscine-js` and `prompt-piscine` are left out, so that the total matches the one on the platform.

## Security note

The JWT is stored in `localStorage`, which any script running on the page could read. To reduce that risk, the page loads no external scripts and displays data with `textContent`, never `innerHTML`.
