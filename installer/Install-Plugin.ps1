# Photoshop AI Automation - Installer Script
# Requires: Photoshop installed, Creative Cloud Desktop, .ccx file in same directory or specified

param(
    [string]$CcxPath = (Join-Path $PSScriptRoot "photoshop-ai-automation.ccx"),
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$UPIAPath = "C:\Program Files\Common Files\Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe"
$PluginId = "com.yilongjian.photoshop-ai-automation"

function Write-Status($msg, $color = "White") { Write-Host $msg -ForegroundColor $color }

Write-Status "=== Photoshop AI Automation Installer ===" "Cyan"

# 1. Check Photoshop
$psPath = Get-ItemProperty -Path "HKLM:\SOFTWARE\Adobe\Photoshop*" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $psPath) {
    Write-Status "⚠️ Photoshop 未检测到。请先安装 Photoshop 并至少启动一次。" "Yellow"
    exit 1
}
Write-Status "✅ Photoshop 已安装" "Green"

# 2. Check Creative Cloud Desktop
$ccd = Get-Process "Creative Cloud" -ErrorAction SilentlyContinue
if (-not $ccd) {
    Write-Status "⚠️ Creative Cloud Desktop 未运行。正在尝试启动..." "Yellow"
    Start-Process "C:\Program Files\Adobe\Adobe Creative Cloud\ACC\Creative Cloud.exe" -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 5
}
Write-Status "✅ Creative Cloud Desktop 已检查" "Green"

# 3. Check UPIA
if (-not (Test-Path $UPIAPath)) {
    Write-Status "❌ 未找到 UPIA 工具。请确保已安装 Creative Cloud Desktop。" "Red"
    Write-Status "常见路径: $UPIAPath" "Gray"
    exit 1
}
Write-Status "✅ UPIA 工具已找到" "Green"

# 4. Check .ccx
if (-not (Test-Path $CcxPath)) {
    Write-Status "❌ 未找到插件包: $CcxPath" "Red"
    Write-Status "请将 .ccx 文件放在本脚本同目录下，或指定 -CcxPath 参数。" "Yellow"
    exit 1
}
Write-Status "✅ 找到插件包: $CcxPath" "Green"

# 5. Install via UPIA
Write-Status "正在安装插件..." "Cyan"
$result = & $UPIAPath /install $CcxPath 2>&1
Write-Status $result "Gray"

# 6. Verify
Start-Sleep -Seconds 2
$list = & $UPIAPath /list all 2>&1
if ($list -match $PluginId -or $list -match "AI Automation") {
    Write-Status "✅ 插件安装成功！" "Green"
    Write-Status "请重启 Photoshop，然后在 插件 菜单中打开。" "Cyan"
} else {
    Write-Status "⚠️ 安装可能未完全成功，请运行诊断脚本检查。" "Yellow"
}

Write-Status "安装流程完成。" "Cyan"
