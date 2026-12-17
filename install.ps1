#Requires -Version 5.1
<#
.SYNOPSIS
  dsh-github-panel 的 Windows 一键安装脚本：克隆仓库、安装依赖、注册到 DSH profile。

.DESCRIPTION
  默认依次执行：
    1. git clone（或对已有克隆做快进更新）；
    2. npm 安装插件依赖（本插件当前没有第三方运行时依赖，命令仍会正常完成）；
    3. 把本地插件以 link: 依赖写入 DSH profile 的 package.json，并加入
       dsh.profile.bundles，随后用 pnpm（优先使用 DSH 自带版本）完成链接。
  安装不会询问、读取或写入 GitHub Token；Token 请在插件界面连接时填写，
  由 DSH 凭据库保存在本机。

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1

.EXAMPLE
  .\install.ps1 -InstallDir 'D:\dsh-plugins\dsh-github-panel' -Ref main
#>
[CmdletBinding()]
param(
    [string]$RepoUrl = 'https://github.com/hework1110/dsh-github-panel.git',
    [string]$Ref = 'main',
    [string]$InstallDir = (Join-Path $HOME '.dsh\plugins\dsh-github-panel'),
    [string]$ProfileDir = '',
    [switch]$SkipDependencies,
    [switch]$SkipRegister
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$PackageName = 'dsh-github-panel'

function Write-Step {
    param([string]$Message)
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Invoke-Checked {
    param(
        [Parameter(Mandatory = $true)][string]$FilePath,
        [Parameter(Mandatory = $true)][string[]]$Arguments
    )
    & $FilePath @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "命令失败（退出码 $LASTEXITCODE）：$FilePath $($Arguments -join ' ')"
    }
}

function Get-Executable {
    param([string]$Name, [string]$DisplayName)
    $command = Get-Command $Name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -eq $command) {
        throw "未找到 $DisplayName（$Name）。请先安装并加入 PATH。"
    }
    return $command.Source
}

function Ensure-NoteProperty {
    param($InputObject, [string]$Name, $Value)
    if ($null -eq $InputObject.PSObject.Properties[$Name]) {
        $InputObject | Add-Member -MemberType NoteProperty -Name $Name -Value $Value
    }
}

function Find-PnpmRuntime {
    $command = Get-Command 'pnpm.cmd' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -ne $command) { return @{ Kind = 'cmd'; Path = $command.Source } }

    $command = Get-Command 'pnpm.exe' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -ne $command) { return @{ Kind = 'exe'; Path = $command.Source } }

    # DSH Desktop 自带的 pnpm；从 DSH 的集成终端运行时可直接从环境变量定位。
    if (-not [string]::IsNullOrWhiteSpace($env:DSH_NODE_EXECUTABLE)) {
        $dshRoot = Split-Path -Parent $env:DSH_NODE_EXECUTABLE
        $bundled = Join-Path $dshRoot 'resources\runtime\primary-runtime\dependencies\pnpm\bin\pnpm.cjs'
        if (Test-Path -LiteralPath $bundled) { return @{ Kind = 'cjs'; Path = $bundled } }
    }
    return $null
}

# ---------- 0. 前置检查 ----------
$gitExe = Get-Executable 'git.exe' 'Git for Windows'
$nodeExe = Get-Executable 'node.exe' 'Node.js'

$npmCommand = Get-Command 'npm.cmd' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if ($null -ne $npmCommand) {
    $npmExe = $npmCommand.Source
} else {
    $siblingNpm = Join-Path (Split-Path -Parent $nodeExe) 'npm.cmd'
    if (-not (Test-Path -LiteralPath $siblingNpm)) {
        throw '未找到 npm.cmd。请安装包含 npm 的 Node.js，并把 Node.js 加入 PATH。'
    }
    $npmExe = $siblingNpm
}

if ([string]::IsNullOrWhiteSpace($InstallDir)) { throw 'InstallDir 不能为空。' }
$InstallDir = [IO.Path]::GetFullPath($InstallDir)

# ---------- 1. 克隆或更新 ----------
Write-Step "1/3 克隆或更新 $PackageName"
if (Test-Path -LiteralPath $InstallDir -PathType Leaf) {
    throw "安装路径是文件，无法作为插件目录：$InstallDir"
}

if (-not (Test-Path -LiteralPath $InstallDir)) {
    $parent = Split-Path -Parent $InstallDir
    if ($parent -and -not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    Invoke-Checked $gitExe @('clone', '--depth', '1', '--branch', $Ref, '--single-branch', '--', $RepoUrl, $InstallDir)
} elseif (Test-Path -LiteralPath (Join-Path $InstallDir '.git')) {
    Write-Host "检测到已有克隆，尝试快进更新到 origin/$Ref（不会强制覆盖本地修改）..."
    Invoke-Checked $gitExe @('-C', $InstallDir, 'fetch', '--depth', '1', 'origin', $Ref)
    Invoke-Checked $gitExe @('-C', $InstallDir, 'merge', '--ff-only', 'FETCH_HEAD')
} else {
    $entries = @(Get-ChildItem -Force -LiteralPath $InstallDir)
    if ($entries.Count -eq 0) {
        Invoke-Checked $gitExe @('clone', '--depth', '1', '--branch', $Ref, '--single-branch', '--', $RepoUrl, $InstallDir)
    } else {
        throw "安装目录已存在且不是 Git 仓库：$InstallDir。请更换 -InstallDir 或手动清理该目录。"
    }
}

$pluginManifestPath = Join-Path $InstallDir 'package.json'
if (-not (Test-Path -LiteralPath $pluginManifestPath)) {
    throw "克隆结果缺少 package.json：$pluginManifestPath"
}
$pluginManifest = Get-Content -LiteralPath $pluginManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($pluginManifest.name -ne $PackageName) {
    throw "仓库包名是 '$($pluginManifest.name)'，不是预期的 '$PackageName'，已停止配置。"
}
Write-Host "插件版本：$($pluginManifest.version)  目录：$InstallDir"

# ---------- 2. 安装插件依赖 ----------
Write-Step '2/3 安装插件依赖'
if ($SkipDependencies) {
    Write-Host '已按 -SkipDependencies 跳过依赖安装。'
} else {
    Push-Location -LiteralPath $InstallDir
    try {
        if (Test-Path -LiteralPath (Join-Path $InstallDir 'package-lock.json')) {
            Invoke-Checked $npmExe @('ci', '--omit=dev', '--no-audit', '--no-fund')
        } else {
            Invoke-Checked $npmExe @('install', '--omit=dev', '--no-audit', '--no-fund', '--no-package-lock')
        }
    } finally {
        Pop-Location
    }
}

if ($SkipRegister) {
    Write-Host "`n已完成克隆和依赖安装，按 -SkipRegister 跳过 DSH profile 配置。" -ForegroundColor Yellow
    return
}

# ---------- 3. 配置 DSH profile ----------
Write-Step '3/3 在 DSH profile 中注册插件'
if ([string]::IsNullOrWhiteSpace($ProfileDir)) {
    if (-not [string]::IsNullOrWhiteSpace($env:DSH_PROFILE_DIR)) {
        $ProfileDir = $env:DSH_PROFILE_DIR
    } elseif (-not [string]::IsNullOrWhiteSpace($env:DSH_HOME)) {
        $ProfileDir = Join-Path $env:DSH_HOME 'profiles\desktop'
    } else {
        $ProfileDir = Join-Path $HOME '.dsh\profiles\desktop'
    }
}
$ProfileDir = [IO.Path]::GetFullPath($ProfileDir)
$profileManifestPath = Join-Path $ProfileDir 'package.json'
if (-not (Test-Path -LiteralPath $profileManifestPath)) {
    throw "未找到 DSH profile 的 package.json：$profileManifestPath。请先启动一次 DSH Desktop，或用 -ProfileDir 指定正确的 profile 目录。"
}

$profileRaw = Get-Content -LiteralPath $profileManifestPath -Raw -Encoding UTF8
try {
    $profileManifest = $profileRaw | ConvertFrom-Json
} catch {
    throw "无法解析 DSH profile 的 package.json：$profileManifestPath。$($_.Exception.Message)"
}
if ($null -eq $profileManifest -or $profileManifest -isnot [System.Management.Automation.PSCustomObject]) {
    throw "DSH profile 的 package.json 格式不符合预期：$profileManifestPath"
}

$changed = $false
if ($null -eq $profileManifest.PSObject.Properties['dependencies']) {
    $profileManifest | Add-Member -MemberType NoteProperty -Name 'dependencies' -Value ([pscustomobject]@{})
    $changed = $true
}
if ($null -eq $profileManifest.dependencies) {
    $profileManifest.dependencies = [pscustomobject]@{}
    $changed = $true
}

$linkSpec = 'link:' + ($InstallDir -replace '\\', '/')
$dependencyProperty = $profileManifest.dependencies.PSObject.Properties[$PackageName]
if ($null -eq $dependencyProperty) {
    $profileManifest.dependencies | Add-Member -MemberType NoteProperty -Name $PackageName -Value $linkSpec
    $changed = $true
} elseif ([string]$dependencyProperty.Value -ne $linkSpec) {
    $dependencyProperty.Value = $linkSpec
    $changed = $true
}

if ($null -eq $profileManifest.PSObject.Properties['dsh']) {
    $profileManifest | Add-Member -MemberType NoteProperty -Name 'dsh' -Value ([pscustomobject]@{})
    $changed = $true
}
if ($null -eq $profileManifest.dsh) {
    $profileManifest.dsh = [pscustomobject]@{}
    $changed = $true
}
if ($null -eq $profileManifest.dsh.PSObject.Properties['profile']) {
    $profileManifest.dsh | Add-Member -MemberType NoteProperty -Name 'profile' -Value ([pscustomobject]@{})
    $changed = $true
}
if ($null -eq $profileManifest.dsh.profile) {
    $profileManifest.dsh.profile = [pscustomobject]@{}
    $changed = $true
}
$profileSection = $profileManifest.dsh.profile
if ($null -eq $profileSection.PSObject.Properties['bundles']) {
    $profileSection | Add-Member -MemberType NoteProperty -Name 'bundles' -Value @($PackageName)
    $changed = $true
} else {
    $bundles = @($profileSection.bundles)
    if ($bundles -notcontains $PackageName) {
        $profileSection.bundles = @($bundles + $PackageName)
        $changed = $true
    }
}

if ($changed) {
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmssfff'
    $backupPath = "$profileManifestPath.bak-$stamp"
    Copy-Item -LiteralPath $profileManifestPath -Destination $backupPath
    $profileJson = $profileManifest | ConvertTo-Json -Depth 100
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [IO.File]::WriteAllText($profileManifestPath, $profileJson + [Environment]::NewLine, $utf8NoBom)
    Write-Host "已更新 profile 配置，原文件备份为：$backupPath"
} else {
    Write-Host 'profile 已包含本插件，无需改写 package.json。'
}

$pnpmRuntime = Find-PnpmRuntime
if ($null -ne $pnpmRuntime) {
    Write-Host '正在用 pnpm 同步 profile 依赖与本地插件链接...'
    Push-Location -LiteralPath $ProfileDir
    try {
        if ($pnpmRuntime.Kind -eq 'cjs') {
            Invoke-Checked $nodeExe @($pnpmRuntime.Path, 'install', '--prefer-offline')
        } else {
            Invoke-Checked $pnpmRuntime.Path @('install', '--prefer-offline')
        }
    } finally {
        Pop-Location
    }
} else {
    Write-Warning '未找到 pnpm；改用 NTFS 目录联接（junction）完成本地插件链接，pnpm-lock.yaml 不会更新。'
    $nodeModulesDir = Join-Path $ProfileDir 'node_modules'
    if (-not (Test-Path -LiteralPath $nodeModulesDir)) {
        New-Item -ItemType Directory -Path $nodeModulesDir -Force | Out-Null
    }
    $linkPath = Join-Path $nodeModulesDir $PackageName
    if (Test-Path -LiteralPath $linkPath) {
        $existingItem = Get-Item -Force -LiteralPath $linkPath
        $isReparsePoint = ($existingItem.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0
        if (-not $isReparsePoint) {
            throw "目标位置已存在真实目录，无法安全替换为链接：$linkPath。请先手动移走该目录或改用 pnpm 安装。"
        }
        # Windows PowerShell 5.1 的 Remove-Item 对目录符号链接可能抛 NullReferenceException；
        # Directory.Delete(path, false) 只移除链接本身，不删除链接目标。
        [IO.Directory]::Delete($linkPath, $false)
    }
    New-Item -ItemType Junction -Path $linkPath -Target $InstallDir | Out-Null
}

$linkedManifestPath = Join-Path $ProfileDir "node_modules\$PackageName\package.json"
if (-not (Test-Path -LiteralPath $linkedManifestPath)) {
    throw "profile 配置已写入，但未找到 node_modules\$PackageName。请检查 pnpm 输出或 -ProfileDir 是否正确。"
}

Write-Host "`n安装完成：$PackageName" -ForegroundColor Green
Write-Host "  插件目录：$InstallDir"
Write-Host "  DSH profile：$ProfileDir"
Write-Host '下一步：'
Write-Host '  1. 完全退出并重新启动 DSH（Desktop 或 Web），让 profile 重新加载插件。'
Write-Host '  2. 打开右侧栏的“GitHub 工作台”，粘贴 Personal Access Token 并点击连接。'
Write-Host '  3. Token 只保存在 DSH 本机凭据库；本脚本不会读取、写入或打印 Token。'
