# 安装说明

## 终端用户安装（推荐）

1. 下载插件的 `.ccx` 文件
2. 确保已安装 Photoshop 与 Creative Cloud Desktop，并至少启动过一次 Photoshop
3. 双击 `.ccx` 文件
4. Creative Cloud Desktop 会自动打开并提示安装
5. 确认安装（可能会提示未经 Adobe 审核的警告，点击继续即可）
6. 在 Photoshop 的「插件」菜单中打开面板

无需开启开发者模式，也无需安装 UXP Developer Tool。

## 开发者调试

仍可使用 Adobe UXP Developer Tool 直接加载 `plugin/` 文件夹进行调试与热重载。

## 打包 .ccx

使用 UXP Developer Tool：
1. 在 UDT 中添加插件
2. 点击插件旁的 ••• → Package
3. 选择输出目录，生成 `.ccx` 文件

注意：打包时通常需要提供图标文件，请在 `manifest.json` 中正确配置 `icons`。
