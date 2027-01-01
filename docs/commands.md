# Commands

Run them as `euryale COMMAND`. With Docker, put `docker compose exec euryale` in front. From the source code, use
`go run ./cmd/euryale COMMAND`.

| Command | What it does |
| :--- | :--- |
| `start` | Runs the server |
| `db:migrate` | Creates or updates the tables. Run it after each update. `-currency usd` sets the first currency of a new shop |
| `user:create -email EMAIL` | Makes a staff account with every permission. `-invite` prints an invite token instead, which works for 24 hours |
| `user:make-owner -email EMAIL` | Gives a staff account every permission |
| `user:reset-password -email EMAIL` | Prints a token for a new password. It works for 15 minutes |
| `user:reset-two-step -email EMAIL` | Switches two-step login off, and ends all their logins |
| `api-key:create -title NAME` | Makes a secret key for scripts. `-type publishable` makes one for a website |
| `email:test -to EMAIL` | Sends one email, to check the [email settings](email.md) |
| `project:new -name SLUG` | Makes a folder for a client's server. `-dir PATH` says where |

All of them need `DATABASE_URL`, except `email:test` and `project:new`. `start`, `user:create -invite` and
`user:reset-password` also need `JWT_SECRET` and `COOKIE_SECRET`.
