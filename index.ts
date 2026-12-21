/*! Copyright (c) 2026 iinukami and contributors.
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * WhaleLife 插件兼容层（宿主上下文适配器）。
 *
 * 本插件依赖 WhalePearl 宿主提供的 ctx.registerContextAdapter 通用钩子，
 * 只做 WhaleLife -> WhalePearl 的适配策略，核心不写死 WhaleLife 分支。
 * 需要以宿主内置/系统插件方式加载（注册上下文适配器需要宿主进程内调用）。
 */
type AdapterContext = {
  registerContextAdapter?: (adapter: {
    id: string;
    priority?: number;
    match?: (info: { id: string; builtin: boolean; isolated: boolean; legacy?: boolean }) => boolean | void;
    adapt: (ctx: any, info: any) => any;
  }) => () => void;
  logger?: { warn?: (message: string, extra?: unknown) => void };
};

const EVENT_ALIASES: Record<string, string> = {
  "whalelife/ready": "whale-pearl/ready",
  "whalelife/shutdown": "whale-pearl/shutdown",
};

function wrapOn(base: any) {
  const on = base.on;
  if (typeof on !== "function") return base;
  const wrapped = Object.create(base);
  Object.defineProperty(wrapped, "on", {
    enumerable: true,
    value(event: string, handler: any) {
      return on.call(base, EVENT_ALIASES[event] || event, handler);
    },
  });
  return wrapped;
}

export async function apply(ctx: AdapterContext) {
  if (typeof ctx.registerContextAdapter !== "function") {
    ctx.logger?.warn?.("当前宿主不支持 registerContextAdapter，WhaleLife 兼容层未启用");
    return;
  }
  ctx.registerContextAdapter({
    id: "whalelife-compat.events",
    priority: 10,
    // 只适配 plugins/whalelife-plugin/ 目录下的 WhaleLife 旧插件，不影响 WhalePearl 新插件。
    match: (info) => info.legacy === true,
    adapt(base) {
      return wrapOn(base);
    },
  });
}
