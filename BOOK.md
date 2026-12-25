# Machine Learning / 2027

Use Node 22.13+ and run `npm ci` followed by `npm run dev`. Open http://127.0.0.1:8715/book/. Development serves only dist-site and the download endpoint. Never serve the repository root publicly, as it contains private publishing material. Local downloads use the PDF in latentspace-ml-roadmap-2027/exports and save one JSON per address under ~/.latentspace/ml-2027 outside the site. The publishing workspace is intentionally ignored. Copy it separately for local authoring.

## Production

Vercel runs npm run build and hosts dist-site plus api/book.js. Only the production environment is connected to the private latentspace-roadmap-2027 store. Unconfigured previews return 503 for downloads. The existing edition is already uploaded. For a new edition, rerun the publication export, copy the two generated WebP previews into book/, and upload the private PDF with an authenticated Vercel CLI.

```sh
vercel env run -p latentspace-site -e production -- node scripts/book-admin.mjs upload
```

## Download records

Run the following from the project root as an authorized Vercel team member.

```sh
vercel env run -p latentspace-site -e production -- node scripts/book-admin.mjs export
```

The command saves a timestamped CSV with owner-only permissions under ~/.latentspace. Keep it private. Spreadsheet formula prefixes are escaped. There is no public address listing. The server lowercases and trims email addresses and replaces repeat records by key. Each record contains email, book ID and last request time. To delete one, use the private store dashboard under ml-2027 and find the lowercase SHA-256 hex digest of the trimmed lowercase email plus .json. Remove any exported copies too. Records remain until removed.

The form records a download request. It does not verify inbox ownership, authorize marketing or track whether the reader opens the file. No delivery email is sent. The burst limit applies per warm server process and is not shared across workers. For sustained abuse use a Vercel firewall rate limit on POST /api/book. Never expose BLOB_READ_WRITE_TOKEN to the browser.
