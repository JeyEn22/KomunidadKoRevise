<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=3600');

function locationsRespond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

try {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
        locationsRespond(405, ['error' => 'This method is not supported.']);
    }

    $level = $_GET['level'] ?? '';
    $pdo = Database::connection();
    switch ($level) {
        case 'regions':
            $statement = $pdo->query(
                'SELECT code, name FROM ph_regions ORDER BY name LIMIT 100'
            );
            break;
        case 'provinces':
            $regionCode = $_GET['region_code'] ?? '';
            if (!is_string($regionCode) || preg_match('/\A\d{9}\z/', $regionCode) !== 1) {
                locationsRespond(422, ['error' => 'Choose a valid region.']);
            }
            $statement = $pdo->prepare(
                'SELECT code, name FROM ph_provinces
                 WHERE region_code = :region_code
                 ORDER BY name LIMIT 500'
            );
            $statement->execute(['region_code' => $regionCode]);
            break;
        case 'cities':
            $provinceCode = $_GET['province_code'] ?? '';
            $regionCode = $_GET['region_code'] ?? '';
            if (is_string($provinceCode) && $provinceCode !== '') {
                if (preg_match('/\A\d{9}\z/', $provinceCode) !== 1) {
                    locationsRespond(422, ['error' => 'Choose a valid province.']);
                }
                $statement = $pdo->prepare(
                    'SELECT code, name FROM ph_cities
                     WHERE province_code = :province_code
                     ORDER BY name LIMIT 2000'
                );
                $statement->execute(['province_code' => $provinceCode]);
            } elseif (is_string($regionCode) && preg_match('/\A\d{9}\z/', $regionCode) === 1) {
                $statement = $pdo->prepare(
                    'SELECT code, name FROM ph_cities
                     WHERE region_code = :region_code AND province_code IS NULL
                     ORDER BY name LIMIT 2000'
                );
                $statement->execute(['region_code' => $regionCode]);
            } else {
                locationsRespond(422, ['error' => 'Choose a valid region or province.']);
            }
            break;
        case 'barangays':
            $cityCode = $_GET['city_code'] ?? '';
            if (!is_string($cityCode) || preg_match('/\A\d{9}\z/', $cityCode) !== 1) {
                locationsRespond(422, ['error' => 'Choose a valid city or municipality.']);
            }
            $statement = $pdo->prepare(
                'SELECT code, name FROM ph_barangays
                 WHERE city_code = :city_code
                 ORDER BY name LIMIT 2000'
            );
            $statement->execute(['city_code' => $cityCode]);
            break;
        default:
            locationsRespond(422, ['error' => 'Choose a valid location level.']);
    }

    locationsRespond(200, ['locations' => $statement->fetchAll()]);
} catch (Throwable $exception) {
    error_log('KomunidadKo location lookup failed: ' . $exception->getMessage());
    locationsRespond(500, ['error' => 'Location data is temporarily unavailable.']);
}
