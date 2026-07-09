# Design

## Design System Name

408 Research Console

## Register

product

## Visual Direction

“研究型实验控制台”是默认视觉方向：正式、克制、高对比、协议结构清楚。页面应像大学计算机实验室里的实验工作台，而不是资料门户、营销首页或普通 SaaS 后台。设计服务于三个动作：选择实验域、定位实验协议、进入可观测实验运行台。

## Color

Use OKLCH tokens and keep the palette restrained.

- `--console-page`: 低 chroma 纸张灰白或象牙白，用于整页底色。
- `--console-paper`: 轻微抬起的实验纸面，用于协议板、日志和观测区。
- `--console-paper-strong`: 更干净的记录表面，用于表头和协议头。
- `--console-ink`: 深墨色或石板黑正文，用于标题、协议名和关键数据。
- `--console-muted`: 深度足够的石板灰说明文字，不能低于正文可读对比。
- `--console-blue`: 低饱和学院蓝，用于协议码、焦点和可打开入口。
- `--console-green`: 暗绿色，用于 ready / running 状态。
- `--console-line`: 细分隔线，用于表格、协议板和实验面板边界。

Avoid decorative gradients, glass effects, heavy shadows, large rounded cards, saturated inactive states, and purple-blue AI palettes. Warmth should come from the paper surface and typography, not from decorative effects.

## Typography

Use one reliable UI sans stack for dense controls and labels, an optional formal serif for major page titles, and a monospace stack for protocol IDs, run states, metrics, logs, and reproducibility checks.

- UI text: `Avenir Next`, `PingFang SC`, `Source Han Sans SC`, `Hiragino Sans GB`, `Microsoft YaHei`, sans-serif.
- Optional title serif: `Noto Serif CJK SC`, `Songti SC`, `STSong`, serif.
- Protocol IDs, metrics, run logs, and status counters use `SFMono-Regular`, `Cascadia Code`, `Roboto Mono`, monospace.
- Product UI labels, buttons, controls, and dense data stay sans-serif unless they are protocol identifiers.
- Page titles should be large enough for projection but not fluidly oversized; keep letter spacing no tighter than `-0.03em`.
- Body copy should stay within 65-75 characters where it reads as prose; directory rows may be denser.

## Layout

The canonical IA is `domain -> protocol group -> experiment run`.

- Home page: global control console with four experiment domains.
- Course page: protocol workbench, not a flat resource list.
- Protocol group: chapter title, protocol code, teaching purpose, and nested experiment rows.
- Protocol row: protocol ID, experiment name, process keywords, observable metric, state, and click target.
- Experiment page: left/control area, center/dynamic visualization, right or lower step explanation depending on viewport.

Desktop layouts should favor projection readability: wide rows, clear separation, and large click targets. Mobile layouts should collapse to one column without hiding chapter hierarchy.

## Components

### Domain Cell

Domain cells represent the four subjects: 数据结构、组成原理、操作系统、计算机网络. Each cell includes a domain code, course name, teaching focus, and state. The whole cell is clickable.

### Protocol Board

The protocol board is the main course-page component. It uses visible protocol grouping and nested experiment rows. It must make the hierarchy obvious without relying on indentation alone: use headings, rules, labels, metrics, and spacing.

### Protocol Row

Protocol rows point to an HTML interaction or to a disabled “建设中” state. Rows must never point to non-experiment files as a public primary path. The row should communicate what process is demonstrated, such as AVL 旋转、Cache 映射、页面置换、TCP 拥塞控制, and expose the observable metric such as `height / BF`, `hit / miss`, `fault / evict`, or `seq / ack`.

### Protocol State

Use a small consistent status vocabulary:

- `running`: implemented and safe for class.
- `partial`: domain or chapter has at least one implemented protocol.
- `queued` / `building`: planned but not implemented.

### Experiment Stage

Experiment pages should contain input controls, visualization, step player, current-step explanation, and key invariant notes. Buttons must have default, hover, focus, active, and disabled states.

### Empty State

Empty course or chapter sections should teach the structure, not say only “暂无内容”. Use copy like “实验建设中：后续将补充进程调度、页面置换等动态演示”.

## Default Chapter Tree

### 数据结构

- 查找：AVL 树、红黑树、B/B+ 树、哈希表。
- 排序：快速排序、堆排序、归并排序、基数排序。
- 树与二叉树：遍历、线索二叉树、哈夫曼树。
- 图：DFS/BFS、最短路径、最小生成树。

### 组成原理

- 数据表示与运算：补码运算、浮点数表示、ALU 运算。
- 存储系统：Cache 映射、替换算法、写策略。
- CPU：数据通路、指令执行、流水线冲突。
- I/O：中断、DMA。

### 操作系统

- 进程管理：调度算法、同步互斥、死锁。
- 内存管理：分页、页面置换、地址转换。
- 文件与 I/O：文件分配、磁盘调度。

### 计算机网络

- 网络层：路由转发、子网划分。
- 传输层：TCP 三次握手、滑动窗口、拥塞控制。
- 数据链路层：差错控制、滑动窗口协议。

## Motion

Motion communicates process state, not decoration.

- Directory hover transitions: 150-200ms, color or background only.
- Experiment animation: tied to explicit playback controls and current step.
- No page-load choreography.
- Provide `prefers-reduced-motion: reduce` behavior for every animation.

## Accessibility

- Maintain body text contrast at WCAG AA or better.
- Every clickable row needs a visible focus state.
- Do not encode algorithm state by color alone; pair color with labels, shapes, text, or position.
- Controls must be reachable by keyboard and remain readable on projection.
- Disabled planned experiments should not behave like broken links.

## Content Rules

- Public navigation labels should use “实验”“演示”“流程”“状态”“步骤”, not “资料下载”“课件 PDF”“资源合集”.
- Existing PDFs may remain in the repository as historical source material, but they should not become public primary navigation.
- Copy should explain the process being demonstrated and the concept it teaches.
