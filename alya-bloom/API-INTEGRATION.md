# Alya Bloom — SIM Klinik API integration

## Files
- `api/index.php`: server-side proxy for the SIM Klinik API.
- `api/config.example.php`: safe configuration template only.
- `api/config.php`: private live config created on the hosting server; intentionally ignored by Git.
- `booking/`: reservation UI connected to the same-origin PHP proxy.

## Hosting setup
1. Use PHP 7.4+ (PHP 8.x recommended) with cURL enabled.
2. Copy `api/config.example.php` to `api/config.php` on the server.
3. Set the staging API key in `api/config.php`. Do not upload the real key to GitHub.
4. Keep the existing server-side `api/config.php` when deploying website updates. It is not included in repository exports by design.
5. Ensure `api/.htaccess` is present to deny direct web access to configuration files.

## Proxy actions used by the booking page
- `GET /api/?action=units`
- `GET /api/?action=doctors&poli=...`
- `GET /api/?action=schedules&doctor_code=...&poli=...&date=YYYY-MM-DD`
- `GET /api/?action=rooms&poli=...`
- `GET /api/?action=patient-search&key=handphone&value=...`
- `GET /api/?action=patient-detail&rekmed=...`
- `POST /api/?action=booking` with JSON body.

The API key is sent from PHP to SIM Klinik in the `X-API-Key` header. It is never sent to browser JavaScript.

## Important
- The documented production base URL and production key were not supplied in the API PDF; this implementation uses the documented staging endpoint.
- Test in staging before accepting real patient bookings.
- Booking data includes personal and potentially sensitive patient information. Use HTTPS and restrict hosting/file access.
