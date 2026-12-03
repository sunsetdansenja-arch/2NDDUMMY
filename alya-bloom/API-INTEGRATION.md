# Alya Bloom — SIM Klinik API integration

## Architecture
The browser talks only to the same-origin PHP proxy at \`/api/index.php\`. The proxy calls the SIM Klinik staging API using the secret \`X-API-Key\` header. The API key is never exposed to browser JavaScript.

## Files
- \`api/index.php\`: server-side proxy and request validation.
- \`api/config.example.php\`: safe configuration template; contains no real key.
- \`api/config.php\`: private runtime config. Create this on the server or in a private local test environment; never commit it.
- \`api/.htaccess\`: blocks direct web access to config files.
- \`booking/\`: reservation UI connected to the PHP proxy.

## Staging configuration
The vendor PDF specifies:
- Base URL: \`https://klinik-kecantikan.sistemkesehatan.id/api/bridging\`
- API key header: \`X-API-Key\`
- Clinic code: \`SKI\`
- Production URL and production key are not yet provided in the PDF.

Create \`api/config.php\` from the template and supply the staging API key through a private channel. Do not commit the populated config file.

## Proxy endpoints
- \`GET /api/index.php?action=health\` — local proxy/config health check (does not call vendor).
- \`GET /api/index.php?action=units\` — A3 master poli.
- \`GET /api/index.php?action=doctors&poli=KULIT\` — A4 master dokter.
- \`GET /api/index.php?action=schedules&doctor_code=ABIDR00001&poli=KULIT&date=YYYY-MM-DD\` — A5 jadwal.
- \`GET /api/index.php?action=rooms&poli=KULIT\` — A6 ruang.
- \`GET /api/index.php?action=patient-search&key=handphone&value=08...\` — A1 cari pasien.
- \`GET /api/index.php?action=patient-detail&rekmed=...\` — A2 detail pasien.
- \`POST /api/index.php?action=booking\` — B1 reservasi.

## Data mapping based on vendor PDF
- A3: show \`namapost\`; send \`kodepos\` to A4/A5/B1.
- A4: show \`nadokter\`; use \`kodokter\` as A5 \`dokterId\`; use numeric \`id\` as B1 \`dokter\`.
- A5: response is a direct array; show only \`status=1\` schedules with available quota. Send \`jammulai-jamselesai\` as \`jamPraktek\` in HH:MM-HH:MM format.
- A6: show \`namaruang\`; send numeric \`id\` as B1 \`ruang\`.
- Existing patient: search by handphone, fetch patient detail, and send only \`rekmed\` (plus optional \`keterangan\`) for B1.
- New patient: send \`namapas\` and \`hp\`; other identity fields are optional.
- B1 success: show \`noreservasi\` and \`nomor_antrian_str\`.

## Local validation
A GitHub Actions workflow checks PHP syntax and JavaScript syntax on relevant changes. This does not prove vendor connectivity or create a live reservation. End-to-end testing requires the private staging API key and a controlled test patient/date approved by the clinic/vendor.

## Hosting deployment (only after staging tests pass)
1. Upload website and \`api/index.php\`, \`api/.htaccess\`.
2. Create \`api/config.php\` on the hosting server from the template and add the private staging key.
3. Enable PHP cURL.
4. Never overwrite the populated \`api/config.php\` during later website deployments.
5. Keep HTTPS enabled; patient data is personal and should not be exposed in logs or browser URLs.
