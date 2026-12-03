<?php
/**
 * TEMPLATE konfigurasi integrasi SIM Klinik.
 *
 * Cara pakai:
 * 1. Salin file ini menjadi config.php di server hosting.
 * 2. Isi API Key staging yang diberikan vendor pada bagian api_key.
 * 3. Jangan commit config.php yang berisi kredensial ke GitHub.
 * 4. Setelah uji staging dan mendapat akses production, ubah environment/base_url.
 *
 * File ini hanya template konfigurasi. Backend proxy dan koneksi API belum dibuat.
 */

return [
    'environment' => 'staging',

    // Base URL dari dokumentasi Bridging Reservasi SIM Klinik.
    'base_url' => 'https://klinik-kecantikan.sistemkesehatan.id/api/bridging',

    // Kode klinik sesuai dokumen vendor; pastikan vendor mengonfirmasi untuk Alya Bloom.
    'clinic_code' => 'SKI',

    // Masukkan API Key staging dari vendor di file config.php pada server.
    // Jangan pernah menaruh API Key asli di frontend atau repository publik.
    'api_key' => 'ab790f0ebad2caa0cab760a31d893c7f',

    // Timeout koneksi dalam detik; nilai ini akan dipakai backend saat dibuat.
    'timeout' => 20,
];
