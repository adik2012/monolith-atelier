<?php
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);
ini_set('log_errors', '1');

const ORDER_MODE = 'demo';
const MAX_BODY_BYTES = 16384;
define('LEADS_PATH', dirname(__DIR__) . '/monolith_private_data/leads.csv');

if (PHP_SAPI !== 'cli') {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
}

$TARIFFS = [
    'layouts' => [
        'L_STRAIGHT' => ['name' => 'Прямая кухня', 'K_layout_pct' => 100, 'A_layout' => 0, 'lead_time_days' => 20],
        'L_CORNER' => ['name' => 'Угловая Г-образная', 'K_layout_pct' => 108, 'A_layout' => 12000, 'lead_time_days' => 24],
        'L_USHAPE' => ['name' => 'П-образная кухня', 'K_layout_pct' => 112, 'A_layout' => 22000, 'lead_time_days' => 26],
        'L_ISLAND' => ['name' => 'Кухня с островом', 'K_layout_pct' => 115, 'A_layout' => 35000, 'lead_time_days' => 28],
        'L_WARDROBE' => ['name' => 'Встроенный шкаф / Гардеробная в потолок', 'K_layout_pct' => 100, 'A_layout' => 0, 'lead_time_days' => 18],
    ],
    'height_tiers' => [
        'H_STD' => ['name' => 'Стандартная двухъярусная (до 2400 мм)', 'K_height_pct' => 100],
        'H_CEILING' => ['name' => 'В потолок с 3-м ярусом антресолей (до 2950 мм, +35% полезного объема)', 'K_height_pct' => 122],
    ],
    'facades' => [
        'F_SOFT' => ['name' => 'МДФ Soft-Touch с лазерной PUR-кромкой', 'R_facade' => 44000],
        'F_ENAMEL' => ['name' => 'Многослойная матовая эмаль (7 слоев RAL/NCS с ручной полировкой)', 'R_facade' => 56000],
        'F_FENIX' => ['name' => 'Итальянский нано-пластик Fenix NTM & натуральный шпон американского ореха', 'R_facade' => 68000],
    ],
    'tops' => [
        'T_HPL' => ['name' => 'Влагостойкий HPL-компакт с еврозапилом', 'R_top' => 14000],
        'T_ACRYLIC' => ['name' => 'Искусственный акриловый камень Grandex (бесшовная склейка)', 'R_top' => 24000],
        'T_QUARTZ' => ['name' => 'Кварцевый агломерат (защита от порезов ножом и горячей посуды до 280°C)', 'R_top' => 34000],
        'T_NONE' => ['name' => 'Без столешницы (для гардеробных, шкафов или под столешницу заказчика)', 'R_top' => 0],
    ],
    'hardware' => [
        'H_COMFORT' => ['name' => 'Комплект «Инженерный Комфорт» (скрытые направляющие с доводчиками, нагрузка до 30 кг)', 'R_hw' => 11000],
        'H_BLUM' => ['name' => 'Комплект «Премиум Австрия/Германия» (Blum Legrabox / Aventos HF, Hettich, нагрузка до 50 кг, 100 000 циклов)', 'R_hw' => 22000],
    ],
    'addons' => [
        'OPT_LED' => ['name' => 'Врезная теплая LED-подсветка 3000K в алюминиевом профиле с бесконтактным ИК-датчиком взмаха', 'price' => 18000],
        'OPT_GLASS' => ['name' => 'Витрина в черном анодированном профиле со стеклом Stopsol / рифленым стеклом Flutes', 'price' => 28000],
        'OPT_SINK_UNDER' => ['name' => 'Узел подстольного монтажа мойки с герметизацией и гигиеническим алюминиевым поддоном в базу', 'price' => 14000],
    ],
    'gifts' => [
        'GIFT_BLUEPRINT' => [
            'name' => 'Инженерная схема разводки электрики, розеток и водорозеток для ваших строителей',
            'specName' => 'Инженерная схема разводки электрики, розеток и водорозеток',
        ],
        'GIFT_SINK' => [
            'name' => 'Глубокая кварцевая мойка подстольного монтажа в цвет столешницы',
            'specName' => 'Глубокая кварцевая мойка подстольного монтажа в цвет столешницы',
        ],
        'GIFT_ORGANIZER' => [
            'name' => 'Металлический лоток-органайзер антрацит в ящик 600–800 мм',
            'specName' => 'Металлический лоток-органайзер антрацит в ящик 600–800 мм',
        ],
    ],
];

final class RequestException extends RuntimeException
{
    public int $status;
    public string $errorCode;
    public ?string $field;

    public function __construct(int $status, string $errorCode, ?string $field = null)
    {
        parent::__construct($errorCode);
        $this->status = $status;
        $this->errorCode = $errorCode;
        $this->field = $field;
    }
}

function requestFailure(string $errorCode, ?string $field = null, int $status = 422): void
{
    throw new RequestException($status, $errorCode, $field);
}

function calculateEstimatePhp(array $params): array
{
    global $TARIFFS;

    $layout = $params['layout'];
    $length_dm = $params['length_dm'];
    $height_tier = $params['height_tier'];
    $facade = $params['facade'];
    $top = $params['top'];
    $hardware = $params['hardware'];
    $promo_code = mb_strtoupper(trim($params['promo_code']), 'UTF-8');
    $uniqueAddons = array_values(array_unique($params['addons']));

    $layoutTariff = $TARIFFS['layouts'][$layout];
    $R_facade = $TARIFFS['facades'][$facade]['R_facade'];
    $K_height_pct = $TARIFFS['height_tiers'][$height_tier]['K_height_pct'];
    $K_layout_pct = $layoutTariff['K_layout_pct'];
    $A_layout = $layoutTariff['A_layout'];
    $R_top = $TARIFFS['tops'][$top]['R_top'];
    $R_hw = $TARIFFS['hardware'][$hardware]['R_hw'];

    $corpus_cost = (int) round(($length_dm * $R_facade * $K_height_pct * $K_layout_pct) / 10000000) * 100 + $A_layout;
    $top_cost = intdiv($length_dm * $R_top, 10);
    $hardware_cost = intdiv($length_dm * $R_hw, 10);
    $addons_cost = 0;

    foreach ($uniqueAddons as $addonCode) {
        $addons_cost += $TARIFFS['addons'][$addonCode]['price'];
    }

    $total_price = $corpus_cost + $top_cost + $hardware_cost + $addons_cost;
    $discount_amount = $promo_code === 'MONOLITH5'
        ? (int) round(($corpus_cost * 5) / 10000) * 100
        : 0;
    $final_price = $total_price - $discount_amount;
    $lead_time_days = $layoutTariff['lead_time_days'];

    return [
        'corpus_cost' => $corpus_cost,
        'top_cost' => $top_cost,
        'hardware_cost' => $hardware_cost,
        'addons_cost' => $addons_cost,
        'discount_amount' => $discount_amount,
        'total_price' => $total_price,
        'final_price' => $final_price,
        'lead_time_days' => $lead_time_days,
    ];
}

function validateRequest(array $payload): array
{
    global $TARIFFS;

    $allowedKeys = [
        'layout',
        'length_dm',
        'height_tier',
        'facade',
        'top',
        'hardware',
        'addons',
        'gift',
        'promo_code',
        'action_type',
        'name',
        'phone',
        'comment',
        'consent',
        'website',
    ];

    foreach (array_keys($payload) as $key) {
        if (!is_string($key) || !in_array($key, $allowedKeys, true)) {
            requestFailure('invalid_request');
        }
    }

    foreach (['layout', 'height_tier', 'facade', 'top', 'hardware', 'action_type'] as $field) {
        if (!array_key_exists($field, $payload) || !is_string($payload[$field])) {
            requestFailure('invalid_request', $field);
        }
    }

    $actionTypes = ['ACT_ESTIMATE', 'ACT_ENGINEER', 'ACT_SHOWROOM'];
    if (!array_key_exists($payload['layout'], $TARIFFS['layouts'])
        || !array_key_exists($payload['height_tier'], $TARIFFS['height_tiers'])
        || !array_key_exists($payload['facade'], $TARIFFS['facades'])
        || !array_key_exists($payload['top'], $TARIFFS['tops'])
        || !array_key_exists($payload['hardware'], $TARIFFS['hardware'])
        || !in_array($payload['action_type'], $actionTypes, true)) {
        requestFailure('invalid_request');
    }

    if (!array_key_exists('length_dm', $payload)
        || !is_int($payload['length_dm'])
        || $payload['length_dm'] < 15
        || $payload['length_dm'] > 80
        || $payload['length_dm'] % 5 !== 0) {
        requestFailure('invalid_length', 'length_dm');
    }

    if (!array_key_exists('addons', $payload)
        || !is_array($payload['addons'])
        || !array_is_list($payload['addons'])) {
        requestFailure('invalid_request', 'addons');
    }

    $addonCodes = [];
    foreach ($payload['addons'] as $addonCode) {
        if (!is_string($addonCode) || !array_key_exists($addonCode, $TARIFFS['addons'])) {
            requestFailure('invalid_request', 'addons');
        }
        $addonCodes[] = $addonCode;
    }
    $addonCodes = array_values(array_unique($addonCodes));
    if (count($addonCodes) > 3) {
        requestFailure('invalid_request', 'addons');
    }

    if (!array_key_exists('promo_code', $payload)
        || !is_string($payload['promo_code'])
        || mb_strlen($payload['promo_code'], 'UTF-8') > 40) {
        requestFailure('invalid_request', 'promo_code');
    }

    if (!array_key_exists('gift', $payload)
        || !is_string($payload['gift'])
        || ($payload['gift'] !== '' && !array_key_exists($payload['gift'], $TARIFFS['gifts']))) {
        requestFailure('invalid_request', 'gift');
    }

    if (!array_key_exists('name', $payload) || !is_string($payload['name'])) {
        requestFailure('invalid_name', 'name');
    }
    $name = trim($payload['name']);
    if (mb_strlen($name, 'UTF-8') < 2
        || mb_strlen($name, 'UTF-8') > 60
        || preg_match('/\p{L}/u', $name) !== 1
        || preg_match('/[\x00-\x1F\x7F]/u', $name) !== 0) {
        requestFailure('invalid_name', 'name');
    }

    if (!array_key_exists('phone', $payload) || !is_string($payload['phone'])) {
        requestFailure('invalid_phone', 'phone');
    }
    $phoneDigits = preg_replace('/\D/', '', $payload['phone']);
    if (!is_string($phoneDigits)) {
        requestFailure('invalid_phone', 'phone');
    }
    if (strlen($phoneDigits) === 11 && $phoneDigits[0] === '8') {
        $phoneDigits = '7' . substr($phoneDigits, 1);
    }
    if (preg_match('/^7\d{10}$/D', $phoneDigits) !== 1) {
        requestFailure('invalid_phone', 'phone');
    }

    $comment = '';
    if (array_key_exists('comment', $payload)) {
        if (!is_string($payload['comment'])) {
            requestFailure('invalid_request', 'comment');
        }
        $comment = trim($payload['comment']);
        if (mb_strlen($comment, 'UTF-8') > 200) {
            requestFailure('invalid_request', 'comment');
        }
    }

    if (!array_key_exists('consent', $payload) || $payload['consent'] !== true) {
        requestFailure('consent_required', 'consent');
    }

    $promoCode = mb_strtoupper(trim($payload['promo_code']), 'UTF-8');

    return [
        'layout' => $payload['layout'],
        'length_dm' => $payload['length_dm'],
        'height_tier' => $payload['height_tier'],
        'facade' => $payload['facade'],
        'top' => $payload['top'],
        'hardware' => $payload['hardware'],
        'addons' => $addonCodes,
        'gift' => $payload['gift'],
        'promo_code' => $promoCode,
        'action_type' => $payload['action_type'],
        'name' => $name,
        'phone' => '+' . $phoneDigits,
        'comment' => $comment,
    ];
}

function csvSafe(string $val): string
{
    $firstCharacter = $val[0] ?? '';
    if (in_array($firstCharacter, ['=', '+', '-', '@', "\t", "\r", "\n"], true)) {
        $val = "'" . $val;
    }

    return str_replace(["\r", "\n"], ' ', $val);
}

function isPathWithin(string $path, string $root): bool
{
    $root = rtrim($root, DIRECTORY_SEPARATOR);
    return $path === $root || str_starts_with($path, $root . DIRECTORY_SEPARATOR);
}

function formatSpecNumber(string $year, int $number): string
{
    return 'MNL-' . $year . '-' . str_pad((string) $number, 4, '0', STR_PAD_LEFT);
}

// Вызывать только под блокировкой файла: тогда два запроса не получат один номер.
function freeSpecNumber($handle, string $year, int $startNumber): string
{
    if (fseek($handle, 0, SEEK_SET) !== 0) {
        requestFailure('storage_unavailable', null, 500);
    }
    $taken = [];
    while (($line = fgetcsv($handle, null, ';', '"', '')) !== false) {
        $taken[$line[0] ?? ''] = true;
    }
    for ($step = 0; $step < 10000; $step++) {
        $candidate = formatSpecNumber($year, ($startNumber + $step) % 10000);
        if (!isset($taken[$candidate])) {
            return $candidate;
        }
    }
    requestFailure('storage_unavailable', null, 500);
}

function storeLead(array $params, array $estimate, string $year, int $startNumber): string
{
    global $TARIFFS;
    $storageDirectory = realpath(dirname(LEADS_PATH));
    $webRoot = realpath(__DIR__);

    if ($storageDirectory === false
        || $webRoot === false
        || !is_dir($storageDirectory)
        || !is_writable($storageDirectory)
        || isPathWithin($storageDirectory, $webRoot)) {
        requestFailure('storage_unavailable', null, 500);
    }

    $leadsPath = $storageDirectory . DIRECTORY_SEPARATOR . basename(LEADS_PATH);
    clearstatcache(true, $leadsPath);
    if (is_link($leadsPath)) {
        requestFailure('storage_unavailable', null, 500);
    }

    $resolvedLeadsPath = realpath($leadsPath);
    if ($resolvedLeadsPath !== false
        && (isPathWithin($resolvedLeadsPath, $webRoot) || !is_file($resolvedLeadsPath))) {
        requestFailure('storage_unavailable', null, 500);
    }

    $handle = @fopen($leadsPath, 'c+b');
    if ($handle === false) {
        requestFailure('storage_unavailable', null, 500);
    }
    if (!@chmod($leadsPath, 0640)) {
        fclose($handle);
        requestFailure('storage_unavailable', null, 500);
    }

    $locked = false;
    try {
        if (!flock($handle, LOCK_EX)) {
            requestFailure('storage_unavailable', null, 500);
        }
        $locked = true;
        $fileStat = fstat($handle);
        if (!is_array($fileStat)) {
            requestFailure('storage_unavailable', null, 500);
        }

        if ($fileStat['size'] === 0) {
            if (fwrite($handle, "\xEF\xBB\xBF") === false) {
                requestFailure('storage_unavailable', null, 500);
            }
            $headerRow = [
                'Номер спецификации',
                'Дата (UTC)',
                'Имя клиента',
                'Телефон',
                'Комментарий',
                'Планировка',
                'Длина (дм)',
                'Высота',
                'Фасады',
                'Столешница',
                'Фурнитура',
                'Доп. опции',
                'Подарок',
                'Промокод',
                'Тип заявки',
                'Корпус и фасады (руб.)',
                'Столешница (руб.)',
                'Фурнитура (руб.)',
                'Доп. опции (руб.)',
                'Скидка (руб.)',
                'Итого до скидки (руб.)',
                'Итого к оплате (руб.)',
                'Срок изготовления (дн.)',
            ];
            if (fputcsv($handle, $headerRow, ';', '"', '') === false) {
                requestFailure('storage_unavailable', null, 500);
            }
        }
        $specNumber = freeSpecNumber($handle, $year, $startNumber);
        if (fseek($handle, 0, SEEK_END) !== 0) {
            requestFailure('storage_unavailable', null, 500);
        }

        $actionLabels = [
            'ACT_ESTIMATE' => 'Получить смету',
            'ACT_ENGINEER' => 'Вызов инженера-замерщика',
            'ACT_SHOWROOM' => 'Запись в шоурум',
        ];
        $phoneDigits = ltrim($params['phone'], '+');
        $formattedPhone = preg_replace('/^7(\d{3})(\d{3})(\d{2})(\d{2})$/', '7 ($1) $2-$3-$4', $phoneDigits) ?? $phoneDigits;

        $addonNames = array_map(
            static fn(string $code): string => $TARIFFS['addons'][$code]['name'] ?? $code,
            $params['addons']
        );
        $giftName = $params['gift'] !== ''
            ? ($TARIFFS['gifts'][$params['gift']]['specName'] ?? $TARIFFS['gifts'][$params['gift']]['name'] ?? $params['gift'])
            : '';

        $textFields = [
            $specNumber,
            gmdate('Y-m-d H:i:s'),
            $params['name'],
            $formattedPhone,
            $params['comment'],
            $TARIFFS['layouts'][$params['layout']]['name'] ?? $params['layout'],
            $TARIFFS['height_tiers'][$params['height_tier']]['name'] ?? $params['height_tier'],
            $TARIFFS['facades'][$params['facade']]['name'] ?? $params['facade'],
            $TARIFFS['tops'][$params['top']]['name'] ?? $params['top'],
            $TARIFFS['hardware'][$params['hardware']]['name'] ?? $params['hardware'],
            implode(' | ', $addonNames),
            $giftName,
            $params['promo_code'],
            $actionLabels[$params['action_type']] ?? $params['action_type'],
        ];
        $textFields = array_map('csvSafe', $textFields);

        $row = [
            $textFields[0],
            $textFields[1],
            $textFields[2],
            $textFields[3],
            $textFields[4],
            $textFields[5],
            $params['length_dm'],
            $textFields[6],
            $textFields[7],
            $textFields[8],
            $textFields[9],
            $textFields[10],
            $textFields[11],
            $textFields[12],
            $textFields[13],
            $estimate['corpus_cost'],
            $estimate['top_cost'],
            $estimate['hardware_cost'],
            $estimate['addons_cost'],
            $estimate['discount_amount'],
            $estimate['total_price'],
            $estimate['final_price'],
            $estimate['lead_time_days'],
        ];

        if (fputcsv($handle, $row, ';', '"', '') === false || !fflush($handle)) {
            requestFailure('storage_unavailable', null, 500);
        }
    } finally {
        if ($locked) {
            flock($handle, LOCK_UN);
        }
        fclose($handle);
    }

    return $specNumber;
}

function processRequestBody(string $raw): array
{
    global $TARIFFS;

    if (strlen($raw) > MAX_BODY_BYTES) {
        requestFailure('body_too_large');
    }

    try {
        $payload = json_decode($raw, true, 16, JSON_THROW_ON_ERROR);
    } catch (JsonException $exception) {
        requestFailure('bad_json');
    }
    if (!is_array($payload)) {
        requestFailure('bad_json');
    }

    $allowedKeys = [
        'layout',
        'length_dm',
        'height_tier',
        'facade',
        'top',
        'hardware',
        'addons',
        'gift',
        'promo_code',
        'action_type',
        'name',
        'phone',
        'comment',
        'consent',
        'website',
    ];
    foreach (array_keys($payload) as $key) {
        if (!is_string($key) || !in_array($key, $allowedKeys, true)) {
            requestFailure('invalid_request');
        }
    }

    if (array_key_exists('website', $payload) && !is_string($payload['website'])) {
        requestFailure('invalid_request', 'website');
    }
    if (trim($payload['website'] ?? '') !== '') {
        return [
            'status' => 200,
            'body' => ['ok' => true, 'mode' => 'demo'],
        ];
    }

    $params = validateRequest($payload);
    $estimate = calculateEstimatePhp($params);

    if ($params['gift'] === 'GIFT_SINK' && $estimate['total_price'] < 350000) {
        requestFailure('invalid_gift', 'gift');
    }

    if (ORDER_MODE !== 'demo' && ORDER_MODE !== 'production') {
        requestFailure('config_error', null, 500);
    }

    $year = gmdate('Y');
    $number = random_int(0, 9999);
    $specNumber = ORDER_MODE === 'production'
        ? storeLead($params, $estimate, $year, $number)
        : formatSpecNumber($year, $number);

    return [
        'status' => 200,
        'body' => [
            'ok' => true,
            'mode' => ORDER_MODE,
            'spec_number' => $specNumber,
            'estimate' => $estimate,
        ],
    ];
}

function emitResponse(array $response): void
{
    if (PHP_SAPI !== 'cli') {
        http_response_code($response['status']);
    }
    echo json_encode($response['body'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
}

function handleRequestBody(string $raw): array
{
    try {
        return processRequestBody($raw);
    } catch (RequestException $exception) {
        $body = ['ok' => false, 'error' => $exception->errorCode];
        if ($exception->field !== null) {
            $body['field'] = $exception->field;
        }
        return ['status' => $exception->status, 'body' => $body];
    } catch (Throwable $exception) {
        error_log('send.php: internal request failure (' . get_class($exception) . ')');
        return ['status' => 500, 'body' => ['ok' => false, 'error' => 'server_error']];
    }
}

function validateOrigin(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        return;
    }
    if (!is_string($origin)) {
        requestFailure('origin_mismatch', null, 403);
    }

    $configuredHosts = getenv('MONOLITH_ALLOWED_HOSTS');
    $allowedHosts = is_string($configuredHosts)
        ? array_values(array_filter(array_map(
            static fn(string $host): string => strtolower(rtrim(trim($host), '.')),
            explode(',', $configuredHosts)
        ), static fn(string $host): bool => $host !== ''))
        : [];
    $originParts = parse_url($origin);
    $originHost = is_array($originParts) && isset($originParts['host']) && is_string($originParts['host'])
        ? strtolower(rtrim($originParts['host'], '.'))
        : '';

    if ($originHost === '' || !in_array($originHost, $allowedHosts, true)) {
        requestFailure('origin_mismatch', null, 403);
    }
}

function enforceRateLimit(): void
{
    $limitValue = getenv('MONOLITH_RATE_LIMIT_PER_MINUTE');
    $secret = getenv('MONOLITH_RATE_LIMIT_SECRET');
    $remoteAddress = $_SERVER['REMOTE_ADDR'] ?? '';

    if (!is_string($limitValue)
        || !ctype_digit($limitValue)
        || (int) $limitValue < 1
        || !is_string($secret)
        || strlen($secret) < 32
        || !is_string($remoteAddress)
        || $remoteAddress === '') {
        requestFailure('config_error', null, 500);
    }

    $storageDirectory = realpath(dirname(LEADS_PATH));
    $webRoot = realpath(__DIR__);
    if ($storageDirectory === false
        || $webRoot === false
        || !is_dir($storageDirectory)
        || !is_writable($storageDirectory)
        || isPathWithin($storageDirectory, $webRoot)) {
        requestFailure('config_error', null, 500);
    }

    $rateKey = substr(hash_hmac('sha256', $remoteAddress, $secret), 0, 48);
    $ratePath = $storageDirectory . DIRECTORY_SEPARATOR . 'rl_' . $rateKey . '.json';
    if (is_link($ratePath)) {
        requestFailure('config_error', null, 500);
    }

    $handle = @fopen($ratePath, 'c+b');
    if ($handle === false) {
        requestFailure('config_error', null, 500);
    }

    $locked = false;
    try {
        if (!flock($handle, LOCK_EX)) {
            requestFailure('config_error', null, 500);
        }
        $locked = true;
        $serializedTimes = stream_get_contents($handle);
        if (!is_string($serializedTimes)) {
            requestFailure('config_error', null, 500);
        }

        if ($serializedTimes === '') {
            $times = [];
        } else {
            try {
                $times = json_decode($serializedTimes, true, 4, JSON_THROW_ON_ERROR);
            } catch (JsonException $exception) {
                requestFailure('config_error', null, 500);
            }
            if (!is_array($times)) {
                requestFailure('config_error', null, 500);
            }
            foreach ($times as $timestamp) {
                if (!is_int($timestamp)) {
                    requestFailure('config_error', null, 500);
                }
            }
        }

        $now = time();
        $times = array_values(array_filter($times, static fn(int $timestamp): bool => $timestamp > $now - 60));
        if (count($times) >= (int) $limitValue) {
            requestFailure('rate_limit_exceeded', null, 429);
        }

        $times[] = $now;
        $serializedTimes = json_encode($times, JSON_THROW_ON_ERROR);
        if (!is_string($serializedTimes)
            || !ftruncate($handle, 0)
            || !rewind($handle)
            || fwrite($handle, $serializedTimes) !== strlen($serializedTimes)
            || !fflush($handle)) {
            requestFailure('config_error', null, 500);
        }
        if (!@chmod($ratePath, 0640)) {
            requestFailure('config_error', null, 500);
        }
    } finally {
        if ($locked) {
            flock($handle, LOCK_UN);
        }
        fclose($handle);
    }
}

function goldenVectors(): array
{
    return [
        'V-01' => [
            'params' => ['layout' => 'L_ISLAND', 'length_dm' => 40, 'height_tier' => 'H_CEILING', 'facade' => 'F_FENIX', 'top' => 'T_QUARTZ', 'hardware' => 'H_BLUM', 'addons' => ['OPT_LED', 'OPT_GLASS'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 416600, 'top_cost' => 136000, 'hardware_cost' => 88000, 'addons_cost' => 46000, 'discount_amount' => 0, 'total_price' => 686600, 'final_price' => 686600, 'lead_time_days' => 28],
        ],
        'V-02' => [
            'params' => ['layout' => 'L_CORNER', 'length_dm' => 35, 'height_tier' => 'H_CEILING', 'facade' => 'F_ENAMEL', 'top' => 'T_ACRYLIC', 'hardware' => 'H_BLUM', 'addons' => ['OPT_LED', 'OPT_SINK_UNDER'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 270200, 'top_cost' => 84000, 'hardware_cost' => 77000, 'addons_cost' => 32000, 'discount_amount' => 0, 'total_price' => 463200, 'final_price' => 463200, 'lead_time_days' => 24],
        ],
        'V-03' => [
            'params' => ['layout' => 'L_STRAIGHT', 'length_dm' => 30, 'height_tier' => 'H_CEILING', 'facade' => 'F_SOFT', 'top' => 'T_HPL', 'hardware' => 'H_COMFORT', 'addons' => ['OPT_LED'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 161000, 'top_cost' => 42000, 'hardware_cost' => 33000, 'addons_cost' => 18000, 'discount_amount' => 0, 'total_price' => 254000, 'final_price' => 254000, 'lead_time_days' => 20],
        ],
        'V-04' => [
            'params' => ['layout' => 'L_USHAPE', 'length_dm' => 45, 'height_tier' => 'H_CEILING', 'facade' => 'F_FENIX', 'top' => 'T_QUARTZ', 'hardware' => 'H_BLUM', 'addons' => ['OPT_LED', 'OPT_GLASS', 'OPT_SINK_UNDER'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 440100, 'top_cost' => 153000, 'hardware_cost' => 99000, 'addons_cost' => 60000, 'discount_amount' => 0, 'total_price' => 752100, 'final_price' => 752100, 'lead_time_days' => 26],
        ],
        'V-05' => [
            'params' => ['layout' => 'L_WARDROBE', 'length_dm' => 35, 'height_tier' => 'H_CEILING', 'facade' => 'F_FENIX', 'top' => 'T_NONE', 'hardware' => 'H_BLUM', 'addons' => ['OPT_LED', 'OPT_GLASS'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 290400, 'top_cost' => 0, 'hardware_cost' => 77000, 'addons_cost' => 46000, 'discount_amount' => 0, 'total_price' => 413400, 'final_price' => 413400, 'lead_time_days' => 18],
        ],
        'V-06' => [
            'params' => ['layout' => 'L_WARDROBE', 'length_dm' => 25, 'height_tier' => 'H_CEILING', 'facade' => 'F_SOFT', 'top' => 'T_NONE', 'hardware' => 'H_COMFORT', 'addons' => ['OPT_LED'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 134200, 'top_cost' => 0, 'hardware_cost' => 27500, 'addons_cost' => 18000, 'discount_amount' => 0, 'total_price' => 179700, 'final_price' => 179700, 'lead_time_days' => 18],
        ],
        'V-07' => [
            'params' => ['layout' => 'L_STRAIGHT', 'length_dm' => 15, 'height_tier' => 'H_STD', 'facade' => 'F_SOFT', 'top' => 'T_HPL', 'hardware' => 'H_COMFORT', 'addons' => [], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 66000, 'top_cost' => 21000, 'hardware_cost' => 16500, 'addons_cost' => 0, 'discount_amount' => 0, 'total_price' => 103500, 'final_price' => 103500, 'lead_time_days' => 20],
        ],
        'V-08' => [
            'params' => ['layout' => 'L_ISLAND', 'length_dm' => 80, 'height_tier' => 'H_CEILING', 'facade' => 'F_FENIX', 'top' => 'T_QUARTZ', 'hardware' => 'H_BLUM', 'addons' => ['OPT_LED', 'OPT_GLASS', 'OPT_SINK_UNDER'], 'promo_code' => 'MONOLITH5'],
            'expected' => ['corpus_cost' => 798200, 'top_cost' => 272000, 'hardware_cost' => 176000, 'addons_cost' => 60000, 'discount_amount' => 39900, 'total_price' => 1306200, 'final_price' => 1266300, 'lead_time_days' => 28],
        ],
        'V-09' => [
            'params' => ['layout' => 'L_STRAIGHT', 'length_dm' => 30, 'height_tier' => 'H_CEILING', 'facade' => 'F_SOFT', 'top' => 'T_HPL', 'hardware' => 'H_COMFORT', 'addons' => ['OPT_LED'], 'promo_code' => 'monolith5 '],
            'expected' => ['corpus_cost' => 161000, 'top_cost' => 42000, 'hardware_cost' => 33000, 'addons_cost' => 18000, 'discount_amount' => 8100, 'total_price' => 254000, 'final_price' => 245900, 'lead_time_days' => 20],
        ],
        'V-10' => [
            'params' => ['layout' => 'L_WARDROBE', 'length_dm' => 35, 'height_tier' => 'H_STD', 'facade' => 'F_SOFT', 'top' => 'T_NONE', 'hardware' => 'H_COMFORT', 'addons' => ['OPT_LED', 'OPT_LED'], 'promo_code' => ''],
            'expected' => ['corpus_cost' => 154000, 'top_cost' => 0, 'hardware_cost' => 38500, 'addons_cost' => 18000, 'discount_amount' => 0, 'total_price' => 210500, 'final_price' => 210500, 'lead_time_days' => 18],
        ],
        'V-11' => [
            'params' => ['layout' => 'L_ISLAND', 'length_dm' => 40, 'height_tier' => 'H_CEILING', 'facade' => 'F_FENIX', 'top' => 'T_QUARTZ', 'hardware' => 'H_BLUM', 'addons' => ['OPT_LED', 'OPT_GLASS'], 'promo_code' => 'MONOLITH5'],
            'expected' => ['corpus_cost' => 416600, 'top_cost' => 136000, 'hardware_cost' => 88000, 'addons_cost' => 46000, 'discount_amount' => 20800, 'total_price' => 686600, 'final_price' => 665800, 'lead_time_days' => 28],
        ],
    ];
}

function runSelfTest(): int
{
    if (!extension_loaded('mbstring')) {
        fwrite(STDERR, "SELFTEST FAILED: mbstring extension is required.\n");
        return 1;
    }

    $failures = [];
    $vectors = goldenVectors();
    foreach ($vectors as $vectorId => $vector) {
        $actual = calculateEstimatePhp($vector['params']);
        foreach ($vector['expected'] as $key => $expectedValue) {
            if (!array_key_exists($key, $actual) || $actual[$key] !== $expectedValue) {
                $failures[] = $vectorId . ' ' . $key;
            }
        }
    }

    if ($failures !== []) {
        fwrite(STDERR, "SELFTEST FAILED: " . implode(', ', $failures) . "\n");
        return 1;
    }

    fwrite(STDOUT, "SELFTEST V-01..V-11 PASSED: 11/11 OK\n");
    return 0;
}

function runCli(array $argv): int
{
    $mode = $argv[1] ?? '';
    if ($mode === '--selftest') {
        return runSelfTest();
    }

    if ($mode === '--stdin') {
        $raw = stream_get_contents(STDIN, MAX_BODY_BYTES + 1);
        if (!is_string($raw)) {
            $raw = '';
        }
        emitResponse(handleRequestBody($raw));
        return 0;
    }

    fwrite(STDERR, "Usage: php send.php --selftest | --stdin\n");
    return 2;
}

if (PHP_SAPI === 'cli') {
    exit(runCli($argv));
}

if (!extension_loaded('mbstring')) {
    emitResponse(['status' => 500, 'body' => ['ok' => false, 'error' => 'config_error']]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    emitResponse(['status' => 405, 'body' => ['ok' => false, 'error' => 'method_not_allowed']]);
    exit;
}

$contentType = strtolower(trim(explode(';', (string) ($_SERVER['CONTENT_TYPE'] ?? ''), 2)[0]));
if ($contentType !== 'application/json') {
    emitResponse(['status' => 415, 'body' => ['ok' => false, 'error' => 'unsupported_media_type']]);
    exit;
}

$contentLength = $_SERVER['CONTENT_LENGTH'] ?? '';
if (is_string($contentLength) && ctype_digit($contentLength) && (int) $contentLength > MAX_BODY_BYTES) {
    emitResponse(['status' => 422, 'body' => ['ok' => false, 'error' => 'body_too_large']]);
    exit;
}

$input = fopen('php://input', 'rb');
if ($input === false) {
    emitResponse(['status' => 500, 'body' => ['ok' => false, 'error' => 'server_error']]);
    exit;
}
$raw = stream_get_contents($input, MAX_BODY_BYTES + 1);
fclose($input);
if (!is_string($raw)) {
    emitResponse(['status' => 500, 'body' => ['ok' => false, 'error' => 'server_error']]);
    exit;
}
if (strlen($raw) > MAX_BODY_BYTES) {
    emitResponse(['status' => 422, 'body' => ['ok' => false, 'error' => 'body_too_large']]);
    exit;
}

try {
    validateOrigin();
    enforceRateLimit();
} catch (RequestException $exception) {
    $body = ['ok' => false, 'error' => $exception->errorCode];
    if ($exception->field !== null) {
        $body['field'] = $exception->field;
    }
    emitResponse(['status' => $exception->status, 'body' => $body]);
    exit;
} catch (Throwable $exception) {
    error_log('send.php: request middleware failure (' . get_class($exception) . ')');
    emitResponse(['status' => 500, 'body' => ['ok' => false, 'error' => 'server_error']]);
    exit;
}

emitResponse(handleRequestBody($raw));
