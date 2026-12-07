# Contributing

## Branch workflow

- `main` is the release branch. Merge only reviewed release pull requests into it.
- `develop` is the integration branch.
- Create feature branches from `develop`, using names such as
  `feature/owner-registration` or `fix/admin-rate-limit`.
- Open feature pull requests into `develop`. Open release pull requests from
  `develop` into `main`.
- Do not push directly to `main` or `develop`, force-push either branch, or
  delete either branch.

## Required checks

The GitHub Actions workflow runs `npm run build` on pushes to `main`,
`develop`, and `feature/*`, and on pull requests targeting `main` or `develop`.
It performs PHP and JavaScript syntax checks; it does not connect to a database
or claim to be an application integration-test suite.

After the workflow has completed successfully at least once, configure branch
protection for both `main` and `develop` in the repository's GitHub settings:

1. Require pull requests before merging.
2. Require the `CI / build` status check.
3. Require conversation resolution.
4. Block force pushes and branch deletion; apply the rules to administrators
   too, if the repository's plan/settings support it.
5. Require at least one approval only when another maintainer is available to
   review; otherwise it can make a solo-maintained branch impossible to merge.

GitHub branch protection is a repository setting and is not activated by
checking in this file. Do not treat the workflow as a merge blocker until the
rules are enabled in GitHub.

## Local checks

Use PHP 8.2 or newer with `pdo_pgsql`, and Node.js 20 or newer. From the
repository root, run:

```powershell
npm run build
```

The build command uses PHP and Node.js built-ins and does not require
`node_modules` or an `.env` file.

## Database migrations

Never point CI or migration tests at the local, staging, or production database
unless that environment is explicitly intended for the operation. Use a
disposable PostgreSQL database for migration testing, and do not put database
credentials in the repository.

The checked-in schema snapshot is not a complete fresh-install baseline, and
the repository does not contain all historical migrations currently recorded
by the database. Consequently, CI cannot yet safely create a clean database
and apply the complete migration chain. Do not describe the syntax check as a
migration test. Restore and review a complete baseline/history before adding
automated migration execution to CI.

Never edit a migration that has already been applied. Add a new, ordered
migration and document its data impact. Production migration execution remains
a deliberate operator action after the migration has been tested on a
disposable database and the production data has been backed up.
