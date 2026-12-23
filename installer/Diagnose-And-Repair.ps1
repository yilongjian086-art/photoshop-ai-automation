# Photoshop AI Automation - Diagnose & Repair
# 检测安装失败或插件未在 Photoshop 中显示的常见原因，并尝试修复

$UPIAPath = "C:\Program Files\Common Files\Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe"
$PluginId = "com.yilongjian.photoshop-ai-automation"

function Write-Status($msg, $color = "White") { Write-Host $msg -ForegroundColor $color }

Write-Status "=== 安装诊断与修复工具 ===" "Cyan"
Write-Status ""

$issues = @()

# 1. Photoshop
$psInstalled = Get-ItemProperty -Path "HKLM:\SOFTWARE\Adobe\Photoshop*" -ErrorAction SilentlyContinue
if (-not $psInstalled) {
    $issues += "Photoshop 未安装或注册表中未找到"
    Write-Status "❌ Photoshop 未检测到" "Red"
} else {
    Write-Status "✅ Photoshop 已安装" "Green"
}

# 2. Creative Cloud Desktop
$ccdRunning = Get-Process "Creative Cloud" -ErrorAction SilentlyContinue
if (-not $ccdRunning) {
    $issues += "Creative Cloud Desktop 未运行"
    Write-Status "⚠️ Creative Cloud Desktop 未运行" "Yellow"
} else {
    Write-Status "✅ Creative Cloud Desktop 正在运行" "Green"
}

# 3. UPIA
if (-not (Test-Path $UPIAPath)) {
    $issues += "UPIA 工具未找到"
    Write-Status "❌ UPIA 未找到" "Red"
} else {
    Write-Status "✅ UPIA 工具存在" "Green"
}

# 4. Plugin installed?
if (Test-Path $UPIAPath) {
    $list = & $UPIAPath /list all 2>&1 | Out-String
    if ($list -match $PluginId -or $list -match "AI Automation") {
        Write-Status "✅ 插件已在 UPIA 列表中" "Green"
    } else {
        $issues += "插件未在 UPIA 安装列表中"
        Write-Status "⚠️ 插件未安装或未正确注册" "Yellow"
    }
}

# 5. Common plugin storage path check
$pluginStorage = "$env:APPDATA\Adobe\UXP\PluginsStorage"
if (Test-Path $pluginStorage) {
    Write-Status "✅ UXP 插件存储目录存在" "Green"
} else {
    Write-Status "⚠️ UXP 插件存储目录不存在（可能是首次安装）" "Yellow"
}

Write-Status ""
if ($issues.Count -eq 0) {
    Write-Status "✅ 未发现明显问题。请重启 Photoshop 并检查 插件 菜单。" "Green"
    Write-Status "如仍不显示：" "Cyan"
    Write-Status "  1. 关闭并重新打开 Photoshop" "Gray"
    Write-Status "  2. 在 Photoshop 中打开 插件 > 管理插件" "Gray"
    Write-Status "  3. 检查 Creative Cloud Desktop > Stock & Marketplace > Manage Plugins" "Gray"
} else {
    Write-Status "发现以下问题：" "Yellow"
    $issues | ForEach-Object { Write-Status "  - $_" "Yellow" }
    Write-Status ""
    Write-Status "修复建议：" "Cyan"
    Write-Status "  1. 确保 Photoshop 已安装并至少启动过一次" "Gray"
    Write-Status "  2. 启动 Creative Cloud Desktop 并登录" "Gray"
    Write-Status "  3. 重新运行 Install-Plugin.ps1" "Gray"
    Write-Status "  4. 如仍失败，尝试以管理员身份运行安装程序" "Gray"
}

Write-Status ""
Write-Status "诊断完成。" "Cyan"
