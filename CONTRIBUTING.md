# Contributing

## Workflow

1. Pick one open issue. Read [DESIGN.md](DESIGN.md) and, for content, [CONTENT_GUIDE.md](CONTENT_GUIDE.md).
2. Branch from `main`: `issue-<number>-<short-slug>`.
3. Change only the files listed under "Owned paths" in the issue, plus small additive edits to shared files.
4. Run all checks (below). Fix anything that fails.
5. Open a pull request into `main`. Title: the issue title. Body: what changed, what you ran, and `Closes #<number>`.

## Checks

```
npm ci
npm run lint
npm run typecheck
npm test
npm run validate
npm run build
npm run e2e        # when the change touches screens
```

## Commits

- Short imperative subject, under 70 characters: `Add symbol quiz mode`.
- No em dashes. No co-author trailers.
- One logical change per commit.

## Do not

- Add dependencies unless the issue says so.
- Reformat or rename code you do not own.
- Collect, show or ask for personal or payment data.
- Ship third-party logos or screenshots.
