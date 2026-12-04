<!DOCTYPE html>
<html lang="sk">
<head>
<meta charset="UTF-8">
<title>Tofako – Inštalácia</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 700px; margin: 60px auto; padding: 0 20px; }
  h1 { color: #1a1208; }
  .ok   { color: #2a7a2a; font-weight: bold; }
  .err  { color: #a00;    font-weight: bold; }
  .warn { color: #a06000; }
  .box  { border: 2px solid #ffe066; background: #fffbe6; border-radius: 8px; padding: 18px 22px; margin: 20px 0; }
  .btn  { display: inline-block; margin-top: 18px; padding: 12px 28px; background: #1a1208; color: #ffe066;
          text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; }
  .del  { color: #888; font-size: 13px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 14px; }
  li    { margin: 6px 0; }
</style>
</head>
<body>
<h1>🥖 Tofako – Inštalácia</h1>
<?php
require_once __DIR__ . '/config.php';

$errors = [];
$steps  = [];

// 1. DB spojenie
try {
    $dbPort = defined('DB_PORT') && DB_PORT ? ';port=' . DB_PORT : '';
    $pdo = new PDO(
        'mysql:host=' . DB_HOST . $dbPort . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER,
        DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
    $steps[] = '<span class="ok">✓</span> Pripojenie k MariaDB/MySQL databáze OK';
} catch (PDOException $e) {
    $errors[] = 'Databáza: ' . $e->getMessage();
}

// 2. Vytvorenie tabuľky (kompatibilná s existujúcou MariaDB štruktúrou)
if (empty($errors)) {
    try {
        $pdo->exec("CREATE TABLE IF NOT EXISTS `admin_config` (
            `id`            INT UNSIGNED NOT NULL DEFAULT 1,
            `password_hash` TEXT NOT NULL,
            `notices`       LONGTEXT NOT NULL DEFAULT ('[]'),
            `popups`        LONGTEXT NOT NULL DEFAULT ('[]'),
            `sections`      LONGTEXT NOT NULL DEFAULT ('{}'),
            `content`       LONGTEXT NOT NULL DEFAULT ('{}'),
            `predajne`      LONGTEXT NOT NULL DEFAULT ('[]'),
            `store_images`  LONGTEXT NOT NULL DEFAULT ('{}'),
            `footer`        LONGTEXT NOT NULL DEFAULT ('{}'),
            `updated_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
        $steps[] = '<span class="ok">✓</span> Tabuľka <code>admin_config</code> OK';
    } catch (PDOException $e) {
        $errors[] = 'Vytvorenie tabuľky: ' . $e->getMessage();
    }
}

// 3. Predvolené dáta (iba ak záznam id=1 ešte neexistuje)
if (empty($errors)) {
    $exists = (int)$pdo->query("SELECT COUNT(*) FROM admin_config WHERE id=1")->fetchColumn() > 0;
    if (!$exists) {
        $hash = password_hash('admin123', PASSWORD_BCRYPT);
        $defaultSections = ["praca"=>true,"galeria"=>true,"kontakt"=>true,"predajne"=>true,
                             "produkty"=>true,"chlebicky"=>true,"velkoodberatelia"=>true,"sviatocne"=>true];
        $defaultNotices  = [["id"=>"1783071005591","text"=>"Zzzu","enabled"=>true],
                            ["id"=>"1783071069193","text"=>"Bnd","enabled"=>true],
                            ["id"=>"1783854670569","text"=>"saSA","enabled"=>true]];
        $defaultPredajne = require __DIR__ . '/api/_default_predajne.php';
        $defaultFooter   = ["ico"=>"36190950","email"=>"bistro@tofako.sk","icdph"=>"SK2021696692",
                             "phone"=>"0908 753 993","address"=>"Družstevná 1189/7, Sečovce",
                             "facebook"=>"https://www.facebook.com/tofakosro",
                             "brandText"=>"Rodinná pekáreň od roku 1992. Každý deň pečieme čerstvé a poctivé pečivo pre vás a vašu rodinu.",
                             "copyright"=>"© 2025 Tofako plus s.r.o. Všetky práva vyhradené.",
                             "instagram"=>"https://www.instagram.com","companyName"=>"Tofako plus s.r.o."];
        $stmt = $pdo->prepare("INSERT INTO admin_config
            (id,password_hash,notices,popups,sections,content,predajne,store_images,footer) VALUES (1,?,?,?,?,?,?,?,?)");
        $stmt->execute([$hash,
            json_encode($defaultNotices, JSON_UNESCAPED_UNICODE),
            json_encode([], JSON_UNESCAPED_UNICODE),
            json_encode($defaultSections, JSON_UNESCAPED_UNICODE),
            json_encode(new stdClass(), JSON_UNESCAPED_UNICODE),
            json_encode($defaultPredajne, JSON_UNESCAPED_UNICODE),
            json_encode(new stdClass(), JSON_UNESCAPED_UNICODE),
            json_encode($defaultFooter, JSON_UNESCAPED_UNICODE),
        ]);
        $steps[] = '<span class="ok">✓</span> Predvolené dáta vložené';
    } else {
        $steps[] = '<span class="warn">⚠</span> Záznam v DB už existuje – vaše existujúce údaje zostali nedotknuté';
    }
}

// 4. Vytvorenie uploads/ priečinkov
if (empty($errors)) {
    $root = __DIR__ . '/uploads';
    $dirs = ['', '/hero', '/gallery', '/about', '/chlebicky', '/stores', '/downloads', '/praca', '/sviatocne'];
    $dirOk = true;
    foreach ($dirs as $d) {
        $full = $root . $d;
        if (!is_dir($full)) {
            if (!mkdir($full, 0755, true)) { $errors[] = 'Nepodarilo sa vytvoriť priečinok: uploads' . $d; $dirOk = false; break; }
        }
    }
    if ($dirOk) $steps[] = '<span class="ok">✓</span> Priečinky <code>uploads/</code> vytvorené';
}

// Výsledok
if (!empty($errors)) {
    echo '<div class="box"><p class="err">❌ Inštalácia zlyhala:</p><ul>';
    foreach ($errors as $e) echo '<li class="err">' . htmlspecialchars($e) . '</li>';
    echo '</ul><p>Skontrolujte <code>config.php</code> a oprávnenia na zápis súborov.</p></div>';
} else {
    echo '<div class="box"><ul>';
    foreach ($steps as $s) echo '<li>' . $s . '</li>';
    echo '</ul></div>';
    echo '<p class="ok" style="font-size:18px">✅ Inštalácia prebehla úspešne!</p>';
    echo '<p><strong>Heslo do admin panela:</strong> <code>admin123</code><br>Odporúčame ho zmeniť hneď po prihlásení (ak už máte existujúcu DB, platí vaše doterajšie heslo).</p>';
    echo '<p><strong>Obrázky</strong> sa budú ukladať do priečinka <code>uploads/</code> na serveri.</p>';
    echo '<a href="/" class="btn">Otvoriť stránku →</a>';
}
?>
<div class="del">
    <strong>⚠ Bezpečnosť:</strong> Po úspešnej inštalácii <strong>zmažte súbor <code>install.php</code></strong> zo servera.
</div>
</body>
</html>
