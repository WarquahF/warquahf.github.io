---
title: Notes on SQLite encryption
date: 2026-08-08
summary: "Ways to encrypt Blink's saved chat history, and the trade-offs of each."
tags: [sqlite, security]
---

<!-- PLACEHOLDER — replace with real content before publishing. -->

Blink saves your chat history on your own computer in a SQLite database.
Encrypting it is not about hiding from anyone in particular. It means
"your data stays on your machine" still holds if the machine ends up in
someone else's hands.

The options I am comparing:

- Encrypt the whole database file, using a build like SQLCipher.
- Encrypt only the sensitive fields inside the app.
- Rely on full-disk encryption and trust the operating system.

Each one decides where the key is kept, and that is the real choice.
More once I have numbers instead of opinions.
