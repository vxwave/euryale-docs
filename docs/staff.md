# Staff and logins

## The first owner

The first owner is made from the command line. The password is typed in, so it never ends up in the shell history:

```bash
euryale user:create -email owner@shop.com
```

In a script, set `EURYALE_PASSWORD` or send the password to standard input. With `-invite`, the command prints an invite
token instead. After that, staff invite each other with `POST /admin/invites`.

## Roles

Staff without a role can't do anything, so give an invite a `role_id`. Nobody can give a role, or make an invite, that
allows more than they may do themselves. A secret key may do everything, so only staff who may do everything can make one.
`RBAC_STRICT=false` lets staff without a role do everything, as in versions up to 0.1.0. After updating from those, run
`euryale user:make-owner -email EMAIL` for the owner, who then gives the others a role.

## Secrets

`JWT_SECRET` and `COOKIE_SECRET` must be set, long and random (`openssl rand -hex 32`), or the server does not start.
Two-step login also needs `AUTH_MFA_ENCRYPTION_KEY`. Behind HTTPS and one proxy, set `BEHIND_PROXY=true`.

## When someone can't get in

| Command | What it does |
| :--- | :--- |
| `euryale user:reset-password -email EMAIL` | Prints a token that works for 15 minutes. Open `/app/reset-password?token=...` with it |
| `euryale user:reset-two-step -email EMAIL` | Switches two-step login off, and ends all their logins |

## Limits

| What | At most |
| :--- | :--- |
| Wrong passwords | 10 per email and address, and 50 per address, in 15 minutes. 100 per email in an hour from all unknown addresses |
| Right passwords | 30 per email and address (or known browser), and 100 per address, in 15 minutes |
| Sign-ups | 20 per address in an hour |
| Password resets | 5 per person and 20 per address in 15 minutes |
| Verification codes | 5 per login in 15 minutes |
| Logins | 20 per person, with 5 sessions each. The oldest make room |
| Length of a login | 7 days after the password was given |
| Size of a request to `/auth` and `/admin/invites/accept` | 16 KB |

Over a limit the answer is 429. An IPv6 /56 counts as one address, and a /48 as two. All counts are in memory.

- The owner can't be locked out. A browser that has logged in gets a signed cookie, `euryale_device`, which gives it limits
  of its own. It lasts 180 days, survives a restart and opens nothing by itself. A password reset gives one too, so that
  works from a new place.
- When a stranger uses up someone's 5 password resets, that person has just been sent one that still works.
- At most 2 passwords are hashed at once for strangers and 1 for known browsers, because each takes 32 MB. The others wait
  up to 8 seconds, then get 429.
- Refreshing a token doesn't make a login last longer.
- A session cookie only works from the server's own address or, by the `Origin` header, from `ADMIN_CORS` for staff and
  `STORE_CORS` for customers. The shop's website can't use a staff cookie.
- Answers from `/admin` and `/auth` are never cached.
- New passwords need at least 8 characters. Shorter ones from Medusa still log in.

## How logins are kept safe

- Deleting a user also revokes the secret keys they made, the keys made with those, and all open invites of everyone.
- An invite's token is only shown to whoever made it. The admin's "copy invite link" is therefore missing on other people's
  invites. Resend the invite, and the new link is yours to copy.
- `POST /admin/users/{id}/reset-password` sends the token out as an event and answers `{"success": true}`. Medusa puts the
  token in the answer, so any staff member can take over any other account.
- Every request checks that the user still exists and that the password has not changed since. Medusa's tokens keep opening
  the admin after the user is deleted or the password is reset, until they expire.
- Logging out ends every token and session of that login. `DELETE /auth/session` also takes a bearer token. Medusa's admin
  only calls it when it uses sessions, which is the default. With `jwt` it just forgets the token, which then works for up
  to 24 hours.
- Two-step login can't be set up before someone is a user, and only within 10 minutes of giving the password. The admin has
  no password field there, so it says to log in again. Switching it off needs a code, or the command above.
- Recovery codes keep working when someone has used up the attempts for authenticator codes. A login that waits for its
  second step can't be refreshed.
- Only the email that someone logs in with can be verified. Medusa sends a code to any address.
- A person with an open invite can register, even if a stranger registered their email first. The stranger can tell from
  this that there is an invite, but not use it.
- A new password reset does not end the earlier ones. Otherwise a stranger could keep spoiling the owner's.
- An invited person's email must be the invited one or the one they log in with.
- Emails are saved in lower case. Only users and customers can log in, and roles are refused.
- An `Authorization` header is used before the cookie. Medusa does it the other way round.
- Sessions and two-step challenges are in Postgres. The cookie is always `SameSite=Lax`, also in development. With HTTPS its
  name is `__Host-connect.sid`, which no other website on the same domain can set.

**Left out:** logging in with Google or GitHub directly (a service with OpenID Connect works, see
[Settings](settings.md#staff)), and requiring a verified email before login.
