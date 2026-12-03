<?php
ini_set('display_errors', '0');
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

function api_reply($status, $payload) {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function api_value($source, $key, $max = 300) {
    if (!isset($source[$key]) || is_array($source[$key]) || is_object($source[$key])) return '';
    return trim(substr((string)$source[$key], 0, $max));
}
function api_required($source, $key, $max = 300) {
    $value = api_value($source, $key, $max);
    if ($value === '') api_reply(422, ['message' => 'Field '.$key.' wajib diisi.']);
    return $value;
}
function api_valid_date($value) {
    $date = DateTime::createFromFormat('!Y-m-d', $value);
    return $date && $date->format('Y-m-d') === $value;
}

$config_path = __DIR__ . '/config.php';
if (!is_file($config_path)) api_reply(500, ['message' => 'File api/config.php belum tersedia di server.']);
$config = require $config_path;
if (!is_array($config)) api_reply(500, ['message' => 'Format api/config.php harus berupa return array.']);
$base_url = isset($config['base_url']) ? rtrim(trim($config['base_url']), '/') : '';
$api_key = isset($config['api_key']) ? trim($config['api_key']) : '';
$clinic_code = isset($config['clinic_code']) ? trim($config['clinic_code']) : 'SKI';
$timeout = isset($config['timeout']) ? max(5, min(45, (int)$config['timeout'])) : 20;
if ($base_url === '' || $api_key === '' || stripos($api_key, 'PASTE_') === 0 || stripos($api_key, 'ISI_') === 0) {
    api_reply(500, ['message' => 'base_url atau api_key di api/config.php belum diisi dengan benar.']);
}
if (!function_exists('curl_init')) api_reply(500, ['message' => 'Ekstensi PHP cURL belum aktif. Aktifkan cURL pada PHP Selector Rumahweb.']);

function sim_api_request($method, $endpoint, $query = [], $body = null) {
    global $base_url, $api_key, $timeout;
    $url = $base_url . '/' . ltrim($endpoint, '/');
    if (!empty($query)) $url .= '?' . http_build_query($query);
    $headers = ['X-API-Key: ' . $api_key, 'Accept: application/json'];
    if ($body !== null) $headers[] = 'Content-Type: application/json';
    $handle = curl_init($url);
    curl_setopt_array($handle, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    if ($body !== null) curl_setopt($handle, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    $raw = curl_exec($handle);
    $curl_error = curl_error($handle);
    $status = (int) curl_getinfo($handle, CURLINFO_HTTP_CODE);
    curl_close($handle);
    if ($raw === false) api_reply(502, ['message' => 'Koneksi ke server SIM Klinik gagal.', 'detail' => $curl_error]);
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) api_reply(502, ['message' => 'SIM Klinik mengirim respons non-JSON.', 'upstream_status' => $status]);
    api_reply($status > 0 ? $status : 502, $decoded);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = api_value($_GET, 'action', 40);
if ($method === 'GET') {
    switch ($action) {
        case 'health':
            api_reply(200, ['ok' => true, 'service' => 'alya-bloom-simklinik-proxy', 'environment' => $config['environment'] ?? 'unknown']);
        case 'units':
            sim_api_request('GET', 'unit', ['filter' => 'P', 'koders' => $clinic_code]);
        case 'doctors':
            $poli = api_required($_GET, 'poli', 40);
            sim_api_request('GET', 'healthworker', ['koders' => $clinic_code, 'kopoli' => $poli, 'pegawai' => 1]);
        case 'schedules':
            $doctor_code = api_required($_GET, 'doctor_code', 60);
            $poli = api_required($_GET, 'poli', 40);
            $date = api_required($_GET, 'date', 10);
            if (!api_valid_date($date)) api_reply(422, ['message' => 'Format tanggal harus YYYY-MM-DD.']);
            sim_api_request('GET', 'doctor-schedule', ['koders' => $clinic_code, 'dokterId' => $doctor_code, 'kodePoli' => $poli, 'date' => $date]);
        case 'rooms':
            $poli = api_required($_GET, 'poli', 40);
            sim_api_request('GET', 'room-poly-search', ['koders' => $clinic_code, 'kopoli' => $poli]);
        case 'patient-search':
            $key = api_required($_GET, 'key', 20);
            $value = api_required($_GET, 'value', 100);
            if (!in_array($key, ['rekmed', 'namapas', 'noidentitas', 'nocard', 'handphone'], true)) api_reply(422, ['message' => 'Jenis pencarian pasien tidak valid.']);
            if ($key === 'namapas' && strlen($value) < 3) api_reply(422, ['message' => 'Nama pasien minimal 3 karakter.']);
            sim_api_request('GET', 'patient-search', ['key' => $key, 'value' => $value]);
        case 'patient-detail':
            $rekmed = api_required($_GET, 'rekmed', 60);
            sim_api_request('GET', 'patient/' . rawurlencode($rekmed));
        default:
            api_reply(404, ['message' => 'Aksi API tidak dikenali.']);
    }
}
if ($method === 'POST' && $action === 'booking') {
    $payload = json_decode(file_get_contents('php://input'), true);
    if (!is_array($payload)) api_reply(400, ['message' => 'Request harus berupa JSON object.']);
    $is_existing = api_value($payload, 'rekmed', 60) !== '';
    $booking = [
        'koders' => $clinic_code,
        'poliklinik1' => api_required($payload, 'poliklinik1', 40),
        'tanggal' => api_required($payload, 'tanggal', 10),
        'jamPraktek' => api_required($payload, 'jamPraktek', 20),
        'dokter' => (int) api_required($payload, 'dokter', 20),
        'melalui' => 3,
        'jenis_kunjungan' => 1,
    ];
    if (!api_valid_date($booking['tanggal'])) api_reply(422, ['message' => 'Format tanggal harus YYYY-MM-DD.']);
    if ($booking['dokter'] <= 0) api_reply(422, ['message' => 'ID dokter tidak valid.']);
    if ($is_existing) {
        $booking['rekmed'] = api_value($payload, 'rekmed', 60);
    } else {
        $booking['namapas'] = api_required($payload, 'namapas', 120);
        $booking['hp'] = api_required($payload, 'hp', 30);
        foreach (['alamat' => 250, 'tgllahir' => 10, 'noidentitas' => 40, 'idpas' => 20, 'keterangan' => 500] as $key => $max) {
            $value = api_value($payload, $key, $max);
            if ($value !== '') $booking[$key] = $value;
        }
        if (isset($booking['tgllahir']) && !api_valid_date($booking['tgllahir'])) api_reply(422, ['message' => 'Format tanggal lahir harus YYYY-MM-DD.']);
    }
    if (isset($payload['ruang']) && $payload['ruang'] !== '') {
        $room_id = (int)$payload['ruang'];
        if ($room_id > 0) $booking['ruang'] = $room_id;
    }
    if ($is_existing && api_value($payload, 'keterangan', 500) !== '') $booking['keterangan'] = api_value($payload, 'keterangan', 500);
    sim_api_request('POST', 'registration-reservation', [], $booking);
}
api_reply(405, ['message' => 'Method tidak diizinkan.']);
