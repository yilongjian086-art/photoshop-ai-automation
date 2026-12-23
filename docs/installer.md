# 自动安装程序（.exe）与诊断修复

## 概述

为终端用户提供一键安装体验，并在安装失败或插件未在 Photoshop 中显示时能检测原因并尝试修复。

## 安装原理

1. 将 UXP 插件打包为 `.ccx`
2. 安装程序使用 Adobe 的 **UPIA**（Unified Plugin Installer Agent）安装 `.ccx`
3. 安装后通过 `UPIA /list` 验证
4. 提供诊断脚本检查常见失败原因

## 如何打包成 .exe

### 方法 1：使用 Inno Setup（推荐）

1. 下载 Inno Setup
2. 将 `installer/Install-Plugin.ps1`、`Diagnose-And-Repair.ps1` 和你的 `.ccx` 打包进安装程序
3. 安装程序主界面调用 PowerShell 脚本

示例 Inno Setup 片段：
```iss
[Files]
Source: "photoshop-ai-automation.ccx"; DestDir: "{tmp}"
Source: "Install-Plugin.ps1"; DestDir: "{tmp}"
Source: "Diagnose-And-Repair.ps1"; DestDir: "{tmp}"

[Run]
Filename: "powershell.exe"; Parameters: "-ExecutionPolicy Bypass -File \"{tmp}\Install-Plugin.ps1\" -CcxPath \"{tmp}\photoshop-ai-automation.ccx\""; StatusMsg: "正在安装插件..."
```

### 方法 2：使用 PS2EXE

将 PowerShell 脚本编译为独立 .exe：
```powershell
Install-Module ps2exe
Invoke-PS2EXE -inputFile Install-Plugin.ps1 -outputFile Installer.exe
```

## 诊断与修复

运行 `Diagnose-And-Repair.ps1` 可检测：

- Photoshop 是否安装
- Creative Cloud Desktop 是否运行
- UPIA 工具是否存在
- 插件是否已注册到 UPIA
- UXP 插件存储目录状态

### 常见失败原因与修复

| 问题 | 可能原因 | 修复方法 |
|------|----------|----------|
| 安装无反应 | Creative Cloud Desktop 未运行 | 启动 CCD 后重试 |
| 提示“需要兼容应用” | Photoshop 未启动过或未正确注册 | 启动一次 Photoshop 后重装 |
| 安装成功但 PS 中不显示 | 需要重启 PS / 检查插件菜单 | 重启 Photoshop，打开「插件」菜单 |
| 权限问题 | 需要管理员权限 | 以管理员身份运行安装程序 |
| .ccx 关联错误 | 文件关联被占用 | 手动用 UPIA 安装 |

## 开发流程

1. 用 UXP Developer Tool 打包插件为 `.ccx`
2. 将 `.ccx` 放入 `installer/` 目录
3. 使用 Inno Setup 或 PS2EXE 生成安装程序
4. 测试安装与诊断流程

## 注意

- 安装程序仍依赖 Adobe 的 UPIA，无法完全绕过 Creative Cloud Desktop
- 建议用户先启动一次 Photoshop 再安装插件
- 企业环境可考虑使用 Adobe Admin Console 部署
