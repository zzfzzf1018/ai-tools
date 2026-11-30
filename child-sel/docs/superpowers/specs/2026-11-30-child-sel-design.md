# 心语小镇 HeartTalk Town · 设计文档

- 日期：2026-11-30
- 状态：已批准（2026-11-30：用户不在场，授权按与需求最一致的务实选项推进；第 19 节的决定仍可随时修改）
- 项目路径：`c:\flying\ai-tools\child-sel`（Git 根：`c:\flying\ai-tools`，monorepo）
- 市场调研：见第 20 节；实现时整理为 `docs/research.md`

---

## 1. 意图

为 **7–12 岁**孩子做一款社会情绪学习（SEL）应用，核心是两件事：**说出自己的情绪**、**学会和别人相处**。

仓库里已有面向 6–10 岁的「心晴岛」（`children-social-emotional-learning`，v1.3.1）。child-sel 的定位是：

- **覆盖**心晴岛已有的能力点（CASEL 五大能力、情绪签到、冷静工具、表达练习、家长面板等）；
- **不重复**：情境、角色、题目、玩法全部重新设计，不照搬；
- **再扩展**：参考市面产品，重点补上 10–12 岁孩子需要、心晴岛没有的内容。

工程要完整：文档、`.gitignore`、GitHub Actions、GitVersion；交付**网页版**和 **Windows 双击即用的 exe**。

### 成功的样子

1. 7 岁的孩子借助朗读，能独立玩完一关；12 岁的孩子不会觉得"这是给小宝宝的"。
2. 孩子能用自己的话说出"我现在是什么感受、因为什么、我希望怎样"，并能在情境里选出既照顾自己、也照顾别人的做法。
3. 家长看到的是"孩子在练什么、可以和孩子聊什么"，而不是监控和打分。
4. 向 `main` 推送一次升版提交，CI 全部门禁通过后，自动生成 GitHub Release（exe + 网页包）。

---

## 2. 关键决策

| 决策 | 结论 | 谁定的 |
|---|---|---|
| 年龄 | 7–12 岁 | 用户 |
| 核心目标 | 表达情绪 + 社交 | 用户 |
| 与心晴岛的关系 | 包含其内容（能力点），但不重复，再扩展 | 用户 |
| 参考 | 学习市面产品（已调研约 20 款，第 20 节） | 用户 |
| 工程 | 文档、gitignore、GitHub Actions、GitVersion | 用户 |
| 形态 | 网页 + Windows 一键 exe | 用户 |
| 范围 | 两个年龄模式 + 五大能力 + 8 个扩展模块 + 先不做清单（第 3、6–11 节） | 我提议，用户确认 |
| 构建方式 | 方案 A：React + Vite + TypeScript + Electron（第 5 节） | 用户选择 |
| 界面示意 | 不用浏览器草图，文档里用文字示意 | 用户选择 |
| 交付方式 | 推一个分支并开 PR 到 `main`：CI 跑全部门禁、产出可下载的 exe 和网页包，但不发布；合并后才自动发布 | 用户选择 |
| 其余细节 | 见第 19 节「我做的决定」 | 我的决定，可改 |

---

## 3. 目标、非目标、反目标

### 目标

1. **两个年龄模式**：探索模式（7–9 岁）和进阶模式（10–12 岁）。同一套能力框架，内容深度、文字量和画风不同。
2. **覆盖 CASEL 五大能力**：认识自己、管理自己、理解别人、好好相处、做好选择。
3. **8 个扩展模块**：
   - 情绪词汇地图
   - 想法侦探
   - 友谊修复
   - 勇敢站出来
   - 同伴压力怎么说"不"（选语气）
   - 换位思考
   - 网络生活两难
   - 求助与为自己说话

   另外加两项：身体信号地图（探索模式）和可打印的家庭任务卡。
4. **常驻工具**：心情签到、冷静工具箱、求助站、我的小屋。
5. **家长区**：查看练习情况和心情趋势，提供聊天话题、家庭任务、设置和备份。
6. **完全离线**，交付网页版和 Windows 便携 exe，工程完整并能自动发布。

### 非目标（v1 不做）

- 勇气阶梯（接近暴露疗法）、青春期话题（需要专业审校）、预录的正念音频库
- 教师 / 班级端、账号、云同步，以及任何需要联网的功能
- 录音、语音识别、摄像头
- 心理测评、筛查量表
- 英文界面
- macOS / Linux 安装包（这些系统可以用网页版）
- Windows 安装包（NSIS）、代码签名
- 部署到 GitHub Pages

### 反目标（即使能用，出现下面任何一条也算失败）

- 10–12 岁的孩子觉得幼稚。
- 像考试一样：有"答错"、扣分、红叉。
- 用压力留住孩子：连胜或断签惩罚、排行榜、倒计时、角色"伤心挽留"。
- 家长区变成监控或打分工具，或者在多个孩子之间做比较。
- 给孩子贴标签、做诊断，或暗示有治疗效果。
- 需要网络或账号才能使用。
- 题目、角色、玩法和心晴岛雷同。

---

## 4. 约束

- **monorepo 规则**：child-sel 是自包含的子项目，有自己的 `package.json` 和 lock 文件。不新增根目录 `package.json`，也不改动其他子项目（根 README 的包列表除外）。
- **工作流位置**：GitHub 只读取 Git 根目录的 `.github/workflows/`。工作流文件为 `.github/workflows/child-sel-release.yml`，路径过滤为 `child-sel/**` 加上工作流文件本身。
- **标签**：前缀 `child-sel-v`，正式标签只允许 `child-sel-vX.Y.Z` 格式，且每个数字不超过 65535。
- **GitVersion**：GitVersion.Tool 固定为 **6.3.0**（写在 `.config/dotnet-tools.json`），使用 .NET SDK 8。本机已装 .NET 8.0.428。
- **不部署 Pages**：本仓库的 GitHub Pages 已被 `word-memory` 占用。一个仓库只能有一个 Pages 站点，部署会把它覆盖。
- **Node 版本**：本机为 22.14，CI 使用 24；`engines` 写 `^22.12.0 || >=24`。
- **离线**：运行时不发出任何外部请求，不用 CDN、在线字体或统计脚本。中文使用系统字体栈。
- **朗读**：使用浏览器 `speechSynthesis` 和系统中文语音。没有中文语音时，界面照常可用，并在设置里给出提示。
- **视口**：1440×900、1280×800、768×1024、390×844 下都不能出现横向溢出。
- **内容**：简体中文，不包含任何诊断或医疗表述。

---

## 5. 方案（构建方式）

| 方案 | 做法 | 取舍 | 结论 |
|---|---|---|---|
| **A** | React 19 + Vite 7 + TypeScript（strict）+ Electron 45 便携 exe；网页版为 PWA 静态站点，另出一个单文件离线 HTML | 工程最完整，可参照 `children-typing-tutor` 已跑通的 GitVersion 和发布流水线；exe 约 80–100 MB | **用户选定** |
| B | 零构建原生 JS（同心晴岛） | 双击 `index.html` 即可运行，最简单。但没有类型检查和组件化，内容量是心晴岛的两倍以上，难维护、难测试 | 不选 |
| C | 同 A，但用 Tauri 替代 Electron | exe 约 10 MB。但仓库里第一次引入 Rust，CI 变慢，没有现成流水线可参照 | 不选 |

---

## 6. 两个年龄模式

| | 探索模式（7–9 岁） | 进阶模式（10–12 岁） |
|---|---|---|
| 引导角色 | 信鸽「小信」：小镇的送信员，帮大家把心里话送到 | 「阿青」：在小镇做志愿者的高中生，像学长学姐一样说话，不卖萌 |
| 画风 | 明亮暖色，圆润插画，地点用插画卡片 | 克制配色，扁平图标，以文字卡片为主；提供浅色和深色两种主题 |
| 文字 | 短句，每句 ≤ 25 字；每屏 ≤ 60 字；少用成语 | 每屏 ≤ 150 字；可以有段落和术语（附解释） |
| 朗读 | 默认自动朗读；每段文字都有 🔊 | 默认关闭自动朗读；每段文字都有 🔊 |
| 选项数 | 2–3 个 | 3–4 个 |
| 情绪词 | 12 个（带表情），每个象限 3 个 | 40 个，每个象限 10 个；探索模式的 12 个全部包含在内 |
| 心情签到 | 选表情 → 强度（小/中/大） | 情绪地图：先选区域，再选准确的词 → 强度 1–5 |
| 换位思考 | 两个视角（我 / 对方） | 三个视角（我 / 对方 / 旁观者），并区分"本意"和"造成的影响" |
| 独有内容 | 身体信号地图、告状还是求助 | 想法侦探、情绪地图、群聊风波、四步沟通、我的小本子（私密笔记） |
| 收集物 | 小镇明信片（插画 + 一句话收获） | 技能卡（技能名、要点、什么时候用） |

- **选择模式**：建档时按年龄默认选好模式。孩子可以在「我的小屋 → 设置」里自己切换，切换时确认一次。
- **进度**：两个模式的关卡互不相同，进度分开记录；签到记录在同一档案下共用。

---

## 7. 信息架构与界面

### 路由（hash 路由，可深链、可后退）

| 路由 | 页面 |
|---|---|
| `#/welcome` | 首次使用：建档（昵称 + 年龄 → 模式，选头像），或选择已有档案 |
| `#/home` | 小镇首页 |
| `#/area/:areaId` | 区域页（4 关） |
| `#/mission/:missionId` | 关卡播放器 |
| `#/checkin` | 心情签到 |
| `#/tools`、`#/tools/:toolId` | 冷静工具箱 |
| `#/help` | 求助站 |
| `#/me` | 我的小屋：心情日历、收藏、本周挑战、设置；进阶模式另有小本子 |
| `#/parent` | 家长区（PIN 门后） |
| `#/what-parents-see` | 家长能看到什么（孩子可以看） |

**全局悬浮按钮**「需要冷静一下」：在任何儿童页面都可以打开冷静面板。它以覆盖层形式出现，不换页，也不丢失当前关卡的进度。

### 探索模式首页（示意）

```
┌──────────────────────────────────────────────────────────┐
│ 🕊️ 心语小镇        [小雨 · 探索模式]     🔊   ⚙︎   👪 家长 │
├──────────────────────────────────────────────────────────┤
│  小信：今天心里是什么样子？        [ 😊 记一记心情 ]       │
│                                                          │
│   🏛️ 心情博物馆      🌳 冷静公园       🎭 换位剧场          │
│   认识自己 2/4       管理自己 1/4      理解别人 0/4         │
│                                                          │
│   ⛲ 友谊广场        🚦 选择路口       🆘 求助站            │
│   好好相处 1/4       做好选择 0/4                          │
│                                                          │
│  今天推荐：⛲「我可以一起玩吗」 ▶                           │
│  小镇已经亮起 7 扇窗（每记一次心情亮一扇）                   │
│                                     [ 😮‍💨 需要冷静一下 ]   │
└──────────────────────────────────────────────────────────┘
```

### 进阶模式首页（示意）

```
┌──────────────────────────────────────────────────────────┐
│ 心语小镇 · 进阶              阿青   我的小屋   ⚙︎   家长区   │
├──────────────────────────────────────────────────────────┤
│ 现在的状态  [ 打开情绪地图 ▸ ]          我的小本子 ▸        │
│                                                          │
│ ┌ 认识自己 ───┐ ┌ 管理自己 ───┐ ┌ 理解别人 ───┐            │
│ │ 3/4 已探索  │ │ 1/4         │ │ 0/4         │            │
│ └─────────────┘ └─────────────┘ └─────────────┘            │
│ ┌ 好好相处 ───┐ ┌ 做好选择 ───┐ ┌ 求助站 ─────┐            │
│ │ 2/4         │ │ 1/4         │ │ 随时可以来  │            │
│ └─────────────┘ └─────────────┘ └─────────────┘            │
│ 本周推荐：友谊修复 ·「被误会之后」                          │
│                                       [ 需要冷静一下？ ]   │
└──────────────────────────────────────────────────────────┘
```

### 关卡播放器（示意）

```
┌ 友谊广场 · 对不起的四个步骤 ──────────── 第 2 / 5 步 ─ ✕ ┐
│  [开场] [学一学] [练一练 ●] [用一用] [收获]                 │
│                                                          │
│  🔊 小明不小心把同桌的水彩笔弄断了。他该先说哪一句？          │
│     ① "我把你的笔弄断了。"                                 │
│     ② "又不是故意的！"                                     │
│     ③ "你肯定很心疼吧。"                                   │
│  ── 选了 ② ──                                             │
│  这样说，同桌可能更难过：他还没听到你承认发生了什么。          │
│  [ 再看看别的说法 ]                         [ 下一步 ▶ ]    │
└──────────────────────────────────────────────────────────┘
```

### 情绪地图（进阶模式，示意）

```
                     能量高
      生气  烦躁  紧张  │  兴奋  激动  期待
      焦虑  慌张  嫉妒  │  开心  自豪  好奇
  不愉快 ───────────────┼─────────────── 愉快
      难过  失落  委屈  │  平静  放松  满足
      孤单  疲惫  无聊  │  安心  感激  踏实
                     能量低
```

先点一个区域，该区域会展开成 10 个词，可以多选，最多 3 个；每个词都配有一句解释。理论依据是 Russell 的情绪环状模型（公开科学），配色和版式自行设计，不照搬 RULER Mood Meter。

### 家长区概览（示意）

```
┌ 家长区 · 小雨（探索模式） ─────────────── 本周 ▾ ── 退出 ┐
│ 本周：记心情 4 天 · 完成 3 关 · 本周挑战「说出一句我觉得」   │
│ 练习过的区域  认识自己 ███ 管理自己 █ 好好相处 ██          │
│ 心情分布（近 14 天）  愉快·高 5  愉快·低 3  不愉快·高 2 …  │
│ 常提到的场景：学校 6 · 朋友 4 · 家里 2                     │
│ 孩子觉得有用的方法：五指呼吸、找人说说                     │
│ 可以聊聊：「这周在学校，有没有一件想跟我说的小事？」         │
│ [ 打印本周家庭任务卡 ]  [ 设置 ]  [ 备份与恢复 ]            │
│ 孩子的私密笔记不会显示在这里，也不会被导出。                 │
└──────────────────────────────────────────────────────────┘
```

---

## 8. 课程

### 五个区域（两个模式共用地点名）

| id | 地点 | 能力（CASEL） | 一句话 |
|---|---|---|---|
| `self` | 🏛️ 心情博物馆 | 认识自己 Self-awareness | 给感受起名字、找到它从哪来 |
| `manage` | 🌳 冷静公园 | 管理自己 Self-management | 情绪很大时，先让身体和想法慢下来 |
| `others` | 🎭 换位剧场 | 理解别人 Social awareness | 站到别人的位置上看一看 |
| `relate` | ⛲ 友谊广场 | 好好相处 Relationship skills | 说出来、听进去、闹僵了能和好 |
| `decide` | 🚦 选择路口 | 做好选择 Responsible decision-making | 停一停、想几条路、选个对大家都好的 |

### 关卡结构（每关 5–8 分钟）

1. **开场**：1–3 幕小场景，有角色和一个具体的情境。
2. **学一学**：一个核心观点，配不超过 3 条要点。
3. **练一练**：2–3 个练习，使用第 9 节的练习引擎。
4. **用一用**：一个现实中的小挑战（例如"今天试着对家人说一句'我觉得…'"），可以加入「本周挑战」。
5. **收获**：获得明信片或技能卡，并做一个三档自评："这个方法对你有用吗？"

- **不设锁**：所有区域和关卡从一开始就开放，首页给出推荐顺序（第 12 节）。
- **中途离开**：保存当前位置，下次回来从当前这个练习的开头继续。

### 探索模式 20 关（7–9 岁）

★ 表示扩展模块（心晴岛没有）。

| id | 区域 | 关卡 | 学什么 | 练习引擎 |
|---|---|---|---|---|
| J-self-1 | self | 情绪展厅 | 12 种情绪的表情和身体线索 | match、choice |
| J-self-2 | self | 身体会说话 ★ | 心跳快、手心出汗、肚子紧……这些可能是哪种情绪 | bodymap、sort |
| J-self-3 | self | 心情的音量 | 同一种情绪有大有小；音量大时先做什么 | scale、choice |
| J-self-4 | self | 心情调色盘 | 两种情绪可以同时存在（用调色比喻） | choice（多选） |
| J-manage-1 | manage | 五指呼吸 | 沿着手指一呼一吸 | breathe、choice |
| J-manage-2 | manage | 红绿灯停一停 | 红灯停、黄灯想、绿灯走 | order、choice |
| J-manage-3 | manage | 柠檬挤挤 | 先用力再放松，让身体松下来 | breathe（松紧模式）、calmplay |
| J-manage-4 | manage | "还没学会"的魔法 | 把"我不行"换成"我还没学会" | sort、choice |
| J-others-1 | others | 看懂小信号 | 脸、身体、声音、发生的事，都是线索 | choice（多选线索） |
| J-others-2 | others | 换个位置看看 ★ | 同一件事，我和对方的感受不一样 | perspective（2 个视角） |
| J-others-3 | others | 他需要帮忙吗 | 先注意到，再问一问，不替别人决定 | choice |
| J-others-4 | others | 不一样也很好 | 喜好、习惯不同不等于不好 | sort、choice |
| J-relate-1 | relate | 我可以一起玩吗 | 加入游戏四步；被拒绝时怎么办 | order、choice |
| J-relate-2 | relate | 把心里话说出来 | "我觉得___，因为___，我希望___"，再大声说一遍（不录音） | builder |
| J-relate-3 | relate | 对不起的四个步骤 ★ | 说出做了什么 → 说出对方的感受 → 说对不起 → 问怎么弥补 | order、story |
| J-relate-4 | relate | 不想要，就好好说 ★ | 清楚、坚定、友好地拒绝 | tone（3 种语气） |
| J-decide-1 | decide | 停-想-选 | 遇到麻烦，先想出至少两条路 | order、choice |
| J-decide-2 | decide | 告状还是求助 ★ | 有人受伤或有危险，一定要告诉大人 | sort |
| J-decide-3 | decide | 网上的小秘密 ★ | 名字、学校、住址、密码、照片不告诉网上的人 | sort、choice |
| J-decide-4 | decide | 看到有人被欺负 ★ | 安全的帮忙：陪伴、找大人、不起哄 | story |

### 进阶模式 20 关（10–12 岁）

| id | 区域 | 关卡 | 学什么 | 练习引擎 |
|---|---|---|---|---|
| S-self-1 | self | 情绪地图 ★ | 能量 × 愉快度两个维度；把词放到地图上 | moodmap、choice |
| S-self-2 | self | 差一点点的情绪 ★ | 失望 / 委屈 / 沮丧 / 懊恼 / 内疚的区别 | sort（情境 → 词） |
| S-self-3 | self | 想法 · 感受 · 行为 ★ | 同一件事，不同想法带来不同的感受和做法 | thought |
| S-self-4 | self | 我的优势清单 | 找到自己的优势，并说出例子 | choice（多选）+ 收获页自评 |
| S-manage-1 | manage | 想法侦探 ★ | 思维陷阱：读心术、灾难化、全或无、给自己贴标签；换一个更平衡的想法 | thought |
| S-manage-2 | manage | 考试前的我 | 学业压力；应对计划：准备 → 呼吸 → 一次一题 → 考后复盘 | order、choice |
| S-manage-3 | manage | 冲动刹车 | 游戏玩上头、想马上怼回去时，先刹车 10 秒 | choice、calmplay |
| S-manage-4 | manage | 时间小管家 | 拆分任务；分出现在做、稍后做、可以不做 | order、sort |
| S-others-1 | others | 三个视角 ★ | 我 / 对方 / 旁观者；"本意"和"造成的影响" | perspective（3 个视角） |
| S-others-2 | others | 文字里的语气 ★ | "哦。""随便"这类消息为什么容易被误会；怎样写更清楚 | choice、sort |
| S-others-3 | others | 被冷落的人 | 察觉有人被冷落；邀请别人加入 | story |
| S-others-4 | others | 不同的家，不同的规矩 | 尊重不同的家庭习惯 | perspective、choice |
| S-relate-1 | relate | 友谊修复 ★ | 被好朋友误会之后：澄清、倾听、和好 | story（≥ 3 个结局） |
| S-relate-2 | relate | 同伴压力怎么说"不" ★ | 顺从、攻击、回避、坚定友好四种语气，对方分别怎么反应 | tone（4 种语气） |
| S-relate-3 | relate | 四步沟通 | 我看到…→ 我感到…→ 因为我在意…→ 你愿意…吗？ | builder |
| S-relate-4 | relate | 为自己说话 ★ | 跟老师、家长说出自己的需要（被误会、作业太多等） | choice、builder |
| S-decide-1 | decide | 勇敢站出来 ★ | 有人被起外号：私下安慰、找老师、不跟着笑；安全第一 | story |
| S-decide-2 | decide | 群聊风波 ★ | 群里有人发了别人的糗照：转发、沉默、私聊、告诉大人 | story |
| S-decide-3 | decide | 真的假的 | 分辨可靠和不可靠的信息；谣言要不要转 | sort、choice |
| S-decide-4 | decide | 好秘密和坏秘密 ★ | 惊喜是好秘密；让你不安、被要求瞒着大人的是坏秘密，要说出来 | sort + 跳到求助站 |

**规模**：40 关，约 100 个练习，6 个分支故事（J-relate-3、J-decide-4、S-others-3、S-relate-1、S-decide-1、S-decide-2），每个故事至少 3 个结局。

### 与心晴岛的边界

以下内容**不得**复用：

- 心晴岛的角色：团团、咕咕老师、小火苗。
- 心晴岛的地点和关卡名，例如"情绪侦探岛""表情大侦探""方盒子呼吸"。
- 心晴岛的具体情境，例如被插队、积木倒了、小房子塌了一角、弹窗领皮肤、高台上的招手、趴在桌上的小宇。
- 心晴岛的心情花园、"冷静 60 秒"命名。

通用的 SEL 技巧（我信息、深呼吸、停-想-选等）可以保留，但讲法、情境、名字和玩法都要新做。

实现时提供 `tools/check-overlap.mjs`：如果仓库里存在 `children-social-emotional-learning/src/data/curriculum.js`，就检查本项目内容与它是否有 ≥ 12 个汉字的相同片段，有则失败；该文件不存在时跳过。这个检查接入 CI。

---

## 9. 练习引擎（14 种）

**通用原则：没有"答错"。**

- 每个选项都标注 `kind: helpful | mixed | unhelpful`，并配一段反馈，说明"这样做可能会……"和别人的感受。
- 不出现红叉、扣分或"错误"字样。孩子可以点「再看看别的做法」继续探索。
- 拖放类引擎必须同时支持"点一下选中，再点目标"的操作方式，方便键盘和触屏使用。

| 引擎 | 玩法 | 什么时候算完成 |
|---|---|---|
| `choice` | 情境单选或多选，每个选项都有反馈和结果 | 至少看过一个 `helpful` 选项的反馈 |
| `match` | 两列连线（点左边，再点右边） | 所有配对完成 |
| `sort` | 把卡片放进篮子；放得不合适时温和解释并退回；允许一张卡有多个合理的篮子 | 所有卡片都放在合理的位置 |
| `order` | 排顺序；放得不对时给提示 | 顺序正确 |
| `scale` | 给情境估一个强度（带刻度的滑块）；任何答案都接受，然后解释"每个人的音量不一样" | 提交一次 |
| `bodymap` | 在 SVG 人形上点约 8 个部位（头、脸、喉咙、肩、胸口、肚子、手、腿），选感觉，再猜可能是什么情绪 | 至少标出 2 个部位 |
| `moodmap` | 把情绪词卡放到四个象限里；签到时复用同一组件 | 所有词卡都放好 |
| `thought` | 事件 → 自动冒出的想法 → 认出思维陷阱 → 从 3 个更平衡的想法里选一个（进阶模式也可以用模板自己拼）→ 对比前后的感受和做法 | 走完整条链 |
| `perspective` | 同一事件，2 或 3 个角色视角分页展示；每个视角先猜感受和本意，再揭晓这个角色的内心独白；最后问"知道了这些，你会怎么做" | 所有视角都看过，并回答最后一问 |
| `tone` | 第一步选说什么，第二步选怎么说（语气），然后看对方的反应；朗读时用语速和音高示意不同语气 | 看过"坚定友好"这种组合 |
| `builder` | 用词卡填空拼一句话（进阶模式可以手写），然后点「大声读出来」（朗读）和「我说出来啦」（只计次数，不录音） | 拼完并点过其中一个按钮 |
| `story` | 分支故事：节点、说话人、选项 → 下一节点；结局附反思；记录看过的结局；可以"回到岔路口" | 到达任意一个结局 |
| `breathe` | 呼吸节拍器，模式可配置（吸 / 停 / 呼的秒数、轮数、画面：手指、波浪、柠檬）；开启减少动画时改成文字倒计时 | 完成设定轮数，或孩子主动结束 |
| `calmplay` | 点灯笼小游戏：按住吸气（灯笼变大），松开呼气（灯笼升空），共 5 轮；没有失败状态 | 5 轮，或主动结束 |

内容数据由 TypeScript 类型约束，每种引擎有独立的数据类型（例如 `ChoiceActivity`、`StoryActivity`），不使用 `any`。

---

## 10. 常驻工具

### 10.1 心情签到（不限次数，没有连胜）

**探索模式**

1. 选表情（12 个）。
2. 有多强（小 / 中 / 大）。
3. 身体哪里有感觉（可跳过）。
4. 和什么有关：学校、家里、朋友、网上、身体、其他（可多选，可跳过）。
5. 推荐 2 个工具，可以去试，也可以跳过。
6. 完成：小镇亮起一扇窗。窗户不会熄灭，也不和别人比较。

**进阶模式**

1. 在情绪地图上选区域。
2. 选准确的词（1–3 个）。
3. 强度 1–5。
4. 场景。
5. 可以写一句只有自己看的话，存进「我的小本子」。
6. 推荐工具。
7. 完成：心情色块墙增加一格。

**用完工具后**，问一句"现在感觉怎么样？"，三档：好一点 / 差不多 / 更难受。选"更难受"时，温和地推荐「找人说说」和求助站。

**强度很高时**：签到选了"不愉快"且强度为最高档时，每次都会出现冷静工具和"找信任的大人聊聊"卡片。只做提示，不做推断，也不给家长发警报。

### 10.2 冷静工具箱（8 种，两个模式各取适合的）

| 工具 | 探索 | 进阶 |
|---|---|---|
| 五指呼吸 | ✓ | ✓ |
| 热汤呼吸（闻热汤 4 秒，吹凉 6 秒） | ✓ | |
| 波浪呼吸（4 秒吸，6 秒呼） | | ✓ |
| 感官着陆（探索：3-2-1；进阶：5-4-3-2-1） | ✓ | ✓ |
| 肌肉松一松（探索：柠檬挤挤；进阶：渐进式放松） | ✓ | ✓ |
| 动一动（原地踏步或甩手 20 秒） | ✓ | ✓ |
| 对自己说（鼓励句卡） | ✓ | ✓ |
| 点灯笼（calmplay 小游戏） | ✓ | ✓ |

工具箱里还有「找人说说」入口，链接到求助站。

### 10.3 求助站

- **我信任的大人**：孩子勾选角色（爸爸、妈妈、爷爷奶奶、老师、班主任、心理老师、其他），可以填一个称呼，只存在本机。
- **怎么开口**：分场景的开口句，例如"我有件事想跟你说，你现在有空吗？"
- **紧急情况**：
  - 有人伤害你，或者你感到不安全：马上告诉身边的大人。
  - 报警 110，急救 120。
  - 全国心理援助热线 12356，青少年服务台 12355。

  号码为静态展示；**每次发布前复核**（来源见 `docs/research.md`），复核结果记录在 CHANGELOG 中。
- **跳转**：涉及欺凌、陌生人、坏秘密的关卡结束时都会指向求助站。

### 10.4 我的小屋

- 心情日历：只显示有记录的日子，不标"缺勤"。
- 收藏：明信片或技能卡。
- 本周挑战。
- 设置：模式、朗读、字号、减少动画、主题（进阶模式）。
- 「家长能看到什么」页面。
- **我的小本子**（仅进阶模式）：按时间排列的私密笔记，可以删除。
  - 页面顶部固定提示，话说得实在，不夸大："这里写的内容不会出现在家长区，也不会被导出。能打开你档案的人还是能看到——想更私密，可以给小本子设一个 4 位密码。如果有人伤害你，或者你感到不安全，请马上告诉信任的大人。"
  - **小本子密码**（可选，由孩子自己设置）：
    - 加盐哈希保存，和家长 PIN 用同样的算法；连续输错 5 次锁定 1 分钟。
    - 家长 PIN 不能解开或重设它。
    - 忘记密码时，唯一的出路是"清空小本子并重新设置"，需要二次确认。

### 10.5 家庭任务卡（可打印）

- 共 10 张：2 个模式 × 5 个区域。
- 每张包含：一个这周可以在家做的小实践、两个开放式聊天问题、一句给家长的提示。
- 打印样式支持 A4，也可以一页两张（A5）。

---

## 11. 家长区

- **进入**：第一次进入时，引导家长设置 4 位 PIN。PIN 以加盐哈希保存（Web Crypto，PBKDF2-SHA256）；连续输错 5 次锁定 1 分钟。
  - 忘记 PIN：完成一道成人级的确认（例如输入一段指定的中文短句），等待 60 秒后可以重设。重设不删除数据。
  - 文档如实说明：PIN 只是"减速带"，不是安全边界。
- **概览（本周 / 近 30 天）**：签到天数、练习过的区域（用"最近较少练习"的说法，不说"弱项"）、完成的关卡、本周挑战。
- **心情趋势**：近 14 / 30 天的四象限分布和强度折线，以及常提到的场景。只显示情绪词和强度，不显示孩子写的任何文字。
- **有用的方法**：孩子自评"好一点"次数最多的 3 个工具。
- **可以聊聊**：根据最近的关卡和场景，按模板生成 3 个开放式问题。
- **家庭任务卡**：查看并打印。
- **设置**：模式、朗读开关和语速（0.7×–1.2×）、减少动画、字号（100% / 115% / 130%）、休息提醒（每 20 / 30 / 45 分钟提醒一次，或关闭；只提醒，不锁屏）、修改 PIN。
- **数据**：导出、导入（先预览，确认后整份替换）、清空（二次确认）。页面写明"私密笔记不会导出"。
- **档案**：最多 6 个孩子档案。档案之间不做任何比较。

---

## 12. 激励与护栏

- **收集物只是纪念**：明信片和技能卡在完成关卡时获得。不设积分、星星、商店、连胜或排行榜。
- **反馈讲信息**：说明"你做到了什么、这个方法在什么时候有用"，不用"太棒了你是第一名"这类比较性表扬。
- **推荐规则**（确定性规则，不用 AI）：
  1. 优先推荐完成关卡最少的区域里的下一关。
  2. 最近 7 天签到时常提到"朋友"或"网上"的，相应提高 `relate` 或 `decide` 区域关卡的优先级。
  3. 每次推荐 1 关，并给出一句理由（例如"你最近常提到朋友"）。
- **不打扰**：没有推送和弹窗催促；断签没有任何提示。
- **情绪无好坏**：所有情绪都可以有，行为要有边界。不奖励"保持冷静"本身。

---

## 13. 内容写作与安全规范

实现时整理为 `docs/content-guide.md`，并尽量用测试自动检查。

1. **措辞**：不说"错"，说"这样做可能会……"；不评判孩子本人，只讨论做法。
2. **禁用词**（用测试扫描所有内容）：诊断和病理词（抑郁症、焦虑症、多动症、自闭症、障碍、治疗、矫正、病），以及羞辱词（笨、蠢、丢人、胆小鬼、坏孩子）。
   - 情绪词"焦虑"在进阶模式可以用，但不能出现"焦虑症"。
   - 测试允许用白名单豁免个别合理用法（例如"肚子疼"中的"疼"）。
3. **安全主题**（欺凌、陌生人、坏秘密、网络）：
   - 安全第一，不鼓励孩子独自对抗，也不鼓励动手。
   - 结尾一定指向信任的大人。
   - 不描写暴力细节。
   - 陌生人话题只写到"要照片、要见面、要保密 → 不回复、截图、告诉大人"。
4. **多样性**：名字多样，性别均衡，家庭结构多样（不默认爸爸妈妈都在身边），覆盖城市和乡镇场景。
5. **本土化**：学校、小区、课外班、家族聚会、班级群等场景。不出现真实品牌或平台名（统一写"班级群""聊天软件"）。
6. **长度**：探索模式每句 ≤ 25 字，每屏 ≤ 60 字；进阶模式每屏 ≤ 150 字。用测试检查。
7. **朗读友好**：避免只靠 emoji 表达意思；数字和符号要能读通。

---

## 14. 数据与隐私

- **存储**：`localStorage`，键为 `hearttalk-town:v1`，单一 JSON 对象，带 `schemaVersion`。
  - 读取时校验；数据损坏时把原文另存到 `hearttalk-town:corrupt-<时间>`，再从空白开始，并提示用户。
  - 存储失败（空间不足或被禁用）时提示，应用以内存状态继续运行。
- **结构**（示意）：

```ts
type Band = 'junior' | 'senior';
interface AppData {
  schemaVersion: 1;
  activeProfileId: string | null;
  profiles: Profile[];                      // ≤ 6
  parent: { pinHash?: string; pinSalt?: string; failedAttempts: number; lockedUntil?: number };
}
interface Profile {
  id: string; nickname: string; avatar: string; band: Band; createdAt: string;
  settings: { autoRead: boolean; rate: number; fontScale: 1 | 1.15 | 1.3;
              reducedMotion: boolean; theme: 'light' | 'dark'; breakReminderMin: 0 | 20 | 30 | 45 };
  progress: Record<string /* missionId */, { completedAt?: string; timesCompleted: number; resumeStep?: number;
                                             rating?: 1 | 2 | 3 }>;
  endingsSeen: Record<string /* storyId */, string[]>;
  collection: string[];                     // 明信片 / 技能卡 id
  challenges: { missionId: string; addedAt: string; doneAt?: string }[];
  checkins: CheckIn[];                      // 保留最近 1000 条，更早的丢弃并在文档说明
  toolUses: { toolId: string; at: string; after?: 'better' | 'same' | 'worse' }[]; // 最近 500 条
  trustedAdults: { role: string; name?: string }[];
  notes: { id: string; at: string; text: string }[]; // 仅进阶模式；不进家长区，不导出
  notebookLock?: { hash: string; salt: string; failedAttempts: number; lockedUntil?: number }; // 孩子自设，可选；不导出
  sayItCount: number;                       // "我说出来啦"次数，只计次数
}
interface CheckIn { id: string; at: string; emotionIds: string[]; intensity: number;
                    contexts: string[]; bodyParts?: string[]; }
```

- **导出**：JSON 文件，包含 `app`、`appVersion`、`schemaVersion`、`exportedAt` 和档案数据，去掉 `notes`、`notebookLock` 和家长 PIN 信息。
- **导入**：
  - 大小 ≤ 2 MiB；校验格式、版本和各字段取值范围。
  - 先预览（档案数、签到数、完成关卡数），确认后整份替换，不做合并。
  - 唯一例外是小本子：本机已有、且备份里也有同一档案 id 的，保留本机的 `notes` 和 `notebookLock`；备份里没有的档案，连同它的小本子一起删除。预览中要写明这两类各有几个档案。
  - 取消、格式错误或写入失败时，现有数据不受影响。
- **不收集**：无遥测、无统计、无崩溃上报、无网络请求；不录音，不用摄像头。
- **共用电脑**：在「家长能看到什么」页面和 README 中提醒：本机上的其他人也可能打开这个应用。
- **Electron 数据位置**：`%APPDATA%\HeartTalk Town`（由 productName 决定）。使用单实例锁，防止两个窗口同时写数据。

---

## 15. 技术架构

### 目录

```
child-sel/
├── .config/dotnet-tools.json      # GitVersion.Tool 6.3.0
├── .editorconfig  .gitattributes  .gitignore  .prettierrc.json  .prettierignore
├── CHANGELOG.md   GitVersion.yml  README.md   LICENSE.md（权利声明，见第 19 节）
├── build.cmd  start-web.cmd  start-desktop.cmd    # 双击即用的本地脚本
├── docs/   requirements.md  design.md  curriculum.md  content-guide.md  privacy.md
│           publishing.md  standards.md  third-party.md  research.md  superpowers/specs/
├── electron/main.cjs
├── eslint.config.js  index.html  package.json  package-lock.json
├── playwright.config.ts  tsconfig.json  vite.config.ts  vitest.config.ts
├── public/        # 图标、manifest 资源
├── scripts/       build.cjs  version.cjs  release.cjs  release-notes.cjs
├── src/
│   ├── main.tsx  App.tsx  styles/          # CSS 变量主题：junior / senior-light / senior-dark
│   ├── app/       # hash 路由、Provider、布局、悬浮冷静按钮
│   ├── content/   types.ts  emotions.ts  tools.ts  help.ts  family-cards.ts
│   │              junior/{self,manage,others,relate,decide}.ts  senior/{…}.ts
│   ├── activities/  # 14 种引擎组件 + 各自的纯逻辑模块
│   ├── features/    # home  area  mission  checkin  tools  help  me  parent  welcome
│   ├── components/  # 通用 UI（按钮、卡片、朗读按钮、对话框、确认框）
│   └── lib/         storage  schema  migrate  backup  speech  stats  recommend  pin  time
├── tests/         e2e/*.spec.ts  desktop.cjs  build.test.cjs  version.test.cjs
└── tools/check-overlap.mjs
```

根目录需要改动的文件：

- 新增 `.github/workflows/child-sel-release.yml`。
- 在 `README.md` 的包列表和简介里加入 child-sel，并更新统计数字。

### 关键实现点

- **依赖**：react、react-dom；devDependencies 参照 `children-typing-tutor`：vite、@vitejs/plugin-react、typescript、vite-plugin-pwa、vite-plugin-singlefile、vitest、@testing-library/react、jsdom、@playwright/test、eslint（含 typescript-eslint 和 react-hooks 插件）、prettier、electron、electron-builder、semver。
  - 不引入 UI 组件库、路由库或状态库（自写约 50 行的 hash 路由，状态用 Context + reducer）。
  - 插画全部使用内联 SVG 和 emoji；不用位图插画，也不用外部字体。
- **朗读**（`lib/speech.ts`）：
  - 优先选 zh-CN 本机语音；支持排队、打断，换页时停止朗读。
  - 角色用不同的音高和语速区分；`tone` 引擎用语速和音高示意不同语气。
  - 没有中文语音时朗读按钮置灰，并给出提示。
- **离线**：
  - `vite-plugin-pwa`（generateSW）预缓存全部资源。
  - Service Worker 只在 http(s) 下注册；`file://` 和 Electron 下不注册。
- **CSP**（写在 `index.html` 的 meta 里）：`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`。
  - 单文件版的脚本是内联的，构建时改用基于 hash 的 `script-src`。
- **Electron**（`electron/main.cjs`）：
  - `loadFile(dist/index.html)`。
  - 安全设置：`contextIsolation: true`、`sandbox: true`、`nodeIntegration: false`。
  - 拒绝所有权限申请，拒绝 `window.open` 和页面跳转，禁用 `<webview>`。
  - 关闭拼写检查，避免下载在线词典。
  - 单实例锁；隐藏菜单栏；窗口标题为"心语小镇 · HeartTalk Town"。

### 构建产物（`npm run build:all`，版本由 GitVersion 计算）

| 产物 | 说明 |
|---|---|
| `HeartTalk-Town-<v>-x64-portable.exe` | Windows 便携版，双击运行 |
| `HeartTalk-Town-<v>-web.zip` | PWA 静态站点，解压后用任意静态服务器访问，可离线安装 |
| `HeartTalk-Town-<v>-offline.html` | 单文件离线版，双击用浏览器打开即可运行 |
| `SHA256SUMS.txt`、`release.json` | 校验和；版本、提交 SHA、文件大小 |

- **注入版本号**：通过 electron-builder 的 `extraMetadata.version` 和 Vite 的 `define(__APP_VERSION__)`，不写回源码。
- **双击脚本**：`build.cmd` 一键构建全部产物；`start-web.cmd` 启动本地预览并打开浏览器。

---

## 16. 测试与质量门禁

| 命令 | 检查内容 |
|---|---|
| `npm run typecheck` | TypeScript strict 类型检查，不得用 `any` 或忽略诊断来绕过 |
| `npm run lint` / `npm run format:check` | ESLint 和 Prettier |
| `npm test` | Vitest 单元测试、组件测试和内容测试（下列各项），外加 `test:build` |
| `npm run test:version` | 在临时多项目 Git 仓库里验证 GitVersion 的标签隔离、开发版本和 dirty guard（参照打字小岛） |
| `npm run content:overlap` | 与心晴岛内容的去重检查（第 8 节） |
| `npm run test:e2e` | Playwright 测试，针对生产构建预览和单文件版（`file://`） |
| `npm run test:desktop` | 启动实际的 win-unpacked 应用和便携 exe（参照 `children-typing-tutor/tests/desktop.cjs` 的 CDP 方式），完成建档、一关和签到，重启后数据仍在 |
| `npm audit --audit-level=high` | 高危及以上漏洞阻断发布 |

`npm test` 包含：

- **存储**：读写、迁移、损坏恢复、存储失败降级、上限裁剪。
- **导入导出**：往返一致、超大文件、未知版本、非法值、`notes` 不被导出。
- **PIN 与小本子密码**：
  - 哈希、锁定、重设。
  - 家长 PIN 不能解开小本子。
  - 忘记小本子密码时，只能清空。
  - 导入时按档案 id 保留或删除小本子。
- **统计与推荐**：规则和边界情况。
- **内容测试**：
  - id 唯一、引用有效；两个模式各有 5 区 × 4 关。
  - 每关 2–3 个练习，每个选项都有反馈。
  - 每个 `choice` 至少有一个 `helpful` 选项；每个 `tone` 都有"坚定友好"组合。
  - 故事图里所有节点都可达，没有死路，结局 ≥ 3。
  - 禁用词扫描、文字长度上限。
  - 探索模式的 12 个情绪词全部包含在进阶模式的 40 个词里。
  - 求助号码与 `help.ts` 中的单一来源一致。
- **组件测试**：14 种引擎各至少有一组交互测试，包括键盘操作和"点选"替代拖放。

`npm run test:e2e` 覆盖：

- 两个模式的建档和首页。
- 签到全流程；每种引擎至少完成一次。
- 中途离开后继续；悬浮冷静按钮不丢失进度。
- 家长 PIN；导出后再导入；私密笔记不出现在家长区和导出文件里。
- 断网后刷新仍可使用（网页版）。
- 四种视口下无横向溢出；朗读不可用时应用照常运行。

---

## 17. 版本与发布

### GitVersion.yml

```yaml
workflow: GitHubFlow/v1
tag-prefix: '^child-sel-v'
update-build-number: false
commit-message-incrementing: Disabled   # 避免同仓其他项目的 +semver 影响本项目
branches:
  main:
    increment: Patch
    label: ''
    prevent-increment:
      when-current-commit-tagged: true
  unknown:
    prevent-increment:
      when-current-commit-tagged: true
```

### 发布规则（沿用打字小岛已验证的流程）

- **初始版本**：`package.json` 的初始版本为 **1.0.0**。
- **何时发布**：比较一次 `main` push 前后 `child-sel/package.json` 的 `version`。
  - 版本不变：只跑流水线，不发布。
  - 严格升高（或首次出现）：门禁全部通过后才发布。
  - 降版、预发布版本、重复标签：直接失败。
- **怎么升版**：维护者在 `child-sel/` 下运行 `npm version X.Y.Z --no-git-tag-version`，然后提交并推送。不手工打标签。
- **版本校验**：在 CI 的临时 checkout 中打一个本地标签 `child-sel-vX.Y.Z`，再用 GitVersion（`/nofetch /nonormalize /nocache`）计算，结果必须与 npm 版本以及 HEAD SHA 一致。
- **非发布构建**：产物使用 GitVersion 计算出的开发版本号（例如 `1.0.1-3`）。

### 工作流 `.github/workflows/child-sel-release.yml`

- **触发**：`push` 到 `main`，或针对 `main` 的 `pull_request`，路径为 `child-sel/**` 和工作流文件本身。不配置标签触发或手工触发。
- **verify 任务**（windows-latest，45 分钟超时），按顺序执行：
  1. checkout（`fetch-depth: 0`，拉取标签，`persist-credentials: false`）。
  2. 安装 Node 24 和 .NET 8，运行 `dotnet tool restore`、`npm ci`。
  3. `release.cjs plan`、`release.cjs version`。
  4. typecheck、lint、format:check、test、test:version、content:overlap、audit。
  5. 安装 Playwright Chromium，运行 test:e2e。
  6. build:all，然后对 win-unpacked 应用和便携 exe 分别运行 test:desktop。
  7. `release.cjs prepare`，然后上传产物（保留 14 天）。
     - 每次运行都上传，包括 PR，方便下载试玩和审内容；只有 publish 任务会创建 Release。
     - 失败时上传 Playwright 报告（保留 7 天）。
- **publish 任务**（ubuntu-latest）：
  - 只在 `main` 的 push 中、版本升高且 verify 成功时运行；拥有 `contents: write`。
  - 下载产物 → `sha256sum --check` → 已存在同名 Release 时拒绝覆盖 → 先 `gh release create` 一个草稿，`--target` 指向该次 push 的 SHA，标题为"心语小镇 X.Y.Z"，说明来自 CHANGELOG 中对应版本的段落 → 再转为正式版并标记为 latest。
- **安全**：
  - 所有 `actions/*` 固定到与现有工作流相同的提交 SHA：checkout `11d5960…`、setup-node `49933ea…`、setup-dotnet `67a3573…`、upload-artifact `ea165f8…`、download-artifact `d3f86a1…`。
  - 不使用 `pull_request_target`；PR 不能进入 publish 任务。

---

## 18. 文档与工程文件清单

| 文件 | 内容 |
|---|---|
| `README.md` | 是什么、给谁用、功能、下载和运行（exe / 网页 / 单文件）、开发命令、目录、隐私、免责声明 |
| `CHANGELOG.md` | Keep a Changelog 格式；1.0.0 首版条目 |
| `docs/requirements.md` | 带编号的需求和验收标准（R01…） |
| `docs/design.md` | 架构、模块、数据流、引擎接口（面向开发者，比本规格更偏实现） |
| `docs/curriculum.md` | 40 关大纲、每关的学习目标、与 CASEL 的对应关系、与心晴岛的边界 |
| `docs/content-guide.md` | 第 13 节规范、两个模式的写作要求、禁用词表 |
| `docs/privacy.md` | 第 14 节：存什么、不存什么、在哪里、如何删除 |
| `docs/publishing.md` | 第 17 节：升版、发布、失败恢复 |
| `docs/standards.md` | 开发规范、评审清单、发布门禁命令 |
| `docs/third-party.md` | 依赖及其许可证 |
| `docs/research.md` | 市场调研摘要和来源 |
| `.gitignore` | `node_modules/`、`dist/`、`dist-single/`、`release/`、`release-assets/`、`coverage/`、`playwright-report/`、`test-results/`、`.vite/`、日志、`*.tsbuildinfo`、`.env*`、证书文件（`*.pfx`、`*.pem`、`*.p12`）、IDE 目录、`tmp/` |
| `.gitattributes` | 文本文件统一使用 LF；`*.cmd` 使用 CRLF |

---

## 19. 我做的决定 & 留给实现者的事项

### 我做的决定（用户可以改）

1. 产品名「心语小镇 HeartTalk Town」；npm 包名 `hearttalk-town`；appId `com.hearttalktown.app`。
2. 引导角色：探索模式是信鸽「小信」，进阶模式是高中生志愿者「阿青」。
3. 每个模式 5 区 × 4 关，共 40 关。不设锁，按推荐顺序走。
4. 收集物用明信片和技能卡；不设积分、星星、商店。
5. 使用时长只做温和提醒，不锁屏（心晴岛有睡前锁，这里有意简化）。
6. 私密笔记只在进阶模式提供，不进家长区，也不导出（换设备会丢失，页面上写明）。
   - 措辞如实，不承诺"只有你能看到"。
   - 孩子可以给小本子设一个 4 位密码，家长不能重设；忘记密码只能清空小本子。
   - 导入备份时保留本机的小本子（第 10.4、14 节）。
7. Windows 只出便携版 exe，不出安装包。
8. 网页版发布 `web.zip`（PWA）和单文件 `offline.html`，不部署 Pages。
9. 许可：与心晴岛、打字小岛一致，暂不授予开源许可（`"license": "UNLICENSED"`）。`LICENSE.md` 写明版权归仓库所有者、保留所有权利；要改成 MIT 时替换即可。
10. 首个版本 1.0.0，以 PR 交付（分支 `child-sel/v1.0.0`）。
    - PR 只跑验证并上传产物，不发布。
    - 合并到 `main` 且门禁通过后，才会自动发布 `child-sel-v1.0.0`。
    - 建议合并前请老师或懂儿童心理的人通读内容，并让孩子试玩。
11. 进阶模式提供浅色和深色两种主题。

### 留给实现者

- 在第 8 节大纲和第 13 节规范内撰写每关的具体文案和情境。
- 插画（内联 SVG）细节、配色、动效。
- 组件拆分方式和状态管理细节。
- ESLint 在 recommended 和 react-hooks 之外的规则。
- 在第 16 节必测项之外，e2e 还要补哪些用例。
- 发布脚本的具体实现（参照 `children-typing-tutor/scripts/*.cjs`，按本项目的标签前缀和产物名调整）。

---

## 20. 参考（市场调研摘要）

完整报告整理为 `docs/research.md`。要点：

- **分龄**：业内普遍在 9/10 岁分界。KiVa 分 6–9 / 10–12；Second Step 分 K–5 / 6–8；Zoo U（2–4 年级）之后接 Hall of Heroes（初中）。NN/g 的研究发现，孩子反感低龄化的内容。
- **10–12 岁的需求**：
  - 情绪粒度：从只区分愉快与否，发展到"愉快度 × 能量"两个维度（Nook 2017）。
  - CBT：对 11–13 岁的效应（0.92）高于 7–11 岁（0.55）（Durlak 1991）。
  - 同伴压力、友谊修复、站出来、数字生活、自我倡导。
- **借鉴**：
  - Zoo U / Hall of Heroes：选语气、社交情境模拟。
  - Yale RULER：情绪词汇。
  - Positive Penguins / Second Step：想法挑战。
  - KiVa / Interland：站出来、网络善意。
  - Mightier：把冷静做成玩法。
  - Everyday Speech：自我倡导。
  - 兔咚咚：本土化的"探索 → 练习 → 实践"循环。
- **反模式**：
  - 连胜和断签惩罚（Radesky 2022）、排行榜。
  - 奖励与使用频率挂钩（Deci 1999）。
  - 诊断和贴标签：教育部 2015《中小学心理辅导室建设指南》、2012《中小学心理健康教育指导纲要》。
  - 夸大功效。
  - 家长区监控化。
- **法规**：《未成年人网络保护条例》（第 28、42、45 条）、《儿童个人信息网络保护规定》、个人信息保护法。完全离线、无账号、无收集可以避开大部分触发条件。
