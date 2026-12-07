# Database setup

The current KomunidadKo database already contains the baseline and migrations
`000` through `007`. The incremental migration runner intentionally refuses to
initialize a blank database or recreate missing historical migrations.

## Folder map and schema boundary

- `config/Database.php` is the application's PostgreSQL connection.
- `migrations/` contains incremental schema changes; do not remove an applied
  migration or edit one that has already run. The local ledger includes
  migrations `000` through `007`, while this working tree does not contain all
  of their historical SQL files.
- `schema/` contains the schema snapshot and ERD. The snapshot is not a current
  database dump or a complete fresh-install path. The live owner-registration
  and authentication schema also depends on the migrations.
- `seeds/ph_locations.sql` is reference data for the PSGC seed.
- `scripts/` contains operator commands. They resolve project, migration, and
  seed paths relative to their own location, not the shell's working directory.

The owner-registration flow stores one request, its registration batch,
subdivision applications and details, document metadata, and status events.
These related records are intentionally separate and should not be treated as
duplicates. The legacy nullable `application_payload` column is no longer
written by the application; existing values are retained until their
equivalence and a retention policy are reviewed.

From the repository root in XAMPP, run:

```powershell
C:\xampp\php\php.exe database\scripts\migrate.php
C:\xampp\php\php.exe database\scripts\seed-psgc.php
```

The migration adds local PSGC lookup tables and extends the existing owner
onboarding tables without creating duplicate application tables. It preserves
existing records. The seed is safe to rerun: it updates names and hierarchy
from the checked-in snapshot, does not delete codes, and preserves any manually
maintained city postal codes.

## CI and migration testing

GitHub Actions runs `npm run build` for syntax checks. It does not connect to
PostgreSQL or execute migrations. The checked-in schema snapshot is not a
complete fresh-install baseline, and some historical migration files recorded
in the database ledger are absent from this working tree, so the complete
migration chain cannot yet be tested safely in CI. Do not add production
database credentials to CI or treat the build check as migration validation.
Restore and review the complete baseline and migration history before
automating fresh-database migration tests.

Migration `006_google_oauth_identities` adds a one-to-one link between an
existing KomunidadKo user and a Google account. It does not create users or
grant roles.

`seeds/ph_locations.sql` is a checked-in snapshot from the public PSGC API
endpoints at `https://psgc.gitlab.io/api/`. It contains regions, provinces,
cities/municipalities, and barangays. The source does not provide postal codes,
so `ph_cities.postal_code` is nullable; do not infer or fabricate ZIP values.
Refresh the snapshot from a verified PSGC release before production if codes
or boundaries have changed.

## Step 1 verification

1. Run both commands above from the repository root.
2. Confirm the seed reports 17 regions, 81 provinces, 1,634 cities/municipalities,
   and 42,046 barangays.
3. Run both commands again; the migration should be skipped and location counts
   should stay unchanged.
4. Confirm a region-to-barangay lookup works and that NCR cities can be selected
   without a province.

## Administrator review

Create the first super-admin locally, using a PowerShell hidden password prompt:

```powershell
C:\xampp\php\php.exe database\scripts\create-super-admin.php
```

The command is local-only and refuses to create another super-admin. It stores a
password hash; do not put the password in `.env`, source files, or chat. Sign in
at `http://localhost/KomunidadKo/admin/` with that email and password, then
enter the one-time code delivered to your email. Owner and community accounts
sign in at `http://localhost/KomunidadKo/account/`.

The admin queue reads submitted owner-registration batches from PostgreSQL.
Review decisions are recorded in the subdivision application and event tables.
Approving a subdivision creates an onboarding tenant and an inactive HOA admin
account, then emails a one-time activation link that expires after 24 hours.
The owner sets their password through that link before the account becomes
active. Supporting documents are served only to signed-in administrators from
`KK_PRIVATE_STORAGE_PATH`, which should point to a directory outside `public`.
The default is `storage/private`.

Administrator password failures are rate-limited across sessions by source IP
and normalized email: ten failures per identifier within a 15-minute window.
The limiter stores keyed hashes rather than raw IP addresses or email addresses,
and removes expired entries during login checks. It derives its separate
rate-limit key from `APP_DOCUMENT_ENCRYPTION_KEY`; keep that key stable and
backed up. The limiter uses PHP's `REMOTE_ADDR`; configure the web server to
resolve client addresses only through trusted proxies, and do not trust arbitrary
`X-Forwarded-For` values.

The PHP mail transport uses the local XAMPP Sendmail configuration and the
`MAIL_FROM_ADDRESS` / `MAIL_FROM_NAME` settings. Keep SMTP credentials private
in the local mail transport configuration. The owner registration submission
form now loads Philippine locations from `public/api/locations.php` and submits
to `public/api/owner-registration.php`. Applicants verify their email with a
five-minute code before their registration appears in the administrator queue.
The code can be resent after the 60-second cooldown.

Supporting documents are validated as PDF, JPG, or PNG files (up to 5 MB each,
20 MB total), authenticated-encrypted with AES-256-GCM, and stored outside
`public`. Ensure PHP's `upload_max_filesize` is at least `5M` and `post_max_size`
is at least `22M`. If verification mail cannot be sent, the saved registration
remains available in that browser session so the applicant can resend the code
after correcting the mail transport.

Set `APP_DOCUMENT_ENCRYPTION_KEY` to a base64-encoded, cryptographically random
32-byte key in `.env` or the hosting provider's secret store. Keep a protected
backup of this key; without it, encrypted documents cannot be recovered. Never
commit the key or send it in chat. To generate a key for a new environment,
run `C:\xampp\php\php.exe -r "echo base64_encode(random_bytes(32)), PHP_EOL;"`,
then place the output in the environment secret store. Existing encrypted files
must keep their original key; do not generate a replacement. After configuring
the key, run:

```powershell
C:\xampp\php\php.exe database\scripts\encrypt-private-documents.php
C:\xampp\php\php.exe database\scripts\encrypt-private-documents.php --apply
```

The first command is a dry run. The second encrypts existing document files
in-place with verification and preserves their database records. It is
idempotent and can be safely rerun.

## Optional Google sign-in

Google sign-in is optional for both administrators and owners. Existing
email/password sign-in remains available. Owners must already have an active,
email-verified KomunidadKo account; Google sign-in does not bypass owner
registration, activation, or administrator approval. A first Google sign-in
links only an eligible existing account with the same verified Google email.
Administrator Google sign-in still requires the existing emailed one-time
code.

1. In Google Cloud Console, configure the OAuth consent screen and create an
   OAuth client of type **Web application**.
2. Add the exact callback URI for the environment. For this XAMPP project it
   is `http://localhost/KomunidadKo/public/api/google-oauth.php`. Production
   must use the HTTPS callback URL on the deployed PHP host.
3. Set `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and
   `GOOGLE_OAUTH_REDIRECT_URI` in the local `.env` or the hosting provider's
   secret/environment settings. Never commit the client secret.
4. Run `C:\xampp\php\php.exe database\scripts\migrate.php` to apply migration 006.

The Google button appears only when all three settings are valid. The app
requests only the `openid`, `email`, and `profile` scopes and uses PKCE and a
session-bound OAuth state value. SMTP is still required for owner registration
and activation emails and for the administrator sign-in code.
