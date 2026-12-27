param(
    [Parameter(Mandatory = $true)]
    [string]$Domain,

    [string]$SourceDir = "",
    [string]$OutputDir = "",
    [int]$RateLimit = 10,
    [string]$RateLimitSecret = "",
    [switch]$AllowHttp
)

$ErrorActionPreference = "Stop"
# Папка проекта: на уровень выше папки scripts. Архив по умолчанию: на рабочем столе.
if (-not $SourceDir) { $SourceDir = Split-Path -Parent $PSScriptRoot }
if (-not $OutputDir) { $OutputDir = [Environment]::GetFolderPath("Desktop") }
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# Хелпер: строгая замена (если фрагмент не найден — сразу стоп, никаких тихих сбоев)
function Replace-Exact {
    param([string]$Text, [string]$Old, [string]$New, [string]$Label)
    $Old = $Old.Replace("`r`n", "`n"); $New = $New.Replace("`r`n", "`n"); if (-not $Text.Contains($Old)) {
        throw "ОШИБКА СБОРКИ: не найден блок '$Label'. Проверь исходный файл."
    }
    return $Text.Replace($Old, $New)
}

# Генерируем уникальный 32-символьный секрет, если не передан вручную
if ([string]::IsNullOrWhiteSpace($RateLimitSecret)) {
    $bytes = New-Object byte[] 16
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $RateLimitSecret = ([System.BitConverter]::ToString($bytes) -replace '-', '').ToLower()
}

$cleanDomain = $Domain.Trim().ToLower().TrimEnd('.')
$safeName = $cleanDomain -replace '[^a-z0-9\-]', '-'
$cacheVer = Get-Date -Format "yyyyMMddHHmm"
$buildDir = Join-Path $OutputDir "monolith-deploy-$safeName"
$zipPath  = Join-Path $OutputDir "monolith-prod-$safeName.zip"

# 1. Чистая копия исходника
if (Test-Path $buildDir) { Remove-Item $buildDir -Recurse -Force }
if (Test-Path $zipPath)  { Remove-Item $zipPath -Force }
New-Item -ItemType Directory -Path $buildDir | Out-Null

Copy-Item "$SourceDir\index.html","$SourceDir\styles.css","$SourceDir\app.js","$SourceDir\send.php","$SourceDir\.htaccess","$SourceDir\soglasie.html","$SourceDir\politika.html" $buildDir
Copy-Item "$SourceDir\fonts","$SourceDir\images" $buildDir -Recurse

# 2. app.js -> production (+ опционально HTTP для тестового домена)
$app = [System.IO.File]::ReadAllText("$buildDir\app.js", $utf8NoBom).Replace("`r`n", "`n")
$app = Replace-Exact $app 'const CONFIG = { orderMode: "demo" };' 'const CONFIG = { orderMode: "production" };' 'CONFIG.orderMode в app.js'
if ($AllowHttp) {
    $app = Replace-Exact $app 'if (window.location.protocol !== "https:")' "if (window.location.protocol !== `"https:`" && window.location.hostname !== `"$cleanDomain`")" 'HTTPS-проверка в app.js'
}
[System.IO.File]::WriteAllText("$buildDir\app.js", $app, $utf8NoBom)

# 3. index.html -> скрытие демо-плашек + версионирование CSS/JS (сброс кэша)
$html = [System.IO.File]::ReadAllText("$buildDir\index.html", $utf8NoBom).Replace("`r`n", "`n")
$html = Replace-Exact $html 'class="demo-banner"' 'class="demo-banner is-hidden"' 'demo-banner в index.html'
$html = Replace-Exact $html 'class="form-demo-warning"' 'class="form-demo-warning is-hidden"' 'form-demo-warning в index.html'
$html = Replace-Exact $html 'class="footer-demo-note"' 'class="footer-demo-note is-hidden"' 'footer-demo-note в index.html'
$html = [regex]::Replace($html, 'href="styles\.css(\?v=[^"]*)?"', "href=`"styles.css?v=$cacheVer`"")
$html = [regex]::Replace($html, 'src="app\.js(\?v=[^"]*)?"', "src=`"app.js?v=$cacheVer`"")
[System.IO.File]::WriteAllText("$buildDir\index.html", $html, $utf8NoBom)
foreach ($pageName in "soglasie.html", "politika.html") {
    $page = [System.IO.File]::ReadAllText("$buildDir\$pageName", $utf8NoBom).Replace('href="styles.css"', "href=`"styles.css?v=$cacheVer`"")
    [System.IO.File]::WriteAllText("$buildDir\$pageName", $page, $utf8NoBom)
}

# 4. send.php -> production
$php = [System.IO.File]::ReadAllText("$buildDir\send.php", $utf8NoBom).Replace("`r`n", "`n")
$php = Replace-Exact $php "const ORDER_MODE = 'demo';" "const ORDER_MODE = 'production';" 'ORDER_MODE в send.php'

[System.IO.File]::WriteAllText("$buildDir\send.php", $php, $utf8NoBom)

# 5. .htaccess -> переменные окружения (UTF-8 без BOM, LF)
$ht = [System.IO.File]::ReadAllText("$buildDir\.htaccess", $utf8NoBom).Replace("`r`n", "`n").TrimEnd()
$ht += "`n`n# Production env ($cleanDomain)`n"
$ht += "SetEnv MONOLITH_ALLOWED_HOSTS `"$cleanDomain`"`n"
$ht += "SetEnv MONOLITH_RATE_LIMIT_PER_MINUTE `"$RateLimit`"`n"
$ht += "SetEnv MONOLITH_RATE_LIMIT_SECRET `"$RateLimitSecret`"`n"
[System.IO.File]::WriteAllText("$buildDir\.htaccess", $ht, $utf8NoBom)

# 6. Проверка синтаксиса PHP (если PHP установлен локально)
if (Get-Command php -ErrorAction SilentlyContinue) {
    php -l "$buildDir\send.php"
    if ($LASTEXITCODE -ne 0) { throw "ОШИБКА: синтаксическая ошибка в собранном send.php" }
}

# 7. Упаковка Linux-совместимого архива через tar.exe
tar.exe -C "$buildDir" -a -c -f "$zipPath" .htaccess index.html styles.css app.js send.php soglasie.html politika.html fonts images

# 8. Самопроверка архива
$entries = tar.exe -tf "$zipPath"
if ($entries -notcontains ".htaccess") { throw "ОШИБКА: .htaccess не попал в архив" }
if (-not ($entries | Where-Object { $_ -like "images/*" })) { throw "ОШИБКА: папка images не попала в архив" }
if (-not ($entries | Where-Object { $_ -like "fonts/*" }))  { throw "ОШИБКА: папка fonts не попала в архив" }

Write-Host "`n==========================================" -ForegroundColor Green
Write-Host "СБОРКА ГОТОВА: $zipPath" -ForegroundColor Green
Write-Host "Домен:         $cleanDomain (AllowHttp: $AllowHttp)" -ForegroundColor Cyan
Write-Host "Версия кэша:   ?v=$cacheVer" -ForegroundColor Cyan
Write-Host "На сервере не забудь создать папку ../monolith_private_data" -ForegroundColor Yellow
Write-Host "==========================================`n" -ForegroundColor Green