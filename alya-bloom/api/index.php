<?php
/**
 * Same-origin server-side proxy for SIM Klinik reservation API.
 * API key stays in api/config.php and is never sent to the browser.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function respond($status, $payload) {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function input_value($source, $key, $max = 300) {
    if (!isset($source[$key]) || is_array($source[$key]) || is_object($source[$key])) return '';
    return trim(substr((string)$source[$key], 0, $max));
}
function required_value($source, $key, $max = 300) {
    $value = input_value($source, $key, $max);
    if ($value === '') respond(422, ['message' => 'Field '.$key.' wajib diisi.']);
    return $value;
}
function valid_date($value) {
    $d = DateTime::createFromFormat('!Y-m-d', $value);
    return $d && $d->format('Y-m-d') === $value;
}

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) respond(500, ['message' => 'Konfigurasi API belum tersedia di server.']);
$config = require $configFile;
if (!is_array($config) || empty($config['base_url']) || empty($config['api_key']) || $config['api_key'] === 'PASTE_STAGING_API_KEY_HERE' || $config['api_key'] === 'ISI_API_KEY_STAGING_DI_SERVER') {
    respond(500, ['message' => 'Konfigurasi API belum lengkap.']);
}
if (!function_exists('curl_init')) respond(500, ['message' => 'Ekstensi PHP cURL belum aktif di hosting.']);

$base = rtrim($config['base_url'], '/');
$apiKey = $config['api_key'];
$timeout = isset($config['timeout']) ? max(5, min(45, (int)$config['timeout'])) : 20;

function sim_request($method, $path, $query = [], $body = null) {
    global $base, $apiKey, $timeout;
    $url = $base . '/' . ltrim($path, '/');
    if ($query) $url .= '?' . http_build_query($query);
    $ch = curl_init($url);
    $headers = ['X-API-Key: '.$apiKey, 'Accept: application/json'];
    if ($body !== null) $headers[] = 'Content-Type: application/json';
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE));
    $raw = curl_exec($ch);
    $err = curl_error($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($raw === false) respond(502, ['message' => 'Tidak dapat terhubung ke server SIM Klinik.', 'detail' => $err]);
    $data = json_decode($raw, true);
    if (!is_array($data)) $data = ['message' => 'Respons SIM Klinik bukan JSON yang valid.'];
    respond($status > 0 ? $status : 502, $data);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = input_value($_GET, 'action', 40);
$koders = isset($config['clinic_code']) ? $config['clinic_code'] : 'SKI';

if ($method === 'GET') {
    switch ($action) {
        case 'units':
            sim_request('GET', 'unit', ['filter' => 'P', 'koders' => $koders]);
        case 'doctors':
            $poli = required_value($_GET, 'poli', 40);
            sim_request('GET', 'healthworker', ['koders' => $koders, 'kopoli' => $poli, 'pegawai' => 1]);
        case 'schedules':
            $doctor = required_value($_GET, 'doctor_code', 60);
            $poli = required_value($_GET, 'poli', 40);
            $date = required_value($_GET, 'date', 10);
            if (!valid_date($date)) respond(422, ['message' => 'Format tanggal harus YYYY-MM-DD.']);
            sim_request('GET', 'doctor-schedule', ['koders' => $koders, 'dokterId' => $doctor, 'kodePoli' => $poli, 'date' => $date]);
        case 'rooms':
            $poli = required_value($_GET, 'poli', 40);
            sim_request('GET', 'room-poly-search', ['koders' => $koders, 'kopoli' => $poli]);
        case 'patient-search':
            $key = required_value($_GET, 'key', 20);
            $value = required_value($_GET, 'value', 100);
            if (!in_array($key, ['rekmed', 'namapas', 'noidentitas', 'nocard', 'handphone'], true)) respond(422, ['message' => 'Jenis pencarian pasien tidak valid.']);
            if ($key === 'namapas' && strlen($value) < 3) respond(422, ['message' => 'Nama pasien minimal 3 karakter.']);
            sim_request('GET', 'patient-search', ['key' => $key, 'value' => $value]);
        case 'patient-detail':
            $rekmed = required_value($_GET, 'rekmed', 60);
            sim_request('GET', 'patient/' . rawurlencode($rekmed));
        default:
            respond(404, ['message' => 'Aksi API tidak dikenali.']);
    }
}

if ($method === 'POST' && $action === 'booking') {
    $raw = file_get_contents('php://input');
    $payload = json_decode($raw, true);
    if (!is_array($payload)) respond(400, ['message' => 'Format request harus JSON.']);
    $newPatient = empty($payload['rekmed']);
    $body = [
        'koders' => $koders,
        'poliklinik1' => required_value($payload, 'poliklinik1', 40),
        'tanggal' => required_value($payload, 'tanggal', 10),
        'jamPraktek' => required_value($payload, 'jamPraktek', 20),
        'dokter' => (int)required_value($payload, 'dokter', 20),
        'melalui' => 3,
        'jenis_kunjungan' => 1,
    ];
    if (!valid_date($body['tanggal'])) respond(422, ['message' => 'Format tanggal harus YYYY-MM-DD.']);
    if ($newPatient) {
        $body['namapas'] = required_value($payload, 'namapas', 120);
        $body['hp'] = required_value($payload, 'hp', 30);
        foreach (['alamat' => 250, 'tgllahir' => 10, 'noidentitas' => 40, 'idpas' => 20, 'keterangan' => 500] as $key => $max) {
            $v = input_value($payload, $key, $max);
            if ($v !== '') $body[$key] = $v;
        }
        if (!empty($body['tgllahir']) && !valid_date($body['tgllahir'])) respond(422, ['message' => 'Format tanggal lahir harus YYYY-MM-DD.']);
    } else {
        $body['rekmed'] = required_value($payload, 'rekmed', 60);
        $phone = input_value($payload, 'hp', 30);
        if ($phone !== '') $body['hp'] = $phone;
    }
    if (isset($payload['ruang']) && $payload['ruang'] !== '') $body['ruang'] = (int)$payload['ruang'];
    sim_request('POST', 'registration-reservation', [], $body);
}
respond(405, ['message' => 'Method tidak diizinkan.']);
