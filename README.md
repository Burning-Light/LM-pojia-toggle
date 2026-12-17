# LM-pojia-toggle

独立浮动开关，用于控制 [LM-harness-pojia](https://github.com/Burning-Light/LM-harness-pojia)（dsh-pojia 破甲插件）的启用状态。

- 显示名：`LM-pojia-toggle`；安装源：`github:Burning-Light/LM-pojia-toggle`。
- 位置：窗口右下角常驻胶囊（`破甲 ON` / `破甲 OFF`），点击即切换。
- 独立性：本插件不依赖 dsh-pojia 本体；即使 dsh-pojia 被禁用，开关仍然存在且可用。
- 原理：通过 DSH 的 `remote.pluginManager.setPluginEnabled` / `setBundleEnabled` 切换目标插件；状态每 5 秒刷新，与插件页保持一致。

## 安装

在 DSH 插件页用 `github:Burning-Light/LM-pojia-toggle` 安装，或把本仓库放到 DSH home 的 `plugins/` 下并在 profile 注册。
