const CONFIG = {
  speedDelay: { 1: 1400, 2: 1050, 3: 760, 4: 500, 5: 320 },
  toastMs: 2400,
  maxInputItems: 36,
  bTreeMaxKeys: 3,
  bTreeMinKeys: 1,
  bPlusMinKeys: 2,
};

const COLORS = {
  normal: "#fffaf1",
  active: "#e6f3fb",
  path: "#fff0c6",
  good: "#e3f2df",
  bad: "#ffded9",
  rotate: "#efe4fb",
  thread: "#ffe2d8",
  red: "#c84d40",
  black: "#20312c",
  blue: "#226f9d",
  gold: "#c7912f",
  green: "#4c9961",
  violet: "#7452a3",
};

const els = {
  moduleTabs: document.querySelector("#moduleTabs"),
  moduleCategory: document.querySelector("#moduleCategory"),
  moduleTitle: document.querySelector("#moduleTitle"),
  moduleIntro: document.querySelector("#moduleIntro"),
  controlArea: document.querySelector("#controlArea"),
  caseList: document.querySelector("#caseList"),
  stageTitle: document.querySelector("#stageTitle"),
  stepCounter: document.querySelector("#stepCounter"),
  stateSummary: document.querySelector("#stateSummary"),
  visualStage: document.querySelector("#visualStage"),
  prevBtn: document.querySelector("#prevBtn"),
  playBtn: document.querySelector("#playBtn"),
  nextBtn: document.querySelector("#nextBtn"),
  speed: document.querySelector("#speed"),
  stepDots: document.querySelector("#stepDots"),
  stepTag: document.querySelector("#stepTag"),
  stepTitle: document.querySelector("#stepTitle"),
  stepText: document.querySelector("#stepText"),
  formula: document.querySelector("#formula"),
  moduleNotes: document.querySelector("#moduleNotes"),
  toast: document.querySelector("#toast"),
};

const app = {
  moduleId: "avl-tree",
  steps: [],
  stepIndex: 0,
  timer: null,
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function parseNumberList(raw, limit = CONFIG.maxInputItems) {
  const parts = String(raw || "").split(/[\s,，、;；]+/).filter(Boolean);
  if (!parts.length) throw new Error("请输入至少一个数字。 ");
  if (parts.length > limit) throw new Error(`数量过多，建议不超过 ${limit} 个。`);
  const values = parts.map((part) => Number(part));
  if (values.some((value) => !Number.isFinite(value) || !Number.isInteger(value))) {
    throw new Error("只支持整数输入，例如 30, 20, 10。 ");
  }
  return values;
}

function parseTokenList(raw, limit = CONFIG.maxInputItems) {
  const tokens = String(raw || "").split(/[\s,，、;；]+/).filter(Boolean);
  if (!tokens.length) throw new Error("请输入节点值，例如 A,B,C,#,D。 ");
  if (tokens.length > limit) throw new Error(`节点过多，建议不超过 ${limit} 个。`);
  return tokens.map((token) => token.trim());
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), CONFIG.toastMs);
}

function demoStep(tag, title, text, formula, visual) {
  return { tag, title, text, formula, visual };
}

function emptyVisual(title, text) {
  return `<div class="empty-state"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p></div>`;
}

function svg(content, width = 960, height = 560) {
  return `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="动态演示画布">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#d9663f"></path>
        </marker>
      </defs>
      ${content}
    </svg>`;
}

function nodeFill(status, color) {
  if (color === "red") return COLORS.red;
  if (color === "black") return COLORS.black;
  return COLORS[status] || COLORS.normal;
}

function nodeStroke(status) {
  if (status === "bad") return COLORS.red;
  if (status === "rotate") return COLORS.violet;
  if (status === "active") return COLORS.blue;
  if (status === "path") return COLORS.gold;
  if (status === "good") return COLORS.green;
  if (status === "thread") return "#d9663f";
  return "rgba(24,77,67,0.42)";
}

function collectBinaryRecords(root, depth = 0, parent = null, side = "") {
  if (!root) return [];
  return [
    ...collectBinaryRecords(root.left, depth + 1, root, "left"),
    { node: root, depth, parent, side },
    ...collectBinaryRecords(root.right, depth + 1, root, "right"),
  ];
}

function drawBinaryTree(root, options = {}) {
  if (!root) return emptyVisual(options.emptyTitle || "当前为空", options.emptyText || "请在左侧输入关键字开始演示。 ");
  const records = collectBinaryRecords(root);
  const width = Math.max(920, records.length * 92 + 140);
  const maxDepth = Math.max(...records.map((record) => record.depth));
  const height = Math.max(500, maxDepth * 104 + 160);
  const radius = options.radius || 27;
  const positions = new Map();
  const hasCustomValue = Object.prototype.hasOwnProperty.call(options, "valueOf") && typeof options.valueOf === "function";
  const valueOf = hasCustomValue ? options.valueOf : ((node) => node.value);
  const idOf = (node) => node.id || String(valueOf(node));
  const metaOf = options.metaOf || (() => "");
  const colorOf = options.colorOf || (() => "");
  const statusSets = ["bad", "rotate", "active", "path", "good", "thread"].reduce((acc, key) => {
    acc[key] = new Set((options[`${key}Values`] || []).map(String));
    return acc;
  }, {});
  const statusOf = (node) => {
    const key = String(valueOf(node));
    if (statusSets.bad.has(key)) return "bad";
    if (statusSets.rotate.has(key)) return "rotate";
    if (statusSets.active.has(key)) return "active";
    if (statusSets.path.has(key)) return "path";
    if (statusSets.good.has(key)) return "good";
    if (statusSets.thread.has(key)) return "thread";
    return "normal";
  };

  records.forEach((record, index) => {
    const gap = records.length === 1 ? 0 : (width - 150) / (records.length - 1);
    positions.set(record.node, { x: 75 + index * gap, y: 72 + record.depth * 104 });
  });

  const edges = records.map((record) => {
    if (!record.parent) return "";
    const from = positions.get(record.parent);
    const to = positions.get(record.node);
    return `<line class="edge" x1="${from.x}" y1="${from.y + radius}" x2="${to.x}" y2="${to.y - radius}"></line>`;
  }).join("");

  const nodes = records.map((record) => {
    const node = record.node;
    const pos = positions.get(node);
    const status = statusOf(node);
    const color = colorOf(node);
    const fill = nodeFill(status, color);
    const textColor = color === "black" || color === "red" ? "#fff8ea" : "#18241f";
    const meta = metaOf(node);
    const metaText = meta ? `<text class="node-meta" x="${pos.x}" y="${pos.y + radius + 18}">${escapeHtml(meta)}</text>` : "";
    return `<g class="node" data-id="${escapeHtml(idOf(node))}"><circle cx="${pos.x}" cy="${pos.y}" r="${radius}" fill="${fill}" stroke="${nodeStroke(status)}" stroke-width="3"></circle><text class="node-label" x="${pos.x}" y="${pos.y}" fill="${textColor}">${escapeHtml(valueOf(node))}</text>${metaText}</g>`;
  }).join("");

  const overlay = options.caption ? `<text x="26" y="${height - 28}" fill="#184d43" font-size="16" font-weight="900">${escapeHtml(options.caption)}</text>` : "";
  return svg(edges + nodes + overlay, width, height);
}

function bNodeSvg(x, y, keys, status = "normal") {
  const safeKeys = keys.map((key) => escapeHtml(key));
  const width = Math.max(86, safeKeys.length * 48 + 24);
  const left = x - width / 2;
  const dividers = safeKeys.slice(1).map((_, index) => {
    const lineX = left + 12 + (index + 1) * 48;
    return `<line x1="${lineX}" y1="${y - 22}" x2="${lineX}" y2="${y + 22}" stroke="rgba(24,77,67,0.18)"></line>`;
  }).join("");
  const texts = safeKeys.map((key, index) => `<text class="bnode-text" x="${x - (safeKeys.length - 1) * 24 + index * 48}" y="${y}">${key}</text>`).join("");
  return `<g><rect x="${left}" y="${y - 23}" width="${width}" height="46" rx="14" fill="${nodeFill(status)}" stroke="${nodeStroke(status)}" stroke-width="3"></rect>${dividers}${texts}</g>`;
}

function drawBTree(root, highlights = {}) {
  if (!root || !root.keys.length) return emptyVisual("B 树为空", "输入关键字后，观察一个节点如何容纳多个关键字。 ");
  const levels = [];
  const edges = [];
  function walk(node, depth, parent = null) {
    levels[depth] ||= [];
    levels[depth].push(node);
    if (parent) edges.push({ from: parent, to: node });
    node.children.forEach((child) => walk(child, depth + 1, node));
  }
  walk(root, 0);
  const width = Math.max(920, Math.max(...levels.map((level) => level.length)) * 180 + 160);
  const height = Math.max(460, levels.length * 116 + 100);
  const pos = new Map();
  levels.forEach((level, depth) => {
    level.forEach((node, index) => {
      const gap = width / (level.length + 1);
      pos.set(node, { x: gap * (index + 1), y: 76 + depth * 116 });
    });
  });
  const edgeSvg = edges.map((edge) => {
    const from = pos.get(edge.from);
    const to = pos.get(edge.to);
    return `<line class="edge" x1="${from.x}" y1="${from.y + 24}" x2="${to.x}" y2="${to.y - 24}"></line>`;
  }).join("");
  const highlightIds = new Set((highlights.nodes || []).map(String));
  const nodeSvg = levels.flat().map((node) => {
    const point = pos.get(node);
    const status = highlightIds.has(node.id) ? "rotate" : "normal";
    return bNodeSvg(point.x, point.y, node.keys, status);
  }).join("");
  return svg(edgeSvg + nodeSvg, width, height);
}

function drawBPlus(leaves, activeLeafIndex = -1) {
  if (!leaves.length) return emptyVisual("B+ 树为空", "插入关键字后，所有记录都会保存在叶子层。 ");
  const width = Math.max(920, leaves.length * 170 + 160);
  const height = 430;
  if (leaves.length === 1) {
    const oneLeaf = bNodeSvg(width / 2, 190, leaves[0].keys, activeLeafIndex === 0 ? "rotate" : "active");
    const caption = `<text x="30" y="330" fill="#184d43" font-size="16" font-weight="900">B+ 树只有一个叶节点时，根节点本身就是叶节点；继续插入到满后才会分裂出索引层。</text>`;
    return svg(oneLeaf + caption, width, height);
  }
  const rootKeys = leaves.slice(1).map((leaf) => leaf.keys[0]);
  const leafPoints = leaves.map((_, index) => ({ x: (width / (leaves.length + 1)) * (index + 1), y: 272 }));
  const root = { x: width / 2, y: 92 };
  const rootSvg = rootKeys.length ? bNodeSvg(root.x, root.y, rootKeys, "active") : bNodeSvg(root.x, root.y, leaves[0].keys, "active");
  const edges = rootKeys.length ? leafPoints.map((point) => `<line class="edge" x1="${root.x}" y1="${root.y + 24}" x2="${point.x}" y2="${point.y - 24}"></line>`).join("") : "";
  const chain = leafPoints.slice(0, -1).map((point, index) => {
    const next = leafPoints[index + 1];
    return `<path class="leaf-chain" marker-end="url(#arrow)" d="M ${point.x + 58} ${point.y + 36} C ${point.x + 90} ${point.y + 68}, ${next.x - 90} ${next.y + 68}, ${next.x - 58} ${next.y + 36}"></path>`;
  }).join("");
  const leafSvg = leaves.map((leaf, index) => bNodeSvg(leafPoints[index].x, leafPoints[index].y, leaf.keys, index === activeLeafIndex ? "rotate" : "normal")).join("");
  const caption = `<text x="30" y="390" fill="#184d43" font-size="16" font-weight="900">B+ 树叶子层有序链表：适合范围查询，从一个叶节点顺着链继续扫。</text>`;
  return svg(rootSvg + edges + chain + leafSvg + caption, width, height);
}

function arrayVisual(values, states = {}, labels = {}) {
  return `<div class="array-wrap">${values.map((value, index) => `<div class="cell ${states[index] || ""}"><strong>${escapeHtml(value)}</strong><small>${escapeHtml(labels[index] || `i=${index}`)}</small></div>`).join("")}</div>`;
}

function barVisual(values, states = {}) {
  const max = Math.max(...values.map((value) => Math.abs(value)), 1);
  return `<div class="bars">${values.map((value, index) => {
    const height = Math.round((Math.abs(value) / max) * 310) + 42;
    return `<div class="bar ${states[index] || ""}" style="height:${height}px"><span>${escapeHtml(value)}</span></div>`;
  }).join("")}</div>`;
}

function conceptVisual(cards) {
  return `<div class="concept-grid">${cards.map((card) => `<section class="concept-card ${card.kind || ""}"><strong>${escapeHtml(card.title)}</strong><p>${escapeHtml(card.text)}</p><small>${escapeHtml(card.meta || "")}</small></section>`).join("")}</div>`;
}

function setSteps(steps, { start = 0, play = false } = {}) {
  stopPlayback();
  app.steps = steps.length ? steps : [demoStep("空", "暂无步骤", "请先在左侧执行一次操作。", "等待输入。", emptyVisual("等待输入", "选择模块后执行人工操作。"))];
  app.stepIndex = clamp(start, 0, app.steps.length - 1);
  renderStep();
  if (play && app.steps.length > 1) startPlayback();
}

function renderStep() {
  const current = app.steps[app.stepIndex];
  els.stageTitle.textContent = current.title;
  els.visualStage.innerHTML = current.visual;
  els.stepTag.textContent = current.tag;
  els.stepTitle.textContent = current.title;
  els.stepText.textContent = current.text;
  els.formula.textContent = current.formula;
  els.stepCounter.textContent = `${app.stepIndex + 1} / ${app.steps.length} 步`;
  els.prevBtn.disabled = app.stepIndex === 0;
  els.nextBtn.disabled = app.stepIndex >= app.steps.length - 1;
  els.playBtn.textContent = app.timer ? "暂停" : "播放本次操作";
  const activeModule = getActiveModule();
  els.stateSummary.textContent = activeModule.lab.summary();
  els.stepDots.innerHTML = app.steps.map((_, index) => `<button class="step-dot ${index === app.stepIndex ? "active" : index < app.stepIndex ? "past" : ""}" data-step="${index}" aria-label="第 ${index + 1} 步"></button>`).join("");
  els.stepDots.querySelectorAll(".step-dot").forEach((button) => {
    button.addEventListener("click", () => {
      stopPlayback();
      app.stepIndex = Number(button.dataset.step);
      renderStep();
    });
  });
}

function nextStep() {
  if (app.stepIndex < app.steps.length - 1) {
    app.stepIndex += 1;
    renderStep();
    return true;
  }
  stopPlayback();
  return false;
}

function prevStep() {
  stopPlayback();
  if (app.stepIndex > 0) {
    app.stepIndex -= 1;
    renderStep();
  }
}

function startPlayback() {
  stopPlayback(false);
  if (app.stepIndex >= app.steps.length - 1) app.stepIndex = 0;
  els.playBtn.textContent = "暂停";
  app.timer = window.setInterval(() => nextStep(), CONFIG.speedDelay[els.speed.value] || CONFIG.speedDelay[3]);
}

function stopPlayback(render = true) {
  if (app.timer) window.clearInterval(app.timer);
  app.timer = null;
  if (render && els.playBtn) els.playBtn.textContent = "播放本次操作";
}

function getActiveModule() {
  return MODULES.find((module) => module.id === app.moduleId) || MODULES[0];
}

function useLabSteps(steps, autoPlay = true) {
  setSteps(steps, { start: 0, play: autoPlay });
}

let avlId = 1;
class AvlNode {
  constructor(value) {
    this.id = `avl-${avlId++}`;
    this.value = value;
    this.height = 1;
    this.left = null;
    this.right = null;
    this.parent = null;
  }
}

class AvlLab {
  constructor() {
    this.root = null;
    this.steps = [];
  }

  height(node) { return node ? node.height : 0; }
  bf(node) { return node ? this.height(node.left) - this.height(node.right) : 0; }
  update(node) { if (node) node.height = Math.max(this.height(node.left), this.height(node.right)) + 1; }

  values(node = this.root, result = []) {
    if (!node) return result;
    this.values(node.left, result);
    result.push(node.value);
    this.values(node.right, result);
    return result;
  }

  summary() {
    if (!this.root) return "AVL：空树";
    return `AVL：根=${this.root.value}，高=${this.root.height}，中序=${this.values().join(",")}`;
  }

  intro() {
    return demoStep("AVL", "手动插入或删除关键字", "AVL 演示不会写死初始树。左侧输入一个数，就在当前树上继续插入或删除，并解释每一次回溯和旋转。", "BF = height(left) - height(right)，每个节点都要求 |BF| <= 1。", this.render({ caption: "节点下方标注 h 与 BF。" }));
  }

  render(opts = {}) {
    return drawBinaryTree(this.root, {
      activeValues: opts.active || [],
      pathValues: opts.path || [],
      badValues: opts.bad || [],
      rotateValues: opts.rotate || [],
      goodValues: opts.good || [],
      metaOf: (node) => `h=${node.height} BF=${this.bf(node)}`,
      caption: opts.caption || "",
      emptyTitle: "AVL 当前为空",
      emptyText: "输入关键字插入；删除会在当前树上执行。",
    });
  }

  add(tag, title, text, formula, opts = {}) {
    this.steps.push(demoStep(tag, title, text, formula, this.render(opts)));
  }

  clear() {
    this.root = null;
    this.steps = [this.intro()];
    return this.steps;
  }

  insert(value) {
    this.steps = [];
    this.insertInternal(value);
    this.add("完成", `插入 ${value} 完成`, "整棵树重新满足 AVL 平衡条件，中序序列仍保持升序。", "插入修复只需要处理从新节点向上的第一个失衡祖先。", { good: this.values() });
    return this.steps;
  }

  insertInternal(value) {
    if (!this.root) {
      this.root = new AvlNode(value);
      this.add("插入", `插入根节点 ${value}`, "空树中插入的第一个关键字直接成为根，节点高度为 1，BF 为 0。", "空树插入：root = new node。", { active: [value] });
      return;
    }
    let current = this.root;
    let parent = null;
    const path = [];
    while (current) {
      parent = current;
      path.push(current.value);
      if (value === current.value) {
        this.add("重复", `关键字 ${value} 已存在`, "AVL 树通常不插入重复关键字；本次操作保持原树不变。", "重复值不改变 BST 中序序列。", { active: [current.value], path });
        return;
      }
      this.add("访问", `比较 ${value} 与 ${current.value}`, value < current.value ? "目标值更小，沿左孩子继续查找插入位置。" : "目标值更大，沿右孩子继续查找插入位置。", "插入位置由 BST 性质决定：左小右大。", { active: [current.value], path });
      current = value < parent.value ? parent.left : parent.right;
    }
    const created = new AvlNode(value);
    created.parent = parent;
    if (value < parent.value) parent.left = created; else parent.right = created;
    this.add("插入", `把 ${value} 接到 ${parent.value} 下方`, "找到空孩子位置后先按普通 BST 插入，新节点高度为 1。接下来从父节点开始回溯更新高度与 BF。", "新节点：height=1，BF=0。", { active: [value], path });
    this.rebalanceFrom(parent, "insert", value);
  }

  remove(value) {
    this.steps = [];
    this.removeInternal(value);
    this.add("完成", `删除 ${value} 结束`, "删除后可能有多层高度变化，因此需要从删除位置一路向根回溯检查。", "删除修复：每个祖先都可能重新失衡，必须继续向上。", { good: this.values() });
    return this.steps;
  }

  removeInternal(value) {
    if (!this.root) {
      this.add("删除", "空树不能删除", "当前 AVL 树为空，没有可删除的关键字。", "空树删除直接结束。", {});
      return;
    }
    let node = this.root;
    const path = [];
    while (node && node.value !== value) {
      path.push(node.value);
      this.add("查找", `查找 ${value}：访问 ${node.value}`, value < node.value ? "目标值更小，进入左子树。" : "目标值更大，进入右子树。", "删除前先按 BST 性质定位目标节点。", { active: [node.value], path });
      node = value < node.value ? node.left : node.right;
    }
    if (!node) {
      this.add("未找到", `没有关键字 ${value}`, "沿查找路径走到空位置，说明当前树中不存在该关键字。", "不存在的删除不改变树结构。", { path });
      return;
    }
    this.add("命中", `找到待删除节点 ${node.value}`, "先按 BST 删除规则处理结构，再回溯维护 AVL 平衡。", "删除分三类：叶子、单子树、双子树。", { active: [node.value], path });

    if (node.left && node.right) {
      let successor = node.right;
      while (successor.left) {
        this.add("后继", `寻找 ${node.value} 的中序后继`, `当前访问 ${successor.value}，继续向左找右子树最小节点。`, "双子树删除：用右子树最小值替换。", { active: [successor.value], path: [node.value] });
        successor = successor.left;
      }
      this.add("替换", `用后继 ${successor.value} 覆盖 ${node.value}`, "双子树节点不直接摘掉；先复制中序后继的值，再删除后继原位置。", "后继最多只有一个右孩子，后续会退化为叶子/单子树删除。", { active: [node.value, successor.value] });
      node.value = successor.value;
      node = successor;
    }

    const child = node.left || node.right;
    const parent = node.parent;
    const removedValue = node.value;
    if (child) child.parent = parent;
    if (!parent) this.root = child;
    else if (parent.left === node) parent.left = child;
    else parent.right = child;
    this.add("删除", child ? `用 ${child.value} 接替 ${removedValue}` : `摘掉叶子 ${removedValue}`, child ? "目标节点只有一个孩子，直接让孩子接到父节点原来的位置。" : "目标节点是叶子，直接删除并从父节点开始回溯。", "BST 删除完成后，AVL 的高度变化从父节点开始向上传播。", { active: parent ? [parent.value] : child ? [child.value] : [] });
    this.rebalanceFrom(parent || child, "delete", value);
  }

  rebalanceFrom(start, mode, triggerValue) {
    let current = start;
    while (current) {
      this.update(current);
      const balance = this.bf(current);
      this.add("回溯", `回到 ${current.value}：h=${current.height}，BF=${balance}`, Math.abs(balance) <= 1 ? "该节点仍然平衡，继续向上检查祖先。" : "该节点已经失衡，需要根据较高子树形态选择旋转。", `BF(${current.value}) = height(left) - height(right) = ${balance}。`, { active: [current.value] });
      if (Math.abs(balance) > 1) {
        const rotation = mode === "insert" ? this.rotationForInsert(current, triggerValue) : this.rotationForDelete(current);
        const newRoot = this.applyRotation(current, rotation);
        if (mode === "insert") break;
        current = newRoot.parent;
      } else {
        current = current.parent;
      }
    }
  }

  rotationForInsert(node, value) {
    if (this.bf(node) > 1) return value < node.left.value ? "LL" : "LR";
    return value > node.right.value ? "RR" : "RL";
  }

  rotationForDelete(node) {
    if (this.bf(node) > 1) return this.bf(node.left) >= 0 ? "LL" : "LR";
    return this.bf(node.right) <= 0 ? "RR" : "RL";
  }

  applyRotation(node, type) {
    if (type === "LL") {
      this.add("失衡", `${node.value} 出现 LL 型失衡`, "失衡节点左子树过高，且左孩子的左侧不低于右侧。对失衡节点做一次右旋即可。", "LL：BF(z)=+2 且 BF(left)>=0，右旋 z。", { bad: [node.value], rotate: [node.left.value] });
      const newRoot = this.rotateRight(node);
      this.add("旋转", `右旋完成：${newRoot.value} 成为子树根`, "右旋后较高左链被抬到上方，原失衡节点降为右孩子，局部高度恢复。", "右旋：x.left 子树上升，z 下降为右孩子。", { good: [newRoot.value], rotate: [node.value] });
      return newRoot;
    }
    if (type === "RR") {
      this.add("失衡", `${node.value} 出现 RR 型失衡`, "失衡节点右子树过高，且右孩子的右侧不低于左侧。对失衡节点做一次左旋即可。", "RR：BF(z)=-2 且 BF(right)<=0，左旋 z。", { bad: [node.value], rotate: [node.right.value] });
      const newRoot = this.rotateLeft(node);
      this.add("旋转", `左旋完成：${newRoot.value} 成为子树根`, "左旋后较高右链被抬到上方，原失衡节点降为左孩子，局部高度恢复。", "左旋：x.right 子树上升，z 下降为左孩子。", { good: [newRoot.value], rotate: [node.value] });
      return newRoot;
    }
    if (type === "LR") {
      this.add("失衡", `${node.value} 出现 LR 型失衡`, "左子树过高，但新变化发生在左孩子的右侧，属于折线结构。先把折线拉直，再处理 LL。", "LR：先左旋 left，再右旋 z。", { bad: [node.value], rotate: [node.left.value] });
      this.rotateLeft(node.left);
      this.add("旋转", "LR 第一步：左孩子左旋", "左孩子左旋后，折线变成左左直线。下一步对原失衡节点右旋。", "LR 第一步：rotateLeft(z.left)。", { rotate: [node.value] });
      const newRoot = this.rotateRight(node);
      this.add("旋转", `LR 第二步完成：${newRoot.value} 成为子树根`, "双旋完成后，中间节点上升，左右高度重新接近。", "LR 第二步：rotateRight(z)。", { good: [newRoot.value], rotate: [node.value] });
      return newRoot;
    }
    this.add("失衡", `${node.value} 出现 RL 型失衡`, "右子树过高，但新变化发生在右孩子的左侧，属于折线结构。先把折线拉直，再处理 RR。", "RL：先右旋 right，再左旋 z。", { bad: [node.value], rotate: [node.right.value] });
    this.rotateRight(node.right);
    this.add("旋转", "RL 第一步：右孩子右旋", "右孩子右旋后，折线变成右右直线。下一步对原失衡节点左旋。", "RL 第一步：rotateRight(z.right)。", { rotate: [node.value] });
    const newRoot = this.rotateLeft(node);
    this.add("旋转", `RL 第二步完成：${newRoot.value} 成为子树根`, "双旋完成后，中间节点上升，左右高度重新接近。", "RL 第二步：rotateLeft(z)。", { good: [newRoot.value], rotate: [node.value] });
    return newRoot;
  }

  replaceParent(oldRoot, newRoot) {
    const parent = oldRoot.parent;
    newRoot.parent = parent;
    if (!parent) this.root = newRoot;
    else if (parent.left === oldRoot) parent.left = newRoot;
    else parent.right = newRoot;
  }

  rotateLeft(x) {
    const y = x.right;
    const beta = y.left;
    this.replaceParent(x, y);
    y.left = x;
    x.parent = y;
    x.right = beta;
    if (beta) beta.parent = x;
    this.update(x);
    this.update(y);
    return y;
  }

  rotateRight(y) {
    const x = y.left;
    const beta = x.right;
    this.replaceParent(y, x);
    x.right = y;
    y.parent = x;
    y.left = beta;
    if (beta) beta.parent = y;
    this.update(y);
    this.update(x);
    return x;
  }

  sequence(title, ops) {
    this.root = null;
    this.steps = [demoStep("案例", title, "案例会先清空当前 AVL，然后按给定序列执行；案例结束后仍可继续手动插入或删除。", "案例只是快速覆盖典型形态，不替代人工操作。", this.render())];
    ops.forEach((op) => {
      if (op.type === "insert") this.insertInternal(op.value);
      else this.removeInternal(op.value);
    });
    this.add("案例完成", `${title} 演示完成`, "现在可以在左侧继续输入任意关键字，观察当前树如何继续变化。", "AVL 只依赖当前树状态，不依赖固定初始数据。", { good: this.values() });
    return this.steps;
  }
}

let rbId = 1;
class RbNode {
  constructor(value) {
    this.id = `rb-${rbId++}`;
    this.value = value;
    this.color = "red";
    this.left = null;
    this.right = null;
    this.parent = null;
  }
}

class RedBlackLab {
  constructor() {
    this.root = null;
    this.steps = [];
  }

  values(node = this.root, result = []) {
    if (!node) return result;
    this.values(node.left, result);
    result.push(node.value);
    this.values(node.right, result);
    return result;
  }

  summary() {
    if (!this.root) return "红黑树：空树";
    return `红黑树：根=${this.root.value}(${this.root.color === "black" ? "黑" : "红"})，黑高≈${this.blackHeight(this.root)}，中序=${this.values().join(",")}`;
  }

  intro() {
    return demoStep("红黑树", "手动插入红黑树关键字", "红黑树模块保留当前树，人工插入后会解释五条性质、黑高、重染色、单旋和双旋。重点看父节点、叔叔节点、祖父节点三者关系。", "插入新节点默认为红色；若父节点也是红色，就破坏了“不允许连续红节点”。", this.render());
  }

  blackHeight(node) {
    if (!node) return 1;
    return (node.color === "black" ? 1 : 0) + Math.min(this.blackHeight(node.left), this.blackHeight(node.right));
  }

  render(opts = {}) {
    return drawBinaryTree(this.root, {
      activeValues: opts.active || [],
      pathValues: opts.path || [],
      badValues: opts.bad || [],
      rotateValues: opts.rotate || [],
      goodValues: opts.good || [],
      metaOf: (node) => `${node.color === "black" ? "BLACK" : "RED"} bh=${this.blackHeight(node)}`,
      colorOf: (node) => node.color,
      caption: opts.caption || "红节点不能有红孩子；从任一节点到叶子的黑节点数相同。",
      emptyTitle: "红黑树当前为空",
      emptyText: "输入关键字插入，新节点会先染成红色。",
    });
  }

  add(tag, title, text, formula, opts = {}) {
    this.steps.push(demoStep(tag, title, text, formula, this.render(opts)));
  }

  clear() {
    this.root = null;
    this.steps = [this.intro()];
    return this.steps;
  }

  overview() {
    return [
      demoStep("红黑树考点", "五条性质与黑高", "红黑树不是严格平衡树，而是用颜色和黑高约束树高：最长路径不超过最短路径的 2 倍。", "性质：节点红/黑；根黑；NIL 叶黑；红节点孩子黑；任一节点到 NIL 黑高相同。", conceptVisual([
        { title: "根必须黑", text: "插入修复结束后总是把 root 染黑。", meta: "根性质常考判断题。", kind: "good" },
        { title: "禁止连续红", text: "插入新红节点后，若父亲也是红，就必须修复。", meta: "所有插入案例的触发点。", kind: "bad" },
        { title: "黑高一致", text: "从任一节点到各 NIL 叶子的黑节点数相同。", meta: "保证近似平衡。", kind: "active" },
        { title: "叔叔颜色", text: "叔红重染色；叔黑看直线/折线后旋转。", meta: "插入修复口诀。", kind: "path" },
      ])),
      demoStep("红黑树考点", "插入修复口诀", "新节点先染红。若父黑，结束；若父红，看叔叔。叔叔红：父叔黑、祖父红，问题上移。叔叔黑：先把折线拉直，再旋转祖父。", "叔红重染色；叔黑旋转。LL/RR 单旋，LR/RL 双旋。", conceptVisual([
        { title: "LL", text: "父是祖父左孩子，新节点是父左孩子。", meta: "祖父右旋。", kind: "rotate" },
        { title: "RR", text: "父是祖父右孩子，新节点是父右孩子。", meta: "祖父左旋。", kind: "rotate" },
        { title: "LR", text: "父左，新节点右，先父左旋。", meta: "再祖父右旋。", kind: "thread" },
        { title: "RL", text: "父右，新节点左，先父右旋。", meta: "再祖父左旋。", kind: "thread" },
      ])),
      demoStep("红黑树考点", "删除修复考点提示", "红黑树删除真正复杂的是删除黑节点后产生的“双黑”修复。常考结论：红节点直接删；黑节点删除可能破坏黑高，需要看兄弟颜色和兄弟孩子颜色。", "删除修复主线：兄弟红先旋转变黑兄弟；兄弟黑且孩子黑则重染色上移；兄弟黑且有红孩子则旋转补黑高。", conceptVisual([
        { title: "删红节点", text: "不改变任何路径黑高，通常直接删除。", meta: "最简单。", kind: "good" },
        { title: "删黑节点", text: "可能让某些路径少一个黑节点。", meta: "出现双黑。", kind: "bad" },
        { title: "看兄弟", text: "兄弟红、兄弟黑且孩子黑、兄弟黑且有红孩子。", meta: "删除分类依据。", kind: "path" },
      ])),
    ];
  }

  insert(value) {
    this.steps = [];
    this.insertInternal(value);
    this.root.color = "black";
    this.add("完成", `插入 ${value} 完成`, "根节点保持黑色，且没有连续红节点。红黑树用颜色约束实现近似平衡。", "根为黑；红节点的孩子必须为黑；各路径黑高一致。", { good: this.values() });
    return this.steps;
  }

  insertInternal(value) {
    if (!this.root) {
      this.root = new RbNode(value);
      this.root.color = "black";
      this.add("插入", `插入根节点 ${value}`, "根节点必须为黑色，因此第一个节点插入后直接染黑。", "红黑树性质 2：根节点是黑色。", { active: [value] });
      return;
    }
    let current = this.root;
    let parent = null;
    const path = [];
    while (current) {
      parent = current;
      path.push(current.value);
      if (value === current.value) {
        this.add("重复", `关键字 ${value} 已存在`, "本演示不插入重复关键字。", "重复值会破坏查找树唯一性，直接跳过。", { active: [current.value], path });
        return;
      }
      this.add("访问", `比较 ${value} 与 ${current.value}`, value < current.value ? "目标值更小，进入左子树。" : "目标值更大，进入右子树。", "红黑树先按普通 BST 插入。", { active: [current.value], path });
      current = value < current.value ? current.left : current.right;
    }
    const node = new RbNode(value);
    node.parent = parent;
    if (value < parent.value) parent.left = node; else parent.right = node;
    this.add("插入", `插入红节点 ${value}`, "新节点先染红，避免立即增加某条路径的黑高。若父节点也是红色，再进入修复流程。", "新插入节点默认 RED。", { active: [value], path });
    this.fixInsert(node);
  }

  fixInsert(node) {
    let z = node;
    while (z.parent && z.parent.color === "red") {
      const parent = z.parent;
      const grand = parent.parent;
      const parentIsLeft = grand.left === parent;
      const uncle = parentIsLeft ? grand.right : grand.left;
      this.add("冲突", `出现连续红：${parent.value} 和 ${z.value}`, "父节点为红色，违反红黑树性质。先观察叔叔节点颜色，再决定重染色或旋转。", "若 parent 为 RED，则需要修复。", { bad: [parent.value, z.value], active: [grand.value] });
      if (uncle && uncle.color === "red") {
        parent.color = "black";
        uncle.color = "black";
        grand.color = "red";
        this.add("重染色", `叔叔 ${uncle.value} 为红`, "父亲和叔叔同时染黑，祖父染红，把问题上移到祖父节点。", "叔红：parent, uncle -> BLACK；grand -> RED。", { active: [grand.value], good: [parent.value, uncle.value] });
        z = grand;
        continue;
      }
      if (parentIsLeft && z === parent.right) {
        this.add("双旋准备", "左-右折线结构", "父节点是祖父左孩子，但新节点是父节点右孩子。先对父节点左旋，把折线拉直。", "LR：rotateLeft(parent)，再 rotateRight(grand)。", { rotate: [parent.value, z.value], bad: [grand.value] });
        z = parent;
        this.rotateLeft(z);
      } else if (!parentIsLeft && z === parent.left) {
        this.add("双旋准备", "右-左折线结构", "父节点是祖父右孩子，但新节点是父节点左孩子。先对父节点右旋，把折线拉直。", "RL：rotateRight(parent)，再 rotateLeft(grand)。", { rotate: [parent.value, z.value], bad: [grand.value] });
        z = parent;
        this.rotateRight(z);
      }
      const p = z.parent;
      const g = p.parent;
      p.color = "black";
      g.color = "red";
      if (p === g.left) {
        this.add("旋转", `对祖父 ${g.value} 右旋`, "叔叔为黑且结构已经成左左直线，父节点染黑、祖父染红，然后右旋。", "LL：parent BLACK，grand RED，rotateRight(grand)。", { rotate: [p.value], bad: [g.value] });
        this.rotateRight(g);
      } else {
        this.add("旋转", `对祖父 ${g.value} 左旋`, "叔叔为黑且结构已经成右右直线，父节点染黑、祖父染红，然后左旋。", "RR：parent BLACK，grand RED，rotateLeft(grand)。", { rotate: [p.value], bad: [g.value] });
        this.rotateLeft(g);
      }
      this.add("修复", "局部红黑性质恢复", "旋转后不再有连续红节点，同时黑高保持不变。", "旋转只调整局部形态，重染色保证黑高一致。", { good: this.values() });
    }
    if (this.root) this.root.color = "black";
  }

  replaceParent(oldRoot, newRoot) {
    const parent = oldRoot.parent;
    if (newRoot) newRoot.parent = parent;
    if (!parent) this.root = newRoot;
    else if (parent.left === oldRoot) parent.left = newRoot;
    else parent.right = newRoot;
  }

  rotateLeft(x) {
    const y = x.right;
    const beta = y.left;
    this.replaceParent(x, y);
    y.left = x;
    x.parent = y;
    x.right = beta;
    if (beta) beta.parent = x;
  }

  rotateRight(y) {
    const x = y.left;
    const beta = x.right;
    this.replaceParent(y, x);
    x.right = y;
    y.parent = x;
    y.left = beta;
    if (beta) beta.parent = y;
  }

  sequence(title, values) {
    this.root = null;
    this.steps = [demoStep("案例", title, "案例会清空当前红黑树，然后逐个插入关键字，覆盖重染色、单旋或双旋。", "红黑树插入修复先看叔叔颜色。", this.render())];
    values.forEach((value) => this.insertInternal(value));
    if (this.root) this.root.color = "black";
    this.add("案例完成", `${title} 演示完成`, "你可以继续手动插入关键字，观察后续冲突如何修复。", "红黑树插入的核心：叔红重染色，叔黑旋转。", { good: this.values() });
    return this.steps;
  }
}

let bId = 1;
class BNode {
  constructor(leaf = true) {
    this.id = `b-${bId++}`;
    this.keys = [];
    this.children = [];
    this.leaf = leaf;
  }
}

class BTreeLab {
  constructor() {
    this.mode = "btree";
    this.root = new BNode(true);
    this.leaves = [];
    this.steps = [];
  }

  summary() {
    if (this.mode === "bplus") {
      const keys = this.leaves.flatMap((leaf) => leaf.keys);
      return keys.length ? `B+树：叶子关键字=${keys.join(",")}` : "B+树：空";
    }
    return this.root.keys.length ? `B树：根关键字=[${this.root.keys.join(",")}]` : "B树：空";
  }

  intro() {
    return demoStep("B/B+树", "手动插入多路查找树关键字", "选择 B 树或 B+ 树后输入关键字。B 树重点看中间关键字上升；B+ 树重点看叶节点分裂和叶链。", "本演示阶数简化为最多 3 个关键字，超过就分裂。", this.render());
  }

  overview() {
    return [
      demoStep("B/B+考点", "m 阶多路查找树约束", "B 树和 B+ 树都是多路平衡查找树，常用于外存索引。考试重点不是背代码，而是会判断关键字个数、孩子个数、分裂和合并是否合法。", "m 阶 B 树：最多 m 个孩子、m-1 个关键字；除根外至少 ceil(m/2) 个孩子。", conceptVisual([
        { title: "关键字有序", text: "节点内关键字升序，k 个关键字划分 k+1 个查找区间。", meta: "多路查找基础。", kind: "good" },
        { title: "所有叶同层", text: "B/B+ 树始终保持多路平衡，叶节点在同一层。", meta: "高度平衡。", kind: "active" },
        { title: "关键字上下限", text: "插入溢出要分裂，删除下溢要借位或合并。", meta: "最常考边界。", kind: "bad" },
      ])),
      demoStep("B/B+考点", "B 树和 B+ 树区别", "B 树的每个节点都可以保存记录；B+ 树内部节点只保存索引，真实记录都在叶子层，叶子还按关键字顺序链接。", "B+ 树更适合范围查询；B 树可能在内部节点命中记录。", conceptVisual([
        { title: "B 树", text: "内部节点和叶节点都可保存记录，查找可能提前结束。", meta: "命中路径不一定到叶。", kind: "path" },
        { title: "B+ 树", text: "内部节点只做索引，所有记录都在叶子。", meta: "查找一定到叶。", kind: "rotate" },
        { title: "叶链", text: "B+ 树叶子层有序相连，范围查询顺着叶链扫。", meta: "数据库索引常考。", kind: "thread" },
      ])),
      demoStep("B/B+考点", "插入与删除口诀", "插入：先找到叶子，满了就分裂，B 树提升中间关键字，B+ 树复制右叶首关键字到父索引。删除：能借位先借位，不能借再合并，根空则树高下降。", "插入看分裂；删除看借位、合并、根收缩。", conceptVisual([
        { title: "插入分裂", text: "满节点分裂，父节点可能继续溢出。", meta: "可能向上连锁。", kind: "rotate" },
        { title: "删除借位", text: "兄弟关键字数超过下限，优先借位。", meta: "不降低树高。", kind: "good" },
        { title: "删除合并", text: "兄弟不能借时合并，父节点关键字减少。", meta: "可能根收缩。", kind: "bad" },
      ])),
    ];
  }

  render(highlight = {}) {
    return this.mode === "bplus" ? drawBPlus(this.leaves, highlight.leafIndex ?? -1) : drawBTree(this.root, highlight);
  }

  add(tag, title, text, formula, highlight = {}) {
    this.steps.push(demoStep(tag, title, text, formula, this.render(highlight)));
  }

  setMode(mode) {
    this.mode = mode;
    this.clear();
    return [this.intro()];
  }

  clear() {
    this.root = new BNode(true);
    this.leaves = [];
    this.steps = [this.intro()];
    return this.steps;
  }

  insert(value) {
    this.steps = [];
    if (this.mode === "bplus") this.insertBPlus(value);
    else this.insertBTree(value);
    this.add("完成", `插入 ${value} 完成`, this.mode === "bplus" ? "所有记录仍保存在叶子层，内部节点只保存索引。" : "所有节点关键字数满足限制，树高必要时增加。", "节点关键字超过上限时分裂。", {});
    return this.steps;
  }

  delete(value) {
    this.steps = [];
    if (this.mode === "bplus") this.deleteBPlus(value);
    else this.deleteBTree(value);
    this.add("完成", `删除 ${value} 完成`, this.mode === "bplus" ? "B+ 树删除后要维护叶节点关键字下限，并同步更新父索引。" : "B 树删除后每个非根节点仍满足关键字下限。", "删除考点：借位优先，不能借再合并；根空则树高下降。", {});
    return this.steps;
  }

  insertBTree(value) {
    if (this.containsBTree(this.root, value)) {
      this.add("重复", `关键字 ${value} 已存在`, "B 树演示跳过重复关键字。", "重复关键字不插入。", {});
      return;
    }
    if (this.root.keys.length === CONFIG.bTreeMaxKeys) {
      const oldRoot = this.root;
      const newRoot = new BNode(false);
      newRoot.children.push(oldRoot);
      this.root = newRoot;
      this.add("分裂", "根节点已满，先新建根", "根满时不能继续向下插入，需要先分裂根节点，树高加 1。", "根分裂：newRoot.children[0] = oldRoot。", { nodes: [oldRoot.id] });
      this.splitChild(newRoot, 0);
    }
    this.insertNonFull(this.root, value);
  }

  containsBTree(node, value) {
    let i = 0;
    while (i < node.keys.length && value > node.keys[i]) i += 1;
    if (node.keys[i] === value) return true;
    if (node.leaf) return false;
    return this.containsBTree(node.children[i], value);
  }

  splitChild(parent, index) {
    const child = parent.children[index];
    const right = new BNode(child.leaf);
    const median = child.keys[1];
    right.keys = child.keys.slice(2);
    child.keys = child.keys.slice(0, 1);
    if (!child.leaf) {
      right.children = child.children.slice(2);
      child.children = child.children.slice(0, 2);
    }
    parent.keys.splice(index, 0, median);
    parent.children.splice(index + 1, 0, right);
    parent.leaf = false;
    this.add("分裂", `节点满，提升中间关键字 ${median}`, "满节点分裂为左右两个节点，中间关键字上升到父节点。这样每个节点都重新满足关键字数量上限。", "B 树分裂：left | median↑ | right。", { nodes: [parent.id, child.id, right.id] });
  }

  insertNonFull(node, value) {
    let i = node.keys.length - 1;
    if (node.leaf) {
      node.keys.push(value);
      node.keys.sort((a, b) => a - b);
      this.add("插入", `把 ${value} 插入叶节点`, "叶节点未满，直接插入并保持节点内关键字有序。", "节点内关键字升序排列。", { nodes: [node.id] });
      return;
    }
    while (i >= 0 && value < node.keys[i]) i -= 1;
    i += 1;
    this.add("下降", `选择第 ${i + 1} 个孩子`, "根据节点内关键字区间决定要进入哪个孩子。", "多路查找：k 个关键字划分 k+1 个区间。", { nodes: [node.id, node.children[i].id] });
    if (node.children[i].keys.length === CONFIG.bTreeMaxKeys) {
      this.splitChild(node, i);
      if (value > node.keys[i]) i += 1;
    }
    this.insertNonFull(node.children[i], value);
  }

  deleteBTree(value) {
    if (!this.containsBTree(this.root, value)) {
      this.add("未找到", `B 树中没有 ${value}`, "按多路查找区间定位失败，删除操作不改变树。", "不存在关键字时结构不变。", {});
      return;
    }
    this.deleteFromNode(this.root, value);
    if (!this.root.leaf && this.root.keys.length === 0) {
      this.root = this.root.children[0];
      this.add("根收缩", "根节点关键字为空，树高下降", "删除合并可能让根节点没有关键字，此时唯一孩子成为新的根。", "B 树根节点可以少于下限；非根节点不可以。", { nodes: [this.root.id] });
    }
  }

  findKey(node, value) {
    let index = 0;
    while (index < node.keys.length && node.keys[index] < value) index += 1;
    return index;
  }

  deleteFromNode(node, value) {
    const index = this.findKey(node, value);
    this.add("查找", `在节点 [${node.keys.join(",")}] 中定位 ${value}`, index < node.keys.length && node.keys[index] === value ? "关键字命中，按叶节点或内部节点规则删除。" : "关键字不在当前节点，按区间继续下降。", "B 树删除必须保证下降到孩子前，孩子关键字数不少于最小值。", { nodes: [node.id] });
    if (index < node.keys.length && node.keys[index] === value) {
      if (node.leaf) {
        node.keys.splice(index, 1);
        this.add("叶删", `直接删除叶节点关键字 ${value}`, "目标关键字在叶节点中，直接移除即可；若低于下限，由父节点在下降前已经处理。", "叶节点删除是最简单情形。", { nodes: [node.id] });
        return;
      }
      this.deleteInternalKey(node, value, index);
      return;
    }
    if (node.leaf) {
      this.add("未找到", `到达叶节点仍未找到 ${value}`, "查找路径已经结束，说明关键字不存在。", "失败查找停在叶层。", { nodes: [node.id] });
      return;
    }
    let childIndex = index;
    if (node.children[childIndex].keys.length === CONFIG.bTreeMinKeys) {
      this.add("补足孩子", `下降前检查第 ${childIndex + 1} 个孩子`, "孩子只有最小关键字数，若直接下降后删除可能下溢。先尝试向兄弟借位，不能借再合并。", "B 树删除原则：不向关键字数不足的孩子下降。", { nodes: [node.id, node.children[childIndex].id] });
      childIndex = this.fillChild(node, childIndex);
    }
    this.deleteFromNode(node.children[childIndex], value);
  }

  deleteInternalKey(node, value, index) {
    const leftChild = node.children[index];
    const rightChild = node.children[index + 1];
    if (leftChild.keys.length > CONFIG.bTreeMinKeys) {
      const pred = this.getPredecessor(leftChild);
      node.keys[index] = pred;
      this.add("前驱替换", `用前驱 ${pred} 替换内部关键字 ${value}`, "左孩子关键字数足够，可用前驱覆盖当前关键字，再递归删除前驱原位置。", "内部节点删除：优先用前驱/后继转化为叶删。", { nodes: [node.id, leftChild.id] });
      this.deleteFromNode(leftChild, pred);
      return;
    }
    if (rightChild.keys.length > CONFIG.bTreeMinKeys) {
      const succ = this.getSuccessor(rightChild);
      node.keys[index] = succ;
      this.add("后继替换", `用后继 ${succ} 替换内部关键字 ${value}`, "右孩子关键字数足够，可用后继覆盖当前关键字，再递归删除后继原位置。", "内部节点删除也可选择后继。", { nodes: [node.id, rightChild.id] });
      this.deleteFromNode(rightChild, succ);
      return;
    }
    this.mergeChildren(node, index);
    this.add("合并下降", `左右孩子和 ${value} 合并`, "左右孩子都只有最小关键字数，无法借位，只能把目标关键字下沉并合并，再在合并节点中删除。", "合并后节点关键字数 = left + key + right。", { nodes: [node.children[index].id] });
    this.deleteFromNode(node.children[index], value);
  }

  getPredecessor(node) {
    let current = node;
    while (!current.leaf) current = current.children[current.children.length - 1];
    return current.keys[current.keys.length - 1];
  }

  getSuccessor(node) {
    let current = node;
    while (!current.leaf) current = current.children[0];
    return current.keys[0];
  }

  fillChild(parent, index) {
    if (index > 0 && parent.children[index - 1].keys.length > CONFIG.bTreeMinKeys) {
      this.borrowFromPrev(parent, index);
      return index;
    }
    if (index < parent.children.length - 1 && parent.children[index + 1].keys.length > CONFIG.bTreeMinKeys) {
      this.borrowFromNext(parent, index);
      return index;
    }
    if (index < parent.children.length - 1) {
      this.mergeChildren(parent, index);
      return index;
    }
    this.mergeChildren(parent, index - 1);
    return index - 1;
  }

  borrowFromPrev(parent, index) {
    const child = parent.children[index];
    const sibling = parent.children[index - 1];
    child.keys.unshift(parent.keys[index - 1]);
    if (!child.leaf) child.children.unshift(sibling.children.pop());
    parent.keys[index - 1] = sibling.keys.pop();
    this.add("向左兄弟借位", `孩子从左兄弟借到 ${parent.keys[index - 1]}`, "左兄弟关键字数超过下限，父关键字下移到孩子，左兄弟最大关键字上移到父节点。", "借位保持中序顺序：left < parent < child。", { nodes: [parent.id, child.id, sibling.id] });
  }

  borrowFromNext(parent, index) {
    const child = parent.children[index];
    const sibling = parent.children[index + 1];
    child.keys.push(parent.keys[index]);
    if (!child.leaf) child.children.push(sibling.children.shift());
    parent.keys[index] = sibling.keys.shift();
    this.add("向右兄弟借位", `孩子从右兄弟借到 ${parent.keys[index]}`, "右兄弟关键字数超过下限，父关键字下移到孩子，右兄弟最小关键字上移到父节点。", "借位优先于合并，因为它不降低树高。", { nodes: [parent.id, child.id, sibling.id] });
  }

  mergeChildren(parent, index) {
    const child = parent.children[index];
    const sibling = parent.children[index + 1];
    const downKey = parent.keys[index];
    child.keys.push(downKey, ...sibling.keys);
    if (!child.leaf) child.children.push(...sibling.children);
    parent.keys.splice(index, 1);
    parent.children.splice(index + 1, 1);
    if (parent.children.length) parent.leaf = false;
    this.add("合并", `父关键字 ${downKey} 下沉合并`, "两个兄弟都无法借位时，把父关键字下沉到左孩子，并与右兄弟合并。父节点关键字数减少。", "合并可能继续向上造成父节点下溢。", { nodes: [parent.id, child.id] });
  }

  insertBPlus(value) {
    if (this.leaves.some((leaf) => leaf.keys.includes(value))) {
      this.add("重复", `关键字 ${value} 已存在`, "B+ 树演示跳过重复关键字。", "重复关键字不插入。", {});
      return;
    }
    if (!this.leaves.length) {
      this.leaves.push({ keys: [value] });
      this.add("插入", `创建第一个叶节点 ${value}`, "B+ 树的记录保存在叶子层。当前只有一个叶节点，内部索引为空。", "叶节点保存真实记录。", { leafIndex: 0 });
      return;
    }
    let index = this.leaves.findIndex((leaf) => value <= leaf.keys[leaf.keys.length - 1]);
    if (index === -1) index = this.leaves.length - 1;
    const leaf = this.leaves[index];
    leaf.keys.push(value);
    leaf.keys.sort((a, b) => a - b);
    this.add("插入", `把 ${value} 插入目标叶节点`, "先在叶子内部保持有序插入。如果叶节点超过上限，再分裂叶节点并更新父索引。", "B+ 树查找最终落到叶子。", { leafIndex: index });
    if (leaf.keys.length > CONFIG.bTreeMaxKeys) {
      const rightKeys = leaf.keys.splice(Math.ceil(leaf.keys.length / 2));
      this.leaves.splice(index + 1, 0, { keys: rightKeys });
      this.add("分裂", `叶节点分裂，索引提升 ${rightKeys[0]}`, "B+ 树分裂叶节点时，右叶第一个关键字复制到父索引；真实记录仍留在叶子层。", "B+ 树：separator = rightLeaf.firstKey。", { leafIndex: index + 1 });
    }
  }

  deleteBPlus(value) {
    if (!this.leaves.length) {
      this.add("删除", "B+ 树为空", "当前没有叶节点，无法删除。", "B+ 树所有记录在叶子层。", {});
      return;
    }
    const index = this.leaves.findIndex((leaf) => leaf.keys.includes(value));
    if (index === -1) {
      this.add("未找到", `叶子层没有 ${value}`, "B+ 树查找最终落到叶子层；叶子中不存在则删除失败。", "内部节点只是索引，不保存真实记录。", {});
      return;
    }
    const leaf = this.leaves[index];
    leaf.keys = leaf.keys.filter((key) => key !== value);
    this.add("叶删", `从叶节点删除 ${value}`, "B+ 树删除真实记录只发生在叶子层。删除后检查叶节点关键字数是否低于下限。", "叶子下限：除根外至少 ceil(maxKeys/2) 个关键字。", { leafIndex: index });
    if (this.leaves.length === 1 || leaf.keys.length >= CONFIG.bPlusMinKeys) return;
    const left = this.leaves[index - 1];
    const right = this.leaves[index + 1];
    if (left && left.keys.length > CONFIG.bPlusMinKeys) {
      leaf.keys.unshift(left.keys.pop());
      this.add("向左叶借位", "从左兄弟借最大关键字", "左叶关键字数超过下限，可以把最大关键字借给当前叶；父索引用当前叶第一个关键字刷新。", "B+ 树借位后要更新分隔关键字。", { leafIndex: index });
      return;
    }
    if (right && right.keys.length > CONFIG.bPlusMinKeys) {
      leaf.keys.push(right.keys.shift());
      this.add("向右叶借位", "从右兄弟借最小关键字", "右叶关键字数超过下限，可以把最小关键字借给当前叶；右叶新的第一个关键字成为父索引。", "B+ 树叶节点借位不改变叶链顺序。", { leafIndex: index });
      return;
    }
    if (left) {
      left.keys.push(...leaf.keys);
      this.leaves.splice(index, 1);
      this.add("叶合并", "与左兄弟合并", "左右叶都不能借位，只能合并叶节点，并删除父索引中对应分隔关键字。叶链也要跳过被删除叶。", "合并可能让索引层继续下溢。", { leafIndex: index - 1 });
      return;
    }
    if (right) {
      leaf.keys.push(...right.keys);
      this.leaves.splice(index + 1, 1);
      this.add("叶合并", "与右兄弟合并", "右兄弟不能借位时，与当前叶合并；父索引减少一个分隔关键字。", "B+ 树范围查询依赖叶链保持有序。", { leafIndex: index });
    }
  }

  range(start, end) {
    this.steps = [];
    this.mode = "bplus";
    if (!this.leaves.length) {
      [8, 15, 2, 20, 5, 11, 25, 30, 18, 22].forEach((value) => this.insertBPlus(value));
      this.steps = [];
    }
    const hits = [];
    this.leaves.forEach((leaf, index) => {
      const inRange = leaf.keys.filter((key) => key >= start && key <= end);
      if (inRange.length) hits.push(...inRange);
      this.steps.push(demoStep("范围查询", `扫描叶节点 [${leaf.keys.join(",")}]`, inRange.length ? `命中 ${inRange.join(", ")}，继续沿叶链向右扫描。` : leaf.keys[0] > end ? "当前叶最小值已经超过右边界，范围查询可以停止。" : "当前叶没有命中，继续沿叶链。", "B+ 树范围查询：先定位起点叶，再顺着叶链扫描。", this.render({ leafIndex: index })));
      if (leaf.keys[0] > end) return;
    });
    this.steps.push(demoStep("范围查询", `范围 [${start}, ${end}] 查询完成`, hits.length ? `结果为：${hits.join(", ")}。` : "该范围没有命中关键字。", "B+ 树比 B 树更适合范围查询，因为数据都在叶子层且叶子有序链接。", this.render({})));
    return this.steps;
  }

  sequence(title, mode, values) {
    this.mode = mode;
    this.root = new BNode(true);
    this.leaves = [];
    this.steps = [demoStep("案例", title, "案例会清空当前多路树，然后逐个插入关键字。", "满节点分裂是多路树演示重点。", this.render())];
    values.forEach((value) => {
      if (mode === "bplus") this.insertBPlus(value);
      else this.insertBTree(value);
    });
    this.add("案例完成", `${title} 演示完成`, "可以继续手动插入，观察后续分裂和索引变化。", "B/B+ 树通过增加节点容量降低树高。", {});
    return this.steps;
  }

  sequenceOps(title, mode, ops) {
    this.mode = mode;
    this.root = new BNode(true);
    this.leaves = [];
    this.steps = [demoStep("案例", title, "案例会清空当前多路树，然后按序执行插入/删除，专门覆盖借位、合并、根收缩等删除考点。", "删除比插入更容易考边界：借位、合并、根收缩。", this.render())];
    ops.forEach((op) => {
      if (op.type === "delete") {
        if (mode === "bplus") this.deleteBPlus(op.value); else this.deleteBTree(op.value);
      } else if (mode === "bplus") this.insertBPlus(op.value); else this.insertBTree(op.value);
    });
    this.add("案例完成", `${title} 演示完成`, "可以继续手动插入或删除，观察当前树如何维护关键字上下限。", "B/B+ 树考点：多路平衡、分裂、借位、合并、叶链。", {});
    return this.steps;
  }
}

let threadId = 1;
class ThreadNode {
  constructor(value) {
    this.id = `th-${threadId++}`;
    this.value = value;
    this.left = null;
    this.right = null;
    this.leftThread = null;
    this.rightThread = null;
  }
}

class ThreadedTreeLab {
  constructor() {
    this.root = null;
    this.steps = [];
  }

  summary() {
    if (!this.root) return "线索树：空";
    return `线索树：中序=${this.inorder().map((node) => node.value).join(",")}`;
  }

  intro() {
    return demoStep("线索二叉树", "输入层序序列并线索化", "输入层序序列后先构造普通二叉树，再按中序序列把空链域解释为前驱/后继线索。", "线索不是孩子边，它表示遍历顺序中的前驱或后继。", this.render());
  }

  clearThreads(node = this.root) {
    if (!node) return;
    node.leftThread = null;
    node.rightThread = null;
    this.clearThreads(node.left);
    this.clearThreads(node.right);
  }

  build(tokens) {
    this.steps = [];
    const nodes = tokens.map((token) => /^(#|null|nil)$/i.test(token) ? null : new ThreadNode(token));
    nodes.forEach((node, index) => {
      if (!node) return;
      node.left = nodes[index * 2 + 1] || null;
      node.right = nodes[index * 2 + 2] || null;
    });
    this.root = nodes[0] || null;
    this.add("构建", "按层序构造普通二叉树", "先只画真实孩子边。之后的线索化不会改变原有孩子关系，只会利用空链域。", "层序输入中 # 表示空节点。", {});
    return this.steps;
  }

  clear() {
    this.root = null;
    this.steps = [this.intro()];
    return this.steps;
  }

  inorder(node = this.root, result = []) {
    if (!node) return result;
    this.inorder(node.left, result);
    result.push(node);
    this.inorder(node.right, result);
    return result;
  }

  thread() {
    this.steps = [];
    if (!this.root) {
      this.add("线索化", "请先构造二叉树", "左侧输入层序序列后再执行中序线索化。", "没有树就没有可线索化的空链域。", {});
      return this.steps;
    }
    this.clearThreads();
    const order = this.inorder();
    this.add("中序", "先得到中序序列", `当前中序序列为：${order.map((node) => node.value).join(" → ")}。线索化必须先确定遍历次序。`, "中序：Left → Root → Right。", { active: order.map((node) => node.value) });
    order.forEach((node, index) => {
      const pred = order[index - 1] || null;
      const succ = order[index + 1] || null;
      if (!node.left && pred) {
        node.leftThread = pred;
        this.add("前驱线索", `${node.value} 的空左链指向前驱 ${pred.value}`, "该节点没有左孩子，因此左链域可保存中序前驱。图中橙色虚线表示线索。", "left == null：ltag=1，left 指向 predecessor。", { active: [node.value, pred.value] });
      }
      if (!node.right && succ) {
        node.rightThread = succ;
        this.add("后继线索", `${node.value} 的空右链指向后继 ${succ.value}`, "该节点没有右孩子，因此右链域可保存中序后继。遍历时可顺着这条线索直接跳转。", "right == null：rtag=1，right 指向 successor。", { active: [node.value, succ.value] });
      }
    });
    this.add("完成", "中序线索化完成", "真实孩子边和线索边已经区分：普通实线表示树结构，橙色虚线表示遍历关系。", "线索化后可减少中序遍历对栈/递归的依赖。", { good: order.map((node) => node.value) });
    return this.steps;
  }

  traverse() {
    this.steps = [];
    if (!this.root) {
      this.add("遍历", "请先构造二叉树", "无栈遍历需要先有树，并建议先执行线索化。", "first = leftmost(root)。", {});
      return this.steps;
    }
    if (!this.inorder().some((node) => node.leftThread || node.rightThread)) this.thread();
    const order = this.inorder();
    this.steps.push(demoStep("遍历", "从最左节点开始", "中序遍历先访问最左下节点；之后如果右链是线索，就直接走后继，否则进入右子树找最左。", "next：有右线索则走线索；有右子树则找其最左。", this.render({ active: [order[0].value] })));
    order.forEach((node, index) => {
      const next = order[index + 1];
      this.steps.push(demoStep("遍历", `访问 ${node.value}`, next ? `访问 ${node.value} 后，下一个中序节点是 ${next.value}。${node.rightThread ? "这里可直接沿右线索跳转。" : "如果存在真实右子树，就进入右子树再找最左。"}` : `访问 ${node.value} 后遍历结束。`, "线索化的价值：把“回到祖先”的动作显式保存在空链域中。", this.render({ active: [node.value], good: order.slice(0, index + 1).map((item) => item.value) })));
    });
    return this.steps;
  }

  add(tag, title, text, formula, opts = {}) {
    this.steps.push(demoStep(tag, title, text, formula, this.render(opts)));
  }

  render(opts = {}) {
    if (!this.root) return emptyVisual("线索树当前为空", "输入层序序列，例如 A,B,C,D,E,F,G。# 表示空节点。 ");
    const records = collectBinaryRecords(this.root);
    const width = Math.max(920, records.length * 92 + 140);
    const maxDepth = Math.max(...records.map((record) => record.depth));
    const height = Math.max(500, maxDepth * 104 + 210);
    const radius = 27;
    const positions = new Map();
    records.forEach((record, index) => {
      const gap = records.length === 1 ? 0 : (width - 150) / (records.length - 1);
      positions.set(record.node, { x: 75 + index * gap, y: 72 + record.depth * 104 });
    });
    const active = new Set((opts.active || []).map(String));
    const good = new Set((opts.good || []).map(String));
    const childEdges = records.map((record) => {
      if (!record.parent) return "";
      const from = positions.get(record.parent);
      const to = positions.get(record.node);
      return `<line class="edge" x1="${from.x}" y1="${from.y + radius}" x2="${to.x}" y2="${to.y - radius}"></line>`;
    }).join("");
    const threadEdges = records.map((record) => {
      const node = record.node;
      const from = positions.get(node);
      const parts = [];
      if (node.leftThread) {
        const to = positions.get(node.leftThread);
        parts.push(`<path class="thread-edge" marker-end="url(#arrow)" d="M ${from.x - radius} ${from.y + 8} Q ${(from.x + to.x) / 2} ${Math.max(from.y, to.y) + 86} ${to.x + radius} ${to.y + 8}"></path>`);
      }
      if (node.rightThread) {
        const to = positions.get(node.rightThread);
        parts.push(`<path class="thread-edge" marker-end="url(#arrow)" d="M ${from.x + radius} ${from.y + 8} Q ${(from.x + to.x) / 2} ${Math.max(from.y, to.y) + 86} ${to.x - radius} ${to.y + 8}"></path>`);
      }
      return parts.join("");
    }).join("");
    const nodes = records.map((record) => {
      const node = record.node;
      const pos = positions.get(node);
      const status = active.has(String(node.value)) ? "active" : good.has(String(node.value)) ? "good" : "normal";
      const meta = [node.leftThread ? `L→${node.leftThread.value}` : "", node.rightThread ? `R→${node.rightThread.value}` : ""].filter(Boolean).join(" ");
      return `<g><circle cx="${pos.x}" cy="${pos.y}" r="${radius}" fill="${nodeFill(status)}" stroke="${nodeStroke(status)}" stroke-width="3"></circle><text class="node-label" x="${pos.x}" y="${pos.y}">${escapeHtml(node.value)}</text>${meta ? `<text class="node-meta" x="${pos.x}" y="${pos.y + radius + 18}">${escapeHtml(meta)}</text>` : ""}</g>`;
    }).join("");
    return svg(childEdges + threadEdges + nodes, width, height);
  }
}

class SearchLab {
  constructor() { this.steps = []; this.lastSummary = "查找：等待输入"; }
  summary() { return this.lastSummary; }
  intro() { return demoStep("查找", "输入表和目标值", "选择顺序查找、折半查找或散列查找，观察每一步如何缩小候选集合。", "查找算法的前提条件比代码更重要。", emptyVisual("查找实验", "输入数组和目标值后开始。")); }
  run(values, target, method) {
    this.steps = [];
    if (method === "binary") this.binary(values, target);
    else if (method === "hash") this.hash(values, target);
    else this.sequential(values, target);
    this.lastSummary = `查找：${method}，目标=${target}`;
    return this.steps;
  }
  sequential(values, target) {
    values.forEach((value, index) => {
      const states = { [index]: value === target ? "good" : "active" };
      this.steps.push(demoStep("顺序查找", `检查 a[${index}] = ${value}`, value === target ? `找到目标 ${target}，查找成功。` : `${value} 不是目标，继续检查下一个元素。`, "顺序查找不要求有序，平均比较约 (n+1)/2 次。", arrayVisual(values, states)));
    });
    if (!values.includes(target)) this.steps.push(demoStep("顺序查找", "查找失败", "所有元素都检查过，仍未找到目标值。", "失败查找需要比较 n 次。", arrayVisual(values, {}, Object.fromEntries(values.map((_, index) => [index, "已查"])))));
  }
  binary(values, target) {
    const arr = [...values].sort((a, b) => a - b);
    this.steps.push(demoStep("折半查找", "先保证顺序表有序", "折半查找的前提是有序顺序表。演示会使用升序数组。", "mid = floor((low + high) / 2)。", arrayVisual(arr)));
    let low = 0;
    let high = arr.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const states = {};
      for (let i = low; i <= high; i += 1) states[i] = "path";
      states[mid] = arr[mid] === target ? "good" : "active";
      this.steps.push(demoStep("折半查找", `low=${low}, high=${high}, mid=${mid}`, arr[mid] === target ? `a[mid]=${arr[mid]}，找到目标。` : arr[mid] < target ? `a[mid]=${arr[mid]} 小于目标，排除左半部分。` : `a[mid]=${arr[mid]} 大于目标，排除右半部分。`, "每次比较后候选区间大约减半。", arrayVisual(arr, states, { [low]: "low", [mid]: "mid", [high]: "high" })));
      if (arr[mid] === target) return;
      if (arr[mid] < target) low = mid + 1; else high = mid - 1;
    }
    this.steps.push(demoStep("折半查找", "查找失败", "low 已经越过 high，候选区间为空。", "失败条件：low > high。", arrayVisual(arr)));
  }
  hash(values, target) {
    const size = nextPrime(Math.max(7, values.length * 2 + 1));
    const table = Array(size).fill("-");
    values.forEach((value) => {
      let index = Math.abs(value) % size;
      while (table[index] !== "-") index = (index + 1) % size;
      table[index] = value;
    });
    this.steps.push(demoStep("散列查找", "先用线性探测建表", `表长取 ${size}，散列函数 h(key)=key mod ${size}。冲突时向后线性探测。`, "散列表查找快，但必须处理冲突。", arrayVisual(table)));
    let index = Math.abs(target) % size;
    for (let probe = 0; probe < size; probe += 1) {
      const states = { [index]: table[index] === target ? "good" : "active" };
      this.steps.push(demoStep("散列查找", `探测位置 ${index}`, table[index] === target ? `table[${index}] 正好是 ${target}，查找成功。` : table[index] === "-" ? "遇到空槽，说明目标不存在。" : `发生冲突，table[${index}]=${table[index]}，继续向后探测。`, "线性探测：index = (index + 1) mod m。", arrayVisual(table, states)));
      if (table[index] === target || table[index] === "-") return;
      index = (index + 1) % size;
    }
  }
}

function nextPrime(value) {
  const isPrime = (num) => {
    if (num < 2) return false;
    for (let i = 2; i * i <= num; i += 1) if (num % i === 0) return false;
    return true;
  };
  let n = value;
  while (!isPrime(n)) n += 1;
  return n;
}

class SortLab {
  constructor() { this.steps = []; this.lastSummary = "排序：等待输入"; }
  summary() { return this.lastSummary; }
  intro() { return demoStep("排序", "输入序列并选择算法", "排序模块按教材分类覆盖插入类、交换类、选择类、归并类、分配类。每一步都标出本趟不变量和考点。", "看排序时要追问：前提、趟数、不变量、稳定性、最好/最坏复杂度。", this.overviewVisual()); }
  run(values, method) {
    this.steps = [];
    const runners = {
      overview: () => this.overview(values),
      insertion: () => this.insertion(values),
      binaryInsertion: () => this.binaryInsertion(values),
      shell: () => this.shell(values),
      bubble: () => this.bubble(values),
      quick: () => this.quick(values),
      selection: () => this.selection(values),
      heap: () => this.heap(values),
      merge: () => this.merge(values),
      radix: () => this.radix(values),
      external: () => this.external(values),
    };
    (runners[method] || runners.insertion)();
    this.lastSummary = `排序：${this.methodLabel(method)}，n=${values.length}`;
    return this.steps;
  }

  methodLabel(method) {
    return {
      overview: "考点总览",
      insertion: "直接插入排序",
      binaryInsertion: "折半插入排序",
      shell: "希尔排序",
      bubble: "冒泡排序",
      quick: "快速排序",
      selection: "简单选择排序",
      heap: "堆排序",
      merge: "二路归并排序",
      radix: "基数排序",
      external: "外部排序考点",
    }[method] || method;
  }

  overviewVisual() {
    return conceptVisual([
      { title: "插入类", text: "直接插入、折半插入、希尔排序。重点看有序区和插入位置。", meta: "直接/折半稳定；希尔不稳定。", kind: "good" },
      { title: "交换类", text: "冒泡、快速排序。重点看比较交换和分区。", meta: "冒泡稳定；快排不稳定。", kind: "path" },
      { title: "选择类", text: "简单选择、堆排序。每趟选择一个最值。", meta: "通常不稳定；堆排序 O(nlogn)。", kind: "active" },
      { title: "归并类", text: "二路归并排序。重点是分治和辅助空间。", meta: "稳定；空间 O(n)。", kind: "rotate" },
      { title: "分配类", text: "基数排序。按关键字各位分配和收集。", meta: "适合整数/定长关键字。", kind: "thread" },
      { title: "必背维度", text: "时间复杂度、空间复杂度、稳定性、适用存储结构、初始序列影响。", meta: "考试常用对比题。", kind: "bad" },
    ]);
  }

  overview(values) {
    this.steps.push(demoStep("排序总览", "教材排序考点地图", "常见教材通常把内部排序分成插入、交换、选择、归并、分配五类。选择左侧算法后可逐趟播放。", "不要只背平均复杂度，还要看稳定性、空间、初态影响。", this.overviewVisual()));
    this.steps.push(demoStep("排序总览", "复杂度与稳定性速记", "稳定：直接插入、折半插入、冒泡、归并、基数。通常不稳定：希尔、快速、简单选择、堆。", "快排平均最快但最坏 O(n^2)；堆排序最坏仍 O(nlogn)；归并稳定但需 O(n) 空间。", barVisual(values)));
  }

  insertion(values) {
    const arr = [...values];
    this.steps.push(demoStep("插入排序", "初始序列", "直接插入排序维护左侧有序区，每次把一个新元素插入到正确位置。", "不变量：a[0..i-1] 已有序。", barVisual(arr)));
    for (let i = 1; i < arr.length; i += 1) {
      const key = arr[i];
      let j = i - 1;
      this.steps.push(demoStep("插入排序", `取出 a[${i}] = ${key}`, "把当前位置看作待插入元素，向左寻找插入点。", "若 a[j] > key，则 a[j] 后移。", barVisual(arr, { [i]: "active" })));
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        this.steps.push(demoStep("插入排序", `${arr[j + 1]} 后移`, "左侧元素比 key 大，需要向右移动一个位置，为 key 腾出空间。", "稳定排序：只移动大于 key 的元素。", barVisual(arr, { [j]: "path", [j + 1]: "active" })));
        j -= 1;
      }
      arr[j + 1] = key;
      this.steps.push(demoStep("插入排序", `插入到位置 ${j + 1}`, "本趟结束后，左侧有序区扩大 1 个元素。", "a[0..i] 已有序。", barVisual(arr, Object.fromEntries(Array.from({ length: i + 1 }, (_, index) => [index, "good"])))));
    }
  }

  binaryInsertion(values) {
    const arr = [...values];
    this.steps.push(demoStep("折半插入", "初始序列", "折半插入排序仍然是插入排序，只是用二分查找确定插入位置，移动次数并不会减少。", "比较次数约 O(nlogn)，移动次数仍 O(n^2)，稳定。", barVisual(arr)));
    for (let i = 1; i < arr.length; i += 1) {
      const key = arr[i];
      let low = 0;
      let high = i - 1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const states = Object.fromEntries(Array.from({ length: i }, (_, index) => [index, index >= low && index <= high ? "path" : "good"]));
        states[mid] = "active";
        states[i] = "rotate";
        this.steps.push(demoStep("折半插入", `在有序区查找 ${key} 的位置`, key < arr[mid] ? `${key} 小于 a[${mid}]=${arr[mid]}，插入点在左半。` : `${key} 不小于 a[${mid}]=${arr[mid]}，插入点在右半。`, "折半只优化比较次数，不优化元素后移次数。", barVisual(arr, states)));
        if (key < arr[mid]) high = mid - 1; else low = mid + 1;
      }
      for (let j = i - 1; j >= low; j -= 1) arr[j + 1] = arr[j];
      arr[low] = key;
      this.steps.push(demoStep("折半插入", `插入到位置 ${low}`, "从插入点到 i-1 的元素整体后移，左侧有序区扩大。", "稳定性来自：相等元素插到已有相等元素之后。", barVisual(arr, Object.fromEntries(Array.from({ length: i + 1 }, (_, index) => [index, "good"])))));
    }
  }

  shell(values) {
    const arr = [...values];
    this.steps.push(demoStep("希尔排序", "初始序列", "希尔排序按增量分组做插入排序，让元素先大步移动，最后 gap=1 时基本有序。", "不稳定；复杂度与增量序列有关。", barVisual(arr)));
    for (let gap = Math.floor(arr.length / 2); gap >= 1; gap = Math.floor(gap / 2)) {
      this.steps.push(demoStep("希尔排序", `本轮增量 gap=${gap}`, `把相距 ${gap} 的元素分为一组，在每组内做插入排序。`, "gap 逐步缩小，最后一轮 gap=1。", barVisual(arr, Object.fromEntries(arr.map((_, index) => [index, index % gap === 0 ? "path" : ""])))));
      for (let i = gap; i < arr.length; i += 1) {
        const temp = arr[i];
        let j = i;
        while (j >= gap && arr[j - gap] > temp) {
          arr[j] = arr[j - gap];
          this.steps.push(demoStep("希尔排序", `${arr[j]} 按 gap 后移`, `a[${j - gap}] 大于待插入值 ${temp}，沿同一组后移。`, "希尔排序允许跨距离移动，所以通常不稳定。", barVisual(arr, { [j - gap]: "path", [j]: "active" })));
          j -= gap;
        }
        arr[j] = temp;
      }
    }
    this.steps.push(demoStep("希尔排序", "gap=1 后整体有序", "最后一轮就是直接插入排序，但此时序列已经基本有序。", "希尔排序适合中等规模内部排序。", barVisual(arr, Object.fromEntries(arr.map((_, index) => [index, "good"])))));
  }

  bubble(values) {
    const arr = [...values];
    this.steps.push(demoStep("冒泡排序", "初始序列", "冒泡排序每一趟把当前无序区最大值交换到末尾。若一趟没有交换，可提前结束。", "稳定；最好 O(n)，最坏 O(n^2)。", barVisual(arr)));
    for (let end = arr.length - 1; end > 0; end -= 1) {
      let swapped = false;
      for (let i = 0; i < end; i += 1) {
        const needSwap = arr[i] > arr[i + 1];
        this.steps.push(demoStep("冒泡排序", `比较 a[${i}] 和 a[${i + 1}]`, needSwap ? `${arr[i]} > ${arr[i + 1]}，需要交换。` : `${arr[i]} <= ${arr[i + 1]}，保持相对顺序。`, "只交换相邻逆序对，因此冒泡排序稳定。", barVisual(arr, { [i]: "active", [i + 1]: needSwap ? "bad" : "path" })));
        if (needSwap) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          swapped = true;
          this.steps.push(demoStep("冒泡排序", "交换相邻逆序对", "较大的元素继续向右冒泡。", "一趟结束后，无序区最大值到达末尾。", barVisual(arr, { [i]: "rotate", [i + 1]: "rotate" })));
        }
      }
      this.steps.push(demoStep("冒泡排序", `第 ${arr.length - end} 趟结束`, `位置 ${end} 已经确定为当前最大值。`, "有序区从右端向左扩展。", barVisual(arr, Object.fromEntries(Array.from({ length: arr.length - end }, (_, offset) => [end + offset, "good"])))));
      if (!swapped) {
        this.steps.push(demoStep("冒泡排序", "提前结束", "本趟没有发生交换，说明序列已经有序。", "冒泡排序的最好情况是 O(n)。", barVisual(arr, Object.fromEntries(arr.map((_, index) => [index, "good"])))));
        break;
      }
    }
  }

  quick(values) {
    const arr = [...values];
    this.steps.push(demoStep("快速排序", "初始序列", "快速排序的核心是分区：把小于枢轴的放左边，大于枢轴的放右边。", "分区后 pivot 的最终位置确定。", barVisual(arr)));
    const partition = (low, high) => {
      const pivot = arr[high];
      let i = low - 1;
      this.steps.push(demoStep("快速排序", `选择 pivot=${pivot}`, `对子区间 [${low}, ${high}] 分区。`, "扫描 j，维护 <= pivot 的区域。", barVisual(arr, { [high]: "rotate" })));
      for (let j = low; j < high; j += 1) {
        if (arr[j] <= pivot) {
          i += 1;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          this.steps.push(demoStep("快速排序", `${arr[i]} 进入左区`, "当前元素不大于 pivot，交换到左侧小元素区。", "i 左侧表示 <= pivot 的元素。", barVisual(arr, { [i]: "good", [j]: "active", [high]: "rotate" })));
        } else {
          this.steps.push(demoStep("快速排序", `${arr[j]} 留在右区`, "当前元素大于 pivot，暂时留在右侧大元素区。", "大于 pivot 的元素不交换。", barVisual(arr, { [j]: "active", [high]: "rotate" })));
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      this.steps.push(demoStep("快速排序", `pivot 放到 ${i + 1}`, "pivot 左边都不大于它，右边都不小于它，因此 pivot 位置最终确定。", "分区完成：pivotIndex = i + 1。", barVisual(arr, { [i + 1]: "good" })));
      return i + 1;
    };
    const quickSort = (low, high) => {
      if (low >= high) return;
      const pivotIndex = partition(low, high);
      quickSort(low, pivotIndex - 1);
      quickSort(pivotIndex + 1, high);
    };
    quickSort(0, arr.length - 1);
  }

  selection(values) {
    const arr = [...values];
    this.steps.push(demoStep("简单选择", "初始序列", "简单选择排序每一趟从无序区选出最小值，放到无序区开头。", "比较次数固定约 n(n-1)/2；通常不稳定。", barVisual(arr)));
    for (let i = 0; i < arr.length - 1; i += 1) {
      let min = i;
      for (let j = i + 1; j < arr.length; j += 1) {
        if (arr[j] < arr[min]) min = j;
        this.steps.push(demoStep("简单选择", `扫描无序区：当前最小 ${arr[min]}`, `比较 a[${j}]=${arr[j]} 与当前最小值。`, "每趟只交换一次，但比较次数不随初态变化。", barVisual(arr, { [i]: "path", [j]: "active", [min]: "good" })));
      }
      if (min !== i) [arr[i], arr[min]] = [arr[min], arr[i]];
      this.steps.push(demoStep("简单选择", `把最小值放到位置 ${i}`, "本趟确定一个最终位置。由于可能跨越相等元素交换，简单选择排序通常不稳定。", "有序区从左端向右扩展。", barVisual(arr, Object.fromEntries(Array.from({ length: i + 1 }, (_, index) => [index, "good"])))));
    }
  }

  heap(values) {
    const arr = [...values];
    const heapify = (n, i) => {
      let largest = i;
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      if (left < n && arr[left] > arr[largest]) largest = left;
      if (right < n && arr[right] > arr[largest]) largest = right;
      this.steps.push(demoStep("堆排序", `调整以 ${i} 为根的子树`, "比较父节点和左右孩子，最大值必须上浮到子树根。", "大根堆：parent >= children。", barVisual(arr, { [i]: "active", [left]: left < n ? "path" : "", [right]: right < n ? "path" : "" })));
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        this.steps.push(demoStep("堆排序", `交换 ${i} 与 ${largest}`, "较大的孩子上浮，继续向下调整被换下去的元素。", "heapify 可能沿一条路径继续。", barVisual(arr, { [i]: "rotate", [largest]: "rotate" })));
        heapify(n, largest);
      }
    };
    this.steps.push(demoStep("堆排序", "初始序列", "先从最后一个非叶子节点开始向前建大根堆。", "最后一个非叶子：floor(n/2)-1。", barVisual(arr)));
    for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i -= 1) heapify(arr.length, i);
    for (let end = arr.length - 1; end > 0; end -= 1) {
      [arr[0], arr[end]] = [arr[end], arr[0]];
      this.steps.push(demoStep("堆排序", `最大值放到末尾 ${end}`, "堆顶最大值与当前无序区末尾交换，末尾元素进入最终有序区。", "每趟确定一个最大值。", barVisual(arr, { [end]: "good", 0: "rotate" })));
      heapify(end, 0);
    }
  }

  merge(values) {
    const arr = [...values];
    this.steps.push(demoStep("归并排序", "初始序列", "二路归并排序先递归分解，再把两个有序子表合并。核心考点是稳定性和 O(n) 辅助空间。", "时间 O(nlogn)，空间 O(n)，稳定。", barVisual(arr)));
    const mergeRange = (left, mid, right) => {
      const leftPart = arr.slice(left, mid + 1);
      const rightPart = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;
      this.steps.push(demoStep("归并排序", `合并 [${left},${mid}] 与 [${mid + 1},${right}]`, "两个子区间已经各自有序，依次取较小值写回原数组。", "相等时先取左表元素，因此归并排序稳定。", barVisual(arr, Object.fromEntries(Array.from({ length: right - left + 1 }, (_, offset) => [left + offset, "path"])))));
      while (i < leftPart.length && j < rightPart.length) {
        arr[k] = leftPart[i] <= rightPart[j] ? leftPart[i++] : rightPart[j++];
        this.steps.push(demoStep("归并排序", `写入位置 ${k}`, "从两个有序表表头取较小者写回。", "归并需要辅助数组保存子表。", barVisual(arr, { [k]: "active" })));
        k += 1;
      }
      while (i < leftPart.length) arr[k++] = leftPart[i++];
      while (j < rightPart.length) arr[k++] = rightPart[j++];
      this.steps.push(demoStep("归并排序", `区间 [${left},${right}] 已有序`, "本次合并结束，形成更长的有序区间。", "归并排序每层总合并代价 O(n)。", barVisual(arr, Object.fromEntries(Array.from({ length: right - left + 1 }, (_, offset) => [left + offset, "good"])))));
    };
    const sort = (left, right) => {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      sort(left, mid);
      sort(mid + 1, right);
      mergeRange(left, mid, right);
    };
    sort(0, arr.length - 1);
  }

  radix(values) {
    const arr = [...values];
    if (arr.some((value) => value < 0)) {
      this.steps.push(demoStep("基数排序", "输入不适合基数排序演示", "本演示采用十进制 LSD 基数排序，只接受非负整数。", "基数排序适合定长整数或可拆分关键字。", barVisual(arr)));
      return;
    }
    const max = Math.max(...arr, 0);
    this.steps.push(demoStep("基数排序", "初始序列", "最低位优先 LSD 基数排序按个位、十位、百位依次分配到 0..9 号桶，再按桶序收集。", "时间 O(d(n+r))，空间 O(n+r)，稳定。", barVisual(arr)));
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      const buckets = Array.from({ length: 10 }, () => []);
      arr.forEach((value) => buckets[Math.floor(value / exp) % 10].push(value));
      const cards = buckets.map((bucket, index) => ({ title: `桶 ${index}`, text: bucket.length ? bucket.join(", ") : "空", meta: `按 ${exp === 1 ? "个位" : exp === 10 ? "十位" : `${exp} 位`} 分配`, kind: bucket.length ? "path" : "" }));
      this.steps.push(demoStep("基数排序", `按 ${exp === 1 ? "个位" : exp === 10 ? "十位" : `${exp} 位`} 分配`, "保持原有相对次序放入对应桶，这是基数排序稳定的关键。", "桶号 = floor(key / exp) mod 10。", conceptVisual(cards)));
      let cursor = 0;
      buckets.forEach((bucket) => {
        bucket.forEach((value) => { arr[cursor++] = value; });
      });
      this.steps.push(demoStep("基数排序", "按桶序收集", "从 0 号桶到 9 号桶依次收集，完成一位关键字的排序。", "LSD 必须保证每趟分配/收集稳定。", barVisual(arr, Object.fromEntries(arr.map((_, index) => [index, "good"])))));
    }
  }

  external(values) {
    this.steps.push(demoStep("外部排序", "为什么需要外部排序", "当待排序文件大于内存时，不能一次性装入内存，只能先生成若干初始归并段，再做多路归并。", "外部排序考 I/O 次数、归并趟数、初始归并段数量。", conceptVisual([
      { title: "初始归并段", text: "把能装入内存的一段记录内部排序后写回磁盘。", meta: `示例可视作 ${values.length} 条记录。`, kind: "active" },
      { title: "多路归并", text: "每趟把 k 个有序段合成 1 个更长有序段。", meta: "k 越大，归并趟数越少。", kind: "rotate" },
      { title: "I/O 主导", text: "外部排序时间主要花在读写外存，而不是 CPU 比较。", meta: "考研常问。", kind: "bad" },
    ])));
    this.steps.push(demoStep("外部排序", "败者树优化 k 路归并", "k 路归并时，每次需要从 k 个段当前记录中选最小值。败者树把比较历史保存下来，使每取出一个记录只需 O(log k) 次比较。", "败者树：叶子是各归并段当前记录，内部节点保存比较失败者，根附近得到胜者。", conceptVisual([
      { title: "普通选择", text: "每次从 k 个候选中线性找最小。", meta: "O(k)。", kind: "path" },
      { title: "败者树", text: "只沿胜者路径更新比较结果。", meta: "O(log k)。", kind: "good" },
      { title: "适用场景", text: "多路平衡归并，减少 CPU 比较成本。", meta: "不减少磁盘读写总量。", kind: "thread" },
    ])));
    this.steps.push(demoStep("外部排序", "归并趟数公式", "若初始归并段个数为 r，每趟做 k 路归并，则归并趟数约为 ceil(log_k r)。置换选择排序可以生成更长初始归并段，从源头减少 r。", "趟数 s = ceil(log_k r)；总读写量常按 2 * 文件页数 * (s + 初始生成) 估算。", conceptVisual([
      { title: "增加 k", text: "提高归并路数，减少归并趟数。", meta: "受缓冲区数量限制。", kind: "active" },
      { title: "减少 r", text: "用置换选择生成更长初始归并段。", meta: "平均段长约 2M。", kind: "good" },
      { title: "最终目标", text: "减少外存读写趟数。", meta: "外部排序核心。", kind: "rotate" },
    ])));
  }
}

const labs = {
  avl: new AvlLab(),
  rb: new RedBlackLab(),
  btree: new BTreeLab(),
  threaded: new ThreadedTreeLab(),
  search: new SearchLab(),
  sort: new SortLab(),
};

const MODULES = [
  {
    id: "avl-tree",
    category: "树结构查找",
    title: "AVL 平衡二叉树",
    short: "人工插入/删除，解释 BF 与 LL/LR/RR/RL",
    intro: "当前树不写死。你可以随时插入或删除任意关键字，系统会逐步解释访问路径、回溯更新、失衡判定和旋转原因。",
    lab: labs.avl,
    controls: renderAvlControls,
    notes: ["BF = height(left) - height(right)，AVL 要求每个节点 |BF| <= 1。", "插入通常修复第一个失衡祖先；删除要继续向根回溯。", "LL/RR 是单旋，LR/RL 是先拉直再单旋。"],
    cases: [
      { title: "插入 LL", desc: "30,20,10 触发右旋", run: () => labs.avl.sequence("插入 LL", [{ type: "insert", value: 30 }, { type: "insert", value: 20 }, { type: "insert", value: 10 }]) },
      { title: "插入 RR", desc: "10,20,30 触发左旋", run: () => labs.avl.sequence("插入 RR", [{ type: "insert", value: 10 }, { type: "insert", value: 20 }, { type: "insert", value: 30 }]) },
      { title: "插入 LR", desc: "30,10,20 先左旋再右旋", run: () => labs.avl.sequence("插入 LR", [{ type: "insert", value: 30 }, { type: "insert", value: 10 }, { type: "insert", value: 20 }]) },
      { title: "插入 RL", desc: "10,30,20 先右旋再左旋", run: () => labs.avl.sequence("插入 RL", [{ type: "insert", value: 10 }, { type: "insert", value: 30 }, { type: "insert", value: 20 }]) },
      { title: "删除叶子", desc: "删除 10，只回溯不旋转", run: () => labs.avl.sequence("删除叶子", [40,20,60,10,30,50,70].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 10 })) },
      { title: "删除单子树", desc: "删除只有一个孩子的 30", run: () => labs.avl.sequence("删除单子树", [40,20,60,10,30,50,70,25].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 30 })) },
      { title: "删除双子树", desc: "删除 20，用后继替换", run: () => labs.avl.sequence("删除双子树", [40,20,60,10,30,50,70,25,35].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 20 })) },
      { title: "删除触发 LL", desc: "30,20,40,10 后删 40", run: () => labs.avl.sequence("删除触发 LL", [30,20,40,10].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 40 })) },
      { title: "删除触发 RR", desc: "20,10,30,40 后删 10", run: () => labs.avl.sequence("删除触发 RR", [20,10,30,40].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 10 })) },
      { title: "删除触发 LR", desc: "30,10,40,20 后删 40", run: () => labs.avl.sequence("删除触发 LR", [30,10,40,20].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 40 })) },
      { title: "删除触发 RL", desc: "10,5,30,20 后删 5", run: () => labs.avl.sequence("删除触发 RL", [10,5,30,20].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 5 })) },
    ],
  },
  {
    id: "threaded-tree",
    category: "树结构查找",
    title: "线索二叉树",
    short: "层序建树，中序线索化，无栈遍历",
    intro: "输入层序序列构造普通二叉树，再把空孩子链解释为中序前驱/后继线索，虚线和实线会分开显示。",
    lab: labs.threaded,
    controls: renderThreadControls,
    notes: ["线索利用空链域保存遍历关系，不是新孩子边。", "中序线索化前必须先确定中序序列。", "无栈遍历依赖 leftmost 与后继线索。"],
    cases: [
      { title: "满二叉树线索化", desc: "A,B,C,D,E,F,G", run: () => { labs.threaded.build(["A","B","C","D","E","F","G"]); return labs.threaded.thread(); } },
      { title: "含空节点线索化", desc: "A,B,C,#,D,E,#", run: () => { labs.threaded.build(["A","B","C","#","D","E","#"]); return labs.threaded.thread(); } },
      { title: "无栈中序遍历", desc: "展示按线索找后继", run: () => { labs.threaded.build(["A","B","C","D","E","F","G"]); labs.threaded.thread(); return labs.threaded.traverse(); } },
    ],
  },
  {
    id: "red-black-tree",
    category: "树结构查找",
    title: "红黑树",
    short: "性质、黑高、重染色、四类旋转",
    intro: "红黑树模块支持当前树上持续插入。每次插入先按 BST 放入红节点，再围绕父亲、叔叔、祖父修复，并突出五条性质与黑高考点。",
    lab: labs.rb,
    controls: renderRbControls,
    notes: ["红黑树用黑高约束近似平衡，不要求像 AVL 那样 |BF| <= 1。", "插入新节点默认红色：父黑结束，父红才需要修复。", "父红叔红：重染色并把问题上移；父红叔黑：LL/RR 单旋，LR/RL 双旋。", "删除考点核心是删黑节点后的双黑修复：看兄弟颜色和兄弟孩子颜色。"],
    cases: [
      { title: "红黑树考点总览", desc: "五条性质、黑高、删除提示", run: () => labs.rb.overview() },
      { title: "叔叔为红", desc: "10,5,15,1 触发重染色", run: () => labs.rb.sequence("叔叔为红：重染色", [10,5,15,1]) },
      { title: "重染色上溯", desc: "多层 4-节点分裂感", run: () => labs.rb.sequence("重染色上溯", [20,10,30,5,15,25,35,1]) },
      { title: "LL 单旋", desc: "30,20,10 祖父右旋", run: () => labs.rb.sequence("LL：祖父右旋", [30,20,10]) },
      { title: "RR 单旋", desc: "10,20,30 祖父左旋", run: () => labs.rb.sequence("RR：祖父左旋", [10,20,30]) },
      { title: "LR 双旋", desc: "30,10,20 先左后右", run: () => labs.rb.sequence("LR：先父左旋再祖父右旋", [30,10,20]) },
      { title: "RL 双旋", desc: "10,30,20 先右后左", run: () => labs.rb.sequence("RL：先父右旋再祖父左旋", [10,30,20]) },
    ],
  },
  {
    id: "b-tree",
    category: "多路查找树",
    title: "B 树 / B+ 树",
    short: "插入/删除、分裂、借位、合并、叶链",
    intro: "选择 B 树或 B+ 树后可手动插入、删除。演示用“最多 3 个关键字”简化节点容量，重点看分裂、借位、合并、根收缩和 B+ 叶链范围查询。",
    lab: labs.btree,
    controls: renderBTreeControls,
    notes: ["B 树分裂时中间关键字上升到父节点；删除内部关键字常用前驱/后继替换。", "B 树删除下降前要保证孩子关键字数够：能借位先借位，不能借再合并。", "B+ 树内部节点只做索引，记录都在叶子层；删除后要刷新分隔关键字。", "B+ 树叶子链让范围查询从起点叶开始顺序扫描。"],
    cases: [
      { title: "B/B+ 树考点总览", desc: "m 阶约束、区别、口诀", run: () => labs.btree.overview() },
      { title: "B 树根分裂", desc: "10,20,5,6 触发根分裂", run: () => labs.btree.sequence("B 树根分裂", "btree", [10,20,5,6]) },
      { title: "B 树连续分裂", desc: "多层下降与子节点分裂", run: () => labs.btree.sequence("B 树连续分裂", "btree", [10,20,5,6,12,30,7,17,3,4,2]) },
      { title: "B 树删叶节点", desc: "删除叶子且不下溢", run: () => labs.btree.sequenceOps("B 树删除叶节点", "btree", [10,20,5,6,12,30,7,17].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 30 })) },
      { title: "B 树删内部节点", desc: "前驱/后继替换", run: () => labs.btree.sequenceOps("B 树删除内部节点", "btree", [10,20,5,6,12,30,7,17].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 10 })) },
      { title: "B 树借位", desc: "删除前从兄弟借关键字", run: () => labs.btree.sequenceOps("B 树删除借位", "btree", [10,20,5,6,12,30,7,17,3,4].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 6 })) },
      { title: "B 树合并 / 根收缩", desc: "连续删除触发合并", run: () => labs.btree.sequenceOps("B 树合并与根收缩", "btree", [10,20,5,6,12,30,7,17].map((value) => ({ type: "insert", value })).concat([{ type: "delete", value: 6 }, { type: "delete", value: 7 }, { type: "delete", value: 5 }])) },
      { title: "B+ 树叶节点链", desc: "分裂后形成叶链", run: () => labs.btree.sequence("B+ 树叶节点链", "bplus", [8,15,2,20,5,11,25,30]) },
      { title: "B+ 树叶删借位", desc: "删除后向兄弟借位", run: () => labs.btree.sequenceOps("B+ 树叶删借位", "bplus", [8,15,2,20,5,11,25,30,18].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 2 })) },
      { title: "B+ 树叶删合并", desc: "兄弟不能借则合并", run: () => labs.btree.sequenceOps("B+ 树叶删合并", "bplus", [8,15,2,20,5,11,25,30].map((value) => ({ type: "insert", value })).concat([{ type: "delete", value: 2 }, { type: "delete", value: 5 }])) },
      { title: "B+ 树范围查询", desc: "查 [10, 24] 沿叶链扫", run: () => { labs.btree.mode = "bplus"; labs.btree.root = new BNode(true); labs.btree.leaves = []; [8,15,2,20,5,11,25,30,18,22].forEach((value) => labs.btree.insertBPlus(value)); return labs.btree.range(10, 24); } },
    ],
  },
  {
    id: "searching",
    category: "查找大类",
    title: "查找算法总览",
    short: "顺序、折半、散列三类手动演示",
    intro: "输入表和目标值，选择查找算法，逐步观察候选集合如何变化。",
    lab: labs.search,
    controls: renderSearchControls,
    notes: ["顺序查找不要求有序，但失败要检查全部元素。", "折半查找必须基于有序顺序表。", "散列表快，但冲突处理决定失败路径。"],
    cases: [
      { title: "顺序查找成功", desc: "找 23", run: () => labs.search.run([18,7,23,11,42], 23, "sequential") },
      { title: "折半查找失败", desc: "找 19", run: () => labs.search.run([3,8,12,17,25,31,46], 19, "binary") },
      { title: "散列冲突", desc: "线性探测", run: () => labs.search.run([18,29,40,51,8,19], 51, "hash") },
    ],
  },
  {
    id: "sorting",
    category: "排序大类",
    title: "排序算法总览",
    short: "九类教材排序算法，逐趟看考点",
    intro: "输入一组数字并选择算法，覆盖插入类、交换类、选择类、归并类、分配类常见考点，观察每一趟形成的不变量。",
    lab: labs.sort,
    controls: renderSortControls,
    notes: ["插入类：直接插入、折半插入、希尔；折半只减少比较，不减少移动。", "交换类：冒泡稳定，快速平均快但最坏 O(n^2) 且不稳定。", "选择类：简单选择比较次数固定，堆排序最坏仍 O(nlogn)。", "归并稳定但需 O(n) 辅助空间；基数排序按位稳定分配收集。", "外部排序重点是初始归并段、多路归并、败者树和 I/O 趟数。"],
    cases: [
      { title: "排序考点总览", desc: "分类、稳定性、复杂度", run: () => labs.sort.run([9,4,6,2,8], "overview") },
      { title: "直接插入排序", desc: "稳定，左侧有序区", run: () => labs.sort.run([9,4,6,2,8], "insertion") },
      { title: "折半插入排序", desc: "比较少，移动不少", run: () => labs.sort.run([9,4,6,2,8], "binaryInsertion") },
      { title: "希尔排序", desc: "gap 分组，不稳定", run: () => labs.sort.run([49,38,65,97,76,13,27,49], "shell") },
      { title: "冒泡排序", desc: "相邻交换，可提前结束", run: () => labs.sort.run([5,1,4,2,8], "bubble") },
      { title: "快速排序分区", desc: "pivot 一趟定位", run: () => labs.sort.run([12,5,18,7,2,16], "quick") },
      { title: "简单选择排序", desc: "每趟选最小值", run: () => labs.sort.run([64,25,12,22,11], "selection") },
      { title: "堆排序", desc: "建大根堆，选择最大", run: () => labs.sort.run([4,10,3,5,1,8], "heap") },
      { title: "二路归并排序", desc: "稳定，O(n) 辅助空间", run: () => labs.sort.run([38,27,43,3,9,82,10], "merge") },
      { title: "基数排序", desc: "个位/十位分配收集", run: () => labs.sort.run([170,45,75,90,802,24,2,66], "radix") },
      { title: "外部排序考点", desc: "多路归并、败者树、趟数", run: () => labs.sort.run([12,5,18,7,2,16], "external") },
    ],
  },
];

function renderAvlControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工插入 / 删除</h3>
      <p>输入一个整数，会在当前 AVL 树上继续操作，不会重置初始树。</p>
      <div class="input-row"><input id="avlValue" type="number" placeholder="例如 30"><button id="avlInsert" class="primary-btn">插入</button><button id="avlDelete" class="danger-btn">删除</button></div>
      <div class="button-row"><button id="avlClear" class="ghost-btn">清空当前 AVL</button></div>
    </section>
    <section class="block">
      <h3>批量操作</h3>
      <p>用 + 表示插入，用 - 表示删除；例如：+40,+20,+60,-20。</p>
      <input id="avlBatch" class="wide-input" value="+40,+20,+60,+10,+30,-20">
      <div class="button-row"><button id="avlRunBatch" class="mini-btn">按当前树继续执行</button></div>
    </section>`;
  document.querySelector("#avlInsert").addEventListener("click", () => runSingleNumber("#avlValue", (value) => labs.avl.insert(value)));
  document.querySelector("#avlDelete").addEventListener("click", () => runSingleNumber("#avlValue", (value) => labs.avl.remove(value)));
  document.querySelector("#avlClear").addEventListener("click", () => useLabSteps(labs.avl.clear(), false));
  document.querySelector("#avlRunBatch").addEventListener("click", () => {
    try {
      const ops = String(document.querySelector("#avlBatch").value).split(/[\s,，、;；]+/).filter(Boolean).map((item) => {
        const sign = item[0];
        const value = Number(item.slice(1));
        if ((sign !== "+" && sign !== "-") || !Number.isInteger(value)) throw new Error("批量格式错误，请使用 +30 或 -20。 ");
        return { type: sign === "+" ? "insert" : "delete", value };
      });
      labs.avl.steps = [];
      ops.forEach((op) => op.type === "insert" ? labs.avl.insertInternal(op.value) : labs.avl.removeInternal(op.value));
      labs.avl.add("完成", "批量操作完成", "批量命令在当前 AVL 树上连续执行，最终仍保持中序有序和平衡。", "每一步仍遵守 |BF| <= 1。", { good: labs.avl.values() });
      useLabSteps(labs.avl.steps);
    } catch (error) { showToast(error.message); }
  });
}

function renderThreadControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工构造二叉树</h3>
      <p>按层序输入，# 表示空节点。示例：A,B,C,D,E,F,G。</p>
      <input id="threadInput" class="wide-input" value="A,B,C,D,E,F,G">
      <div class="button-row"><button id="threadBuild" class="primary-btn">构造二叉树</button><button id="threadMake" class="mini-btn">中序线索化</button><button id="threadWalk" class="mini-btn">无栈遍历</button></div>
      <div class="button-row"><button id="threadClear" class="ghost-btn">清空</button></div>
    </section>`;
  document.querySelector("#threadBuild").addEventListener("click", () => {
    try { useLabSteps(labs.threaded.build(parseTokenList(document.querySelector("#threadInput").value)), false); } catch (error) { showToast(error.message); }
  });
  document.querySelector("#threadMake").addEventListener("click", () => useLabSteps(labs.threaded.thread()));
  document.querySelector("#threadWalk").addEventListener("click", () => useLabSteps(labs.threaded.traverse()));
  document.querySelector("#threadClear").addEventListener("click", () => useLabSteps(labs.threaded.clear(), false));
}

function renderRbControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工插入红黑树</h3>
      <p>红黑树删除修复较长，本页重点把插入时的重染色、单旋、双旋讲清楚。</p>
      <div class="input-row"><input id="rbValue" type="number" placeholder="例如 20"><button id="rbInsert" class="primary-btn">插入</button></div>
      <div class="button-row"><button id="rbClear" class="ghost-btn">清空红黑树</button></div>
    </section>`;
  document.querySelector("#rbInsert").addEventListener("click", () => runSingleNumber("#rbValue", (value) => labs.rb.insert(value)));
  document.querySelector("#rbClear").addEventListener("click", () => useLabSteps(labs.rb.clear(), false));
}

function renderBTreeControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工插入 / 删除多路树</h3>
      <p>最多 3 个关键字是教学简化值，目的是让分裂、借位、合并更快出现。</p>
      <div class="select-row"><select id="btreeMode"><option value="btree">B 树</option><option value="bplus">B+ 树</option></select></div>
      <div class="input-row"><input id="btreeValue" type="number" placeholder="例如 17"><button id="btreeInsert" class="primary-btn">插入</button><button id="btreeDelete" class="danger-btn">删除</button></div>
      <div class="button-row"><button id="btreeClear" class="ghost-btn">清空</button></div>
    </section>
    <section class="block">
      <h3>B+ 范围查询</h3>
      <p>范围查询会自动切换到 B+ 树，沿叶子链从左到右扫描。</p>
      <div class="input-row"><input id="bplusStart" type="number" value="10"><input id="bplusEnd" type="number" value="24"><button id="bplusRange" class="mini-btn">查询范围</button></div>
    </section>`;
  document.querySelector("#btreeMode").value = labs.btree.mode;
  document.querySelector("#btreeMode").addEventListener("change", (event) => useLabSteps(labs.btree.setMode(event.target.value), false));
  document.querySelector("#btreeInsert").addEventListener("click", () => runSingleNumber("#btreeValue", (value) => labs.btree.insert(value)));
  document.querySelector("#btreeDelete").addEventListener("click", () => runSingleNumber("#btreeValue", (value) => labs.btree.delete(value)));
  document.querySelector("#btreeClear").addEventListener("click", () => useLabSteps(labs.btree.clear(), false));
  document.querySelector("#bplusRange").addEventListener("click", () => {
    try {
      const start = Number(document.querySelector("#bplusStart").value);
      const end = Number(document.querySelector("#bplusEnd").value);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start > end) throw new Error("请输入合法范围，例如 10 到 24。 ");
      document.querySelector("#btreeMode").value = "bplus";
      useLabSteps(labs.btree.range(start, end));
    } catch (error) { showToast(error.message); }
  });
}

function renderSearchControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工查找</h3>
      <p>折半查找会自动用升序数组演示，因为它的前提就是有序顺序表。</p>
      <input id="searchArray" class="wide-input" value="18,7,23,11,42,35">
      <div class="input-row"><input id="searchTarget" type="number" value="23"><select id="searchMethod"><option value="sequential">顺序查找</option><option value="binary">折半查找</option><option value="hash">散列查找</option></select></div>
      <div class="button-row"><button id="searchRun" class="primary-btn">开始查找</button></div>
    </section>`;
  document.querySelector("#searchRun").addEventListener("click", () => {
    try {
      const values = parseNumberList(document.querySelector("#searchArray").value);
      const target = Number(document.querySelector("#searchTarget").value);
      if (!Number.isInteger(target)) throw new Error("目标值必须是整数。 ");
      useLabSteps(labs.search.run(values, target, document.querySelector("#searchMethod").value));
    } catch (error) { showToast(error.message); }
  });
}

function renderSortControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工排序</h3>
      <p>建议输入 5 到 10 个非负整数。除基数排序外，多数算法也能演示一般正整数序列。</p>
      <input id="sortArray" class="wide-input" value="9,4,6,2,8">
      <div class="select-row"><select id="sortMethod">
        <option value="overview">考点总览</option>
        <option value="insertion">直接插入排序</option>
        <option value="binaryInsertion">折半插入排序</option>
        <option value="shell">希尔排序</option>
        <option value="bubble">冒泡排序</option>
        <option value="quick">快速排序</option>
        <option value="selection">简单选择排序</option>
        <option value="heap">堆排序</option>
        <option value="merge">二路归并排序</option>
        <option value="radix">基数排序</option>
        <option value="external">外部排序考点</option>
      </select></div>
      <div class="button-row"><button id="sortRun" class="primary-btn">开始排序</button></div>
    </section>`;
  document.querySelector("#sortRun").addEventListener("click", () => {
    try {
      const values = parseNumberList(document.querySelector("#sortArray").value, 14);
      if (values.some((value) => value < 0)) throw new Error("排序演示建议使用非负整数，基数排序必须为非负整数。 ");
      useLabSteps(labs.sort.run(values, document.querySelector("#sortMethod").value));
    } catch (error) { showToast(error.message); }
  });
}

function runSingleNumber(selector, action) {
  try {
    const value = Number(document.querySelector(selector).value);
    if (!Number.isInteger(value)) throw new Error("请输入一个整数。 ");
    useLabSteps(action(value));
  } catch (error) {
    showToast(error.message);
  }
}

function renderTabs() {
  els.moduleTabs.innerHTML = MODULES.map((module) => `<button class="tab-btn ${module.id === app.moduleId ? "active" : ""}" data-module="${module.id}"><strong>${escapeHtml(module.title)}</strong><span>${escapeHtml(module.short)}</span></button>`).join("");
  els.moduleTabs.querySelectorAll(".tab-btn").forEach((button) => {
    button.addEventListener("click", () => selectModule(button.dataset.module));
  });
}

function renderCases(module) {
  els.caseList.innerHTML = module.cases.map((item, index) => `<button class="case-card" data-case="${index}"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.desc)}</span></button>`).join("");
  els.caseList.querySelectorAll(".case-card").forEach((button) => {
    button.addEventListener("click", () => useLabSteps(module.cases[Number(button.dataset.case)].run()));
  });
}

function selectModule(moduleId) {
  stopPlayback();
  app.moduleId = moduleId;
  const module = getActiveModule();
  renderTabs();
  els.moduleCategory.textContent = module.category;
  els.moduleTitle.textContent = module.title;
  els.moduleIntro.textContent = module.intro;
  els.moduleNotes.innerHTML = module.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
  module.controls();
  renderCases(module);
  setSteps([module.lab.intro()], { play: false });
}

els.prevBtn.addEventListener("click", prevStep);
els.nextBtn.addEventListener("click", () => {
  stopPlayback();
  nextStep();
});
els.playBtn.addEventListener("click", () => app.timer ? stopPlayback() : startPlayback());
els.speed.addEventListener("input", () => {
  if (app.timer) startPlayback();
});

selectModule(app.moduleId);
