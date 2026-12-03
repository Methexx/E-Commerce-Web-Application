# Development Workflow

## 1. VS Code (frontend and backend)
`.vscode/extensions.json`:
```json
{
  "recommendations": [
    "vscjava.vscode-java-pack",
    "vmware.vscode-boot-dev-pack",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss"
  ]
}
```
`.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "[typescript]": { "editor.defaultFormatter": "esbenp.prettier-vscode" },
  "[typescriptreact]": { "editor.defaultFormatter": "esbenp.prettier-vscode" },
  "eslint.workingDirectories": ["frontend"]
}
```
Open the repository root. Requires JDK 21, Node.js LTS and access to the MySQL database (see `DATABASE.md`).

Run in two terminals (set `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` first):
```bash
cd backend && ./mvnw spring-boot:run     # Windows PowerShell: cd backend; .\mvnw.cmd spring-boot:run
cd frontend && npm run dev
```

## 2. Prettier and ESLint
```bash
cd frontend
npm install -D prettier eslint-config-prettier
```
- Add `eslint-config-prettier/flat` as the last entry in `eslint.config.mjs`.
- `.prettierrc`: `{ "semi": true, "singleQuote": false, "printWidth": 100 }`
- Scripts in `frontend/package.json`:
```json
"lint": "eslint .",
"format": "prettier --write .",
"format:check": "prettier --check .",
"typecheck": "tsc --noEmit"
```
- Add `.prettierignore` with `.next`, `node_modules`, `package-lock.json`.

Prettier and ESLint cover the frontend. The backend is checked by compiling it.

## 3. Git hooks (Husky)
From the repository root:
```bash
npm init -y
npm install -D husky lint-staged
npx husky init
```
`eslint` and `prettier` are installed in `frontend/`, so put the config there. lint-staged then runs them from that folder.

`frontend/.lintstagedrc.json`:
```json
{
  "*.{ts,tsx,js,mjs}": ["eslint --fix", "prettier --write"],
  "*.{css,json}": ["prettier --write"]
}
```

`.husky/pre-commit`:
```sh
cd frontend || exit 1
npx --no-install lint-staged
```

`.husky/commit-msg`:
```sh
if ! head -n1 "$1" | grep -qE '^(feat|fix|chore|docs|style|refactor|test|build|ci|perf)(\([a-z0-9-]+\))?: .+'; then
  echo "Use Conventional Commits, for example: feat(cart): add promo code"
  exit 1
fi
if grep -qi 'co-authored-by' "$1"; then
  echo "Co-author tags are not allowed"
  exit 1
fi
```

`.husky/pre-push`:
```sh
set -e
(cd frontend && npm run lint && npm run format:check && npm run typecheck && npm run build)
if [ -d backend ]; then
  (cd backend && ./mvnw -q -DskipTests compile)
else
  echo "Backend compilation skipped: backend has not been initialized yet."
fi
```
The backend check becomes mandatory once the backend directory exists.
On Linux/macOS, make sure `backend/mvnw` is executable. On Windows run once: `git update-index --chmod=+x backend/mvnw` (after it is staged).

## 4. Commits
- Commit after each major change: setup, tooling, database, each API, each page, docs.
- Small and focused. Never one large commit at the end.
- Format: `type(scope): short description`.
- **Ask permission before every commit and every push.** Show the files and message first.
- **No co-author or AI attribution lines.** Also turn off any commit attribution setting in Codex.
- Do not use `--no-verify`, amend or force push without approval.
- Check `git log` after committing to confirm the message is clean.

## 5. `.gitignore` must include
`node_modules/`, `.next/`, `target/`, `.env`, `.env*.local`, `*.log`.
`frontend/.env.example` must still be committed (add `!.env.example` if an ignore rule matches it).
If `create-next-app` created `frontend/.git`, ask for approval before removing it.
