# AUDIT: check your own app for seven holes

Paste this into the AI you built the app with, in your own project. Only use it on an app you own.

> Check my app for these seven problems. Read the code first, then test against my local or test version only, with made-up accounts. Don't change anything yet.
> 1. After I log out, does the old session still work on the server?
> 2. Do sign-up, login or password reset reveal whether an email has an account?
> 3. Can anyone open uploaded files without being signed in, or open someone else's?
> 4. Is every admin or delete action checked on the server, or only hidden on the page?
> 5. Do password reset links expire, and stop working after one use? Do older links stop working too?
> 6. Do error pages show code, file paths, keys or database details?
> 7. Is there a limit per person, and a total spending limit, on anything that calls a paid AI?
>
> Give me a table: problem, pass or fail or couldn't check, the file and line that proves it, how bad it is, and the smallest fix. Never say pass without showing me why. List anything else serious you notice. Then ask which ones to fix first.

It's a first check, not a full security review. If you hold payments or health data, get a person to look too.
