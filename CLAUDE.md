# CLAUDE.md

@AGENTS.md

## Claude Code specifics

- **Subagents:** use them for independent slices from the "Multi-agent workflows" list in
  AGENTS.md. Give code-writing subagents `isolation: "worktree"`. Research/review subagents
  (Explore, Plan) are read-only. Tell every subagent which files it owns, and that schema
  changes, data drops and commits need the user.
- **Before schema edits:** check what's in the database first
  (`docker exec portfolio_postgres psql …`), so you can say exactly what a removal would
  delete. Ask before dropping anything, even in dev.
- **The data-loss prompt** runs inside the container and can't be answered through `!` (no
  TTY). If the user has approved the drop, drop the listed tables with `psql` and
  `docker restart portfolio_payload`.
- **Research or proposal requests** ("research…", "check how…", "don't write code"): answer with
  findings and a recommendation, and change no files.
- **Visual claims:** say so when something hasn't been seen in a browser. Fetching
  `localhost:3000` with curl only shows that it renders.
- **Secrets:** `.env.example` may hold real secrets locally. Never commit it or quote its
  values.
