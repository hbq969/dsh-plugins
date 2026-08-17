# dsh-chat-skin

DSH 浏览器端插件：在**聊天输出区域右上角**提供一个浮动工具栏，支持

1. **聊天区字号调节** —— `A−` / `A+` 在 **12px – 20px** 之间以 1px 步进调整
   聊天输出文字，并在极端处禁用按钮；**整个输出区所有字体渲染位置**（用户
   气泡、助手正文段落/列表、`h1`–`h6` 标题、表格单元格 `th`/`td`、代码块
   `pre`、行内代码、工具调用的标题/摘要/终端输出、Think 摘要与展开正文、
   上下文注入、产物 chips、时间戳等）均**按各自基准等比缩放**
   （相对 16px，如 h2=22 在 20px 时对应 28px、表格 15px 对应 19px）；按钮、
   输入框、图标等 UI 元素保持原字号不动；
2. **皮肤切换** —— `🎨` 按钮在 **默认（当前）皮肤** 与 **DESIGN.md 的
   Claude 奶油珊瑚配色** 之间切换（暖奶油画布 `#faf9f5`、珊瑚主色
   `#cc785c`、暖墨文字 `#141413`、奶咖卡片 `#efe9de`、浅色面板 `#f5f0e8` +
   灰黑文字 `#3d3d3a`/`#6c6a64`）。侧边栏、设置页等大面积背景使用相对浅色
   （贴近画布 `#faf9f5`，激活项 `#f5f0e8`），避免深色感。

设置通过 `localStorage`（`dsh.chatSkin.v1`）持久化，页面刷新后保持。

## 结构

```
dsh-chat-skin/
├── package.json        # dsh.client(platform: web) 声明，exports["./client"]
├── cordis.patch.yml    # 参考 patch（本插件经由 profile 实时层挂载，见下）
├── src/
│   ├── index.js        # 宿主半 —— 空实现（纯浏览器 UI 插件）
│   └── client.js       # 浏览器半 —— 唯一实现（原生 DOM，无框架依赖）
├── lib/                # 构建产物（scripts/build.sh 由 src 拷贝）
└── scripts/build.sh
```

浏览器半以 DSH 模块表格式发布：

```js
window.__ModuleLoader__.load({ id: 'dsh-chat-skin', factory: (require) => { … return module.exports } })
```

- `inject: []` —— 不依赖任何服务；
- `apply(ctx)` —— `ctx.effect(() => { mount(); return cleanup })`（Cordis `effect`
  会**立即执行**传入函数并把其返回值作为析构器）；
- 通过 `MutationObserver` 在 `[data-conversation-scroll]` 上持续侦测新消息，
  对新增的用户气泡（22px 圆角/16px/24px 特征）与助手正文根
  （16px/28px + 含块级子元素的最深节点）应用当前字号；
- 皮肤通过 `html.dsh-skin-cream` 类 + 覆盖 `--dsw-alias/*`、`--dsw-specific/*`
  及深蓝强调静态色（→ 珊瑚）实现，默认皮肤完全不受影响。

## 安装与注册（已完成）

1. 安装进 web profile：

   ```bash
   dsh plugin --profile web add /Users/hbq/Downloads/dsh/dsh-chat-skin
   ```

   （等价于在该 profile 内 `pnpm add -w /Users/hbq/Downloads/dsh/dsh-chat-skin`，
   会写入 `~/.dsh/profiles/web/package.json` 依赖并在
   `node_modules/dsh-chat-skin` 建立链接。）

2. 挂载行已写入 `~/.dsh/profiles/web/cordis.patch.yml`（profile 用户层，
   每次启动都会应用）：

   ```yaml
   - insert:
       - id: chat-skin
         name: 'dsh-chat-skin'
   ```

## 激活

浏览器端插件图谱（`window.__DSH_BOOT__`）在 **每次页面加载** 时由
`client-modules` 主机半按当前 Loader 条目重新生成，因此：

- 插件随 **web 服务器启动** 自动激活（`dsh web` / `node apps/cli/lib/bin.js web`）；
  已通过同 profile 的一次干净启动验证（42 个条目，`/plugins/dsh-chat-skin/client.js`
  返回 200，工具栏在聊天区右上角渲染）。

> 若正在运行的 web 进程未热生效（本机 3080 实例的 profile 实时层未能回放
> 新增行——运行中进程的配置 HMR 在长驻表面上的已知限制），**重启 web
> 进程**（或刷新页面后仍未出现时）即可激活：
>
> ```bash
> # 停止现有 dsh web（Ctrl+C 或 kill），然后重新启动：
> dsh web
> # 或（本机源码启动方式）
> node apps/cli/lib/bin.js web
> ```

激活后：

- 聊天输出区域右上角出现浮动的 `A− 16px A+ | 🎨` 工具栏；
- `A−`/`A+` 步进 1px，断言在 `12px`（`A−` 禁用）与 `20px`（`A+` 禁用）；
- `🎨` 在默认与“Claude 奶油珊瑚（DESIGN.md）”之间切换，按钮高亮标记启用态。

## 卸载

```yaml
# ~/.dsh/profiles/web/cordis.patch.yml 中删除 chat-skin 行
```
```bash
dsh plugin --profile web remove dsh-chat-skin   # 移除依赖
```

### 隐藏面板背景色（修复记录）

早期皮肤把 `--dsw-alias-markdown-code-block` 映射成深色 `#181715`，导致**工具
调用输出、Think、上下文注入**等展开后的隐藏面板用了「深色底 + 白/浅文字」。
按要求改为 DESIGN.md 浅色主色调 + 灰黑文字：`--dsw-alias-markdown-code-block`
→ 浅色 surface-soft `#f5f0e8`、`-banner` → `#efe9de`、`-segment-*` → 浅色，
文字沿用 `label-primary/label-secondary/tertiary`（`#141413` / `#3d3d3a` /
`#6c6a64`）。移除原先强制 `pre` 文字为奶油色的深色代码规则；`pre` 现仅加
hairline 描边区分。实测：工具输出面板= `rgb(245,240,232)` + 墨色文字，上下文
Body= 同浅色 + `#6c6a64`，正文代码块=同浅色；默认皮肤 OFF 不受影响。

### 直接输出的 assistant 内容（修复记录）

早期版本按「16px/28px 计算值最深的元素」选取缩放根节点，遇到含表格的
assistant 节点时会误选内层 `_tableScroll…`（同样继承 16px/28px）而漏掉真正的
`_markdown…` 容器，导致该节点内兄弟 `p`/`h1`/`ul` 未缩放。现改为**优先取
class 以 `_markdown` 开头的容器**（其余回退到原有启发式），从而在同一根节点
上统一缩放全部正文块；`p`、`li` 随之缩放，`h1/h2` 也随正文按比例缩放
（相对各自的标题字号令牌基准）。

### 实时输出的标题/表格（修复记录）

早期 MutationObserver 只在新增/包含 `[data-chat-flow-kind]` 节点时
`processFlowItem` 一次；流式输出时标题/表格单元格往往在**后续增量变更**里才
加入（此时 flowItem 已处理过），因此**实时输出的 h1–h4、表格不随皮肤渲染**，
要等刷新后全量 `scanAll()` 才生效。现新增 `handleStreamedIncrement`：观察器对
新增节点里出现的 `h1–h4`/`th`/`td` 元素（无论是否包围在 flowItem 中）直接以
各自令牌基准确认缩放。实测流式请求输出的表格 `td` 与 `h2` 在 17px 时即生成为
16px / 23px，全程跟随，无需刷新。

### 实时输出的 assistant 正文（修复记录）

上一修复只覆盖标题/表格；**assistant 正文本身（`_markdown` 根及其 `p`/`li`
块）在实时输出时仍不随字号渲染**：React 流式渲染时 flow item
（`[data-chat-flow-kind]`）先挂载，正文 `_markdown` 根与其块在**后续增量**
中才加入 DOM——这些增量节点没有 `data-chat-flow-kind`，走
`handleStreamedIncrement` 只匹配 h1–h4/th/td，正文根永远不会被缩放（标题
被缩放了而正文是 16px，就是本 bug 的典型外观）；刷新后 `scanAll()` 全扫才
恢复正常。修复：观察器对**每个**新增元素先 `closestFlowItem` 向上定位所属
flow item 并重新 `processFlowItem`（`alreadyHandled` 幂等防重，只补处理新
出现的正文根），再走标题/表格直通路径。实测：17px 下流式输出全程（含
thinking 阶段）正文根 inline/computed 均为 17px，`p`/`li` 17px，`h1` 26px、
`h2` 23px，无需刷新；A−/A+ 调整与刷新持久化均正常。

### 代码块字体跟随（修复记录）

正文缩放只作用于 `_markdown` 根，而代码块内容 `<pre>` 使用自身固定令牌
`--dsw-font-markdown-code-block: 13px/22px`（CodeBlock 组件），**不继承正文
根字号**——字号调到 17px 时代码块仍是 13px。行内代码
`:not(pre) > code` 为 `0.875em` 相对值（表格内同），会随正文自动缩放，无需
处理。修复：将 `pre` 纳入缩放，与标题/表格一致按自身基准比例缩放
（13px 基准 → 17px 时 14px，行高 22px → 24px）；`processFlowItem` 与
`handleStreamedIncrement` 均覆盖，流式输出的代码块实时生效。实测：17px 下
代码块流式全程（代码内容生成中）即为 14px，行内代码 14.875px，正文 17px；
16px 时代码块 13px（与默认一致），刷新后 `scanAll()` 同样生效。

### 新会话（hero 阶段）工具栏位置（修复记录）

新会话/无会话时 DSH 进入 hero 阶段，`scrollBody` 用
`justify-content: center` 把「工具栏 + 输入区」整体垂直居中——工具栏的
`position: sticky` 只负责滚动时钉住，**不会把居中偏移拉回顶部**，于是工具栏
悬在输入区上方（实测 y≈73）而非右上角（y≈10）。修复：注入两条 hero 专用
样式（`!important` 覆盖）：`scrollBody` 改回 `flex-start` 排列，让
`[data-composer-seat]` 用 `margin: auto` 自己垂直居中。实测：新会话/刷新后
初始 hero 阶段工具栏回到右上角（y=10、距右 8px），输入区仍保持垂直居中
（位置与修复前一致），active 阶段不受影响（y=10 右上角不变）。

### 全输出区字体扫描（修复记录）

此前标题/表格/代码块/正文各自单独处理，仍有漏网：工具调用标题与摘要、
Think 摘要、上下文注入、产物 chips、时间戳等固定字号文本不随 `A−/A+`
缩放（实测 228 个遗漏元素）。重构为**通用扫描** `scaleTextDescendants`：
对每个 flow item，凡「计算字号与其父元素不同」（即自带显式/相对字号）且非
UI 控件（按钮/输入/图标）的文本元素，一律按自身基准等比缩放；继承型元素
（与父相同）随已缩放的祖先自动生效。观察器改为**批量去重**（40ms 合并对
受影响 flow item 重扫一次），流式输出期间开销可控。实测：工具标题/摘要、
Think 摘要、时间戳 14→15px(17px 时)、上下文正文 11→12px、产物 chips 同步，
全输出区**0 遗漏**；按钮/图标保持原字号；20/12/16px 往返无漂移。

## 验收自测结果（本会话，测试实例 :3999）

| 项 | 结果 |
|---|---|
| 工具栏位置 | 聊天输出区域右上角（sticky，`align-self: flex-end`） |
| 16px → A+ → 17px | 用户气泡与助手正文实测 17px ✓ |
| 下限 | 连续 `A−` 至 `12px`，`A−` 禁用 ✓ |
| 上限 | 连续 `A+` 至 `20px`，`A+` 禁用 ✓ |
| 皮肤 ON | `html.dsh-skin-cream`；body 背景 `rgb(250,249,245)`(#faf9f5)；品牌/主按钮 `#cc785c` ✓ |
| 皮肤 OFF | 类名移除，背景恢复 `rgb(255,255,255)` ✓ |
| 持久化 | 刷新后字号与皮肤状态保留（localStorage）✓ |
| 直接输出 assistant 内容（含多段/表格/列表） | 修复后统一缩放：`_markdown` 容器 16→17px，`p`/`li` 均 17px；`h1/h2` 等比缩放 |