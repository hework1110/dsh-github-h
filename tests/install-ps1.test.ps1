#requires -Version 5.1
<#
Isolated smoke test for install.ps1.

Creates a temporary git fixture (the current checkout's files) and a synthetic
minimal DSH profile, then runs install.ps1 against both. Never reads or writes
the real ~/.dsh, the real DSH profile, or any GitHub token. No network is used.
#>
[CmdletBinding()]
param(
    [string]$Installer = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Fail {
    param([string]$Message)
    Write-Host "FAIL: $Message" -ForegroundColor Red
    exit 1
}

function Pass {
    param([string]$Message)
    Write-Host "ok   $Message"
}

if ([string]::IsNullOrWhiteSpace($Installer)) {
    $Installer = Join-Path (Split-Path -Parent $PSScriptRoot) 'install.ps1'
}
if (-not (Test-Path -LiteralPath $Installer -PathType Leaf)) {
    Fail "install.ps1 not found: $Installer"
}
$installerPath = (Resolve-Path -LiteralPath $Installer).Path
$repoRoot = Split-Path -Parent $installerPath

foreach ($tool in @('git.exe', 'node.exe', 'npm.cmd')) {
    if ($null -eq (Get-Command $tool -CommandType Application -ErrorAction SilentlyContinue)) {
        Fail "required command not found: $tool"
    }
}

$work = Join-Path ([IO.Path]::GetTempPath()) ('dsh-github-panel-ps-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null

try {
    $fixture = Join-Path $work 'fixture'
    New-Item -ItemType Directory -Path $fixture | Out-Null
    foreach ($name in @('package.json', 'index.js', 'github.js', 'client.js')) {
        Copy-Item -LiteralPath (Join-Path $repoRoot $name) -Destination (Join-Path $fixture $name)
    }
    & git.exe -C $fixture init -q
    if ($LASTEXITCODE -ne 0) { Fail 'git init failed' }
    & git.exe -C $fixture checkout -q -b main
    if ($LASTEXITCODE -ne 0) { Fail 'git checkout -b main failed' }
    & git.exe -C $fixture -c 'user.name=fixture' -c 'user.email=fixture@example.invalid' add -A
    & git.exe -C $fixture -c 'user.name=fixture' -c 'user.email=fixture@example.invalid' commit -q -m 'fixture'
    if ($LASTEXITCODE -ne 0) { Fail 'git commit failed' }

    $profileDir = Join-Path $work 'profile'
    $installDir = Join-Path $work 'plugin'
    New-Item -ItemType Directory -Path $profileDir | Out-Null
    $existingDir = Join-Path $work 'existing-plugin'
    New-Item -ItemType Directory -Path $existingDir | Out-Null
    [IO.File]::WriteAllText((Join-Path $existingDir 'package.json'), '{"name":"existing-plugin","version":"1.0.0","private":true}' + "`n", (New-Object System.Text.UTF8Encoding($false)))
    $existingLink = 'link:' + ($existingDir -replace '\\', '/')
    $profileJson = '{"name":"dsh-profile-desktop","private":true,"dependencies":{"existing-plugin":"' + $existingLink + '"},"dsh":{"profile":{"bundles":["@deepseek-ai/dsh-base","existing-plugin"]}}}'
    [IO.File]::WriteAllText((Join-Path $profileDir 'package.json'), $profileJson + "`n", (New-Object System.Text.UTF8Encoding($false)))

    $firstLog = Join-Path $work 'first.log'
    $secondLog = Join-Path $work 'second.log'
    $psExe = (Get-Command powershell.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($null -eq $psExe) { $psExe = Get-Command pwsh.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1 }
    if ($null -eq $psExe) { Fail 'neither powershell.exe nor pwsh.exe is available' }

    function Invoke-Installer {
        param([string]$LogPath)
        $errPath = $LogPath + '.err'
        $argLine = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -RepoUrl "{1}" -Ref main -InstallDir "{2}" -ProfileDir "{3}"' -f $installerPath, $fixture, $installDir, $profileDir
        $proc = Start-Process -FilePath $psExe.Source -ArgumentList $argLine -PassThru -Wait -WindowStyle Hidden -RedirectStandardOutput $LogPath -RedirectStandardError $errPath
        return $proc.ExitCode
    }
    $firstCode = Invoke-Installer -LogPath $firstLog
    $firstOut = (Get-Content -LiteralPath $firstLog -Raw -ErrorAction SilentlyContinue) + "`n" + (Get-Content -LiteralPath ($firstLog + '.err') -Raw -ErrorAction SilentlyContinue)
    if ($firstCode -ne 0) {
        Write-Host $firstOut
        Fail "first install exited with code $firstCode"
    }
    Pass 'first install exits 0'

    if (-not (Test-Path -LiteralPath (Join-Path $installDir 'package.json'))) { Fail 'plugin checkout is missing' }
    if (-not (Test-Path -LiteralPath (Join-Path $profileDir 'node_modules\dsh-github-panel\package.json'))) { Fail 'profile node_modules link is missing' }
    Pass 'plugin source and profile link exist'

    $manifest = Get-Content -LiteralPath (Join-Path $profileDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if (-not $manifest.dependencies.PSObject.Properties['dsh-github-panel']) { Fail 'profile dependencies lacks dsh-github-panel' }
    $linkSpec = [string]$manifest.dependencies.'dsh-github-panel'
    if (-not $linkSpec.StartsWith('link:')) { Fail "dependency is not a link: $linkSpec" }
    if ([string]$manifest.dependencies.'existing-plugin' -ne $existingLink) { Fail 'existing dependency was changed' }
    $bundles = @($manifest.dsh.profile.bundles)
    if (@($bundles | Where-Object { $_ -eq 'dsh-github-panel' }).Count -ne 1) { Fail 'bundle list does not contain dsh-github-panel exactly once' }
    foreach ($required in @('@deepseek-ai/dsh-base', 'existing-plugin')) {
        if ($bundles -notcontains $required) { Fail "existing bundle was lost: $required" }
    }
    Pass 'profile manifest keeps existing entries and adds the link and bundle'

    $backups = @(Get-ChildItem -LiteralPath $profileDir -Filter 'package.json.bak-*' -File)
    if ($backups.Count -ne 1) { Fail "expected exactly one backup after the first install, got $($backups.Count)" }
    Pass 'profile manifest was backed up'
    $hash1 = (Get-FileHash -LiteralPath (Join-Path $profileDir 'package.json') -Algorithm SHA256).Hash

    $secondCode = Invoke-Installer -LogPath $secondLog
    $secondOut = (Get-Content -LiteralPath $secondLog -Raw -ErrorAction SilentlyContinue) + "`n" + (Get-Content -LiteralPath ($secondLog + '.err') -Raw -ErrorAction SilentlyContinue)
    if ($secondCode -ne 0) {
        Write-Host $secondOut
        Fail "second install exited with code $secondCode"
    }
    Pass 'second install exits 0'
    $backups2 = @(Get-ChildItem -LiteralPath $profileDir -Filter 'package.json.bak-*' -File)
    if ($backups2.Count -ne 1) { Fail "second install should not add a backup, got $($backups2.Count)" }
    $hash2 = (Get-FileHash -LiteralPath (Join-Path $profileDir 'package.json') -Algorithm SHA256).Hash
    if ($hash1 -ne $hash2) { Fail 'second install changed the profile manifest' }
    $manifest2 = Get-Content -LiteralPath (Join-Path $profileDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if (@($manifest2.dsh.profile.bundles | Where-Object { $_ -eq 'dsh-github-panel' }).Count -ne 1) { Fail 'second install duplicated the bundle entry' }
    Pass 'repeated install is idempotent (manifest unchanged, one backup)'

    Write-Host "`ninstall-ps1.test: all checks passed"
    exit 0
}
finally {
    if (Test-Path -LiteralPath $work) {
        Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
    }
}
