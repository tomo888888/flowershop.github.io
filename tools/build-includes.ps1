# 共通部分（includes/ の nav.html・header.html・footer.html）を、各ページの目印の間に書き込む。
#
# 使い方（プロジェクトのフォルダーで実行）:
#   powershell -ExecutionPolicy Bypass -File tools\build-includes.ps1          ... ページを更新する
#   powershell -ExecutionPolicy Bypass -File tools\build-includes.ps1 -Check   ... 更新が必要なページがあれば一覧を出して終了コード1
#
# 各ページには、次のような目印を書いておく（目印の間は上書きされるので、直接編集しない）:
#   <!-- header:start --> ... <!-- header:end -->   （トップ以外のヘッダー全体）
#   <!-- nav:start -->    ... <!-- nav:end -->      （トップのメニューだけ）
#   <!-- footer:start --> ... <!-- footer:end -->   （フッター）
#
# テンプレート内で使える記号:
#   {{root}}          ページから見たサイトのトップへの相対パス（index.html なら空、pages/ 内なら ../）
#   {{active:名前}}   そのページが「名前」のとき class="active" に置き換わる（それ以外は空）
#   {{nav}}           nav.html の内容（header.html の中で使う）

param([switch]$Check)

$ErrorActionPreference = 'Stop'
$siteRoot = Split-Path -Parent $PSScriptRoot
$includeDir = Join-Path $siteRoot 'includes'
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Read-Template([string]$name) {
    $path = Join-Path $includeDir $name
    $text = [System.IO.File]::ReadAllText($path, $utf8) -replace "`r`n", "`n"
    return $text.TrimEnd("`n")
}

$templates = @{
    nav    = Read-Template 'nav.html'
    header = (Read-Template 'header.html')
    footer = Read-Template 'footer.html'
}
# header.html の中の {{nav}} を先に展開する
$templates['header'] = $templates['header'].Replace('{{nav}}', $templates['nav'])

# ページ名 → メニューで現在地にする項目（注文ページは商品紹介の続きなので商品紹介を現在地にする）
$activeAlias = @{ order = 'products' }

function Render([string]$template, [string]$pageKey, [string]$rootPrefix) {
    $text = $template.Replace('{{root}}', $rootPrefix)
    $active = if ($activeAlias.ContainsKey($pageKey)) { $activeAlias[$pageKey] } else { $pageKey }
    return [regex]::Replace($text, '\{\{active:([a-z-]+)\}\}', {
        param($m)
        if ($m.Groups[1].Value -eq $active) { ' class="active"' } else { '' }
    })
}

$pages = @(Get-Item (Join-Path $siteRoot 'index.html')) + @(Get-ChildItem (Join-Path $siteRoot 'pages') -Filter *.html)
$changed = @()

foreach ($page in $pages) {
    $original = [System.IO.File]::ReadAllText($page.FullName, $utf8)
    $eol = if ($original.Contains("`r`n")) { "`r`n" } else { "`n" }
    $text = $original
    $key = [System.IO.Path]::GetFileNameWithoutExtension($page.Name)
    $rootPrefix = if ($page.DirectoryName -eq $siteRoot) { '' } else { '../' }

    foreach ($name in 'header', 'nav', 'footer') {
        # 目印の間（空でもよい）を探す。グループ1=開始の目印+改行、4=終了の目印（字下げ付き）
        $pattern = "(?s)(<!-- $name`:start -->\r?\n)(.*?)(\r?\n)?([ \t]*<!-- $name`:end -->)"
        if ($text -notmatch $pattern) { continue }
        $rendered = (Render $templates[$name] $key $rootPrefix).Replace("`n", $eol)
        $text = [regex]::Replace($text, $pattern, { param($m) $m.Groups[1].Value + $rendered + $eol + $m.Groups[4].Value })
    }

    if ($text -ne $original) {
        $changed += $page.FullName.Substring($siteRoot.Length + 1)
        if (-not $Check) { [System.IO.File]::WriteAllText($page.FullName, $text, $utf8) }
    }
}

if ($changed.Count -eq 0) {
    Write-Host '共通部分はすべて最新です。'
    exit 0
}
if ($Check) {
    Write-Host '共通部分が古いページがあります（tools\build-includes.ps1 を実行してください）:'
    $changed | ForEach-Object { Write-Host "  $_" }
    exit 1
}
Write-Host '更新したページ:'
$changed | ForEach-Object { Write-Host "  $_" }
