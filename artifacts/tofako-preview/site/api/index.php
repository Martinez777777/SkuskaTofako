<?php
/**
 * Tofako – PHP API Backend (WebSupport MariaDB + file-based uploads + SSR SEO)
 * Kompatibilné 1:1 s existujúcou tabuľkou `admin_config` v MariaDB.
 */

require_once __DIR__ . '/../config.php';

$requestUri = strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
$requestUri = '/' . trim($requestUri, '/');
$isApiRequest = ($requestUri === '/api' || strpos($requestUri, '/api/') === 0);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function connectMariaDb(): PDO {
    $dbPort = defined('DB_PORT') && DB_PORT ? ';port=' . DB_PORT : '';
    return new PDO(
        'mysql:host=' . DB_HOST . $dbPort . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
        ]
    );
}

function decodeRow($row) {
    if (!$row) return null;
    foreach (['sections','notices','popups','content','predajne','store_images','footer'] as $col) {
        if (isset($row[$col])) {
            $decoded = json_decode($row[$col], true);
            $row[$col] = is_array($decoded) ? $decoded : [];
        }
    }
    return $row;
}

function getOrCreateConfig(PDO $pdo) {
    $stmt = $pdo->query("SELECT * FROM admin_config WHERE id = 1 LIMIT 1");
    $row  = $stmt->fetch();
    if ($row) return decodeRow($row);

    $hash = password_hash('admin123', PASSWORD_BCRYPT);
    $dSections = ["praca"=>true,"galeria"=>true,"kontakt"=>true,"predajne"=>true,
                   "produkty"=>true,"chlebicky"=>true,"velkoodberatelia"=>true,"sviatocne"=>true];
    $dNotices  = [["id"=>"1783071005591","text"=>"Zzzu","enabled"=>true],
                  ["id"=>"1783071069193","text"=>"Bnd","enabled"=>true],
                  ["id"=>"1783854670569","text"=>"saSA","enabled"=>true]];
    $dPredajne = require __DIR__ . '/_default_predajne.php';
    $dFooter   = ["ico"=>"36190950","email"=>"bistro@tofako.sk","icdph"=>"SK2021696692",
                   "phone"=>"0908 753 993","address"=>"Družstevná 1189/7, Sečovce",
                   "facebook"=>"https://www.facebook.com/tofakosro",
                   "brandText"=>"Rodinná pekáreň od roku 1992. Každý deň pečieme čerstvé a poctivé pečivo pre vás a vašu rodinu.",
                   "copyright"=>"© 2025 Tofako plus s.r.o. Všetky práva vyhradené.",
                   "instagram"=>"https://www.instagram.com","companyName"=>"Tofako plus s.r.o."];
    $ins = $pdo->prepare("INSERT IGNORE INTO admin_config
        (id,password_hash,notices,popups,sections,content,predajne,store_images,footer)
        VALUES (1,?,?,?,?,?,?,?,?)");
    $ins->execute([
        $hash,
        json_encode($dNotices, JSON_UNESCAPED_UNICODE),
        json_encode([], JSON_UNESCAPED_UNICODE),
        json_encode($dSections, JSON_UNESCAPED_UNICODE),
        json_encode(new stdClass(), JSON_UNESCAPED_UNICODE),
        json_encode($dPredajne, JSON_UNESCAPED_UNICODE),
        json_encode(new stdClass(), JSON_UNESCAPED_UNICODE),
        json_encode($dFooter, JSON_UNESCAPED_UNICODE),
    ]);
    return decodeRow($pdo->query("SELECT * FROM admin_config WHERE id = 1")->fetch());
}

function asJsonObject($val) {
    if (!is_array($val) || empty($val)) return new stdClass();
    return $val;
}

function toPublicConfig($cfg) {
    return [
        'sections'    => asJsonObject($cfg['sections']     ?? []),
        'notices'     => array_values($cfg['notices']     ?? []),
        'popups'      => array_values($cfg['popups']      ?? []),
        'content'     => asJsonObject($cfg['content']      ?? []),
        'predajne'    => array_values($cfg['predajne']    ?? []),
        'storeImages' => asJsonObject($cfg['store_images'] ?? ($cfg['storeImages'] ?? [])),
        'footer'      => asJsonObject($cfg['footer']       ?? []),
    ];
}

function loadFallbackJsonConfig(): array {
    $jsonFile = __DIR__ . '/../site-config.json';
    if (file_exists($jsonFile)) {
        $parsed = json_decode((string)file_get_contents($jsonFile), true);
        if (is_array($parsed)) return $parsed;
    }
    return [
        'sections' => [],
        'notices' => [],
        'popups' => [],
        'content' => [],
        'predajne' => [],
        'storeImages' => [],
        'footer' => [],
    ];
}

function resolvePhpPublicBaseUrl(array $cfg): string {
    $canon = $cfg['content']['seo']['canonicalBase'] ?? '';
    if (is_string($canon) && trim($canon) !== '') {
        return rtrim(trim($canon), '/');
    }
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $proto = $https ? 'https' : 'http';
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? ($_SERVER['HTTP_HOST'] ?? 'localhost');
    return $proto . '://' . $host;
}

function parsePhpOpeningHours(string $hoursInput): array {
    $dayTokens = [
        ['/^(po|pondelok|mo|mon|monday)$/i', 'Monday'],
        ['/^(ut|utorok|tu|tue|tuesday)$/i', 'Tuesday'],
        ['/^(st|streda|we|wed|wednesday)$/i', 'Wednesday'],
        ['/^(št|st|štvrtok|stvrtok|th|thu|thursday)$/i', 'Thursday'],
        ['/^(pi|pia|piatok|fr|fri|friday)$/i', 'Friday'],
        ['/^(so|sobota|sa|sat|saturday)$/i', 'Saturday'],
        ['/^(ne|nedeľa|nedela|su|sun|sunday)$/i', 'Sunday'],
    ];
    $dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    $dayShort = [
        'Monday' => 'Mo', 'Tuesday' => 'Tu', 'Wednesday' => 'We',
        'Thursday' => 'Th', 'Friday' => 'Fr', 'Saturday' => 'Sa', 'Sunday' => 'Su',
    ];
    $resolveDay = function (string $raw) use ($dayTokens): ?string {
        $s = trim($raw);
        foreach ($dayTokens as $entry) {
            if (preg_match($entry[0], $s)) return $entry[1];
        }
        return null;
    };
    $specs = [];
    $compact = [];
    foreach (preg_split('/[\n,;]+/', trim($hoursInput)) as $segment) {
        $seg = trim((string)$segment);
        if ($seg === '') continue;
        if (!preg_match('/^(.+?)\s+(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})$/u', $seg, $m)) continue;
        $cleaned = preg_replace('/[–—]/u', '-', trim($m[1]));
        $days = [];
        if (strpos($cleaned, '-') !== false) {
            $parts = explode('-', $cleaned, 2);
            $d1 = $resolveDay($parts[0]);
            $d2 = $resolveDay($parts[1]);
            if ($d1 && $d2) {
                $i1 = array_search($d1, $dayOrder, true);
                $i2 = array_search($d2, $dayOrder, true);
                if ($i1 !== false && $i2 !== false && $i1 <= $i2) {
                    $days = array_slice($dayOrder, $i1, $i2 - $i1 + 1);
                }
            }
        } else {
            $single = $resolveDay($cleaned);
            if ($single) $days = [$single];
        }
        if (empty($days)) continue;
        $opens = strlen($m[2]) === 4 ? ('0' . $m[2]) : $m[2];
        $closes = strlen($m[3]) === 4 ? ('0' . $m[3]) : $m[3];
        $specs[] = [
            '@type' => 'OpeningHoursSpecification',
            'dayOfWeek' => count($days) === 1 ? $days[0] : $days,
            'opens' => $opens,
            'closes' => $closes,
        ];
        $dayTag = count($days) > 1
            ? ($dayShort[$days[0]] . '-' . $dayShort[$days[count($days) - 1]])
            : $dayShort[$days[0]];
        $compact[] = $dayTag . ' ' . $opens . '-' . $closes;
    }
    return ['specs' => $specs, 'compact' => $compact];
}

function renderPhpHtmlWithLiveSeo(string $rawHtml, string $pathname, string $baseUrl, array $cfg): string {
    $defaults = [
        '/' => ['label' => 'Úvod / O nás', 'title' => 'Tofako – Pekáreň | Čerstvé pečivo, chlebíčky a kanapky', 'description' => 'Tradičná rodinná pekáreň Tofako od roku 1992. Každý deň čerstvý chlieb, pečivo, chlebíčky, kanapky a zákusky v Sečovciach, Košiciach a okolí.'],
        '/produkty' => ['label' => 'Produkty', 'title' => 'Produkty – Čerstvý chlieb, pečivo a zákusky | Tofako', 'description' => 'Pozrite si ponuku pekárne Tofako: každý deň čerstvý chlieb, rožky, sladké a slané pečivo, chlebíčky, kanapky aj cukrárske výrobky na stiahnutie v PDF.'],
        '/chlebicky' => ['label' => 'Chlebíčky a kanapky', 'title' => 'Chlebíčky a kanapky na objednávku | Tofako – Pekáreň', 'description' => 'Ručne pripravované slovenské chlebíčky a miniatúrne kanapky na oslavy, svadby a firemné akcie. Objednajte v predajniach Tofako alebo telefonicky.'],
        '/predajne' => ['label' => 'Naše predajne', 'title' => 'Naše predajne – Sečovce, Košice, Trebišov | Tofako', 'description' => 'Nájdite najbližšiu predajňu Tofako v Sečovciach, Košiciach, Trebišove, Michalovciach, Vranove nad Topľou či Parchovanoch vrátane otváracích hodín.'],
        '/galeria' => ['label' => 'Galéria', 'title' => 'Galéria – Výrobky a predajne pekárne Tofako', 'description' => 'Fotogaléria čerstvého pečiva, chlebíčkov, cukrárskych výrobkov a našich predajní pekárne Tofako.'],
        '/velkoodberatelia' => ['label' => 'Veľkoodberatelia', 'title' => 'Veľkoodberatelia – Pečivo pre firmy a reštaurácie | Tofako', 'description' => 'Spoľahlivý rozvoz čerstvého pečiva pre reštaurácie, kaviarne, hotely, školy a obchody na východnom Slovensku s individuálnymi podmienkami.'],
        '/praca' => ['label' => 'Pracovné ponuky', 'title' => 'Pracovné ponuky – Kariéra v pekárni Tofako', 'description' => 'Pridajte sa k tímu rodinnej pekárne Tofako. Pozrite si aktuálne voľné pracovné miesta a benefity v stabilnej slovenskej firme.'],
        '/kontakt' => ['label' => 'Kontakt', 'title' => 'Kontakt a adresa pekárne | Tofako – Pekáreň', 'description' => 'Kontaktujte pekáreň Tofako plus s.r.o. v Sečovciach telefonicky na 0908 753 993 alebo e-mailom na bistro@tofako.sk.'],
        '/sviatocne' => ['label' => 'Otváracie hodiny - sviatky', 'title' => 'Otváracie hodiny počas sviatkov | Tofako – Pekáreň', 'description' => 'Aktuálne otváracie hodiny našich predajní Tofako počas vianočných a novoročných sviatkov.'],
    ];
    $normPath = rtrim($pathname, '/') ?: '/';
    $routeKey = isset($defaults[$normPath]) ? $normPath : '/';
    $defPage  = $defaults[$routeKey];

    $seo     = is_array($cfg['content']['seo'] ?? null) ? $cfg['content']['seo'] : [];
    $footer  = is_array($cfg['footer'] ?? null) ? $cfg['footer'] : [];
    $biz     = is_array($seo['business'] ?? null) ? $seo['business'] : [];
    $pages   = is_array($seo['pages'] ?? null) ? $seo['pages'] : [];
    $pageSeo = is_array($pages[$routeKey] ?? null) ? $pages[$routeKey] : [];

    $siteName = trim((string)($seo['siteName'] ?? '')) ?: 'Tofako – Pekáreň';
    $defTitle = trim((string)($seo['defaultTitle'] ?? '')) ?: $defaults['/']['title'];
    $defDesc  = trim((string)($seo['defaultDescription'] ?? '')) ?: $defaults['/']['description'];

    $title   = trim((string)($pageSeo['title'] ?? '')) ?: ($routeKey === '/' ? $defTitle : $defPage['title']);
    $desc    = trim((string)($pageSeo['description'] ?? '')) ?: ($routeKey === '/' ? $defDesc : $defPage['description']);
    $ogTitle = trim((string)($pageSeo['ogTitle'] ?? '')) ?: $title;
    $ogDesc  = trim((string)($pageSeo['ogDescription'] ?? '')) ?: $desc;
    $keywords = trim((string)($pageSeo['keywords'] ?? '')) ?: (trim((string)($seo['keywords'] ?? ''))
        ?: 'pekáreň Tofako, čerstvý chlieb, pečivo, chlebíčky, kanapky, zákusky, Sečovce, Košice, Trebišov, Michalovce, Vranov nad Topľou');

    $toAbs = function (string $val) use ($baseUrl): string {
        $v = trim($val) ?: '/tofako-logo.png';
        if (preg_match('#^https?://#i', $v)) return $v;
        return $baseUrl . (strpos($v, '/') === 0 ? '' : '/') . $v;
    };
    $esc = function (string $val): string {
        return htmlspecialchars($val, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    };

    $canonicalUrl = $baseUrl . ($routeKey === '/' ? '/' : $routeKey);
    $ogImg        = $toAbs((string)($seo['ogImage'] ?? '/tofako-logo.png'));
    $robots       = (($seo['robotsIndex'] ?? true) !== false && empty($pageSeo['noindex'])) ? 'index, follow' : 'noindex, nofollow';
    $legalName    = trim((string)($biz['legalName'] ?? '')) ?: 'Tofako plus s.r.o.';

    $sameAs = [];
    if (!empty($footer['facebook']) && is_string($footer['facebook'])) $sameAs[] = trim($footer['facebook']);
    if (!empty($footer['instagram']) && is_string($footer['instagram'])) $sameAs[] = trim($footer['instagram']);

    $parsedHours = parsePhpOpeningHours((string)($biz['openingHours'] ?? 'Mo-Fr 06:00-17:00, Sa 06:00-12:00'));
    $departments = [];
    if (is_array($cfg['predajne'] ?? null)) {
        foreach ($cfg['predajne'] as $city) {
            if (!is_array($city) || !is_array($city['stores'] ?? null)) continue;
            foreach ($city['stores'] as $st) {
                if (!is_array($st) || empty($st['title'])) continue;
                $dep = [
                    '@type' => 'Bakery',
                    'name'  => (trim((string)($biz['name'] ?? '')) ?: 'Tofako') . ' – ' . $st['title'],
                ];
                if (!empty($st['address'])) {
                    $dep['address'] = [
                        '@type' => 'PostalAddress',
                        'streetAddress' => $st['address'],
                        'addressLocality' => $city['city'] ?? '',
                        'addressCountry' => $biz['addressCountry'] ?? 'SK',
                    ];
                }
                if (is_array($st['contacts'] ?? null)) {
                    foreach ($st['contacts'] as $ct) {
                        if (is_array($ct) && !empty($ct['href']) && strpos((string)$ct['href'], 'tel:') === 0) {
                            $dep['telephone'] = substr((string)$ct['href'], 4);
                            break;
                        }
                    }
                }
                if (is_array($st['hours'] ?? null) && !empty($st['hours'])) {
                    $pairs = [];
                    foreach ($st['hours'] as $r) {
                        $pairs[] = trim((string)($r[0] ?? '')) . ' ' . trim((string)($r[1] ?? ''));
                    }
                    $parsedSt = parsePhpOpeningHours(implode(', ', $pairs));
                    if (!empty($parsedSt['specs'])) $dep['openingHoursSpecification'] = $parsedSt['specs'];
                }
                $departments[] = $dep;
            }
        }
    }

    $bakerySchema = [
        '@context' => 'https://schema.org',
        '@type' => 'Bakery',
        '@id' => $baseUrl . '/#bakery',
        'name' => trim((string)($biz['name'] ?? '')) ?: $siteName,
        'legalName' => $legalName,
        'description' => $defDesc,
        'url' => $baseUrl . '/',
        'logo' => $toAbs('/tofako-logo.png'),
        'image' => $ogImg,
        'foundingDate' => trim((string)($biz['foundingDate'] ?? '')) ?: '1992',
        'priceRange' => trim((string)($biz['priceRange'] ?? '')) ?: '€',
        'telephone' => trim((string)($biz['telephone'] ?? '')) ?: ($footer['phone'] ?? '+421908753993'),
        'email' => trim((string)($biz['email'] ?? '')) ?: ($footer['email'] ?? 'bistro@tofako.sk'),
        'servesCuisine' => 'Pekárenské výrobky, chlieb, pečivo, chlebíčky, kanapky, zákusky',
        'address' => [
            '@type' => 'PostalAddress',
            'streetAddress' => trim((string)($biz['streetAddress'] ?? '')) ?: ($footer['address'] ?? 'Družstevná 1189/7'),
            'addressLocality' => trim((string)($biz['addressLocality'] ?? '')) ?: 'Sečovce',
            'postalCode' => trim((string)($biz['postalCode'] ?? '')) ?: '078 01',
            'addressCountry' => trim((string)($biz['addressCountry'] ?? '')) ?: 'SK',
        ],
        'areaServed' => ['Sečovce', 'Košice', 'Trebišov', 'Michalovce', 'Vranov nad Topľou', 'Parchovany'],
    ];
    if (!empty($parsedHours['compact'])) $bakerySchema['openingHours'] = $parsedHours['compact'];
    if (!empty($parsedHours['specs']))   $bakerySchema['openingHoursSpecification'] = $parsedHours['specs'];
    if (!empty($sameAs))                 $bakerySchema['sameAs'] = $sameAs;
    if (!empty($departments))            $bakerySchema['department'] = $departments;

    $schemaPayload = ($routeKey === '/')
        ? $bakerySchema
        : [
            '@context' => 'https://schema.org',
            '@graph' => [
                $bakerySchema,
                [
                    '@type' => 'BreadcrumbList',
                    'itemListElement' => [
                        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Domov', 'item' => $baseUrl . '/'],
                        ['@type' => 'ListItem', 'position' => 2, 'name' => $defPage['label'], 'item' => $canonicalUrl],
                    ],
                ],
            ],
        ];

    $lines = [
        '    <title>' . $esc($title) . '</title>',
        '    <meta name="description" content="' . $esc($desc) . '" />',
        '    <meta name="keywords" content="' . $esc($keywords) . '" />',
        '    <meta name="author" content="' . $esc($legalName) . '" />',
        '    <meta name="robots" content="' . $esc($robots) . '" />',
        '    <meta name="theme-color" content="#3a3530" />',
        '    <link rel="canonical" id="tf-canonical" href="' . $esc($canonicalUrl) . '" />',
        '    <meta property="og:type" content="website" />',
        '    <meta property="og:locale" content="sk_SK" />',
        '    <meta property="og:site_name" content="' . $esc($siteName) . '" />',
        '    <meta property="og:url" content="' . $esc($canonicalUrl) . '" />',
        '    <meta property="og:title" content="' . $esc($ogTitle) . '" />',
        '    <meta property="og:description" content="' . $esc($ogDesc) . '" />',
        '    <meta property="og:image" content="' . $esc($ogImg) . '" />',
        '    <meta property="og:image:alt" content="' . $esc($ogTitle) . '" />',
        '    <meta name="twitter:card" content="summary_large_image" />',
        '    <meta name="twitter:title" content="' . $esc($ogTitle) . '" />',
        '    <meta name="twitter:description" content="' . $esc($ogDesc) . '" />',
        '    <meta name="twitter:image" content="' . $esc($ogImg) . '" />',
    ];
    if (!empty($seo['googleVerification']) && is_string($seo['googleVerification'])) {
        $lines[] = '    <meta name="google-site-verification" content="' . $esc(trim($seo['googleVerification'])) . '" />';
    }
    if (!empty($seo['facebookVerification']) && is_string($seo['facebookVerification'])) {
        $lines[] = '    <meta name="facebook-domain-verification" content="' . $esc(trim($seo['facebookVerification'])) . '" />';
    }
    $jsonLd = json_encode($schemaPayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    $jsonLd = str_replace('<', '\u003c', (string)$jsonLd);
    $lines[] = '    <script type="application/ld+json" id="tf-schema-jsonld">' . "\n" . $jsonLd . "\n    </script>";

    $replacement = "<!-- TF_SEO_START -->\n" . implode("\n", $lines) . "\n    <!-- TF_SEO_END -->";
    return preg_replace('/<!--\s*TF_SEO_START\s*-->[\s\S]*?<!--\s*TF_SEO_END\s*-->/', $replacement, $rawHtml, 1) ?? $rawHtml;
}

// =============================================
//  1. NON-API SEO ROUTES (/sitemap.xml, /robots.txt, HTML pages)
// =============================================
if (!$isApiRequest) {
    $cfg = null;
    try {
        $pdo = connectMariaDb();
        $cfg = getOrCreateConfig($pdo);
    } catch (Throwable $e) {
        $cfg = loadFallbackJsonConfig();
    }

    $base = resolvePhpPublicBaseUrl($cfg);

    if ($method === 'GET' && $requestUri === '/sitemap.xml') {
        $sections = is_array($cfg['sections'] ?? null) ? $cfg['sections'] : [];
        $seoPages = is_array($cfg['content']['seo']['pages'] ?? null) ? $cfg['content']['seo']['pages'] : [];
        $today = date('Y-m-d');
        $routes = [
            ['path' => '/', 'section' => null, 'prio' => '1.0', 'freq' => 'weekly'],
            ['path' => '/produkty', 'section' => 'produkty', 'prio' => '0.9', 'freq' => 'weekly'],
            ['path' => '/chlebicky', 'section' => 'chlebicky', 'prio' => '0.9', 'freq' => 'weekly'],
            ['path' => '/predajne', 'section' => 'predajne', 'prio' => '0.9', 'freq' => 'weekly'],
            ['path' => '/galeria', 'section' => 'galeria', 'prio' => '0.7', 'freq' => 'weekly'],
            ['path' => '/velkoodberatelia', 'section' => 'velkoodberatelia', 'prio' => '0.7', 'freq' => 'monthly'],
            ['path' => '/praca', 'section' => 'praca', 'prio' => '0.7', 'freq' => 'weekly'],
            ['path' => '/kontakt', 'section' => 'kontakt', 'prio' => '0.8', 'freq' => 'monthly'],
            ['path' => '/sviatocne', 'section' => 'sviatocne', 'prio' => '0.6', 'freq' => 'weekly'],
        ];
        $urls = [];
        foreach ($routes as $r) {
            if ($r['section'] !== null && isset($sections[$r['section']]) && $sections[$r['section']] === false) continue;
            if (!empty($seoPages[$r['path']]['noindex'])) continue;
            $loc = htmlspecialchars($base . $r['path'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $urls[] = "  <url>\n    <loc>{$loc}</loc>\n    <lastmod>{$today}</lastmod>\n    <changefreq>{$r['freq']}</changefreq>\n    <priority>{$r['prio']}</priority>\n  </url>";
        }
        header('Content-Type: application/xml; charset=utf-8');
        header('Cache-Control: no-cache');
        echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n" . implode("\n", $urls) . "\n</urlset>\n";
        exit;
    }

    if ($method === 'GET' && $requestUri === '/robots.txt') {
        $robotsIndex = ($cfg['content']['seo']['robotsIndex'] ?? true) !== false;
        header('Content-Type: text/plain; charset=utf-8');
        header('Cache-Control: no-cache');
        if ($robotsIndex) {
            echo "User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {$base}/sitemap.xml\n";
        } else {
            echo "User-agent: *\nDisallow: /\n";
        }
        exit;
    }

    $ext = pathinfo($requestUri, PATHINFO_EXTENSION);
    if ($ext !== '' && !in_array(strtolower($ext), ['html', 'htm'], true)) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Not found';
        exit;
    }

    $indexFile = __DIR__ . '/../index.html';
    if (!file_exists($indexFile)) {
        http_response_code(404);
        echo 'index.html not found';
        exit;
    }
    $rawHtml = (string)file_get_contents($indexFile);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-cache');
    echo renderPhpHtmlWithLiveSeo($rawHtml, $requestUri, $base, $cfg);
    exit;
}

// =============================================
//  2. JSON API (/api/*)
// =============================================
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($method === 'OPTIONS') { http_response_code(200); exit; }

try {
    $pdo = connectMariaDb();
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB: ' . $e->getMessage()]);
    exit;
}

$path = substr($requestUri, 4);
$path = '/' . ltrim($path ?: '/', '/');

$body = [];
$ct   = $_SERVER['CONTENT_TYPE'] ?? '';
if ($method !== 'GET' && strpos($ct, 'application/json') !== false) {
    $raw = file_get_contents('php://input');
    if ($raw) $body = json_decode($raw, true) ?? [];
} elseif ($method !== 'GET') {
    $body = $_POST;
    if (!$body) { $raw = file_get_contents('php://input'); if ($raw) $body = json_decode($raw, true) ?? []; }
}

function jsonOk($data = [], $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function jsonErr($msg, $status = 400) { jsonOk(['error' => $msg], $status); }

function requireAuth(PDO $pdo) {
    $auth = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? (function_exists('getallheaders') ? (getallheaders()['Authorization'] ?? '') : '')
        ?? '';
    if (!preg_match('/^Bearer\s+(.+)$/i', $auth, $m)) jsonErr('Unauthorized', 401);
    $cfg = getOrCreateConfig($pdo);
    if (!password_verify($m[1], $cfg['password_hash'])) jsonErr('Unauthorized', 401);
    return $cfg;
}

function setCol(PDO $pdo, string $col, $value) {
    $pdo->prepare("UPDATE admin_config SET `$col` = ? WHERE id = 1")
        ->execute([json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
}

function lockUpdateContent(PDO $pdo, callable $fn) {
    $pdo->beginTransaction();
    try {
        $raw     = $pdo->query("SELECT content FROM admin_config WHERE id = 1")->fetchColumn();
        $content = $raw ? (json_decode($raw, true) ?? []) : [];
        $content = $fn($content);
        $pdo->prepare("UPDATE admin_config SET content = ? WHERE id = 1")
            ->execute([json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        $pdo->commit();
    } catch (Exception $e) { $pdo->rollBack(); throw $e; }
    return getOrCreateConfig($pdo);
}

function lockUpdateStoreImages(PDO $pdo, callable $fn) {
    $pdo->beginTransaction();
    try {
        $raw  = $pdo->query("SELECT store_images FROM admin_config WHERE id = 1")->fetchColumn();
        $imgs = $raw ? (json_decode($raw, true) ?? []) : [];
        $imgs = $fn($imgs);
        $pdo->prepare("UPDATE admin_config SET store_images = ? WHERE id = 1")
            ->execute([json_encode($imgs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        $pdo->commit();
    } catch (Exception $e) { $pdo->rollBack(); throw $e; }
    return getOrCreateConfig($pdo);
}

function uploadsRoot() {
    return rtrim($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__), '/') . '/uploads';
}
function ensureDir(string $dir) {
    if (!is_dir($dir)) mkdir($dir, 0755, true);
}
function guessExt(string $origName, string $mime): string {
    $extMap = ['image/jpeg'=>'jpg','image/png'=>'png','image/gif'=>'gif',
               'image/webp'=>'webp','image/svg+xml'=>'svg','application/pdf'=>'pdf'];
    if (isset($extMap[$mime])) return $extMap[$mime];
    $p = strrpos($origName, '.');
    return $p !== false ? strtolower(substr($origName, $p+1)) : 'bin';
}
function saveUpload(string $field, string $subdir, ?string $fixedName = null): string {
    $f = $_FILES[$field] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) jsonErr('Chýba súbor alebo chyba nahrávania');
    $mime = mime_content_type($f['tmp_name']);
    $ext  = guessExt($f['name'], $mime);
    $name = $fixedName ? ($fixedName . '.' . $ext) : (time() . '_' . mt_rand(100,999) . '.' . $ext);
    $dir  = uploadsRoot() . '/' . $subdir;
    ensureDir($dir);
    $dest = $dir . '/' . $name;
    if (!move_uploaded_file($f['tmp_name'], $dest)) jsonErr('Nepodarilo sa uložiť súbor na disk');
    return '/uploads/' . $subdir . '/' . $name;
}
function deleteFile(string $url) {
    if (!$url || strpos($url, '/uploads/') !== 0) return;
    $path = uploadsRoot() . substr($url, 8);
    if (file_exists($path)) @unlink($path);
}
function validateImageField(string $field = 'image') {
    $f = $_FILES[$field] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) jsonErr('Chýba obrázok');
    $mime = mime_content_type($f['tmp_name']);
    if (strpos($mime, 'image/') !== 0) jsonErr('Povolené sú iba obrázky');
    if ($f['size'] > 16 * 1024 * 1024) jsonErr('Obrázok je príliš veľký (max 16 MB)');
}
function validateFileField(string $field = 'file') {
    $f = $_FILES[$field] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) jsonErr('Chýba súbor');
    $mime = mime_content_type($f['tmp_name']);
    if (strpos($mime, 'image/') !== 0 && $mime !== 'application/pdf') jsonErr('Povolené sú obrázky alebo PDF');
    if ($f['size'] > 64 * 1024 * 1024) jsonErr('Súbor je príliš veľký (max 64 MB)');
}

// ---- API ROUTY ----

if ($method === 'GET' && $path === '/healthz') jsonOk(['status' => 'ok', 'db' => 'mariadb']);

if ($method === 'GET' && $path === '/admin/config') {
    jsonOk(toPublicConfig(getOrCreateConfig($pdo)));
}

if ($method === 'GET' && preg_match('#^/produkty-download/([^/]+)$#', $path, $m)) {
    $key       = $m[1];
    $validKeys = ['chlebicky', 'kanapky', 'katalog'];
    if (!in_array($key, $validKeys, true)) { http_response_code(404); echo json_encode(['error'=>'Not found']); exit; }
    $cfg       = getOrCreateConfig($pdo);
    $downloads = ($cfg['content']['produktyDownloads'] ?? []);
    $item      = $downloads[$key] ?? null;
    if (!$item) { http_response_code(404); echo json_encode(['error'=>'Súbor nebol nahraný']); exit; }
    if (!empty($item['url'])) {
        $filePath = uploadsRoot() . substr($item['url'], 8);
        if (!file_exists($filePath)) { http_response_code(404); echo json_encode(['error'=>'Súbor neexistuje na disku']); exit; }
        $mime = mime_content_type($filePath);
        header('Content-Type: ' . $mime);
        header('Content-Disposition: attachment; filename="' . addslashes($item['filename'] ?? basename($filePath)) . '"');
        header('Content-Length: ' . filesize($filePath));
        if (ob_get_level()) ob_clean();
        flush();
        readfile($filePath);
        exit;
    } elseif (!empty($item['data'])) {
        $buf = base64_decode($item['data']);
        header('Content-Type: ' . ($item['mimeType'] ?? 'application/octet-stream'));
        header('Content-Disposition: attachment; filename="' . addslashes($item['filename'] ?? 'download') . '"');
        header('Content-Length: ' . strlen($buf));
        if (ob_get_level()) ob_clean();
        flush();
        echo $buf;
        exit;
    }
    http_response_code(404); echo json_encode(['error'=>'Neplatný záznam']); exit;
}

if ($method === 'POST' && $path === '/admin/login') {
    $password = $body['password'] ?? null;
    if (!$password) jsonErr('Chýba heslo');
    $cfg = getOrCreateConfig($pdo);
    if (!password_verify($password, $cfg['password_hash'])) jsonOk(['ok'=>false,'error'=>'Nesprávne heslo'], 401);
    jsonOk(['ok' => true]);
}

if ($method === 'POST' && $path === '/admin/change-password') {
    requireAuth($pdo);
    $newPass = $body['newPassword'] ?? null;
    if (!$newPass || strlen($newPass) < 4) jsonOk(['ok'=>false,'error'=>'Heslo musí mať aspoň 4 znaky'], 400);
    $pdo->prepare("UPDATE admin_config SET password_hash = ? WHERE id = 1")->execute([password_hash($newPass, PASSWORD_BCRYPT)]);
    jsonOk(['ok' => true]);
}

if ($method === 'PUT' && $path === '/admin/config') {
    requireAuth($pdo);
    $patch = [];
    foreach (['content','popups','sections'] as $k) if (isset($body[$k])) $patch[$k] = $body[$k];
    if (empty($patch)) jsonErr('Žiadne polia');
    getOrCreateConfig($pdo);
    foreach ($patch as $col => $val) setCol($pdo, $col, $val);
    jsonOk(array_merge(['ok'=>true], toPublicConfig(getOrCreateConfig($pdo))));
}

if ($method === 'PUT' && $path === '/admin/notices') {
    requireAuth($pdo);
    if (!isset($body['notices']) || !is_array($body['notices'])) jsonErr('notices musí byť pole');
    getOrCreateConfig($pdo); setCol($pdo, 'notices', $body['notices']);
    jsonOk(array_merge(['ok'=>true], toPublicConfig(getOrCreateConfig($pdo))));
}

if ($method === 'PUT' && $path === '/admin/footer') {
    requireAuth($pdo);
    if (!isset($body['footer']) || !is_array($body['footer'])) jsonErr('footer musí byť objekt');
    getOrCreateConfig($pdo); setCol($pdo, 'footer', $body['footer']);
    jsonOk(array_merge(['ok'=>true], toPublicConfig(getOrCreateConfig($pdo))));
}

if ($method === 'PUT' && $path === '/admin/predajne') {
    requireAuth($pdo);
    if (!isset($body['predajne']) || !is_array($body['predajne'])) jsonErr('predajne musí byť pole');
    getOrCreateConfig($pdo); setCol($pdo, 'predajne', $body['predajne']);
    jsonOk(array_merge(['ok'=>true], toPublicConfig(getOrCreateConfig($pdo))));
}

if ($method === 'POST' && $path === '/admin/store-image') {
    requireAuth($pdo);
    $storeTitle = $_POST['store'] ?? '';
    $storeDir   = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $storeTitle);
    $type       = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $_POST['type'] ?? '');
    if (!$storeTitle || !$type) jsonErr('Chýba store alebo type');
    validateImageField('image');
    $url = saveUpload('image', 'stores/' . $storeDir, $type);
    getOrCreateConfig($pdo);
    $updated = lockUpdateStoreImages($pdo, function($imgs) use ($storeTitle, $type, $url) {
        if (!isset($imgs[$storeTitle])) $imgs[$storeTitle] = [];
        $imgs[$storeTitle][$type] = $url;
        return $imgs;
    });
    jsonOk(['ok'=>true, 'url'=>$url, 'storeImages'=>asJsonObject($updated['store_images'])]);
}

if ($method === 'DELETE' && $path === '/admin/store-image') {
    requireAuth($pdo);
    $raw = file_get_contents('php://input');
    $b   = $raw ? (json_decode($raw, true) ?? []) : $body;
    $storeTitle = $b['store'] ?? null;
    $type       = $b['type']  ?? null;
    if (!$storeTitle || !$type) jsonErr('Chýba store alebo type');
    getOrCreateConfig($pdo);
    $updated = lockUpdateStoreImages($pdo, function($imgs) use ($storeTitle, $type) {
        $old = $imgs[$storeTitle][$type] ?? null;
        if ($old) deleteFile($old);
        if (isset($imgs[$storeTitle][$type])) { unset($imgs[$storeTitle][$type]); if (empty($imgs[$storeTitle])) unset($imgs[$storeTitle]); }
        return $imgs;
    });
    jsonOk(['ok'=>true, 'storeImages'=>asJsonObject($updated['store_images'])]);
}

if ($method === 'POST' && $path === '/admin/produkty-download') {
    requireAuth($pdo);
    $validKeys = ['chlebicky', 'kanapky', 'katalog'];
    $key = $_POST['key'] ?? null;
    if (!$key || !in_array($key, $validKeys, true)) jsonErr('Neplatný kľúč');
    validateFileField('file');
    $origName = $_FILES['file']['name'] ?? 'download';
    $url      = saveUpload('file', 'downloads', $key . '_' . time());
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($key, $origName, $url) {
        $old = $content['produktyDownloads'][$key]['url'] ?? null;
        if ($old) deleteFile($old);
        if (!isset($content['produktyDownloads'])) $content['produktyDownloads'] = [];
        $content['produktyDownloads'][$key] = ['filename' => $origName, 'url' => $url];
        return $content;
    });
    jsonOk(['ok'=>true, 'key'=>$key, 'url'=>$url, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'DELETE' && $path === '/admin/produkty-download') {
    requireAuth($pdo);
    $validKeys = ['chlebicky', 'kanapky', 'katalog'];
    $raw = file_get_contents('php://input');
    $b   = $raw ? (json_decode($raw, true) ?? []) : $body;
    $key = $b['key'] ?? null;
    if (!$key || !in_array($key, $validKeys, true)) jsonErr('Neplatný kľúč');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($key) {
        $old = $content['produktyDownloads'][$key]['url'] ?? null;
        if ($old) deleteFile($old);
        if (isset($content['produktyDownloads'][$key])) unset($content['produktyDownloads'][$key]);
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'POST' && $path === '/admin/export') {
    requireAuth($pdo);
    jsonOk(toPublicConfig(getOrCreateConfig($pdo)));
}

if ($method === 'POST' && $path === '/admin/hero-slide') {
    requireAuth($pdo);
    validateImageField('image');
    $id  = (string)(time() * 1000 + mt_rand(0, 999));
    $url = saveUpload('image', 'hero');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id, $url) {
        if (!isset($content['heroSlides']) || !is_array($content['heroSlides'])) $content['heroSlides'] = [];
        $content['heroSlides'][] = ['id'=>$id, 'url'=>$url];
        return $content;
    });
    jsonOk(['ok'=>true, 'id'=>$id, 'url'=>$url, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'DELETE' && $path === '/admin/hero-slide') {
    requireAuth($pdo);
    $raw = file_get_contents('php://input');
    $b   = $raw ? (json_decode($raw, true) ?? []) : $body;
    $id  = $b['id'] ?? null;
    if (!$id) jsonErr('Chýba id');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id) {
        if (isset($content['heroSlides']) && is_array($content['heroSlides'])) {
            foreach ($content['heroSlides'] as $s) {
                if (($s['id'] ?? '') === $id) { deleteFile($s['url'] ?? ''); break; }
            }
            $content['heroSlides'] = array_values(array_filter($content['heroSlides'], fn($s) => ($s['id']??'') !== $id));
        }
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

$validAboutKeys = ['grid22_0','grid22_1','grid22_2','grid22_3','grid23_0','grid23_1','grid23_2'];
if ($method === 'POST' && $path === '/admin/about-image') {
    requireAuth($pdo);
    $key = $_POST['key'] ?? null;
    if (!$key || !in_array($key, $validAboutKeys, true)) jsonErr('Neplatný kľúč');
    validateImageField('image');
    $url = saveUpload('image', 'about', $key);
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($key, $url) {
        if (!isset($content['aboutImages'])) $content['aboutImages'] = [];
        $content['aboutImages'][$key] = $url;
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'DELETE' && $path === '/admin/about-image') {
    requireAuth($pdo);
    $raw = file_get_contents('php://input');
    $b   = $raw ? (json_decode($raw, true) ?? []) : $body;
    $key = $b['key'] ?? null;
    if (!$key) jsonErr('Chýba key');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($key) {
        $old = $content['aboutImages'][$key] ?? null;
        if ($old) deleteFile($old);
        if (isset($content['aboutImages'][$key])) unset($content['aboutImages'][$key]);
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'POST' && $path === '/admin/gallery-image') {
    requireAuth($pdo);
    validateImageField('image');
    $id  = (string)(time() * 1000 + mt_rand(0, 999));
    $url = saveUpload('image', 'gallery');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id, $url) {
        if (!isset($content['galleryImages']) || !is_array($content['galleryImages'])) $content['galleryImages'] = [];
        $content['galleryImages'][] = ['id'=>$id, 'url'=>$url];
        return $content;
    });
    jsonOk(['ok'=>true, 'id'=>$id, 'url'=>$url, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'DELETE' && $path === '/admin/gallery-image') {
    requireAuth($pdo);
    $raw = file_get_contents('php://input');
    $b   = $raw ? (json_decode($raw, true) ?? []) : $body;
    $id  = $b['id'] ?? null;
    if (!$id) jsonErr('Chýba id');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id) {
        if (isset($content['galleryImages']) && is_array($content['galleryImages'])) {
            foreach ($content['galleryImages'] as $img) {
                if (($img['id']??'') === $id) { deleteFile($img['url']??''); break; }
            }
            $content['galleryImages'] = array_values(array_filter($content['galleryImages'], fn($img) => ($img['id']??'') !== $id));
        }
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'POST' && $path === '/admin/chlebicky-image') {
    requireAuth($pdo);
    validateImageField('image');
    $id  = (string)(time() * 1000 + mt_rand(0, 999));
    $url = saveUpload('image', 'chlebicky');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id, $url) {
        if (!isset($content['chlebickyImages']) || !is_array($content['chlebickyImages'])) $content['chlebickyImages'] = [];
        $content['chlebickyImages'][] = ['id'=>$id, 'url'=>$url];
        return $content;
    });
    jsonOk(['ok'=>true, 'id'=>$id, 'url'=>$url, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'DELETE' && $path === '/admin/chlebicky-image') {
    requireAuth($pdo);
    $raw = file_get_contents('php://input');
    $b   = $raw ? (json_decode($raw, true) ?? []) : $body;
    $id  = $b['id'] ?? null;
    if (!$id) jsonErr('Chýba id');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id) {
        if (isset($content['chlebickyImages']) && is_array($content['chlebickyImages'])) {
            foreach ($content['chlebickyImages'] as $img) {
                if (($img['id']??'') === $id) { deleteFile($img['url']??''); break; }
            }
            $content['chlebickyImages'] = array_values(array_filter($content['chlebickyImages'], fn($img) => ($img['id']??'') !== $id));
        }
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'PUT' && $path === '/admin/praca') {
    requireAuth($pdo);
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($body) {
        if (array_key_exists('pracaBenefits', $body)) $content['pracaBenefits'] = $body['pracaBenefits'];
        if (array_key_exists('pracaPonuky',   $body)) $content['pracaPonuky']   = $body['pracaPonuky'];
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'POST' && $path === '/admin/praca-image') {
    requireAuth($pdo);
    $id = $_POST['id'] ?? null;
    if (!$id) jsonErr('Chýba id');
    validateImageField('image');
    $url = saveUpload('image', 'praca', 'job_' . preg_replace('/[^a-zA-Z0-9]/', '_', $id));
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($id, $url) {
        $ponuky = is_array($content['pracaPonuky'] ?? null) ? $content['pracaPonuky'] : [];
        foreach ($ponuky as &$p) { if (($p['id']??'') === $id) { $p['imageUrl'] = $url; break; } }
        unset($p);
        $content['pracaPonuky'] = $ponuky;
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'PUT' && $path === '/admin/sviatocne') {
    requireAuth($pdo);
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($body) {
        if (array_key_exists('sviatocneText', $body)) $content['sviatocneText'] = $body['sviatocneText'];
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'POST' && $path === '/admin/sviatocne-image') {
    requireAuth($pdo);
    validateImageField('image');
    $url = saveUpload('image', 'sviatocne', 'sviatocne');
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($url) {
        $old = $content['sviatocneImage'] ?? null;
        if ($old) deleteFile($old);
        $content['sviatocneImage'] = $url;
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

if ($method === 'PUT' && $path === '/admin/velkoodberatelia') {
    requireAuth($pdo);
    $velkoContact = $body['velkoContact'] ?? null;
    if (!$velkoContact || !is_array($velkoContact) || array_keys($velkoContact) === range(0, count($velkoContact)-1)) {
        jsonErr('velkoContact musí byť objekt');
    }
    getOrCreateConfig($pdo);
    $updated = lockUpdateContent($pdo, function($content) use ($velkoContact) {
        $content['velkoContact'] = $velkoContact;
        return $content;
    });
    jsonOk(['ok'=>true, 'content'=>asJsonObject($updated['content'])]);
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint neexistuje: ' . $method . ' ' . $path]);
