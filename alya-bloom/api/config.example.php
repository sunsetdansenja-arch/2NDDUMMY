<?php
/**
 * Copy to config.php on the hosting server and fill in the vendor API key.
 * Never commit config.php. It is intentionally excluded by .gitignore.
 */
return [
    'environment' => 'staging',
    'base_url' => 'https://klinik-kecantikan.sistemkesehatan.id/api/bridging',
    'clinic_code' => 'SKI',
    'api_key' => 'PASTE_STAGING_API_KEY_HERE',
    'timeout' => 20,
];
