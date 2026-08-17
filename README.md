# dsh-plugins

DSH（DeepSeek Harness）浏览器端插件集合。

| 插件 | 说明 |
|---|---|
| [dsh-chat-skin](dsh-chat-skin/) | 聊天区字号调节（12–20px，A−/A+）+ DESIGN.md 奶油珊瑚皮肤切换，工具栏位于聊天输出区右上角 |

## 安装

```bash
dsh plugin --profile web add <插件目录>
```

并在 `~/.dsh/profiles/web/cordis.patch.yml` 中挂载（详见各插件 README）。
