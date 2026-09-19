# @dsh-external/dsh-agent-games

把游戏提示词放在独立 Markdown 中，只在明确调用时送进模型上下文。这个插件不拥有房间、玩家、消息或游戏状态。

`agentgame_game` 提供完整 CRUD：

- `list`：列出游戏。
- `get`：读取规则。
- `create`：用 `gameId + name + rules` 新建 Markdown，可选 `requires`。
- `update`：只传需要修改的 `name / rules / requires`。
- `remove`：删除游戏。

工具负责 Markdown front matter，代理无需查看插件源码或文件格式。`requires` 只是提示该游戏通常会组合哪些独立插件，不在这里产生运行时耦合。

共享增量消息由独立的 `@dsh-external/dsh-shared-room` 提供。具体游戏是否使用共享房间由其提示词决定；Agent Games 与 shared-room 互不依赖。

## 游戏

- [谁是卧底](games/undercover.md)：四人短局，两轮描述、一次投票，出局者猜词决定胜负。
- [暗拍夺宝](games/goofspiel.md)：双人秘密出价争夺奖品，每局十三轮，默认三局；主持人通过独立玩家会话收牌、揭晓和结算。
- [骗子酒馆](games/liars-bar.md)：左轮暗牌，暗出目标牌可掺假，下家质疑掀牌对枪；主持人发牌、验牌、上膛与结算。

## 配置

要求 Harness **0.1.6-alpha.2** 或更新的兼容版本。Web 侧栏的 **插件** 页面中，打开已安装的 `dsh-agent-games` 即可看到 **Agent 游戏** 配置入口。点击 **打开游戏管理器** 会进入接近全屏的大弹窗，页面提供：

- 修改当前游戏目录；保存后模型工具和页面同时切换到新目录。
- 以卡片查看目录中的游戏定义。
- 新建、删除，以及编辑游戏名称、依赖和 Markdown 规则。
- 在源码与渲染预览之间切换；源码使用页面内置的多行文本编辑器。
- 对照本部署的插件列表显示依赖状态。

每张卡片对应 `<gameId>.md`。文件使用一段 JSON front matter 保存名称和依赖，正文是 Markdown；页面和模型工具都会封装这一格式，不要求调用者直接编辑文件。

依赖状态只是提示。例如《谁是卧底》声明 `@dsh-external/dsh-spawn-agent`，页面会在它未启用时显示警告，但 Agent Games 插件仍会启动，游戏仍可查看、修改和交给代理运行。

Host 配置仍可直接指定目录：

```yaml
config:
  gamesDir: /path/to/game-prompts
```

默认目录是插件的 `games/`。

浏览器贡献由 Cordis 动态装配，依赖设置、插件管理器、Remote、连接、locale 和提供 slots 服务的 UI renderer 客户端行。配置注册到原生 `plugins.bundle.config`，以本包的 npm 名称为键；插件不修改 Host。包必须携带 `lib/client.js`；Host 从 `package.json` 的 `exports["./client"]` 定位该产物。新游戏的草稿标题随界面语言变化。

## 安装与维护

构建、profile 安装、升级适配、卸载、数据保留和验证入口见 [STATE 安装维护地图](../../.intent/state/STATE.md#installation-and-maintenance-map)。STATE 区分用户要求保留的效果与当前实现；历史安装记录不代表当前部署已验证。

Build and profile command names are listed in the [root operation table](../../README.md); this directory is the only installable package coordinate.
