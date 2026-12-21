# whale-pearl-plugin-whalelife-compat

WhalePearl 的 WhaleLife 插件兼容层。

## 定位

WhaleLife 与 WhalePearl 的插件 API 大部分相同；本仓库只承载差异适配策略，
通过 WhalePearl 宿主提供的通用 `ctx.registerContextAdapter` 钩子接入，不修改旧插件代码。

当前已实现：

- 事件名兼容：`whalelife/ready` -> `whale-pearl/ready`
- 事件名兼容：`whalelife/shutdown` -> `whale-pearl/shutdown`

后续可扩展：

- 旧模型 `ctx.models` 的只读兼容视图
- 旧会话/错误码适配

## 加载要求

注册上下文适配器需要宿主提供 `registerContextAdapter` 钩子，并以系统/内置插件方式在宿主进程内加载。
旧插件统一安装到 `plugins/whalelife-plugin/<id>/`，兼容层仅匹配该目录下的插件。
