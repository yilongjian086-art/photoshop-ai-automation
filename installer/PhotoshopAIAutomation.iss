; Photoshop AI Automation - Inno Setup Script
; 使用方法：
; 1. 安装 Inno Setup (https://jrsoftware.org/isinfo.php)
; 2. 将本脚本与 plugin.ccx、Install-Plugin.ps1、Diagnose-And-Repair.ps1 放在同一目录
; 3. 用 Inno Setup 编译本脚本生成 Setup.exe

#define MyAppName "Photoshop AI Automation"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "yilongjian"
#define MyAppURL "https://github.com/yilongjian086-art/photoshop-ai-automation"

[Setup]
AppId={{A1B2C3D4-E5F6-7890-ABCD-EF1234567890}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
OutputDir=output
OutputBaseFilename=PhotoshopAIAutomation_Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin
ArchitecturesInstallIn64BitMode=x64

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "chinesesimplified"; MessagesFile: "compiler:Languages\ChineseSimplified.isl"

[Files]
Source: "photoshop-ai-automation.ccx"; DestDir: "{tmp}"; Flags: deleteafterinstall
Source: "Install-Plugin.ps1"; DestDir: "{tmp}"; Flags: deleteafterinstall
Source: "Diagnose-And-Repair.ps1"; DestDir: "{app}"; Flags: ignoreversion
Source: "README.md"; DestDir: "{app}"; Flags: ignoreversion skipifsourcedoesntexist

[Icons]
Name: "{group}\诊断与修复"; Filename: "powershell.exe"; Parameters: "-ExecutionPolicy Bypass -File \"{app}\Diagnose-And-Repair.ps1\""
Name: "{group}\卸载 {#MyAppName}"; Filename: "{uninstallexe}"

[Run]
Filename: "powershell.exe"; \
  Parameters: "-ExecutionPolicy Bypass -File \"{tmp}\Install-Plugin.ps1\" -CcxPath \"{tmp}\photoshop-ai-automation.ccx\""; \
  StatusMsg: "正在安装 Photoshop 插件..."; \
  Flags: waituntilterminated

[UninstallRun]
Filename: "powershell.exe"; \
  Parameters: "-ExecutionPolicy Bypass -Command \"& 'C:\Program Files\Common Files\Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe' /remove 'com.yilongjian.photoshop-ai-automation'\""; \
  Flags: runhidden waituntilterminated

[Code]
function InitializeSetup(): Boolean;
var
  ResultCode: Integer;
begin
  Result := True;
  // 可在此添加额外检查（例如 Photoshop 是否安装）
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    // 安装后可选：提示用户重启 Photoshop
  end;
end;
