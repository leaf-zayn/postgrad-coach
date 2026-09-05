const CO_ARITHMETIC_WIDTH = 4;

const CO_ARITHMETIC = {
  min: 0,
  width: CO_ARITHMETIC_WIDTH,
  max: (2 ** CO_ARITHMETIC_WIDTH) - 1,
  productWidth: CO_ARITHMETIC_WIDTH * 2,
};

const EXTERNAL_REPLACEMENT_CAPACITY = 3;
const EXTERNAL_MERGE_WAY = 4;
const EXTERNAL_MODES = Object.freeze({
  replacement: "replacement",
  optimal: "optimal",
  loser: "loser",
});

const CO_SIMPLE_OPERATIONS = {
  add: { symbol: "+", label: "补码加法", shortLabel: "加法", inputA: "被加数 A", inputB: "加数 B", defaults: [3, 2], signed: true, action: "生成加法算式" },
  sub: { symbol: "−", label: "补码减法", shortLabel: "减法", inputA: "被减数 A", inputB: "减数 B", defaults: [3, 5], signed: true, action: "生成减法算式" },
  mul: { symbol: "×", label: "二进制乘法", shortLabel: "乘法", inputA: "被乘数", inputB: "乘数", defaults: [5, 3], signed: false, action: "生成乘法算式" },
};

const CONFIG = {
  speedDelay: { 1: 1400, 2: 1050, 3: 760, 4: 500, 5: 320 },
  speedLabels: { 1: "0.6×", 2: "0.8×", 3: "1×", 4: "1.5×", 5: "2×" },
  toastMs: 2400,
  maxInputItems: 36,
  coFractionDigits: 12,
  coBuildMobileMaxWidth: 720,
  sortExternalExample: [17, 5, 26, 9, 1, 20, 12, 3, 18, 7, 12, 22],
  bTreeMaxKeys: 3,
  bTreeMinKeys: 1,
  bPlusMinKeys: 2,
  hashDefaultSize: 11,
  hashRandomOffsets: [3, 7, 1, 9, 4, 6, 2, 8, 5, 10],
  hashFocusSelector: ".hash-cell.active, .hash-cell.good, .hash-cell.bad, .hash-cell.path",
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
  labBrand: document.querySelector("#labBrand"),
  labBrandCode: document.querySelector("#labBrandCode"),
  labBrandText: document.querySelector("#labBrandText"),
  labProtocolLink: document.querySelector("#labProtocolLink"),
  labHeroKicker: document.querySelector("#labHeroKicker"),
  labHeroTitle: document.querySelector("#labHeroTitle"),
  labHeroCopy: document.querySelector("#labHeroCopy"),
  knowledgeTitle: document.querySelector("#knowledgeTitle"),
  knowledgeText: document.querySelector("#knowledgeText"),
  knowledgeList: document.querySelector("#knowledgeList"),
  legendGrid: document.querySelector("#legendGrid"),
  moduleTabs: document.querySelector("#moduleTabs"),
  moduleCategory: document.querySelector("#moduleCategory"),
  moduleTitle: document.querySelector("#moduleTitle"),
  moduleIntro: document.querySelector("#moduleIntro"),
  controlArea: document.querySelector("#controlArea"),
  quickBlock: document.querySelector("#quickBlock"),
  caseList: document.querySelector("#caseList"),
  stageTitle: document.querySelector("#stageTitle"),
  stageBrief: document.querySelector("#stageBrief"),
  stageInvariant: document.querySelector("#stageInvariant"),
  stepCounter: document.querySelector("#stepCounter"),
  stateSummary: document.querySelector("#stateSummary"),
  visualStage: document.querySelector("#visualStage"),
  prevBtn: document.querySelector("#prevBtn"),
  playBtn: document.querySelector("#playBtn"),
  nextBtn: document.querySelector("#nextBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  speed: document.querySelector("#speed"),
  speedValue: document.querySelector("#speedValue"),
  stepDots: document.querySelector("#stepDots"),
  stepTag: document.querySelector("#stepTag"),
  stepTitle: document.querySelector("#stepTitle"),
  stepText: document.querySelector("#stepText"),
  formula: document.querySelector("#formula"),
  moduleNotes: document.querySelector("#moduleNotes"),
  toast: document.querySelector("#toast"),
};

const COURSE_META = {
  ds: {
    code: "数据",
    brand: "数据结构实验工作台",
    protocolHref: "data-structure.html",
    protocolLabel: "返回目录",
    course: "数据结构",
  },
  co: {
    code: "组成",
    brand: "组成原理实验工作台",
    protocolHref: "computer-organization.html",
    protocolLabel: "返回目录",
    course: "组成原理",
  },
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

function bNodeWidth(keys) {
  return Math.max(86, Math.max(keys.length, 1) * 48 + 24);
}

function bNodeSvg(x, y, keys, status = "normal") {
  const safeKeys = keys.map((key) => escapeHtml(key));
  const width = bNodeWidth(keys);
  const left = x - width / 2;
  const dividers = safeKeys.slice(1).map((_, index) => {
    const lineX = left + 12 + (index + 1) * 48;
    return `<line x1="${lineX}" y1="${y - 22}" x2="${lineX}" y2="${y + 22}" stroke="rgba(24,77,67,0.18)"></line>`;
  }).join("");
  const texts = safeKeys.length
    ? safeKeys.map((key, index) => `<text class="bnode-text" x="${x - (safeKeys.length - 1) * 24 + index * 48}" y="${y}">${key}</text>`).join("")
    : `<text class="bnode-text bnode-empty" x="${x}" y="${y}">新根</text>`;
  return `<g><rect x="${left}" y="${y - 23}" width="${width}" height="46" rx="14" fill="${nodeFill(status)}" stroke="${nodeStroke(status)}" stroke-width="3"></rect>${dividers}${texts}</g>`;
}

function bTreePortKey(nodeId, index) {
  return `${nodeId}:${index}`;
}

function bTreeChildInterval(keys, index) {
  if (!keys.length) return "唯一孩子";
  if (index === 0) return `< ${keys[0]}`;
  if (index === keys.length) return `> ${keys[keys.length - 1]}`;
  return `${keys[index - 1]} < x < ${keys[index]}`;
}

function bPlusChildInterval(keys, index) {
  if (!keys.length) return "唯一叶子";
  if (index === 0) return `x <= ${keys[0]}`;
  return `${keys[index - 1]} < x <= ${keys[index]}`;
}

function bPlusLeafBoundary(rootKeys, index) {
  if (!rootKeys.length) return "边界: 全部记录";
  if (index === 0) return `边界: x <= ${rootKeys[0]}`;
  return `边界: ${rootKeys[index - 1]} < x <= ${rootKeys[index]}`;
}

function bPlusLeafBoundarySvg(point, rootKeys, index) {
  const label = escapeHtml(bPlusLeafBoundary(rootKeys, index));
  return `<g class="bplus-boundary"><rect x="${point.x - 67}" y="${point.y + 34}" width="134" height="28" rx="10"></rect><text x="${point.x}" y="${point.y + 49}">${label}</text></g>`;
}

function bTreePortX(centerX, keys, index) {
  const width = bNodeWidth(keys);
  const left = centerX - width / 2;
  return left + ((index + 0.5) * width) / (keys.length + 1);
}

function bTreePortsSvg(node, point, activePortSet, intervalOf = bTreeChildInterval) {
  if (!node.children.length) return "";
  return Array.from({ length: node.keys.length + 1 }, (_, index) => {
    const x = bTreePortX(point.x, node.keys, index);
    const y = point.y + 27;
    const active = activePortSet.has(bTreePortKey(node.id, index));
    const interval = escapeHtml(intervalOf(node.keys, index));
    return `<g class="btree-port ${active ? "active" : ""}"><line x1="${x}" y1="${point.y + 20}" x2="${x}" y2="${y + 8}"></line><circle cx="${x}" cy="${y + 8}" r="4.5"></circle><text class="btree-port-label" x="${x}" y="${y + 24}">P${index}</text><text class="btree-port-range" x="${x}" y="${y + 39}">${interval}</text></g>`;
  }).join("");
}

function bTreeSplitGuideSvg(splitPlan, allNodes, positions) {
  if (!splitPlan) return "";
  const node = allNodes.find((item) => item.id === splitPlan.nodeId);
  if (!node) return "";
  const point = positions.get(node);
  const median = escapeHtml(splitPlan.median);
  const leftKeys = escapeHtml(`[${splitPlan.leftKeys.join(", ")}]`);
  const rightKeys = escapeHtml(`[${splitPlan.rightKeys.join(", ")}]`);
  const leftLabel = escapeHtml(splitPlan.leftLabel || "左留");
  const middleLabel = escapeHtml(splitPlan.middleLabel || "中位上升");
  const rightLabel = escapeHtml(splitPlan.rightLabel || "右分");
  const y = point.y + (splitPlan.offsetY ?? 70);
  return `
    <g class="split-guide">
      <rect x="${point.x - 154}" y="${y - 21}" width="96" height="42" rx="12"></rect>
      <text x="${point.x - 106}" y="${y - 4}">${leftLabel}</text>
      <text x="${point.x - 106}" y="${y + 12}">${leftKeys}</text>
      <rect class="median" x="${point.x - 45}" y="${y - 26}" width="90" height="52" rx="13"></rect>
      <text x="${point.x}" y="${y - 6}">${middleLabel}</text>
      <text x="${point.x}" y="${y + 12}">${median}</text>
      <path d="M ${point.x} ${y - 34} L ${point.x} ${point.y + 28}" marker-end="url(#arrow)"></path>
      <rect x="${point.x + 58}" y="${y - 21}" width="96" height="42" rx="12"></rect>
      <text x="${point.x + 106}" y="${y - 4}">${rightLabel}</text>
      <text x="${point.x + 106}" y="${y + 12}">${rightKeys}</text>
    </g>`;
}

function drawBTree(root, highlights = {}) {
  if (!root || (!root.keys.length && !root.children.length)) return emptyVisual("B 树为空", "输入关键字后，观察一个节点如何容纳多个关键字。 ");
  const levels = [];
  const edges = [];
  function walk(node, depth, parent = null, childIndex = -1) {
    levels[depth] ||= [];
    levels[depth].push(node);
    if (parent) edges.push({ from: parent, to: node, childIndex });
    node.children.forEach((child, index) => walk(child, depth + 1, node, index));
  }
  walk(root, 0);
  const width = Math.max(920, Math.max(...levels.map((level) => level.length)) * 180 + 160);
  const height = Math.max(500, levels.length * 136 + 120);
  const pos = new Map();
  levels.forEach((level, depth) => {
    level.forEach((node, index) => {
      const gap = width / (level.length + 1);
      pos.set(node, { x: gap * (index + 1), y: 76 + depth * 136 });
    });
  });
  const activePortSet = new Set((highlights.ports || []).map((port) => (typeof port === "string" ? port : bTreePortKey(port.node, port.index))));
  const edgeSvg = edges.map((edge) => {
    const from = pos.get(edge.from);
    const to = pos.get(edge.to);
    const startX = bTreePortX(from.x, edge.from.keys, edge.childIndex);
    const active = activePortSet.has(bTreePortKey(edge.from.id, edge.childIndex));
    return `<line class="edge btree-edge ${active ? "active" : ""}" x1="${startX}" y1="${from.y + 38}" x2="${to.x}" y2="${to.y - 24}"></line>`;
  }).join("");
  const highlightIds = new Set((highlights.nodes || []).map(String));
  const badIds = new Set((highlights.badNodes || []).map(String));
  const goodIds = new Set((highlights.goodNodes || []).map(String));
  const activeIds = new Set((highlights.activeNodes || []).map(String));
  const allNodes = levels.flat();
  const nodeSvg = allNodes.map((node) => {
    const point = pos.get(node);
    const status = badIds.has(node.id) ? "bad" : activeIds.has(node.id) ? "active" : goodIds.has(node.id) ? "good" : highlightIds.has(node.id) ? "rotate" : "normal";
    return bNodeSvg(point.x, point.y, node.keys, status);
  }).join("");
  const portSvg = allNodes.map((node) => bTreePortsSvg(node, pos.get(node), activePortSet)).join("");
  const splitGuide = bTreeSplitGuideSvg(highlights.splitPlan, allNodes, pos);
  return svg(edgeSvg + nodeSvg + portSvg + splitGuide, width, height);
}

const BPLUS_ROOT_ID = "bplus-root";

function bPlusMaxKey(node) {
  return node.keys[node.keys.length - 1];
}

function buildBPlusIndexRoot(leaves) {
  if (leaves.length <= 1) return null;
  let level = leaves;
  let depth = 0;
  while (level.length > 1) {
    const next = [];
    for (let index = 0; index < level.length; index += CONFIG.bTreeMaxKeys) {
      const children = level.slice(index, index + CONFIG.bTreeMaxKeys);
      next.push({
        id: `bplus-i-${depth}-${index}-${children.map((child) => child.id).join("-")}`,
        keys: children.map((child) => bPlusMaxKey(child)),
        children,
        leaf: false,
      });
    }
    level = next;
    depth += 1;
  }
  level[0].id = BPLUS_ROOT_ID;
  return level[0];
}

function collectBPlusLevels(root) {
  const levels = [];
  function walk(node, depth) {
    levels[depth] ||= [];
    levels[depth].push(node);
    if (!node.children) return;
    node.children.forEach((child) => walk(child, depth + 1));
  }
  walk(root, 0);
  return levels;
}

function bPlusPortX(centerX, keys, index) {
  return centerX - ((keys.length - 1) * 24) + index * 48;
}

function bPlusPortsSvg(node, point, activePortSet) {
  if (!node.children?.length) return "";
  return node.keys.map((_, index) => {
    const x = bPlusPortX(point.x, node.keys, index);
    const y = point.y + 27;
    const active = activePortSet.has(bTreePortKey(node.id, index));
    const interval = escapeHtml(bPlusChildInterval(node.keys, index));
    return `<g class="btree-port ${active ? "active" : ""}"><line x1="${x}" y1="${point.y + 20}" x2="${x}" y2="${y + 8}"></line><circle cx="${x}" cy="${y + 8}" r="4.5"></circle><text class="btree-port-label" x="${x}" y="${y + 24}">P${index}</text><text class="btree-port-range" x="${x}" y="${y + 39}">${interval}</text></g>`;
  }).join("");
}

function bPlusContainsLeaf(node, leaf) {
  if (node === leaf) return true;
  return Boolean(node.children?.some((child) => bPlusContainsLeaf(child, leaf)));
}

function addBPlusPathPorts(node, leaf, activePortSet) {
  if (!node.children?.length) return false;
  const index = node.children.findIndex((child) => bPlusContainsLeaf(child, leaf));
  if (index === -1) return false;
  activePortSet.add(bTreePortKey(node.id, index));
  addBPlusPathPorts(node.children[index], leaf, activePortSet);
  return true;
}

function drawBPlus(leaves, highlights = {}) {
  if (typeof highlights === "number") highlights = { leafIndex: highlights };
  const activeLeafIndex = highlights.leafIndex ?? -1;
  if (!leaves.length) return emptyVisual("B+ 树为空", "插入关键字后，所有记录都会保存在叶子层。 ");
  const width = Math.max(920, leaves.length * 180 + 160);
  if (leaves.length === 1) {
    const height = 430;
    const positions = new Map([[leaves[0], { x: width / 2, y: 190 }]]);
    const oneLeaf = bNodeSvg(width / 2, 190, leaves[0].keys, activeLeafIndex === 0 ? "rotate" : "active");
    const boundary = bPlusLeafBoundarySvg({ x: width / 2, y: 190 }, [], 0);
    const splitGuide = bTreeSplitGuideSvg(highlights.splitPlan, leaves, positions);
    const caption = `<text x="30" y="330" fill="#184d43" font-size="16" font-weight="900">B+ 树只有一个叶节点时，根节点本身就是叶节点；继续插入到满后才会分裂出索引层。</text>`;
    return svg(oneLeaf + boundary + splitGuide + caption, width, height);
  }
  const root = buildBPlusIndexRoot(leaves);
  const levels = collectBPlusLevels(root);
  const height = Math.max(500, levels.length * 136 + 130);
  const positions = new Map();
  levels.forEach((level, depth) => {
    level.forEach((node, index) => {
      const gap = width / (level.length + 1);
      positions.set(node, { x: gap * (index + 1), y: 76 + depth * 136 });
    });
  });
  const activePortSet = new Set((highlights.ports || []).map((port) => (typeof port === "string" ? port : bTreePortKey(port.node, port.index))));
  if (activeLeafIndex >= 0 && leaves[activeLeafIndex]) addBPlusPathPorts(root, leaves[activeLeafIndex], activePortSet);
  const edges = levels.flatMap((level) => level.filter((node) => node.children?.length).flatMap((node) => {
    const from = positions.get(node);
    return node.children.map((child, index) => {
      const to = positions.get(child);
      const active = activePortSet.has(bTreePortKey(node.id, index));
      return `<line class="edge btree-edge ${active ? "active" : ""}" x1="${bPlusPortX(from.x, node.keys, index)}" y1="${from.y + 38}" x2="${to.x}" y2="${to.y - 24}"></line>`;
    });
  })).join("");
  const indexNodes = levels.slice(0, -1).flat().map((node) => {
    const point = positions.get(node);
    return bNodeSvg(point.x, point.y, node.keys, node.id === BPLUS_ROOT_ID ? "active" : "normal");
  }).join("");
  const ports = levels.slice(0, -1).flat().map((node) => bPlusPortsSvg(node, positions.get(node), activePortSet)).join("");
  const leafMaxKeys = leaves.map((leaf) => bPlusMaxKey(leaf));
  const leafSvg = leaves.map((leaf, index) => {
    const point = positions.get(leaf);
    return bNodeSvg(point.x, point.y, leaf.keys, index === activeLeafIndex ? "rotate" : "normal");
  }).join("");
  const boundarySvg = leaves.map((leaf, index) => bPlusLeafBoundarySvg(positions.get(leaf), leafMaxKeys, index)).join("");
  const chain = leaves.slice(0, -1).map((leaf, index) => {
    const point = positions.get(leaf);
    const next = positions.get(leaves[index + 1]);
    return `<path class="leaf-chain" marker-end="url(#arrow)" d="M ${point.x + 58} ${point.y + 36} C ${point.x + 90} ${point.y + 68}, ${next.x - 90} ${next.y + 68}, ${next.x - 58} ${next.y + 36}"></path>`;
  }).join("");
  const splitGuide = bTreeSplitGuideSvg(highlights.splitPlan, leaves, positions);
  const rootPoint = positions.get(root);
  const rootNote = `<text class="bplus-index-note" x="${rootPoint.x}" y="${rootPoint.y - 42}">内部节点关键字 = 对应孩子子树最大值；每个关键字正下方连一个孩子</text>`;
  const caption = `<text x="30" y="${height - 34}" fill="#184d43" font-size="16" font-weight="900">B+ 树叶子层保存真实记录并按顺序相连；内部节点只保存边界索引。</text>`;
  return svg(rootNote + edges + chain + indexNodes + leafSvg + boundarySvg + ports + splitGuide + caption, width, height);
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

function sortCellTrack(values, stateOf = () => "", labelOf = (index) => `a[${index}]`) {
  return `<div class="sort-cell-track">${values.map((value, index) => {
    const state = stateOf(index, value) || "";
    return `<div class="sort-cell ${state}"><span>${escapeHtml(labelOf(index, value))}</span><strong>${escapeHtml(value)}</strong></div>`;
  }).join("")}</div>`;
}

function insertionVisual(values, { sortedEnd = 0, key = null, keyIndex = -1, insertIndex = -1, shiftIndex = -1 } = {}) {
  const cells = sortCellTrack(values, (index) => {
    if (index === insertIndex) return "insert-target";
    if (index === shiftIndex) return "moving";
    if (index === keyIndex) return "key-source";
    if (index <= sortedEnd) return "settled";
    return "pending";
  });
  return `<div class="sort-workbench insertion-workbench">
    <header><strong>左侧有序区</strong><span>严格大于 key 的元素向右移动</span></header>
    <div class="sort-zone-labels"><span style="--zone-end:${Math.max(sortedEnd + 1, 1)}">a[0..${Math.max(sortedEnd, 0)}] 已有序</span><em>待处理区</em></div>
    ${cells}
    <div class="sort-register ${key === null ? "is-empty" : ""}"><span>KEY 寄存器</span><strong>${key === null ? "—" : escapeHtml(key)}</strong><em>${insertIndex >= 0 ? `目标位置 a[${insertIndex}]` : "等待取出待插入元素"}</em></div>
  </div>`;
}

function binaryInsertionVisual(values, { sortedEnd = 0, key = null, keyIndex = -1, low = -1, high = -1, mid = -1, insertAt = -1 } = {}) {
  const cells = sortCellTrack(values, (index) => {
    if (index === insertAt) return "insert-target";
    if (index === mid) return "probe";
    if (index === keyIndex) return "key-source";
    if (index <= sortedEnd && index >= low && index <= high) return "search-range";
    if (index <= sortedEnd) return "settled";
    return "pending";
  });
  const rangeText = low >= 0 && high >= low ? `[${low}, ${high}]` : "定位完成";
  return `<div class="sort-workbench binary-workbench">
    <header><strong>折半定位 + 整体后移</strong><span>搜索范围 ${rangeText}</span></header>
    ${cells}
    <div class="binary-pointers"><span>low <b>${low >= 0 ? low : "—"}</b></span><span>mid <b>${mid >= 0 ? mid : "—"}</b></span><span>high <b>${high >= 0 ? high : "—"}</b></span><span>key <b>${key === null ? "—" : escapeHtml(key)}</b></span></div>
  </div>`;
}

function shellVisual(values, { gap = 0, activeIndex = -1, sourceIndex = -1, done = false } = {}) {
  const cells = sortCellTrack(values, (index) => {
    if (done) return "settled";
    if (index === activeIndex) return "moving";
    if (index === sourceIndex) return "key-source";
    return gap > 0 ? `gap-group gap-group-${index % Math.min(gap, 4)}` : "pending";
  });
  const groups = gap > 0 ? Array.from({ length: gap }, (_, group) => `<span>G${group}: ${values.map((_, index) => index).filter((index) => index % gap === group).join(" → ")}</span>`).join("") : "";
  return `<div class="sort-workbench shell-workbench">
    <header><strong>增量分组</strong><span>${done ? "gap=1 完成" : `当前 gap = ${gap || "—"}`}</span></header>
    ${cells}
    <div class="shell-groups">${groups || "相同颜色和连线表示同一增量组"}</div>
  </div>`;
}

function bubbleVisual(values, { end = values.length - 1, left = -1, right = -1, swapCount = 0, done = false } = {}) {
  const cells = sortCellTrack(values, (index) => {
    if (done || index > end) return "settled";
    if (index === left || index === right) return "probe";
    return "pending";
  });
  return `<div class="sort-workbench bubble-workbench">
    <header><strong>相邻比较通道</strong><span>本趟交换 ${swapCount} 次</span></header>
    ${cells}
    <div class="bubble-boundary"><span style="--boundary:${Math.max(end + 1, 0)}">无序区 a[0..${Math.max(end, 0)}]</span><em>右侧为最终有序区</em></div>
  </div>`;
}

function selectionVisual(values, { sortedEnd = -1, scan = -1, min = -1, target = -1, done = false } = {}) {
  const cells = sortCellTrack(values, (index) => {
    if (done || index <= sortedEnd) return "settled";
    if (index === min) return "candidate";
    if (index === scan) return "probe";
    if (index === target) return "insert-target";
    return "pending";
  });
  return `<div class="sort-workbench selection-workbench">
    <header><strong>最小值选择器</strong><span>每趟只确定一个最终位置</span></header>
    ${cells}
    <div class="selection-readout"><span>待放位置 <b>${target >= 0 ? `a[${target}]` : "—"}</b></span><span>当前最小 <b>${min >= 0 ? `${values[min]} @ a[${min}]` : "—"}</b></span><span>扫描指针 <b>${scan >= 0 ? `a[${scan}]` : "—"}</b></span></div>
  </div>`;
}

function mergeVisual(values, { left = -1, mid = -1, right = -1, leftPart = [], rightPart = [], leftPointer = 0, rightPointer = 0, output = [], writeIndex = -1, phase = "overview", depth = 0 } = {}) {
  const main = sortCellTrack(values, (index) => {
    if (index === writeIndex) return "moving";
    if (left >= 0 && index >= left && index <= right) return index <= mid ? "merge-left" : "merge-right";
    return "pending";
  });
  const buffer = (items, pointer, kind) => items.length
    ? items.map((value, index) => `<span class="merge-buffer-cell ${index < pointer ? "consumed" : index === pointer ? "head" : ""} ${kind}">${escapeHtml(value)}</span>`).join("")
    : `<em>等待分解</em>`;
  return `<div class="sort-workbench merge-workbench">
    <header><strong>${phase === "split" ? "递归分解" : phase === "done" ? "区间归并完成" : "双指针归并"}</strong><span>递归深度 ${depth}</span></header>
    ${main}
    <div class="merge-lanes">
      <section><span>左缓冲区</span><div>${buffer(leftPart, leftPointer, "left")}</div></section>
      <section><span>右缓冲区</span><div>${buffer(rightPart, rightPointer, "right")}</div></section>
      <section class="merge-output"><span>辅助数组 / 写回序列</span><div>${output.length ? output.map((value) => `<b>${escapeHtml(value)}</b>`).join("") : "<em>等待较小表头</em>"}</div></section>
    </div>
  </div>`;
}

function heapVisual(values, heapSize = values.length, states = {}) {
  const levels = Math.max(1, Math.floor(Math.log2(Math.max(values.length, 1))) + 1);
  const height = Math.max(280, levels * 96 + 42);
  const positions = values.map((_, index) => {
    const level = Math.floor(Math.log2(index + 1));
    const first = (2 ** level) - 1;
    const offset = index - first;
    const count = 2 ** level;
    return { x: ((offset + 1) / (count + 1)) * 100, y: 38 + level * 92 };
  });
  const edges = values.map((_, index) => {
    const left = index * 2 + 1;
    const right = index * 2 + 2;
    return [left, right].filter((child) => child < values.length).map((child) => {
      const from = positions[index];
      const to = positions[child];
      const edgeClass = child >= heapSize ? "heap-edge sorted" : "heap-edge";
      return `<line class="${edgeClass}" x1="${from.x}%" y1="${from.y + 26}" x2="${to.x}%" y2="${to.y - 26}"></line>`;
    }).join("");
  }).join("");
  const nodes = values.map((value, index) => {
    const point = positions[index];
    const role = index >= heapSize ? "sorted" : index >= Math.floor(heapSize / 2) ? "leaf" : "parent";
    const state = states[index] || "";
    return `<div class="heap-node ${role} ${state}" style="left:${point.x}%; top:${point.y}px"><strong>${escapeHtml(value)}</strong><small>i=${index}</small></div>`;
  }).join("");
  const cells = values.map((value, index) => {
    const state = states[index] || "";
    const role = index >= heapSize ? "sorted" : "heap";
    const childText = index < heapSize ? `L=${index * 2 + 1 < heapSize ? index * 2 + 1 : "-"} R=${index * 2 + 2 < heapSize ? index * 2 + 2 : "-"}` : "已排序";
    return `<div class="heap-array-cell ${role} ${state}"><span>a[${index}]</span><strong>${escapeHtml(value)}</strong><em>${childText}</em></div>`;
  }).join("");
  return `<div class="heap-visual"><div class="heap-tree" style="height:${height}px"><svg class="heap-edges" viewBox="0 0 100 ${height}" preserveAspectRatio="none">${edges}</svg>${nodes}</div><div class="heap-array">${cells}</div></div>`;
}

function quickVisual(values, low, high, pivotIndex, i = -1, j = -1, fixed = {}) {
  const cells = values.map((value, index) => {
    const inRange = index >= low && index <= high;
    const zone = fixed[index] ? "fixed" : !inRange ? "outside" : index === pivotIndex ? "pivot-marker" : index <= i ? "left-zone" : index === j ? "scan" : "right-zone";
    const pointers = [index === pivotIndex ? "pivot" : "", index === i ? "i" : "", index === j ? "j" : ""].filter(Boolean).join(" / ");
    return `<div class="quick-cell ${zone}"><span>a[${index}]</span><strong>${escapeHtml(value)}</strong><em>${pointers || (inRange ? "分区中" : "区间外")}</em></div>`;
  }).join("");
  const band = `<div class="partition-band"><strong>当前分区 [${low}, ${high}]</strong><span>pivot = a[${pivotIndex}] = ${escapeHtml(values[pivotIndex])}</span><span>左侧 <= pivot，右侧 >= pivot</span></div>`;
  return `<div class="quick-visual">${band}<div class="quick-array">${cells}</div></div>`;
}

function radixDigitLabel(exp) {
  if (exp === 1) return "个位";
  if (exp === 10) return "十位";
  if (exp === 100) return "百位";
  if (exp === 1000) return "千位";
  return `${exp} 位`;
}

function radixVisual(values, buckets, exp, activeBucket = -1, phase = "distribute", sourceIndex = -1, collected = []) {
  const source = values.map((value, index) => `<div class="radix-source-cell ${index === sourceIndex ? "active" : ""}"><span>a[${index}]</span><strong>${escapeHtml(value)}</strong><em>${radixDigitLabel(exp)}</em></div>`).join("");
  const bucketHtml = buckets.map((bucket, index) => {
    const nodes = bucket.length ? bucket.map((value) => `<span class="radix-node">${escapeHtml(value)}</span>`).join("") : `<span class="radix-empty">空</span>`;
    return `<div class="radix-bucket ${index === activeBucket ? "active" : ""}"><strong>桶 ${index}</strong><div class="radix-bucket-body">${nodes}</div></div>`;
  }).join("");
  const output = collected.length ? collected.map((value) => `<span>${escapeHtml(value)}</span>`).join("") : `<em>等待按 0 → 9 收集</em>`;
  return `<div class="radix-visual"><div class="radix-rule"><strong>${radixDigitLabel(exp)}</strong><span>桶号 = floor(key / ${exp}) mod 10</span><span>${phase === "collect" ? "按桶序稳定收集" : "保持原顺序分配入桶"}</span></div><div class="radix-source">${source}</div><div class="radix-buckets">${bucketHtml}</div><div class="radix-output"><strong>本轮收集结果</strong><div>${output}</div></div></div>`;
}

function externalCreateRecord(value, sourceIndex) {
  return { id: `F${sourceIndex + 1}`, value, sourceIndex };
}

function externalCloneRecord(record) {
  return record ? { ...record } : null;
}

function externalMakeRun(id, records) {
  const stableRecords = records.map((record) => ({
    id: record.id,
    value: record.value,
    sourceIndex: record.sourceIndex,
  }));
  return {
    id,
    label: id,
    records: stableRecords,
    values: stableRecords.map((record) => record.value),
    weight: stableRecords.length,
    order: Number(id.replace(/\D/g, "")) || 0,
    originOrder: stableRecords.length ? Math.min(...stableRecords.map((record) => record.sourceIndex)) : Number.MAX_SAFE_INTEGER,
  };
}

function externalCloneRun(run) {
  return {
    ...run,
    records: run.records.map(externalCloneRecord),
    values: [...run.values],
  };
}

function externalReplacementSnapshot(state, detail) {
  return {
    ...detail,
    input: state.input.map(externalCloneRecord),
    readIndex: state.readIndex,
    memory: state.memory.map(externalCloneRecord),
    currentRun: state.currentRun.map(externalCloneRecord),
    completedRuns: state.completedRuns.map(externalCloneRun),
    runNumber: state.runNumber,
    lastOutput: state.lastOutput,
  };
}

function externalReplacementSelection(values, capacity = EXTERNAL_REPLACEMENT_CAPACITY) {
  // 记录保留原文件位置，确保跨归并段遇到相等关键字时仍可稳定输出。
  const state = {
    input: values.map(externalCreateRecord),
    readIndex: 0,
    memory: Array(capacity).fill(null),
    currentRun: [],
    completedRuns: [],
    runNumber: 1,
    lastOutput: null,
  };
  const events = [];
  const addEvent = (detail) => events.push(externalReplacementSnapshot(state, detail));

  while (state.readIndex < state.input.length && state.readIndex < capacity) {
    const slot = state.readIndex;
    state.memory[slot] = {
      ...state.input[state.readIndex],
      slot,
      frozen: false,
    };
    state.readIndex += 1;
  }
  addEvent({
    phase: "load",
    title: "置换选择：装入工作区",
    text: `先顺序读入 ${Math.min(capacity, values.length)} 条记录。工作区只有 M=${capacity} 个槽，但生成的初始归并段可以比 M 更长。`,
    formula: "只在“本段可用”的记录中选择最小值",
  });

  while (state.memory.some(Boolean)) {
    const candidates = state.memory
      .filter((record) => record && !record.frozen)
      .sort((left, right) => left.value - right.value || left.sourceIndex - right.sourceIndex || left.slot - right.slot);

    if (!candidates.length) {
      const closedRun = externalMakeRun(`R${state.runNumber}`, state.currentRun);
      addEvent({
        phase: "close",
        title: `置换选择：封口 ${closedRun.label}`,
        text: `工作区仍有记录，但它们都因过小被冻结，不能继续接在 ${closedRun.label} 后面，因此当前段封口。`,
        formula: `无可用记录 → ${closedRun.label} 完成，长度 = ${closedRun.weight}`,
        closedRunId: closedRun.id,
      });

      state.completedRuns.push(closedRun);
      state.currentRun = [];
      state.lastOutput = null;
      state.runNumber += 1;
      state.memory = state.memory.map((record) => record ? { ...record, frozen: false } : null);
      addEvent({
        phase: "thaw",
        title: `置换选择：解冻并开始 R${state.runNumber}`,
        text: "上一段已经结束，所有冻结记录重新获得参赛资格，继续生成下一个初始归并段。",
        formula: `新段开始：lastOut = 空，冻结标记全部清除`,
      });
      continue;
    }

    const selected = candidates[0];
    state.memory[selected.slot] = null;
    state.currentRun.push({
      id: selected.id,
      value: selected.value,
      sourceIndex: selected.sourceIndex,
    });
    state.lastOutput = selected.value;
    addEvent({
      phase: "output",
      title: `置换选择：输出 ${selected.value} 到 R${state.runNumber}`,
      text: `未冻结记录中，${selected.value} 最小。它从槽 ${selected.slot + 1} 输出，成为当前段的新段尾。`,
      formula: `min(本段可用记录) = ${selected.value}，lastOut = ${selected.value}`,
      selected: externalCloneRecord(selected),
      selectedSlot: selected.slot,
    });

    if (state.readIndex < state.input.length) {
      const sourceRecord = state.input[state.readIndex];
      // 补入值过小会破坏当前段的非递减顺序，只冻结到下一段，不丢弃记录。
      const incoming = {
        ...sourceRecord,
        slot: selected.slot,
        frozen: sourceRecord.value < state.lastOutput,
      };
      state.readIndex += 1;
      state.memory[selected.slot] = incoming;
      const decision = incoming.frozen ? "frozen" : "active";
      addEvent({
        phase: "refill",
        title: `置换选择：补入 ${incoming.value}`,
        text: incoming.frozen
          ? `新记录 ${incoming.value} < 段尾 ${state.lastOutput}，若现在输出会破坏有序性，所以冻结到下一段。`
          : `新记录 ${incoming.value} ≥ 段尾 ${state.lastOutput}，仍可接在当前段后面，继续参加本段选择。`,
        formula: incoming.frozen
          ? `${incoming.value} < ${state.lastOutput} → 冻结到 R${state.runNumber + 1}`
          : `${incoming.value} ≥ ${state.lastOutput} → 留在 R${state.runNumber}`,
        selected: externalCloneRecord(selected),
        selectedSlot: selected.slot,
        incoming: externalCloneRecord(incoming),
        decision,
      });
    } else {
      addEvent({
        phase: "drain",
        title: "置换选择：输入文件已读完",
        text: `槽 ${selected.slot + 1} 不再补入记录；继续从工作区输出剩余的未冻结记录。`,
        formula: "输入耗尽 → 空槽不再参赛",
        selected: externalCloneRecord(selected),
        selectedSlot: selected.slot,
        decision: "empty",
      });
    }
  }

  if (state.currentRun.length) {
    state.completedRuns.push(externalMakeRun(`R${state.runNumber}`, state.currentRun));
    state.currentRun = [];
  }
  const fixedRunCount = Math.ceil(values.length / capacity);
  addEvent({
    phase: "done",
    title: "置换选择完成",
    text: `共生成 ${state.completedRuns.length} 个初始归并段：${state.completedRuns.map((run) => `${run.label}[${run.weight}]`).join("、")}。`,
    formula: `置换选择 r=${state.completedRuns.length}；固定每 ${capacity} 条分段则 r=${fixedRunCount}`,
  });

  return {
    input: state.input.map(externalCloneRecord),
    runs: state.completedRuns.map(externalCloneRun),
    events,
    capacity,
    fixedRunCount,
  };
}

function replacementSelectionVisual(state) {
  const currentInputIndex = state.phase === "refill" ? state.incoming?.sourceIndex : null;
  const inputHtml = state.input.map((record, index) => {
    const classes = [
      "replacement-input-cell",
      index < state.readIndex ? "is-read" : "",
      index === currentInputIndex ? "is-current" : "",
      index === state.readIndex ? "is-next" : "",
    ].filter(Boolean).join(" ");
    const status = index === currentInputIndex ? "刚读入" : index < state.readIndex ? "已读取" : index === state.readIndex ? "下一条" : "未读取";
    return `<span class="${classes}"><small>F${index + 1}</small><strong>${escapeHtml(record.value)}</strong><em>${status}</em></span>`;
  }).join("");

  const slotHtml = state.memory.map((record, slot) => {
    const isOutputGhost = state.phase === "output" && state.selectedSlot === slot;
    const displayRecord = record || (isOutputGhost ? state.selected : null);
    const isRefill = state.phase === "refill" && state.selectedSlot === slot;
    const classes = [
      "replacement-slot",
      isOutputGhost ? "is-candidate" : "",
      record?.frozen ? "is-frozen" : "",
      isRefill ? "is-refill" : "",
      !displayRecord ? "is-empty" : "",
    ].filter(Boolean).join(" ");
    const stateText = isOutputGhost
      ? "刚输出到当前段"
      : !record
        ? "空槽，不参赛"
        : record.frozen
          ? `冻结到 R${state.runNumber + 1}`
          : isRefill
            ? "补入后仍可参赛"
            : "本段可用";
    return `<div class="${classes}"><div class="replacement-slot-head"><span>槽 ${slot + 1}</span><small>${stateText}</small></div><div class="replacement-slot-body">${displayRecord ? `<strong>${escapeHtml(displayRecord.value)}</strong><span>F${displayRecord.sourceIndex + 1}</span>` : `<strong>—</strong><span>EMPTY</span>`}</div></div>`;
  }).join("");

  const currentRunHtml = state.currentRun.length
    ? state.currentRun.map((record, index) => `<span class="replacement-record ${index === state.currentRun.length - 1 ? "is-latest" : ""}">${escapeHtml(record.value)}</span>`).join("")
    : `<em>等待本段输出</em>`;
  const completedHtml = state.completedRuns.length
    ? state.completedRuns.map((run) => `<div class="replacement-run-strip"><strong>${escapeHtml(run.label)} · len=${run.weight}</strong><div>${run.records.map((record) => `<span class="replacement-record">${escapeHtml(record.value)}</span>`).join("")}</div></div>`).join("")
    : `<div class="replacement-run-strip is-empty"><strong>已完成归并段</strong><div><em>当前还没有封口的段</em></div></div>`;
  const frozenCurrent = state.decision === "frozen";
  const activeCurrent = state.decision === "active";
  const memoryCount = state.memory.filter(Boolean).length;
  const currentRunLabel = state.phase === "done"
    ? "ALL RUNS · CLOSED"
    : state.phase === "close"
      ? `R${state.runNumber} · JUST CLOSED`
      : `R${state.runNumber} · CURRENT`;

  return `<div class="replacement-selection-visual">
    <div class="external-stage replacement-stage"><strong>${escapeHtml(state.title)}</strong><span>输入 ${state.readIndex}/${state.input.length} · 工作区 ${memoryCount}/${state.memory.length} · 当前 R${state.runNumber}</span></div>
    <section class="replacement-input-panel"><header><h4>顺序输入文件</h4><small>读指针只向右移动</small></header><div class="replacement-input-tape" tabindex="0" aria-label="顺序输入文件，可横向滚动">${inputHtml}</div></section>
    <section class="replacement-workspace-panel"><header><h4>置换选择工作区</h4><small>M=${state.memory.length}，冻结项本段不参赛</small></header><div class="replacement-slots">${slotHtml}</div><div class="replacement-rules" aria-label="置换选择冻结规则">
      <div class="replacement-rule ${activeCurrent ? "is-current" : ""}"><span>留在当前段</span><strong>y ≥ lastOut</strong><small>补入值不小于刚输出值</small></div>
      <div class="replacement-rule ${frozenCurrent ? "is-current" : ""}"><span>冻结到下一段</span><strong>y &lt; lastOut</strong><small>否则会破坏段内递增</small></div>
    </div></section>
    <section class="replacement-runs-panel"><header><h4>初始归并段</h4><small>当前段动态增长，封口后写回磁盘</small></header><div class="replacement-current-run"><strong>${currentRunLabel}</strong><div>${currentRunHtml}</div></div><div class="replacement-run-list">${completedHtml}</div></section>
  </div>`;
}

function externalOptimalDummyCount(runCount, mergeWay = EXTERNAL_MERGE_WAY) {
  // k 叉最佳归并树必须满足 (叶子数 - 1) 能被 (k - 1) 整除。
  if (runCount <= 1) return 0;
  return ((mergeWay - 1) - ((runCount - 1) % (mergeWay - 1))) % (mergeWay - 1);
}

function externalSequentialMergeCost(runs, mergeWay = EXTERNAL_MERGE_WAY) {
  let queue = runs.map((run) => run.weight);
  let cost = 0;
  while (queue.length > 1) {
    const next = [];
    for (let start = 0; start < queue.length; start += mergeWay) {
      const group = queue.slice(start, start + mergeWay);
      if (group.length === 1) {
        next.push(group[0]);
      } else {
        const weight = group.reduce((sum, value) => sum + value, 0);
        cost += weight;
        next.push(weight);
      }
    }
    queue = next;
  }
  return cost;
}

function externalBuildOptimalMergePlan(runs, mergeWay = EXTERNAL_MERGE_WAY) {
  const nodes = runs.map((run, index) => ({
    id: run.id,
    label: run.label,
    weight: run.weight,
    order: index,
    type: "run",
    runId: run.id,
    childrenIds: [],
  }));
  const dummyCount = externalOptimalDummyCount(runs.length, mergeWay);
  let nextOrder = nodes.length;
  for (let index = 0; index < dummyCount; index += 1) {
    nodes.push({
      id: `D${index + 1}`,
      label: `D${index + 1}`,
      weight: 0,
      order: nextOrder,
      type: "dummy",
      runId: null,
      childrenIds: [],
    });
    nextOrder += 1;
  }

  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const sortQueue = (queue) => queue.sort((leftId, rightId) => {
    const left = nodeMap.get(leftId);
    const right = nodeMap.get(rightId);
    return left.weight - right.weight || left.order - right.order;
  });
  const realIds = runs.map((run) => run.id);
  const dummyIds = nodes.filter((node) => node.type === "dummy").map((node) => node.id);
  let queue = sortQueue([...realIds, ...dummyIds]);
  const visibleIds = new Set(realIds);
  const events = [{
    phase: "weights",
    title: "最佳归并树：段长权值",
    text: `把每个初始归并段的记录数作为叶子权值：${runs.map((run) => `${run.label}=${run.weight}`).join("，")}。权值越小，越应该先归并。`,
    formula: "wi = |Ri|；目标是让 WPL = Σ(wi × depthi) 最小",
    queue: sortQueue([...realIds]),
    selectedIds: [],
    visibleIds: [...visibleIds],
    createdId: null,
    cumulativeWpl: 0,
  }];

  dummyIds.forEach((id) => visibleIds.add(id));
  events.push({
    phase: "dummy",
    title: dummyCount ? `最佳归并树：补入 ${dummyCount} 个虚段` : "最佳归并树：无需补虚段",
    text: dummyCount
      ? `四路归并要求叶子总数满足 (n−1) mod 3 = 0，因此补 ${dummyCount} 个权值为 0 的虚段。虚段只参与规划，不读写真实记录。`
      : "当前叶子数已经能构成完整四叉归并树，不需要补权值为 0 的虚段。",
    formula: `d = (3 − ((r−1) mod 3)) mod 3 = ${dummyCount}`,
    queue: [...queue],
    selectedIds: dummyIds,
    visibleIds: [...visibleIds],
    createdId: null,
    cumulativeWpl: 0,
  });

  const merges = [];
  let cumulativeWpl = 0;
  while (queue.length > 1) {
    // 每轮取最小的 k 个权值，父结点权值同时计入本轮 WPL。
    sortQueue(queue);
    const selectedIds = queue.slice(0, mergeWay);
    const selectedNodes = selectedIds.map((id) => nodeMap.get(id));
    const mergeIndex = merges.length + 1;
    events.push({
      phase: "select",
      title: `最佳归并树：选择第 ${mergeIndex} 组`,
      text: `从优先队列中取出权值最小的四项：${selectedNodes.map((node) => `${node.label}(${node.weight})`).join("、")}。`,
      formula: `本组 = [${selectedNodes.map((node) => node.weight).join(", ")}]`,
      queue: [...queue],
      selectedIds: [...selectedIds],
      visibleIds: [...visibleIds],
      createdId: null,
      cumulativeWpl,
    });

    queue = queue.slice(mergeWay);
    const weight = selectedNodes.reduce((sum, node) => sum + node.weight, 0);
    const outputId = `M${mergeIndex}`;
    const parent = {
      id: outputId,
      label: outputId,
      weight,
      order: nextOrder,
      type: "merge",
      runId: null,
      childrenIds: [...selectedIds],
    };
    nextOrder += 1;
    nodes.push(parent);
    nodeMap.set(outputId, parent);
    visibleIds.add(outputId);
    queue.push(outputId);
    sortQueue(queue);
    cumulativeWpl += weight;
    const merge = {
      index: mergeIndex,
      childrenIds: [...selectedIds],
      realChildIds: selectedNodes.filter((node) => node.weight > 0).map((node) => node.id),
      outputId,
      weight,
      cumulativeWpl,
    };
    merges.push(merge);
    events.push({
      phase: "merge",
      title: `最佳归并树：生成 ${outputId}`,
      text: `四个孩子的权值相加得到 ${outputId}=${weight}，再放回优先队列；本次合并使 WPL 增加 ${weight}。`,
      formula: `${selectedNodes.map((node) => node.weight).join(" + ")} = ${weight}；累计 WPL = ${cumulativeWpl}`,
      queue: [...queue],
      selectedIds: [...selectedIds, outputId],
      visibleIds: [...visibleIds],
      createdId: outputId,
      cumulativeWpl,
    });
  }

  const rootId = queue[0] || runs[0]?.id || null;
  const baselineWpl = externalSequentialMergeCost(runs, mergeWay);
  const mergeIo = cumulativeWpl * 2;
  const savedIo = Math.max(0, (baselineWpl - cumulativeWpl) * 2);
  events.push({
    phase: "done",
    title: "最佳归并树规划完成",
    text: merges.length
      ? `最佳 WPL=${cumulativeWpl}，归并阶段读写量为 2×WPL=${mergeIo}。相比按原顺序分组，少传输 ${savedIo} 条记录单位。`
      : "只有一个初始归并段，不需要再做归并，WPL 和归并阶段读写量都为 0。",
    formula: `WPL=${cumulativeWpl}；归并 I/O=${mergeIo}；顺序分组 I/O=${baselineWpl * 2}`,
    queue: rootId ? [rootId] : [],
    selectedIds: rootId ? [rootId] : [],
    visibleIds: [...visibleIds],
    createdId: rootId,
    cumulativeWpl,
  });

  return {
    nodes,
    dummyCount,
    merges,
    rootId,
    wpl: cumulativeWpl,
    baselineWpl,
    mergeIo,
    savedIo,
    events,
  };
}

function externalOptimalTreeLayout(plan, event) {
  if (!plan.rootId) return { positions: new Map(), width: 660, height: 180 };
  const nodeMap = new Map(plan.nodes.map((node) => [node.id, node]));
  const visibleIds = new Set(event.visibleIds || plan.nodes.map((node) => node.id));
  const roots = (event.queue || [plan.rootId]).filter((id) => visibleIds.has(id));
  const leafIds = [];
  let maxDepth = 0;
  const collectLeaves = (id, depth) => {
    const node = nodeMap.get(id);
    maxDepth = Math.max(maxDepth, depth);
    const visibleChildren = node.childrenIds.filter((childId) => visibleIds.has(childId));
    if (!visibleChildren.length) {
      leafIds.push(id);
      return;
    }
    visibleChildren.forEach((childId) => collectLeaves(childId, depth + 1));
  };
  roots.forEach((id) => collectLeaves(id, 0));
  const width = Math.max(660, leafIds.length * 104 + 80);
  const height = Math.max(180, (maxDepth + 1) * 92 + 48);
  const positions = new Map();
  let leafCursor = 0;
  const place = (id, depth) => {
    const node = nodeMap.get(id);
    const visibleChildren = node.childrenIds.filter((childId) => visibleIds.has(childId));
    let x;
    if (!visibleChildren.length) {
      const spacing = leafIds.length > 1 ? (width - 96) / (leafIds.length - 1) : 0;
      x = leafIds.length > 1 ? 48 + leafCursor * spacing : width / 2;
      leafCursor += 1;
    } else {
      const childPositions = visibleChildren.map((childId) => place(childId, depth + 1));
      x = childPositions.reduce((sum, point) => sum + point.x, 0) / childPositions.length;
    }
    const point = { x, y: 38 + depth * 92 };
    positions.set(id, point);
    return point;
  };
  roots.forEach((id) => place(id, 0));
  return { positions, width, height };
}

function optimalMergeTreeSvg(plan, event) {
  if (!plan.rootId) return "";
  const nodeMap = new Map(plan.nodes.map((node) => [node.id, node]));
  const visibleIds = new Set(event.visibleIds || plan.nodes.map((node) => node.id));
  const activeIds = new Set(event.selectedIds || []);
  // 构造过程中按“当前森林”布局，避免在选取权值前提前泄露最终叶子深度。
  const layout = externalOptimalTreeLayout(plan, event);
  const edges = [];
  plan.nodes.forEach((node) => {
    if (!visibleIds.has(node.id)) return;
    const parentPoint = layout.positions.get(node.id);
    node.childrenIds.forEach((childId) => {
      if (!visibleIds.has(childId)) return;
      const childPoint = layout.positions.get(childId);
      const active = activeIds.has(node.id) && activeIds.has(childId);
      edges.push(`<line class="optimal-edge ${active ? "is-active" : ""}" x1="${parentPoint.x}" y1="${parentPoint.y + 21}" x2="${childPoint.x}" y2="${childPoint.y - 21}"></line>`);
    });
  });
  const nodeHtml = plan.nodes.filter((node) => visibleIds.has(node.id)).map((node) => {
    const point = layout.positions.get(node.id);
    const classes = [
      "optimal-node",
      activeIds.has(node.id) ? "is-active" : "",
      event.createdId === node.id ? "is-created" : "",
      node.type === "dummy" ? "is-dummy" : "",
    ].filter(Boolean).join(" ");
    const typeLabel = node.type === "dummy" ? "虚段" : node.type === "merge" ? "父段" : "初始段";
    return `<g class="${classes}" transform="translate(${point.x} ${point.y})"><rect x="-36" y="-22" width="72" height="44"></rect><text class="optimal-node-label" y="-4">${escapeHtml(node.label)}</text><text class="optimal-node-weight" y="13">w=${node.weight}</text><title>${escapeHtml(node.label)} · ${typeLabel} · 权值 ${node.weight}</title></g>`;
  }).join("");
  return `<svg class="optimal-merge-tree-svg" style="--optimal-tree-width:${layout.width}px" viewBox="0 0 ${layout.width} ${layout.height}" width="${layout.width}" height="${layout.height}" role="img" aria-label="四叉最佳归并树">${edges.join("")}${nodeHtml}</svg>`;
}

function optimalMergeVisual(plan, event) {
  const nodeMap = new Map(plan.nodes.map((node) => [node.id, node]));
  const selectedIds = new Set(event.selectedIds || []);
  const queueHtml = event.queue.length
    ? event.queue.map((id) => {
      const node = nodeMap.get(id);
      const classes = [
        "optimal-merge-chip",
        selectedIds.has(id) ? "is-selected" : "",
        event.createdId === id ? "is-created" : "",
        node.type === "dummy" ? "is-dummy" : "",
      ].filter(Boolean).join(" ");
      return `<span class="${classes}"><small>${escapeHtml(node.label)}</small><strong>${node.weight}</strong><em>${node.type === "dummy" ? "虚段" : node.type === "merge" ? "父段" : "段长"}</em></span>`;
    }).join("")
    : `<em>队列为空</em>`;
  const currentWpl = event.cumulativeWpl || 0;
  const tree = optimalMergeTreeSvg(plan, event);

  return `<div class="optimal-merge-visual">
    <div class="external-stage optimal-merge-stage"><strong>${escapeHtml(event.title)}</strong><span>固定 ${EXTERNAL_MERGE_WAY} 路 · 虚段 ${plan.dummyCount} · 当前 WPL ${currentWpl}</span></div>
    <section class="optimal-merge-queue-panel"><header><h4>最小优先队列</h4><small>每轮取权值最小的四项</small></header><div class="optimal-merge-queue" tabindex="0" aria-label="按权值升序排列的归并段">${queueHtml}</div></section>
    <section class="optimal-merge-tree-panel"><header><h4>四叉最佳归并树</h4><small>叶子越深，被重复读写的次数越多</small></header><div class="optimal-merge-scroll" tabindex="0" aria-label="四叉最佳归并树，可横向滚动">${tree}</div></section>
    <div class="optimal-merge-ledger">
      <div class="optimal-ledger-item"><span>完整四叉条件</span><strong>(r+d−1) mod 3 = 0</strong><small>r=${plan.nodes.filter((node) => node.type === "run").length}，d=${plan.dummyCount}</small></div>
      <div class="optimal-ledger-item is-emphasis"><span>当前累计 WPL</span><strong>${currentWpl}</strong><small>每生成一个父段就加其权值</small></div>
      <div class="optimal-ledger-item"><span>当前归并 I/O</span><strong>2 × ${currentWpl} = ${currentWpl * 2}</strong><small>每层各读、写一次</small></div>
      <div class="optimal-ledger-item"><span>顺序分组基线</span><strong>${plan.baselineWpl * 2}</strong><small>最佳计划最终节省 ${plan.savedIo}</small></div>
    </div>
    <p class="optimal-merge-note">权值 0 的虚段只补树形，不含记录、不产生 I/O；真正执行败者树时，对应空路显示为 +∞。</p>
  </div>`;
}

function externalHeadText(head) {
  return !head || head.exhausted ? "+∞" : String(head.value);
}

function externalHeadLabel(head) {
  if (!head) return "等待";
  return head.placeholder ? `空路 ${head.slot + 1}` : head.label;
}

function externalHeadSummary(head) {
  return `${externalHeadLabel(head)} · ${externalHeadText(head)}`;
}

function externalCompareHeads(left, right) {
  if (left.exhausted !== right.exhausted) return left.exhausted ? 1 : -1;
  if (!left.exhausted && left.value !== right.value) return left.value - right.value;
  if (!left.exhausted && left.sourceIndex !== right.sourceIndex) return left.sourceIndex - right.sourceIndex;
  if (left.placeholder !== right.placeholder) return left.placeholder ? 1 : -1;
  if (left.runOrder !== right.runOrder) return left.runOrder - right.runOrder;
  return left.slot - right.slot;
}

function externalMatchHeads(leftSlot, rightSlot, heads, node) {
  const left = heads[leftSlot];
  const right = heads[rightSlot];
  const leftWins = externalCompareHeads(left, right) <= 0;
  return {
    node,
    left: leftSlot,
    right: rightSlot,
    winner: leftWins ? leftSlot : rightSlot,
    loser: leftWins ? rightSlot : leftSlot,
  };
}

function externalMatchReason(match, heads) {
  const left = heads[match.left];
  const right = heads[match.right];
  const winner = heads[match.winner];
  if (left.exhausted && right.exhausted) {
    return `两者都为哨兵 +∞，按固定路号由 ${externalHeadLabel(winner)} 继续向上`;
  }
  if (externalHeadText(left) === externalHeadText(right)) {
    return `两者同为 ${externalHeadText(left)}，原文件位置 F${winner.sourceIndex + 1} 更靠前，由 ${externalHeadLabel(winner)} 继续向上`;
  }
  return `${externalHeadSummary(winner)} 更小，继续向上`;
}

function externalRunRecords(run) {
  if (Array.isArray(run.records)) return run.records;
  return (run.values || []).map((value, index) => ({
    id: `${run.label || "R"}-${index + 1}`,
    value,
    sourceIndex: (run.originOrder || 0) * 1000 + index,
  }));
}

function externalCreateHeads(group, pointers) {
  return Array.from({ length: EXTERNAL_MERGE_WAY }, (_, slot) => {
    const run = group[slot];
    if (!run) {
      return {
        slot,
        label: `空路 ${slot + 1}`,
        runOrder: Number.MAX_SAFE_INTEGER - EXTERNAL_MERGE_WAY + slot,
        sourceIndex: Number.MAX_SAFE_INTEGER,
        record: null,
        value: 0,
        exhausted: true,
        placeholder: true,
      };
    }
    const pointer = pointers[slot];
    const records = externalRunRecords(run);
    const record = pointer < records.length ? records[pointer] : null;
    return {
      slot,
      label: run.label,
      runOrder: run.originOrder,
      sourceIndex: record?.sourceIndex ?? Number.MAX_SAFE_INTEGER,
      record,
      value: record?.value ?? 0,
      exhausted: !record,
      placeholder: false,
    };
  });
}

function externalBuildLoserTree(heads) {
  const branchWinners = Array(EXTERNAL_MERGE_WAY * 2).fill(null);
  const losers = Array(EXTERNAL_MERGE_WAY).fill(null);
  const snapshots = [];
  heads.forEach((head) => {
    branchWinners[EXTERNAL_MERGE_WAY + head.slot] = head.slot;
  });
  [2, 3, 1].forEach((node) => {
    const match = externalMatchHeads(branchWinners[node * 2], branchWinners[node * 2 + 1], heads, node);
    branchWinners[node] = match.winner;
    losers[node] = match.loser;
    snapshots.push({
      losers: [...losers],
      winner: node === 1 ? match.winner : null,
      activeNode: node,
      trace: [match],
    });
  });
  return {
    losers,
    winner: branchWinners[1],
    snapshots,
  };
}

function externalWinnerPath(slot) {
  const path = [];
  for (let node = Math.floor((EXTERNAL_MERGE_WAY + slot) / 2); node >= 1; node = Math.floor(node / 2)) {
    path.push(node);
  }
  return path;
}

function externalAdjustLoserTree(tree, heads, changedSlot) {
  const losers = [...tree.losers];
  const trace = [];
  const pathNodes = externalWinnerPath(changedSlot);
  let challenger = changedSlot;
  pathNodes.forEach((node) => {
    const match = externalMatchHeads(challenger, losers[node], heads, node);
    losers[node] = match.loser;
    challenger = match.winner;
    trace.push(match);
  });
  return {
    losers,
    winner: challenger,
    trace,
    pathNodes,
  };
}

function externalBuffersFromHeads(heads, activeSlot = -1, mode = "active") {
  return heads.map((head) => ({
    label: externalHeadLabel(head),
    value: externalHeadText(head),
    active: head.slot === activeSlot && mode === "active",
    winner: head.slot === activeSlot && mode === "winner",
    done: head.exhausted,
    placeholder: head.placeholder,
    detail: head.placeholder ? "本组不足 4 路" : head.exhausted ? "该段已经取完" : "当前段头",
  }));
}

function loserTreeVisual(state) {
  const heads = state.heads;
  const points = {
    0: [330, 34],
    1: [330, 112],
    2: [170, 190],
    3: [490, 190],
    4: [90, 276],
    5: [250, 276],
    6: [410, 276],
    7: [570, 276],
  };
  const edges = [[0, 1], [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7]];
  const pathEdges = new Set();
  if (Number.isInteger(state.activeStream) && state.pathNodes?.length) {
    let child = EXTERNAL_MERGE_WAY + state.activeStream;
    state.pathNodes.forEach((parent) => {
      pathEdges.add(`${parent}-${child}`);
      child = parent;
    });
    if (state.pathNodes.includes(1)) pathEdges.add("0-1");
  }
  if (state.activeNode) {
    pathEdges.add(`${state.activeNode}-${state.activeNode * 2}`);
    pathEdges.add(`${state.activeNode}-${state.activeNode * 2 + 1}`);
    if (state.activeNode === 1 && state.winner !== null) pathEdges.add("0-1");
  }
  const edgeHtml = edges.map(([parent, child]) => {
    const [x1, y1] = points[parent];
    const [x2, y2] = points[child];
    return `<line class="loser-tree-edge ${pathEdges.has(`${parent}-${child}`) ? "is-path" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
  }).join("");
  const internalHtml = [1, 2, 3].map((node) => {
    const slot = state.losers[node];
    const head = slot === null || slot === undefined ? null : heads[slot];
    const classes = [
      "loser-tree-node",
      "is-loser",
      state.activeNode === node ? "is-active" : "",
      head?.exhausted ? "is-exhausted" : "",
    ].filter(Boolean).join(" ");
    return `<div class="${classes}" style="left:${points[node][0]}px;top:${points[node][1]}px"><span>LS[${node}] · 败者留存</span><strong>${head ? escapeHtml(externalHeadSummary(head)) : "等待比较"}</strong><small>${head ? "留在本结点" : "尚未写入"}</small></div>`;
  }).join("");
  const leafHtml = heads.map((head) => {
    const node = EXTERNAL_MERGE_WAY + head.slot;
    const classes = [
      "loser-tree-node",
      "is-leaf",
      state.phase === "adjust" && state.activeStream === head.slot ? "is-active" : "",
      state.winner === head.slot && !head.exhausted ? "is-winner" : "",
      head.exhausted ? "is-exhausted" : "",
      head.placeholder ? "is-placeholder" : "",
    ].filter(Boolean).join(" ");
    const detail = head.placeholder ? "空路补 +∞" : head.exhausted ? "段已耗尽" : "当前段头";
    return `<div class="${classes}" style="left:${points[node][0]}px;top:${points[node][1]}px"><span>${escapeHtml(externalHeadLabel(head))}</span><strong>${escapeHtml(externalHeadText(head))}</strong><small>${detail}</small></div>`;
  }).join("");
  const winnerHead = state.winner === null || state.winner === undefined ? null : heads[state.winner];
  const winnerClasses = [
    "loser-tree-node",
    "is-champion",
    state.phase === "output" ? "is-output" : "",
    winnerHead?.exhausted ? "is-exhausted" : "",
  ].filter(Boolean).join(" ");
  const winnerDetail = !winnerHead ? "建树完成后产生" : winnerHead.exhausted ? "全部段已耗尽，归并结束" : "下一条输出记录";
  const winnerHtml = `<div class="${winnerClasses}" style="left:${points[0][0]}px;top:${points[0][1]}px"><span>LS[0] · 全局胜者</span><strong>${winnerHead ? escapeHtml(externalHeadSummary(winnerHead)) : "等待建树"}</strong><small>${winnerDetail}</small></div>`;
  const traceHtml = state.trace?.length
    ? state.trace.map((match, index) => {
      const winner = heads[match.winner];
      const loser = heads[match.loser];
      return `<div class="loser-tree-trace-row ${index === state.trace.length - 1 ? "is-current" : ""}"><span>比较 ${escapeHtml(externalHeadSummary(heads[match.left]))} ↔ ${escapeHtml(externalHeadSummary(heads[match.right]))}</span><strong>${escapeHtml(externalHeadLabel(winner))} 上升</strong><em>${escapeHtml(externalHeadLabel(loser))} 留在 LS[${match.node}]</em></div>`;
    }).join("")
    : state.phase === "output" && winnerHead
      ? `<div class="loser-tree-trace-row is-current"><span>读取 LS[0] = ${escapeHtml(externalHeadSummary(winnerHead))}</span><strong>无需重新比较</strong><em>写入输出缓冲区</em></div>`
      : `<div class="loser-tree-trace-row is-idle"><span>4 个段头已就位</span><strong>等待比较</strong><em>从叶子向根建立</em></div>`;
  const phaseMeta = {
    load: ["装入段头", "每个归并段只读当前最小值"],
    build: ["建立败者树", "固定 4 路只需比较 k−1 = 3 次"],
    output: ["读出胜者", "直接读取 LS[0]，输出代价 O(1)"],
    adjust: ["路径重赛", "只比较 log₂4 = 2 次"],
  }[state.phase] || ["败者树", "胜者上升，败者留在内部结点"];
  return `<section class="loser-tree-panel is-${escapeHtml(state.phase || "idle")}"><header><div><span>LOSER TREE · k=4</span><h4>四路败者树</h4></div><div><strong>${phaseMeta[0]}</strong><small>${phaseMeta[1]}</small></div></header><div class="loser-tree-scroll" tabindex="0" role="group" aria-label="四路败者树，可横向滚动"><div class="loser-tree-board"><svg viewBox="0 0 660 330" aria-hidden="true">${edgeHtml}</svg>${leafHtml}${internalHtml}${winnerHtml}</div></div><div class="loser-tree-trace">${traceHtml}</div><p class="loser-tree-note">${escapeHtml(state.note || "数值小者继续向上，败者留在内部结点；相等时来源靠前者胜出。")}</p></section>`;
}

function externalVisual({
  segments = [],
  buffers = [],
  output = [],
  activeSegment = -1,
  winnerSegment = -1,
  stage = "",
  stageMeta = "",
  loserTree = null,
  highlightOutput = -1,
} = {}) {
  const segmentHtml = segments.map((segment, index) => {
    const values = Array.isArray(segment) ? segment : segment.values;
    const label = Array.isArray(segment) ? `归并段 R${index + 1}` : segment.label;
    const pointer = Array.isArray(segment) ? -1 : segment.pointer;
    const records = values.map((value, recordIndex) => {
      const classes = [
        recordIndex < pointer ? "is-consumed" : "",
        recordIndex === pointer ? "is-head" : "",
        index === activeSegment && recordIndex === pointer ? "is-active" : "",
        index === winnerSegment && recordIndex === pointer ? "is-winner" : "",
      ].filter(Boolean).join(" ");
      return `<span class="${classes}">${escapeHtml(value)}</span>`;
    }).join("");
    const segmentClasses = [index === activeSegment ? "active" : "", index === winnerSegment ? "winner" : ""].filter(Boolean).join(" ");
    return `<div class="run-segment ${segmentClasses}"><strong>${escapeHtml(label)}</strong><div class="run-records">${records}</div></div>`;
  }).join("");
  const bufferHtml = buffers.length
    ? buffers.map((buffer) => {
      const classes = ["merge-buffer", buffer.active ? "active" : "", buffer.winner ? "winner" : "", buffer.done ? "done" : "", buffer.placeholder ? "placeholder" : ""].filter(Boolean).join(" ");
      return `<div class="${classes}"><strong>${escapeHtml(buffer.label)}</strong><span>${escapeHtml(buffer.value)}</span><small>${escapeHtml(buffer.detail)}</small></div>`;
    }).join("")
    : `<div class="merge-buffer empty"><strong>输入缓冲区</strong><span>—</span><small>等待装入段头</small></div>`;
  const outputHtml = output.length
    ? output.map((value, index) => `<span class="${index === highlightOutput ? "is-new" : index === output.length - 1 ? "is-latest" : ""}">${escapeHtml(value)}</span>`).join("")
    : `<em>等待 LS[0] 产生第一个胜者</em>`;
  const treeHtml = loserTree ? loserTreeVisual(loserTree) : "";
  return `<div class="external-visual"><div class="external-stage"><strong>${escapeHtml(stage || "外部排序模拟")}</strong><span>${escapeHtml(stageMeta || `置换工作区 M=${EXTERNAL_REPLACEMENT_CAPACITY} · 归并路数 k=${EXTERNAL_MERGE_WAY}`)}</span></div><section class="external-runs"><h4>磁盘归并段 <small>段内有序</small></h4><div class="run-grid" tabindex="0" aria-label="磁盘归并段，可横向滚动">${segmentHtml}</div></section><section class="external-buffers"><h4>四路输入缓冲区 <small>只装各段当前段头</small></h4><div class="merge-buffer-scroll" tabindex="0" aria-label="四路输入缓冲区，可横向滚动"><div class="merge-buffer-row">${bufferHtml}</div></div></section>${treeHtml}<section class="external-output-panel"><h4>输出缓冲区 <small>胜者依次写入</small></h4><div class="external-output">${outputHtml}</div></section></div>`;
}

function conceptVisual(cards) {
  return `<div class="concept-grid">${cards.map((card) => `<section class="concept-card ${card.kind || ""}"><strong>${escapeHtml(card.title)}</strong><p>${escapeHtml(card.text)}</p><small>${escapeHtml(card.meta || "")}</small></section>`).join("")}</div>`;
}

function normalizeCoWidth(width) {
  const value = Number(width);
  if (![4, 8, 16, 32].includes(value)) throw new Error("位宽仅支持 4、8、16、32。 ");
  return value;
}

function coMask(width) {
  return (1n << BigInt(width)) - 1n;
}

function coSignedRange(width) {
  const min = -(2 ** (width - 1));
  const max = 2 ** (width - 1) - 1;
  return { min, max };
}

function coUnsignedRange(width) {
  return { min: 0, max: 2 ** width - 1 };
}

function coToUnsigned(value, width) {
  return BigInt(value) & coMask(width);
}

function coBitsOfUnsigned(unsigned, width) {
  return (BigInt(unsigned) & coMask(width)).toString(2).padStart(width, "0");
}

function coSignedFromUnsigned(unsigned, width) {
  const signBit = 1n << BigInt(width - 1);
  const modulo = 1n << BigInt(width);
  const value = BigInt(unsigned) & coMask(width);
  return Number((value & signBit) ? value - modulo : value);
}

function coParseInteger(selector, label) {
  const value = Number(document.querySelector(selector).value);
  if (!Number.isInteger(value)) throw new Error(`${label} 必须是整数。 `);
  if (Math.abs(value) > 2 ** 31) throw new Error(`${label} 过大，建议控制在 32 位整数范围内。 `);
  return value;
}

function coParseDecimal(selector, label) {
  const value = Number(document.querySelector(selector).value);
  if (!Number.isFinite(value)) throw new Error(`${label} 必须是有限十进制数。 `);
  if (Math.abs(value) > 2 ** 20) throw new Error(`${label} 过大，建议控制在课堂演示范围内。 `);
  return value;
}

function coParseWidth(selector) {
  return normalizeCoWidth(document.querySelector(selector).value);
}

function coSignMagnitudeBits(value, width) {
  const max = 2 ** (width - 1) - 1;
  if (value < -max || value > max) return null;
  const sign = value < 0 ? "1" : "0";
  const magnitude = Math.abs(value).toString(2).padStart(width - 1, "0");
  return sign + magnitude;
}

function coOnesComplementBits(value, width) {
  const signMagnitude = coSignMagnitudeBits(value, width);
  if (!signMagnitude) return null;
  if (value >= 0) return signMagnitude;
  return "1" + signMagnitude.slice(1).replace(/[01]/g, (bit) => bit === "0" ? "1" : "0");
}

function coBiasedBits(value, width) {
  const { min, max } = coSignedRange(width);
  if (value < min || value > max) return null;
  return coBitsOfUnsigned(BigInt(value + 2 ** (width - 1)), width);
}

function coFormatDigit(value) {
  return value.toString(16).toUpperCase();
}

function coFormatRadixValue(value, base, maxDigits = CONFIG.coFractionDigits) {
  const sign = value < 0 ? "-" : "";
  const absValue = Math.abs(value);
  const integerPart = Math.floor(absValue);
  let fractionPart = absValue - integerPart;
  let fractionText = "";
  let terminated = true;
  for (let index = 0; index < maxDigits && fractionPart > 1e-12; index += 1) {
    fractionPart *= base;
    const digit = Math.floor(fractionPart + 1e-12);
    fractionText += coFormatDigit(digit);
    fractionPart -= digit;
  }
  if (fractionPart > 1e-12) terminated = false;
  const integerText = integerPart.toString(base).toUpperCase();
  return `${sign}${integerText}${fractionText ? `.${fractionText}` : ""}${terminated ? "" : "..."}`;
}

function coFractionTrace(value, base, maxSteps = 6) {
  let fraction = Math.abs(value) - Math.floor(Math.abs(value));
  const steps = [];
  for (let index = 0; index < maxSteps && fraction > 1e-12; index += 1) {
    const multiplied = fraction * base;
    const digit = Math.floor(multiplied + 1e-12);
    steps.push(`${fraction.toFixed(6)} × ${base} = ${multiplied.toFixed(6)}，取 ${coFormatDigit(digit)}`);
    fraction = multiplied - digit;
  }
  if (!steps.length) return "没有小数部分。";
  return steps.join("；");
}

function coRadixDecimal(value) {
  return Number(value.toFixed(6)).toString();
}

function coRadixIntegerRows(value, base = 2) {
  const absolute = Math.abs(Math.trunc(value));
  if (absolute === 0) return [{ current: 0, quotient: 0, remainder: 0 }];
  const rows = [];
  let current = absolute;
  while (current > 0) {
    rows.push({ current, quotient: Math.floor(current / base), remainder: current % base });
    current = Math.floor(current / base);
  }
  return rows;
}

function coRadixFractionRows(value, base = 2, maxSteps = CONFIG.coFractionDigits) {
  let fraction = Math.abs(value) - Math.floor(Math.abs(value));
  const rows = [];
  for (let index = 0; index < maxSteps && fraction > 1e-12; index += 1) {
    const multiplied = fraction * base;
    const digit = Math.floor(multiplied + 1e-12);
    const remainder = multiplied - digit;
    rows.push({ fraction, multiplied, digit, remainder });
    fraction = remainder;
  }
  return { rows, terminated: fraction <= 1e-12 };
}

function coRadixGroupedBits(bits, groupSize) {
  const clean = String(bits).replace(/\.\.\.$/, "");
  const [rawIntegerText, fractionText = ""] = clean.split(".");
  const sign = rawIntegerText.startsWith("-") ? "-" : "";
  const integerText = sign ? rawIntegerText.slice(1) : rawIntegerText;
  const integerPadding = (groupSize - (integerText.length % groupSize)) % groupSize;
  const fractionPadding = (groupSize - (fractionText.length % groupSize)) % groupSize;
  const paddedInteger = `${"0".repeat(integerPadding)}${integerText}`;
  const paddedFraction = `${fractionText}${"0".repeat(fractionPadding)}`;
  const integerGroups = paddedInteger.match(new RegExp(`.{1,${groupSize}}`, "g")) || ["0"];
  const fractionGroups = paddedFraction ? paddedFraction.match(new RegExp(`.{1,${groupSize}}`, "g")) : [];
  const grouped = fractionGroups.length ? `${integerGroups.join(" ")}.${fractionGroups.join(" ")}` : integerGroups.join(" ");
  return `${sign}${grouped}`;
}

function coRadixStepHeader(label, method, value, active = false) {
  return `<header class="co-radix-method-head ${active ? "is-active" : ""}"><div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div><em>${escapeHtml(method)}</em></header>`;
}

function coRadixIntegerTable(rows, active = false) {
  const body = rows.map((row) => `<div class="co-radix-trace-row ${active ? "is-active" : ""}"><span>${escapeHtml(row.current)}</span><strong>${escapeHtml(`${row.current} ÷ 2 = ${row.quotient}`)}</strong><b>余 ${escapeHtml(row.remainder)}</b></div>`).join("");
  return `<div class="co-radix-trace"><div class="co-radix-trace-head"><span>当前值</span><span>除以 2</span><span>留下的位</span></div>${body}</div>`;
}

function coRadixFractionTable(rows, active = false) {
  const body = rows.map((row) => `<div class="co-radix-trace-row ${active ? "is-active" : ""}"><span>${escapeHtml(coRadixDecimal(row.fraction))}</span><strong>${escapeHtml(`${coRadixDecimal(row.fraction)} × 2 = ${coRadixDecimal(row.multiplied)}`)}</strong><b>取整 ${escapeHtml(row.digit)}<small>剩余 ${escapeHtml(coRadixDecimal(row.remainder))}</small></b></div>`).join("");
  return `<div class="co-radix-trace"><div class="co-radix-trace-head"><span>当前小数</span><span>乘以 2</span><span>取整 / 剩余</span></div>${body || `<p class="co-radix-empty">没有小数部分，跳过乘 2 取整。</p>`}</div>`;
}

function coRadixPlaceholder(text) {
  return `<div class="co-radix-placeholder">${escapeHtml(text)}</div>`;
}

function coRadixVisual({ value, binary, octal, hex, integerPart, fractionPart, integerRows, fractionRows, terminated, focus = "split", showGroups = false }) {
  const sign = value < 0 ? "-" : "";
  const integerBits = integerRows.map((row) => row.remainder).reverse().join("");
  const fractionBits = fractionRows.map((row) => row.digit).join("");
  const integerOutput = `${sign}${integerBits || "0"}`;
  const fractionOutput = fractionBits ? `.${fractionBits}${terminated ? "" : "..."}` : "";
  const result = showGroups ? `<section class="co-radix-result"><div class="co-radix-result-head"><span>二进制主线</span><strong>${escapeHtml(binary)}</strong></div><div class="co-radix-group-list"><div><span>八进制</span><strong>${escapeHtml(octal)}</strong><small>${escapeHtml(coRadixGroupedBits(binary, 3))}</small></div><div><span>十六进制</span><strong>${escapeHtml(hex)}</strong><small>${escapeHtml(coRadixGroupedBits(binary, 4))}</small></div></div></section>` : "";
  const integerContent = focus === "split" ? coRadixPlaceholder("下一步：从整数部分反复除以 2，记录余数") : coRadixIntegerTable(integerRows, focus === "integer");
  const fractionContent = focus === "split" || focus === "integer" ? coRadixPlaceholder("下一步：从小数部分反复乘以 2，记录取出的整数位") : coRadixFractionTable(fractionRows, focus === "fraction");
  return `<div class="co-radix-visual"><div class="co-radix-summary"><div><span>输入十进制数</span><strong>${escapeHtml(value)}</strong></div><b>→</b><div><span>二进制结果</span><strong>${escapeHtml(`${integerOutput}${fractionOutput}`)}</strong></div></div><div class="co-radix-methods"><section class="co-radix-method ${focus === "integer" ? "is-focused" : ""}">${coRadixStepHeader("整数部分", "除 2 取余，余数倒序", `${sign}${integerPart}`, focus === "integer")}${integerContent}<p class="co-radix-method-note">从最后一行向上读余数：${escapeHtml(integerBits || "0")}</p></section><section class="co-radix-method ${focus === "fraction" ? "is-focused" : ""}">${coRadixStepHeader("小数部分", "乘 2 取整，剩余小数继续", fractionPart ? coRadixDecimal(fractionPart) : "0", focus === "fraction")}${fractionContent}<p class="co-radix-method-note">依次读取每次的整数部分：${escapeHtml(fractionBits || "无")}${terminated ? "" : "，循环未结束，当前展示为截断"}</p></section></div>${result}</div>`;
}

function coBitCells(bits, states = {}) {
  return String(bits).split("").map((bit, index) => `<span class="co-bit ${states[index] || ""}"><b>${bit}</b><i>${index}</i></span>`).join("");
}

function coBitRow(label, bits, caption = "", states = {}) {
  const content = bits ? `<div class="co-bits" style="--bit-count:${bits.length}">${coBitCells(bits, states)}</div>` : `<div class="co-unavailable">超出该编码可表示范围</div>`;
  return `<div class="co-bit-row"><strong>${escapeHtml(label)}</strong>${content}<em>${escapeHtml(caption)}</em></div>`;
}

function coMetrics(items) {
  return `<div class="co-metrics">${items.map((item) => `<span><strong>${escapeHtml(item.label)}</strong>${escapeHtml(item.value)}</span>`).join("")}</div>`;
}

function coWordVisual(title, rows, metrics = [], note = "") {
  return `<div class="co-visual"><div class="co-visual-title"><strong>${escapeHtml(title)}</strong><span>位级观察</span></div>${metrics.length ? coMetrics(metrics) : ""}<div class="co-word-table">${rows.join("")}</div>${note ? `<p class="co-note">${escapeHtml(note)}</p>` : ""}</div>`;
}

function coPerformanceNumber(value, digits = 2) {
  return Number(Number(value).toFixed(digits)).toString();
}

function coPerformanceFormatTimeNs(value) {
  if (value >= 1e6) return `${coPerformanceNumber(value / 1e6)} ms`;
  if (value >= 1e3) return `${coPerformanceNumber(value / 1e3)} μs`;
  return `${coPerformanceNumber(value)} ns`;
}

function coPerformanceFormatIps(value) {
  if (value >= 1e9) return `${coPerformanceNumber(value / 1e9)} × 10^9 条/秒`;
  return `${coPerformanceNumber(value / 1e6)} × 10^6 条/秒`;
}

function coPerformanceFormatFlops(value) {
  if (value >= 1e12) return `${coPerformanceNumber(value / 1e12)} TFLOPS`;
  if (value >= 1e9) return `${coPerformanceNumber(value / 1e9)} GFLOPS`;
  return `${coPerformanceNumber(value / 1e6)} MFLOPS`;
}

function coPerformanceLesson() {
  const baseline = coPerformanceMetrics(CO_PERFORMANCE_CASES[0]);
  const comparisonRows = CO_PERFORMANCE_CASES.map((item) => {
    const metrics = coPerformanceMetrics(item);
    return `<tr><th scope="row">${escapeHtml(item.label)}</th><td>${metrics.instructionCount}</td><td>${coPerformanceNumber(metrics.averageCpi)}</td><td>${coPerformanceNumber(metrics.frequencyGHz)} GHz</td><td>${coPerformanceFormatTimeNs(metrics.executionTimeNs)}</td><td>${coPerformanceNumber(metrics.mips)} MIPS</td></tr>`;
  }).join("");
  const requestRows = CO_PERFORMANCE_REQUESTS.map((request) => {
    const responseMs = request.finishMs - request.arrivalMs;
    return `<tr><th scope="row">${escapeHtml(request.label)}</th><td>${request.arrivalMs} ms</td><td>${request.finishMs} ms</td><td>${responseMs} ms</td></tr>`;
  }).join("");

  return `<article class="co-performance-lesson" aria-label="计算机性能指标讲解">
    <nav class="co-performance-outline" aria-label="本页概念路线">
      <strong>概念路线</strong>
      <a href="#performanceCpuTitle"><span>CPU 执行时间</span><small>IC · CPI · 主频</small></a>
      <a href="#performanceCompareTitle"><span>三个对照例子</span><small>每次只改一个量</small></a>
      <a href="#performanceRateTitle"><span>IPS 与 MIPS</span><small>指令执行速率</small></a>
      <a href="#performanceSystemTitle"><span>吞吐与响应</span><small>整个系统的表现</small></a>
      <a href="#performanceFlopsTitle"><span>FLOPS</span><small>浮点任务吞吐</small></a>
      <p><span>核心公式</span><code>CPU 时间 = IC × CPI / f</code></p>
    </nav>

    <div class="co-performance-content">
      <section class="co-performance-opening">
        <p class="co-performance-kicker">统一示例：程序 P</p>
        <h2>一个程序需要运行多长时间？</h2>
        <p>先只看 CPU。程序 P 有 <strong>${baseline.instructionCount} 条指令</strong>，平均每条指令要 <strong>${coPerformanceNumber(baseline.averageCpi)} 拍</strong>，CPU 主频为 <strong>${coPerformanceNumber(baseline.frequencyGHz)} GHz</strong>。</p>
        <dl class="co-performance-givens">
          <div><dt>IC</dt><dd>${baseline.instructionCount} 条</dd><small>程序包含多少条指令</small></div>
          <div><dt>平均 CPI</dt><dd>${coPerformanceNumber(baseline.averageCpi)} 拍/条</dd><small>每条指令平均占几拍</small></div>
          <div><dt>主频 f</dt><dd>${coPerformanceNumber(baseline.frequencyGHz)} GHz</dd><small>每秒产生多少个时钟周期</small></div>
        </dl>
      </section>

      <section class="co-performance-section co-performance-derivation-section" aria-labelledby="performanceCpuTitle">
        <div class="co-performance-section-heading"><span>CPU 口径</span><h3 id="performanceCpuTitle">按顺序推导 CPU 执行时间</h3></div>
        <ol class="co-performance-derivation">
          <li><span>1</span><div><strong>主频先变成时钟周期</strong><p>${coPerformanceNumber(baseline.frequencyGHz)} GHz 表示每秒 ${coPerformanceNumber(baseline.frequencyGHz)} × 10<sup>9</sup> 拍。</p><code>T = 1 / f = ${coPerformanceNumber(baseline.clockPeriodNs)} ns/拍</code></div></li>
          <li><span>2</span><div><strong>IC 和 CPI 决定总共要几拍</strong><p>IC 只看程序有多少条指令；CPI 看每条指令平均占几拍。</p><code>总周期 = IC × CPI = ${baseline.instructionCount} × ${coPerformanceNumber(baseline.averageCpi)} = ${baseline.totalCycles} 拍</code></div></li>
          <li><span>3</span><div><strong>总周期乘每拍时间</strong><p>这是 CPU 真正执行程序所花的时间，不包含排队和 I/O 等待。</p><code>CPU 时间 = IC × CPI / f = ${coPerformanceFormatTimeNs(baseline.executionTimeNs)}</code></div></li>
        </ol>
        <aside class="co-performance-answer"><span>本例结论</span><strong>程序 P 的 CPU 执行时间是 ${coPerformanceFormatTimeNs(baseline.executionTimeNs)}</strong><p><code>IC × CPI</code> 得到总周期，再除以主频得到 CPU 时间。</p></aside>
      </section>

      <section class="co-performance-section" aria-labelledby="performanceCompareTitle">
        <div class="co-performance-section-heading"><span>对照实验</span><h3 id="performanceCompareTitle">每次只改一个量</h3></div>
        <div class="co-performance-table-wrap"><table class="co-performance-table"><thead><tr><th>情况</th><th>IC</th><th>CPI</th><th>主频</th><th>CPU 时间</th><th>指令速率</th></tr></thead><tbody>${comparisonRows}</tbody></table></div>
        <ul class="co-performance-observations"><li><strong>主频翻倍</strong><span>每拍时间减半，程序时间从 ${coPerformanceFormatTimeNs(baseline.executionTimeNs)} 变成 100 ns。</span></li><li><strong>CPI 降低</strong><span>总周期减半，程序时间同样变成 100 ns。</span></li><li><strong>指令数减半</strong><span>程序更快结束，但同一台机器的 IPS 不会因此变大。</span></li></ul>
      </section>

      <section class="co-performance-section co-performance-rate-section" aria-labelledby="performanceRateTitle">
        <div class="co-performance-section-heading"><span>指令速率</span><h3 id="performanceRateTitle">IPS 与 MIPS 是同一指标的两种写法</h3></div>
        <div class="co-performance-rate-grid"><div><span>IPS</span><strong>${coPerformanceFormatIps(baseline.ips)}</strong><p><code>IPS = f / CPI</code>，表示每秒执行多少条指令。</p></div><div><span>MIPS</span><strong>${coPerformanceNumber(baseline.mips)} MIPS</strong><p><code>1 MIPS = 10<sup>6</sup> 条/秒</code>，只是把 IPS 换成百万条为单位。</p></div></div>
        <p class="co-performance-caution"><strong>注意：</strong>MIPS 不能直接比较不同指令集或不同程序，因为“一条指令”完成的工作量可能不同。</p>
      </section>

      <section class="co-performance-section co-performance-system-section" aria-labelledby="performanceSystemTitle">
        <div class="co-performance-section-heading"><span>系统口径</span><h3 id="performanceSystemTitle">用三个请求理解吞吐量和响应时间</h3></div>
        <p>这里不再只看 CPU，而是看请求从到达到完成的全过程。</p>
        <div class="co-performance-table-wrap"><table class="co-performance-table co-performance-request-table"><thead><tr><th>请求</th><th>到达时刻</th><th>完成时刻</th><th>响应时间</th></tr></thead><tbody>${requestRows}</tbody></table></div>
        <div class="co-performance-system-result"><div><span>吞吐量</span><strong>${coPerformanceNumber(baseline.throughput)} 请求/秒</strong><p><code>3 个请求 ÷ ${coPerformanceNumber(CO_PERFORMANCE_WINDOW_MS / 1000)} 秒</code></p></div><div><span>平均响应时间</span><strong>${coPerformanceNumber(baseline.averageResponseMs)} ms</strong><p><code>(120 + 140 + 160) ÷ 3</code></p></div></div>
        <p class="co-performance-caution"><strong>注意：</strong>响应时间包含排队、CPU、内存和 I/O 等等待，不等于上面算出的 CPU 执行时间。</p>
      </section>

      <section class="co-performance-section co-performance-flops-section" aria-labelledby="performanceFlopsTitle">
        <div class="co-performance-section-heading"><span>浮点任务</span><h3 id="performanceFlopsTitle">FLOPS 只统计浮点运算</h3></div>
        <div class="co-performance-flops-example"><span>1 秒完成 1 × 10<sup>9</sup> 次浮点运算</span><b>=</b><strong>${coPerformanceFormatFlops(baseline.floatingOpsPerSecond)}</strong></div>
        <p>FLOPS 衡量浮点运算次数，不是指令条数。它适合描述科学计算、图形和 AI 等浮点任务，不能与 MIPS 直接换算。</p>
      </section>

      <footer class="co-performance-summary"><strong>把概念串起来</strong><p><code>IC × CPI</code> 决定程序要走几拍，<code>f</code> 决定每拍多快，因此得到 CPU 执行时间；<code>f / CPI</code> 得到 IPS，再换算为 MIPS。吞吐量和响应时间描述整个系统，FLOPS 则只看浮点运算。</p></footer>
    </div>
  </article>`;
}

function coFlagMetrics(resultSigned, resultUnsigned, width, flags = {}) {
  return [
    { label: "有符号值", value: resultSigned },
    { label: "无符号值", value: resultUnsigned },
    { label: "进位标志", value: flags.CF ?? "-" },
    { label: "溢出标志", value: flags.OF ?? "-" },
    { label: "零标志", value: flags.ZF ?? "-" },
    { label: "符号标志", value: flags.SF ?? "-" },
    { label: "位宽", value: `${width} 位` },
  ];
}

function coTraceAdd(unsignedA, unsignedB, width, carryIn = 0) {
  const aBits = coBitsOfUnsigned(unsignedA, width).split("").reverse().map(Number);
  const bBits = coBitsOfUnsigned(unsignedB, width).split("").reverse().map(Number);
  const result = [];
  const carries = [carryIn];
  for (let index = 0; index < width; index += 1) {
    const sum = aBits[index] + bBits[index] + carries[index];
    result[index] = sum & 1;
    carries[index + 1] = sum > 1 ? 1 : 0;
  }
  return {
    resultBits: result.slice().reverse().join(""),
    carryBits: carries.slice(0, width).reverse().join(""),
    carryOut: carries[width],
    carries,
  };
}

function coAdderVisual(title, aBits, bBits, trace, metrics, activeLsb = -1) {
  const activeIndex = activeLsb < 0 ? -1 : aBits.length - 1 - activeLsb;
  const states = activeIndex < 0 ? {} : { [activeIndex]: "active" };
  return coWordVisual(title, [
    coBitRow("进位输入", trace.carryBits, "每一列进入该位的进位", states),
    coBitRow("操作数甲", aBits, "被加数", states),
    coBitRow("操作数乙", bBits, "实际进入加法器的操作数", states),
    coBitRow("结果", trace.resultBits, "低位逐列相加后的结果", states),
  ], metrics, `最高位进位输出 = ${trace.carryOut}`);
}

function coCircuitBits(bits, { activeLsb = -1, goodLsbs = [] } = {}) {
  const good = new Set(goodLsbs);
  const width = String(bits).length;
  return String(bits).split("").map((bit, index) => {
    const lsb = width - 1 - index;
    const state = lsb === activeLsb ? "is-active" : good.has(lsb) ? "is-good" : "";
    return `<span class="co-circuit-bit ${state}"><i>${lsb}</i><b>${escapeHtml(bit)}</b></span>`;
  }).join("");
}

function coCircuitRegister(label, bits, caption, options = {}) {
  const state = options.state ? ` ${options.state}` : "";
  return `<section class="co-circuit-register${state}"><header><strong>${escapeHtml(label)}</strong><span>${escapeHtml(caption)}</span></header><div class="co-circuit-word" style="--circuit-bit-count:${String(bits).length}">${coCircuitBits(bits, options)}</div></section>`;
}

function coAdderDatapathVisual({ aBits, bBits, trace, sum, phase = "load", activeBit = -1 }) {
  const width = aBits.length;
  const computedBits = activeBit < 0 ? [] : Array.from({ length: activeBit + 1 }, (_, index) => index);
  const allBits = Array.from({ length: width }, (_, index) => index);
  const completedBits = phase === "write" ? allBits : computedBits;
  const partialResult = trace.resultBits.split("").map((bit, index) => {
    const lsb = width - 1 - index;
    return completedBits.includes(lsb) ? bit : "·";
  }).join("");
  const resultCarry = phase === "write" ? trace.carryOut : "·";
  const resultWord = `${resultCarry}${partialResult}`;
  const phaseText = phase === "load"
    ? "A、B 寄存器把操作数送到 ALU 输入端"
    : phase === "write"
      ? "ALU 输出写入结果寄存器"
      : `ALU 内部正在传播第 ${activeBit} 位进位`;
  const adders = [];
  for (let bit = width - 1; bit >= 0; bit -= 1) {
    const className = bit === activeBit ? "is-active" : completedBits.includes(bit) ? "is-good" : "";
    const displayIndex = width - 1 - bit;
    const ready = completedBits.includes(bit);
    adders.push(`<section class="co-full-adder ${className}"><span>FA${bit}</span><strong>${ready ? `${aBits[displayIndex]} + ${bBits[displayIndex]} + ${trace.carries[bit]}` : "等待进位"}</strong><small>${ready ? `S${bit}=${trace.resultBits[displayIndex]} · C${bit + 1}=${trace.carries[bit + 1]}` : `A${bit} / B${bit} / C${bit}`}</small></section>`);
    if (bit > 0) {
      const carryReady = activeBit >= bit - 1 || phase === "write";
      adders.push(`<span class="co-carry-link ${carryReady ? "is-good" : ""}"><b>←</b><small>C${bit}</small></span>`);
    }
  }
  const inputState = phase === "load" ? "is-active" : "";
  const aluState = phase === "propagate" ? "is-active" : phase === "write" ? "is-good" : "";
  const resultState = phase === "write" ? "is-good" : "";
  return `<div class="co-arithmetic-circuit co-adder-circuit">
    <header class="co-circuit-head"><div><span>四位加法数据通路</span><strong>${escapeHtml(phaseText)}</strong></div><code>ADD · ${escapeHtml(`${Number.parseInt(aBits, 2)} + ${Number.parseInt(bBits, 2)} = ${sum}`)}</code></header>
    <div class="co-circuit-status"><span>当前微操作</span><strong>${phase === "load" ? "A / B → ALU 输入锁存" : phase === "write" ? "ALU.OUT → C:S" : `FA${activeBit}：A${activeBit} + B${activeBit} + C${activeBit}`}</strong><em>${phase === "propagate" ? "组合传播，不是独立时钟拍" : "寄存器传送"}</em></div>
    <div class="co-adder-input-bank">
      ${coCircuitRegister("寄存器 A", aBits, "被加数", { activeLsb: activeBit, goodLsbs: completedBits, state: inputState })}
      ${coCircuitRegister("寄存器 B", bBits, "加数", { activeLsb: activeBit, goodLsbs: completedBits, state: inputState })}
    </div>
    <div class="co-datapath-arrow ${phase !== "write" ? "is-active" : ""}"><b>↓</b><span>A、B 并行进入 ALU</span></div>
    <section class="co-alu-unit ${aluState}">
      <header><span>ALU</span><strong>4 位串行进位加法器</strong><code>C0 = 0</code></header>
      <div class="co-adder-chain">${adders.join("")}</div>
    </section>
    <div class="co-datapath-arrow ${phase === "write" ? "is-active" : ""}"><b>↓</b><span>写回结果与最高位进位</span></div>
    <div class="co-adder-result-bank">${coCircuitRegister("结果寄存器 C:S", resultWord, "C4 · S3 S2 S1 S0", { goodLsbs: phase === "write" ? Array.from({ length: width + 1 }, (_, index) => index) : completedBits, state: resultState })}</div>
    <p class="co-circuit-note">FA0 的 C0 固定为 0，等价于半加器；FA1 到 FA3 接收低一位的进位，因此属于全加器。</p>
  </div>`;
}

function coCombinedRegisterBits(carry, accumulator, mq, width) {
  return `${carry}${coBitsOfUnsigned(BigInt(accumulator), width)}${coBitsOfUnsigned(BigInt(mq), width)}`;
}

function coMultiplierDatapathVisual({ phase, round, multiplicand, multiplier, accumulator, mq, carry, q0 = 0, accumulatorBefore = 0, addend = 0, aluSum = 0, shiftBefore = "", shiftAfter = "" }) {
  const width = CO_ARITHMETIC.width;
  const product = accumulator * (2 ** width) + mq;
  const phaseText = phase === "init"
    ? "装入 X 与 MQ，ACC、C 清零"
    : phase === "alu"
      ? `第 ${round} 轮：MQ0=${q0}，ALU 执行 ACC + ${q0 ? "X" : "0"}`
      : phase === "shift"
        ? `第 ${round} 轮：C:ACC:MQ 联合右移一位`
        : "四轮结束，从 ACC:MQ 读取乘积";
  const aluActive = phase === "alu";
  const shiftActive = phase === "shift";
  const finalState = phase === "final" ? "is-good" : "";
  const mqOptions = { activeLsb: phase === "alu" ? 0 : -1, state: shiftActive ? "is-active" : finalState };
  const accState = aluActive || shiftActive ? "is-active" : finalState;
  const xState = aluActive && q0 ? "is-active" : "";
  const aluFormula = phase === "alu"
    ? `${coBitsOfUnsigned(BigInt(accumulatorBefore), width)} + ${coBitsOfUnsigned(BigInt(addend), width)} = ${coBitsOfUnsigned(BigInt(aluSum), width + 1)}`
    : phase === "final"
      ? `ACC:MQ = ${coCombinedRegisterBits(0, accumulator, mq, width).slice(1)}`
      : phase === "shift"
        ? "本轮 ALU 已完成，数据转入移位器"
        : "等待 MQ0 控制信号";
  const mqControlValue = phase === "alu" ? q0 : phase === "shift" ? "✓" : "—";
  const mqControlText = phase === "alu"
    ? q0 ? "ALU 加 X" : "ALU 加 0"
    : phase === "shift"
      ? "本轮判定完成"
      : phase === "final"
        ? "控制结束"
        : "等待第一轮";
  const writebackValue = phase === "alu"
    ? `${carry}:${coBitsOfUnsigned(BigInt(accumulator), width)}`
    : phase === "shift" && shiftBefore
      ? `${shiftBefore[0]}:${shiftBefore.slice(1, width + 1)}`
      : phase === "final"
        ? "完成"
        : "等待";
  const shiftPanel = shiftBefore && shiftAfter
    ? `<section class="co-joint-shift is-active"><header><span>移位器</span><strong>C : ACC : MQ 整体逻辑右移 1 位</strong></header><div class="co-shift-comparison"><div><span>移位前</span><div class="co-combined-word">${coCircuitBits(shiftBefore)}</div><small>C · ACC · MQ</small></div><b>→</b><div><span>移位后</span><div class="co-combined-word">${coCircuitBits(shiftAfter, { goodLsbs: Array.from({ length: shiftAfter.length }, (_, index) => index) })}</div><small>最高位补 0，ACC0 进入 MQ3</small></div></div></section>`
    : `<section class="co-joint-shift ${phase === "final" ? "is-good" : ""}"><header><span>${phase === "final" ? "乘积" : "移位器"}</span><strong>${phase === "final" ? `ACC:MQ = ${product}` : "下一步对 C:ACC:MQ 联合右移"}</strong></header><div class="co-combined-word">${coCircuitBits(coCombinedRegisterBits(carry, accumulator, mq, width), { activeLsb: phase === "alu" ? 0 : -1 })}</div><p>${phase === "final" ? "最终乘积只读取 ACC 与 MQ，最左侧 C 不属于结果。" : "位组顺序：C | ACC3..0 | MQ3..0"}</p></section>`;
  return `<div class="co-arithmetic-circuit co-multiplier-circuit">
    <header class="co-circuit-head"><div><span>四位无符号乘法数据通路</span><strong>${escapeHtml(phaseText)}</strong></div><code>${escapeHtml(`${multiplicand} × ${multiplier}${phase === "final" ? ` = ${product}` : ""}`)}</code></header>
    <div class="co-circuit-status"><span>当前控制</span><strong>${phase === "alu" ? `MQ0=${q0} → ${q0 ? "选择 X" : "选择常数 0"}` : phase === "shift" ? "SHIFT = 1" : phase === "final" ? "DONE = 1" : "LOAD = 1"}</strong><em>${phase === "alu" ? "ALU 加法" : phase === "shift" ? "联合移位" : "寄存器传送"}</em></div>
    <div class="co-mul-register-bank">
      ${coCircuitRegister("C", String(carry), "进位触发器", { state: accState })}
      <span class="co-register-join ${shiftActive ? "is-active" : ""}"><b>→</b><small>C → ACC3</small></span>
      ${coCircuitRegister("ACC", coBitsOfUnsigned(BigInt(accumulator), width), "乘积高位 / ALU 累加器", { state: accState })}
      <span class="co-register-join ${shiftActive ? "is-active" : ""}"><b>→</b><small>ACC0 → MQ3</small></span>
      ${coCircuitRegister("MQ", coBitsOfUnsigned(BigInt(mq), width), "乘数 / 乘积低位", mqOptions)}
    </div>
    <div class="co-mq-control ${aluActive ? "is-active" : ""}"><span>读取 MQ0</span><strong>${mqControlValue}</strong><b>↓</b><em>${mqControlText}</em></div>
    <div class="co-mul-alu-path">
      ${coCircuitRegister("X", coBitsOfUnsigned(BigInt(multiplicand), width), "固定被乘数寄存器", { state: xState })}
      <span class="co-flow-arrow ${aluActive && q0 ? "is-active" : ""}">→</span>
      <div class="co-alu-stack"><span class="co-acc-feedback ${aluActive ? "is-active" : ""}"><b>${aluActive ? `ACC ${coBitsOfUnsigned(BigInt(accumulatorBefore), width)}` : "ACC"} ↓</b><small>ALU 输入 A</small></span><section class="co-alu-core ${aluActive ? "is-active" : phase === "final" ? "is-good" : ""}"><span>ALU</span><strong>ADD</strong><code>${escapeHtml(aluFormula)}</code></section></div>
      <span class="co-flow-arrow ${aluActive ? "is-active" : ""}">↗</span>
      <div class="co-writeback-label"><strong>回写 C:ACC</strong><span>${writebackValue}</span></div>
    </div>
    ${shiftPanel}
    <p class="co-circuit-note">每轮只做两件事：先由 MQ0 控制 ALU 是否累加 X，再把 C、ACC、MQ 当作一个整体右移。</p>
  </div>`;
}

function coSimpleArithmeticBits(bits, signed = false) {
  return String(bits).split("").map((bit, index) => `<span class="${signed && index === 0 ? "is-sign" : ""}">${escapeHtml(bit)}</span>`).join("");
}

function coSimpleArithmeticOperand(value) {
  return value < 0 ? `(${value})` : String(value);
}

function coSimpleArithmeticRows(rows = []) {
  return rows.map((row) => `<div class="co-basic-formula-row ${row.state || ""} ${row.dividerBefore ? "has-divider" : ""}">
    <b>${escapeHtml(row.operator || "")}</b>
    <code>${coSimpleArithmeticBits(row.bits, row.signed)}</code>
    <span>${escapeHtml(row.note || "")}</span>
  </div>`).join("");
}

function coSimpleOverflowMethods(methods) {
  if (!methods) return "";
  const overflow = Boolean(methods.overflow);
  const methodRows = methods.rows.map((method, index) => `<div class="co-overflow-method-row" role="listitem">
    <strong><b>${index + 1}</b>${escapeHtml(method.title)}</strong>
    <code>${escapeHtml(method.formula)}</code>
    <span>${escapeHtml(method.detail)}</span>
  </div>`).join("");
  return `<section class="co-overflow-methods ${overflow ? "is-overflow" : "is-safe"}" aria-label="三种加法溢出判别方法">
    <header><div><span>加法溢出判别</span><strong>三种方法判断同一个 V（即 OF）</strong></div><em>V=${overflow ? 1 : 0} · ${overflow ? "发生溢出" : "没有溢出"}</em></header>
    <div class="co-overflow-method-list" role="list">${methodRows}</div>
    <footer>三种方法的结果必须一致：V（即 OF）=0 表示无溢出，V（即 OF）=1 表示有溢出。</footer>
  </section>`;
}

function coSimpleArithmeticVisual({ operation, step, phase, decimalExpression, rows, rule, conclusion, overflow = false, signed = false, overflowMethods = null }) {
  const spec = CO_SIMPLE_OPERATIONS[operation] || CO_SIMPLE_OPERATIONS.add;
  const stateClass = overflow ? "is-overflow" : step === 3 ? "is-complete" : "";
  const progressText = step > 0 ? `第 ${step} / 3 步` : "等待输入";
  return `<article class="co-basic-arithmetic ${stateClass} ${overflowMethods ? "has-overflow-methods" : ""}" aria-label="${escapeHtml(spec.label)}算式演示">
    <header class="co-basic-head">
      <div><span>${escapeHtml(spec.label)}</span><strong>${escapeHtml(phase)}</strong></div>
      <em>${escapeHtml(progressText)}</em>
    </header>
    <section class="co-basic-decimal">
      <span>十进制算式</span>
      <strong>${escapeHtml(decimalExpression)}</strong>
    </section>
    <div class="co-basic-work">
      <section class="co-basic-binary">
        <header><strong>二进制${rows.some((row) => row.dividerBefore) ? "竖式" : "编码"}</strong><span>${signed ? "4 位补码" : "4 位无符号数，乘积用 8 位"}</span></header>
        <div class="co-basic-formula">${coSimpleArithmeticRows(rows)}</div>
      </section>
      <aside class="co-basic-rule">
        <span>这一步只记一句</span>
        <strong>${escapeHtml(rule)}</strong>
      </aside>
    </div>
    ${coSimpleOverflowMethods(overflowMethods)}
    <footer class="co-basic-conclusion"><span>${step === 3 ? "最终结果" : "当前结论"}</span><strong>${escapeHtml(conclusion)}</strong></footer>
  </article>`;
}

const CO_FLOAT32 = new Float32Array(1);
const CO_UINT32 = new Uint32Array(CO_FLOAT32.buffer);
const CO_FLOAT_EXPONENT_BIAS = 127;
const CO_FLOAT_EXPONENT_MAX = 255;
const CO_FLOAT_FRACTION_BITS = 23;
const CO_FLOAT_HIDDEN_BIT = 2 ** CO_FLOAT_FRACTION_BITS;
const CO_FLOAT_MIN_EXPONENT = -126;
const CO_FLOAT_MAX_EXPONENT = 127;
const CO_FLOAT_GRS_BITS = 3;

function coFloatBitsFromNumber(value) {
  CO_FLOAT32[0] = Number(value);
  return CO_UINT32[0] >>> 0;
}

function coFloatFromBits(bits) {
  CO_UINT32[0] = Number(bits) >>> 0;
  return CO_FLOAT32[0];
}

function coHex32(bits) {
  return `0x${(Number(bits) >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;
}

function coDecodeFloat32(bits) {
  const value = Number(bits) >>> 0;
  const sign = value >>> 31;
  const exponent = (value >>> 23) & 0xff;
  const fraction = value & 0x7fffff;
  const fractionBits = fraction.toString(2).padStart(23, "0");
  const exponentBits = exponent.toString(2).padStart(8, "0");
  const bitsText = value.toString(2).padStart(32, "0");
  let kind = "normal";
  let formula = `(-1)^${sign} × (1 + F/2^23) × 2^(${exponent} - 127)`;
  let mantissaInt = CO_FLOAT_HIDDEN_BIT + fraction;
  let unbiased = exponent - CO_FLOAT_EXPONENT_BIAS;
  if (exponent === 0 && fraction === 0) {
    kind = "zero";
    formula = `(-1)^${sign} × 0`;
    mantissaInt = 0;
    unbiased = null;
  } else if (exponent === 0) {
    kind = "subnormal";
    formula = `(-1)^${sign} × (F/2^23) × 2^-126`;
    mantissaInt = fraction;
    unbiased = CO_FLOAT_MIN_EXPONENT;
  } else if (exponent === CO_FLOAT_EXPONENT_MAX && fraction === 0) {
    kind = "infinity";
    formula = sign ? "-∞" : "+∞";
    mantissaInt = 0;
    unbiased = null;
  } else if (exponent === CO_FLOAT_EXPONENT_MAX) {
    kind = "nan";
    formula = "NaN（F ≠ 0，不表示实数）";
    mantissaInt = 0;
    unbiased = null;
  }
  const numberValue = coFloatFromBits(value);
  const valueText = kind === "nan"
    ? "NaN"
    : kind === "infinity"
      ? sign ? "-∞" : "+∞"
      : kind === "zero"
        ? sign ? "-0" : "+0"
        : String(numberValue);
  const signText = kind === "nan"
    ? "NaN 的符号位不表示数值正负"
    : kind === "zero"
      ? sign ? "负零" : "正零"
      : kind === "infinity"
        ? sign ? "负无穷大" : "正无穷大"
        : sign ? "负数" : "正数";
  const significandText = kind === "normal"
    ? `1.${fractionBits}`
    : kind === "subnormal"
      ? `0.${fractionBits}`
      : kind === "zero"
        ? "0"
        : "不适用";
  return {
    bits: value,
    bitsText,
    sign,
    signText,
    exponent,
    exponentBits,
    fraction,
    fractionBits,
    kind,
    formula,
    mantissaInt,
    unbiased,
    value: numberValue,
    valueText,
    significandText,
  };
}

function coFloatKindLabel(kind) {
  return {
    normal: "规格化数",
    zero: "零",
    subnormal: "非规格化数",
    infinity: "无穷大",
    nan: "非数值",
  }[kind] || kind;
}

function coFloatFieldVisual(label, bits, kind, bitHigh, detail) {
  const cells = String(bits).split("").map((bit, index) => `<span class="co-float-bit" aria-hidden="true"><b>${bit}</b><i>${bitHigh - index}</i></span>`).join("");
  return `<section class="co-float-field ${kind}" role="group" aria-label="${escapeHtml(`${label}：${bits}`)}"><header><strong>${escapeHtml(label)}</strong><span>${bits.length} 位</span></header><div class="co-float-field-bits" style="--field-count:${bits.length}">${cells}</div><p>${escapeHtml(detail)}</p></section>`;
}

function coFloatClassificationTable(info) {
  const rows = [
    { kind: "zero", condition: "E = 0，F = 0", type: "±0", rule: "(-1)^S × 0" },
    { kind: "subnormal", condition: "E = 0，F ≠ 0", type: "非规格化数", rule: "(-1)^S × (F/2^23) × 2^-126" },
    { kind: "normal", condition: "1 ≤ E ≤ 254", type: "规格化数", rule: "(-1)^S × (1 + F/2^23) × 2^(E-127)" },
    { kind: "infinity", condition: "E = 255，F = 0", type: "±∞", rule: "S = 0 为 +∞，S = 1 为 -∞" },
    { kind: "nan", condition: "E = 255，F ≠ 0", type: "NaN", rule: "F 携带状态/载荷，不参与实数计算" },
  ];
  return `<section class="co-float-classification" aria-labelledby="coFloatClassTitle"><header><strong id="coFloatClassTitle">先看 E，再看 F</strong><span>特殊值也由同一组 32 位字段判定</span></header><div class="co-float-class-table-wrap" tabindex="0" aria-label="IEEE 754 分类表，可横向滚动"><table><caption class="co-sr-only">IEEE 754 单精度字段分类规则</caption><thead><tr><th scope="col">阶码 / 尾数条件</th><th scope="col">类型</th><th scope="col">解释规则</th><th scope="col">状态</th></tr></thead><tbody>${rows.map((row) => `<tr class="${row.kind === info.kind ? "is-current" : ""}"><th scope="row"><code>${escapeHtml(row.condition)}</code></th><td><strong>${escapeHtml(row.type)}</strong></td><td>${escapeHtml(row.rule)}</td><td>${row.kind === info.kind ? `<b>当前：${escapeHtml(info.valueText)}</b>` : "—"}</td></tr>`).join("")}</tbody></table></div></section>`;
}

function coFloatVisual(info, metrics = [], options = {}) {
  const signBits = info.bitsText.slice(0, 1);
  const exponentBits = info.bitsText.slice(1, 9);
  const fractionBits = info.bitsText.slice(9);
  const exponentRule = info.kind === "normal"
    ? `${info.exponent} - ${CO_FLOAT_EXPONENT_BIAS} = ${info.unbiased}`
    : info.kind === "subnormal"
      ? `1 - ${CO_FLOAT_EXPONENT_BIAS} = ${CO_FLOAT_MIN_EXPONENT}`
      : info.exponent === 0
        ? "E = 0，零不使用阶码公式"
        : "E = 255，保留给无穷大或 NaN";
  const signRule = info.kind === "nan" ? "不作为数值正负解释" : `S = ${info.sign}，${info.signText}`;
  const fractionRule = info.kind === "nan"
    ? "F ≠ 0 表示 NaN，并携带状态/载荷"
    : info.kind === "infinity"
      ? "F = 0 与 E = 255 共同表示无穷大"
      : info.kind === "zero"
        ? "F = 0 与 E = 0 共同表示零"
        : "保存有效尾数的小数部分";
  const classTable = options.showClassification === false ? "" : coFloatClassificationTable(info);
  return `<div class="co-visual co-float-visual"><div class="co-float-header"><div><span>IEEE 754 · binary32</span><strong>${coHex32(info.bits)}</strong></div><em>${escapeHtml(coFloatKindLabel(info.kind))}</em></div>${metrics.length ? coMetrics(metrics) : ""}<div class="co-float-word-scroll" tabindex="0" aria-label="32 位单精度字段，可横向滚动"><div class="co-float-axis"><span>bit 31</span><span>bit 30 - 23</span><span>bit 22 - 0</span></div><div class="co-float-word">${coFloatFieldVisual("S · 符号", signBits, "sign", 31, signRule)}${coFloatFieldVisual("E · 阶码", exponentBits, "exponent", 30, `存储阶码 E = ${info.exponent}`)}${coFloatFieldVisual("F · 尾数", fractionBits, "fraction", 22, fractionRule)}</div></div><div class="co-float-decode"><div><span>符号规则</span><strong>${escapeHtml(signRule)}</strong></div><div><span>真实阶码</span><strong>${escapeHtml(exponentRule)}</strong></div><div><span>有效尾数</span><strong>${escapeHtml(info.significandText)}</strong></div></div>${classTable}<div class="co-float-equation"><span>数值解释</span><strong>${escapeHtml(info.formula)}</strong><small>当前解释：${escapeHtml(info.valueText)}</small></div></div>`;
}

function coFloatFlipSign(bits) {
  return ((Number(bits) >>> 0) ^ 0x80000000) >>> 0;
}

function coFloatShiftRightJam(value, shift) {
  const source = BigInt(value);
  if (shift <= 0) return source << BigInt(-shift);
  const distance = BigInt(shift);
  const shifted = source >> distance;
  const discardedMask = (1n << distance) - 1n;
  return (source & discardedMask) === 0n ? shifted : shifted | 1n;
}

function coFloatScaleWithJam(value, binaryPower) {
  return binaryPower >= 0
    ? BigInt(value) << BigInt(binaryPower)
    : coFloatShiftRightJam(value, -binaryPower);
}

function coFloatBitLength(value) {
  const magnitude = BigInt(value);
  return magnitude === 0n ? 0 : magnitude.toString(2).length;
}

function coFloatFormatExtended(value) {
  const magnitude = BigInt(value);
  const rawBits = magnitude.toString(2);
  const mainWidth = Math.max(CO_FLOAT_FRACTION_BITS + 1, rawBits.length - CO_FLOAT_GRS_BITS);
  const bits = rawBits.padStart(mainWidth + CO_FLOAT_GRS_BITS, "0");
  const main = bits.slice(0, -CO_FLOAT_GRS_BITS);
  const integerWidth = Math.max(1, main.length - CO_FLOAT_FRACTION_BITS);
  const grs = bits.slice(-CO_FLOAT_GRS_BITS).split("");
  return `${main.slice(0, integerWidth)}.${main.slice(integerWidth)}  |  G=${grs[0]} R=${grs[1]} S=${grs[2]}`;
}

function coFloatRoundToNearestEven(normalizedExtended) {
  const extended = BigInt(normalizedExtended);
  const retained = extended >> BigInt(CO_FLOAT_GRS_BITS);
  const guard = Number((extended >> 2n) & 1n);
  const round = Number((extended >> 1n) & 1n);
  const sticky = Number(extended & 1n);
  const retainedLsb = Number(retained & 1n);
  const increment = guard === 1 && (round === 1 || sticky === 1 || retainedLsb === 1);
  return {
    retained,
    retainedLsb,
    guard,
    round,
    sticky,
    increment,
    inexact: guard === 1 || round === 1 || sticky === 1,
    rounded: retained + (increment ? 1n : 0n),
  };
}

// 用精确二进制整数保存运算主线，再从同一主线提取 G/R/S，避免演示值与最终位串分叉。
function coFloat32AddTrace(aBits, sourceBBits, operation) {
  if (operation !== "add" && operation !== "sub") throw new Error("浮点运算类型必须是 add 或 sub。 ");
  const aInfo = coDecodeFloat32(aBits);
  const sourceBInfo = coDecodeFloat32(sourceBBits);
  const effectiveBBits = operation === "sub" ? coFloatFlipSign(sourceBBits) : Number(sourceBBits) >>> 0;
  const bInfo = coDecodeFloat32(effectiveBBits);
  const finiteKinds = new Set(["normal", "subnormal", "zero"]);
  if (!finiteKinds.has(aInfo.kind) || !finiteKinds.has(bInfo.kind)) {
    throw new Error("浮点加减实验请输入可表示为有限 binary32 的数。 ");
  }

  const aExponent = aInfo.kind === "normal" ? aInfo.unbiased : CO_FLOAT_MIN_EXPONENT;
  const bExponent = bInfo.kind === "normal" ? bInfo.unbiased : CO_FLOAT_MIN_EXPONENT;
  const aSignificand = BigInt(aInfo.mantissaInt);
  const bSignificand = BigInt(bInfo.mantissaInt);
  const targetExponent = Math.max(aExponent, bExponent);
  const aShift = targetExponent - aExponent;
  const bShift = targetExponent - bExponent;
  const aAligned = coFloatShiftRightJam(aSignificand << BigInt(CO_FLOAT_GRS_BITS), aShift);
  const bAligned = coFloatShiftRightJam(bSignificand << BigInt(CO_FLOAT_GRS_BITS), bShift);

  const minimumExponent = Math.min(aExponent, bExponent);
  const commonScale = minimumExponent - CO_FLOAT_FRACTION_BITS;
  const exactA = aSignificand << BigInt(aExponent - minimumExponent);
  const exactB = bSignificand << BigInt(bExponent - minimumExponent);
  const signedA = aInfo.sign ? -exactA : exactA;
  const signedB = bInfo.sign ? -exactB : exactB;
  const exactSum = signedA + signedB;
  const exactMagnitude = exactSum < 0n ? -exactSum : exactSum;
  const zeroSign = aInfo.sign === 1 && bInfo.sign === 1 ? 1 : 0;
  const resultSign = exactSum === 0n ? zeroSign : exactSum < 0n ? 1 : 0;
  const rawExtended = exactMagnitude === 0n
    ? 0n
    : coFloatScaleWithJam(exactMagnitude, commonScale - targetExponent + CO_FLOAT_FRACTION_BITS + CO_FLOAT_GRS_BITS);
  const exactExponent = exactMagnitude === 0n
    ? null
    : coFloatBitLength(exactMagnitude) - 1 + commonScale;
  const normalizedExponent = exactMagnitude === 0n
    ? targetExponent
    : Math.max(exactExponent, CO_FLOAT_MIN_EXPONENT);
  const normalizedExtended = exactMagnitude === 0n
    ? 0n
    : coFloatScaleWithJam(exactMagnitude, commonScale - normalizedExponent + CO_FLOAT_FRACTION_BITS + CO_FLOAT_GRS_BITS);
  const rounding = coFloatRoundToNearestEven(normalizedExtended);
  let roundedMantissa = rounding.rounded;
  let roundedExponent = normalizedExponent;
  let roundingCarry = false;
  if (exactMagnitude !== 0n && exactExponent >= CO_FLOAT_MIN_EXPONENT && roundedMantissa >= 1n << 24n) {
    roundedMantissa >>= 1n;
    roundedExponent += 1;
    roundingCarry = true;
  }

  const overflow = exactMagnitude !== 0n && roundedExponent > CO_FLOAT_MAX_EXPONENT;
  let exponentField = 0;
  let fractionField = 0;
  if (overflow) {
    exponentField = CO_FLOAT_EXPONENT_MAX;
  } else if (exactMagnitude !== 0n && roundedMantissa !== 0n) {
    if (roundedExponent === CO_FLOAT_MIN_EXPONENT && roundedMantissa < BigInt(CO_FLOAT_HIDDEN_BIT)) {
      fractionField = Number(roundedMantissa);
    } else {
      exponentField = roundedExponent + CO_FLOAT_EXPONENT_BIAS;
      fractionField = Number(roundedMantissa - BigInt(CO_FLOAT_HIDDEN_BIT));
    }
  }
  const resultBits = ((resultSign ? 0x80000000 : 0) + exponentField * CO_FLOAT_HIDDEN_BIT + fractionField) >>> 0;
  const resultInfo = coDecodeFloat32(resultBits);
  const expectedValue = Math.fround(coFloatFromBits(aBits) + coFloatFromBits(effectiveBBits));
  const expectedBits = coFloatBitsFromNumber(expectedValue);
  if (resultBits !== expectedBits) throw new Error("浮点追踪结果校验失败，请更换输入后重试。 ");
  const underflow = exactMagnitude !== 0n
    && (resultInfo.kind === "subnormal" || resultInfo.kind === "zero")
    && rounding.inexact;
  const resultInexact = rounding.inexact || overflow;

  return {
    operation,
    aInfo,
    sourceBInfo,
    bInfo,
    effectiveBBits,
    aExponent,
    bExponent,
    targetExponent,
    aShift,
    bShift,
    aAligned,
    bAligned,
    exactSum,
    exactMagnitude,
    rawExtended,
    resultSign,
    exactExponent,
    normalizedExponent,
    normalizedExtended,
    rounding,
    roundedMantissa,
    roundedExponent,
    roundingCarry,
    overflow,
    underflow,
    resultInexact,
    resultBits,
    resultInfo,
  };
}

const CO_FLOAT_ADD_STAGES = ["对阶", "尾数加减", "尾数规格化", "舍入", "溢出判断"];

function coFloatAddProcess(stageIndex) {
  return `<div class="co-float-process-scroll" tabindex="0" aria-label="浮点加减五阶段流程，可横向滚动"><ol class="co-float-process">${CO_FLOAT_ADD_STAGES.map((label, index) => {
    const state = index < stageIndex ? "is-done" : index === stageIndex ? "is-current" : "";
    const stateText = index < stageIndex ? "已完成" : index === stageIndex ? "当前" : "待执行";
    return `<li class="${state}"><b>${index + 1}</b><span>${escapeHtml(label)}</span><small>${stateText}</small></li>`;
  }).join("")}</ol></div>`;
}

function coFloatAddOperandTable(trace) {
  const rows = [
    { label: "A", info: trace.aInfo, exponent: trace.aExponent, shift: trace.aShift, aligned: trace.aAligned },
    { label: trace.operation === "sub" ? "−B（翻转符号位）" : "B", info: trace.bInfo, exponent: trace.bExponent, shift: trace.bShift, aligned: trace.bAligned },
  ];
  return `<div class="co-float-register-scroll" tabindex="0" aria-label="操作数寄存器，可横向滚动"><table class="co-float-register-table"><caption class="co-sr-only">浮点加减操作数的字段与对阶结果</caption><thead><tr><th scope="col">操作数</th><th scope="col">S</th><th scope="col">E 字段</th><th scope="col">对阶有效阶码</th><th scope="col">有效尾数</th><th scope="col">对阶后尾数 · GRS</th></tr></thead><tbody>${rows.map((row) => `<tr><th scope="row">${escapeHtml(row.label)}</th><td><code>${row.info.sign}</code></td><td><code>${escapeHtml(row.info.exponentBits)}</code></td><td><code>${row.exponent}</code>${row.info.kind === "zero" ? "<small>零无真实阶码，运算中按 −126 对齐</small>" : ""}</td><td><code>${escapeHtml(row.info.significandText)}</code></td><td><code>${escapeHtml(coFloatFormatExtended(row.aligned))}</code><small>${row.shift ? `右移 ${row.shift} 位` : "不移动"}</small></td></tr>`).join("")}</tbody></table></div>`;
}

function coFloatResultWord(info) {
  return `<div class="co-float-result-scroll" tabindex="0" aria-label="最终 32 位结果，可横向滚动"><div class="co-float-result-word" role="group" aria-label="结果位串 ${info.bitsText}"><span class="sign"><small>S</small><b>${info.bitsText.slice(0, 1)}</b></span><span class="exponent"><small>E</small><b>${info.bitsText.slice(1, 9)}</b></span><span class="fraction"><small>F</small><b>${info.bitsText.slice(9)}</b></span></div></div>`;
}

function coFloatAddStageBody(trace, stageIndex) {
  const signA = trace.aInfo.sign ? "−" : "+";
  const signB = trace.bInfo.sign ? "−" : "+";
  const rawSign = trace.resultSign ? "−" : "+";
  if (stageIndex === 0) {
    const shiftTarget = trace.aShift > trace.bShift ? "A" : trace.bShift > trace.aShift ? "B" : "两数阶码相同";
    return `<section class="co-float-stage-work"><header><span>目标有效阶码</span><strong>E_eff = ${trace.targetExponent}</strong><small>${shiftTarget === "两数阶码相同" ? shiftTarget : `${shiftTarget} 的尾数向右移动`}</small></header><div class="co-float-stage-rule"><b>ΔE_eff = |${trace.aExponent} − ${trace.bExponent}| = ${Math.abs(trace.aExponent - trace.bExponent)}</b><span>E_eff 是对阶使用的有效阶码；零在运算中按 −126 对齐。右移位压入 G、R、S。</span></div></section>`;
  }
  if (stageIndex === 1) {
    const operationName = trace.aInfo.sign === trace.bInfo.sign ? "同号，尾数相加" : "异号，尾数相减";
    return `<section class="co-float-stage-work"><header><span>运算规则</span><strong>${operationName}</strong><small>结果符号 = ${trace.resultSign ? "负" : "正"}</small></header><div class="co-float-mantissa-operation"><code>${signA} ${escapeHtml(coFloatFormatExtended(trace.aAligned))}</code><code>${signB} ${escapeHtml(coFloatFormatExtended(trace.bAligned))}</code><b></b><code>${rawSign} ${escapeHtml(coFloatFormatExtended(trace.rawExtended))}</code></div><p>这里保留的是尚未规格化的尾数，阶码暂时仍为 <code>${trace.targetExponent}</code>。</p></section>`;
  }
  if (stageIndex === 2) {
    let action = "尾数已经是 1.x，阶码不变";
    if (trace.exactMagnitude === 0n) action = "尾数完全抵消，规格化结果为 0";
    else if (trace.exactExponent > trace.targetExponent) action = `尾数右移 ${trace.exactExponent - trace.targetExponent} 位，阶码增至 ${trace.normalizedExponent}`;
    else if (trace.exactExponent < CO_FLOAT_MIN_EXPONENT) action = `阶码到 ${CO_FLOAT_MIN_EXPONENT} 后停止左移，结果进入非规格化区`;
    else if (trace.exactExponent < trace.targetExponent) action = `尾数左移 ${trace.targetExponent - trace.exactExponent} 位，阶码减至 ${trace.normalizedExponent}`;
    const normalizedExponentText = trace.exactMagnitude === 0n ? "不适用" : trace.normalizedExponent;
    return `<section class="co-float-stage-work"><header><span>规格化动作</span><strong>${escapeHtml(action)}</strong><small>尾数移动一位，阶码必须反向补偿一位</small></header><div class="co-float-normalize"><div><span>规格化前</span><code>${rawSign} ${escapeHtml(coFloatFormatExtended(trace.rawExtended))}</code><small>E = ${trace.targetExponent}</small></div><b aria-hidden="true">→</b><div><span>规格化后</span><code>${rawSign} ${escapeHtml(coFloatFormatExtended(trace.normalizedExtended))}</code><small>E = ${normalizedExponentText}</small></div></div></section>`;
  }
  if (stageIndex === 3) {
    const rounding = trace.rounding;
    const decision = rounding.increment
      ? "G=1 且满足进位条件，保留尾数 +1"
      : rounding.inexact
        ? "存在移出位，但不足以进位"
        : trace.overflow
          ? "G/R/S 全 0，尾数无需进位；下一步仍需检查阶码范围"
          : "G/R/S 全 0，尾数无需舍入";
    const retainedBits = rounding.retained.toString(2).padStart(24, "0");
    const roundedBits = trace.roundedMantissa.toString(2).padStart(24, "0");
    return `<section class="co-float-stage-work"><header><span>舍入模式</span><strong>RNE · 就近舍入，遇中间值取偶数</strong><small>${escapeHtml(decision)}</small></header><div class="co-float-round-register"><div class="kept"><span>候选保留位（含隐藏位位置）</span><code>${escapeHtml(retainedBits)}</code><small>最低保留位 LSB = ${rounding.retainedLsb}</small></div><div class="grs"><span>附加位</span><b><i>G</i>${rounding.guard}</b><b><i>R</i>${rounding.round}</b><b><i>S</i>${rounding.sticky}</b></div><div class="round-result"><span>${rounding.increment ? "进位后" : "保持不变"}</span><code>${escapeHtml(roundedBits)}</code><small>${trace.roundingCarry ? "舍入产生最高位进位，阶码再加 1" : "未产生额外阶码进位"}</small></div></div><p><code>进位 = G ∧ (R ∨ S ∨ LSB)</code></p></section>`;
  }
  const finalInfo = trace.resultInfo;
  const exponentCheck = trace.exactMagnitude === 0n
    ? "尾数完全抵消为 0，不发生阶码上溢"
    : trace.overflow
      ? `${trace.roundedExponent} > ${CO_FLOAT_MAX_EXPONENT}，发生上溢`
      : `${trace.roundedExponent} ≤ ${CO_FLOAT_MAX_EXPONENT}，无上溢`;
  const rangeText = trace.underflow ? "结果微小且不精确，触发下溢" : finalInfo.kind === "subnormal" ? "结果是非规格化数，但本次结果精确" : "未触发下溢";
  return `<section class="co-float-stage-work"><header><span>写回 binary32</span><strong>${escapeHtml(finalInfo.valueText)} · ${coHex32(finalInfo.bits)}</strong><small>${escapeHtml(coFloatKindLabel(finalInfo.kind))}</small></header><div class="co-float-boundary-checks"><div class="${trace.overflow ? "is-alert" : "is-ok"}"><span>阶码上溢</span><strong>${escapeHtml(exponentCheck)}</strong></div><div class="${trace.underflow ? "is-alert" : "is-ok"}"><span>微小结果</span><strong>${escapeHtml(rangeText)}</strong></div><div class="${trace.resultInexact ? "is-warn" : "is-ok"}"><span>精确性</span><strong>${trace.resultInexact ? "舍入或上溢后写回，结果不精确" : "结果可被 binary32 精确表示"}</strong></div></div>${coFloatResultWord(finalInfo)}<footer><span>最终结果</span><strong>${escapeHtml(finalInfo.valueText)}</strong><code>${coHex32(finalInfo.bits)}</code></footer></section>`;
}

function coFloatAddVisual(trace, stageIndex) {
  const operator = trace.operation === "sub" ? "−" : "+";
  const expression = `${trace.aInfo.valueText} ${operator} ${trace.sourceBInfo.valueText}`;
  return `<article class="co-float-add-visual">${coFloatAddProcess(stageIndex)}<header class="co-float-add-expression"><span>binary32 运算</span><strong>${escapeHtml(expression)}</strong><small>输入先量化为单精度，再进入运算器</small></header>${coFloatAddOperandTable(trace)}${coFloatAddStageBody(trace, stageIndex)}</article>`;
}

class CoBaseLab {
  constructor(summary) {
    this.lastSummary = summary;
  }
  summary() { return this.lastSummary; }
  unsupported(title, text) {
    this.lastSummary = "输入暂不支持";
    return [demoStep("边界", title, text, "第一版只演示课堂主路径，边界值会明确提示。", conceptVisual([
      { title: "未执行", text, meta: "暂不支持", kind: "bad" },
      { title: "建议", text: "换成有限规格化数或较小整数后再演示。", meta: "推荐路径", kind: "path" },
    ]))];
  }
}

const CO_BUILD_DEFAULT_MESSAGE = "Hello, 408!";

const CO_PERFORMANCE_WINDOW_MS = 360;
const CO_PERFORMANCE_FLOATING_OPS_PER_SECOND = 1e9;
const CO_PERFORMANCE_REQUESTS = [
  { label: "请求 A", arrivalMs: 0, startMs: 0, finishMs: 120 },
  { label: "请求 B", arrivalMs: 100, startMs: 120, finishMs: 240 },
  { label: "请求 C", arrivalMs: 200, startMs: 240, finishMs: 360 },
];
const CO_PERFORMANCE_CASES = [
  { id: "baseline", label: "基准程序", frequencyGHz: 1, instructionCount: 100, averageCpi: 2 },
  { id: "frequency", label: "主频翻倍", frequencyGHz: 2, instructionCount: 100, averageCpi: 2 },
  { id: "cpi", label: "CPI 降低", frequencyGHz: 1, instructionCount: 100, averageCpi: 1 },
  { id: "instructions", label: "指令数减半", frequencyGHz: 1, instructionCount: 50, averageCpi: 2 },
];

// 使用固定课堂模型，避免浏览器真实跑分受设备和后台任务影响。
function coPerformanceMetrics(caseData) {
  const totalCycles = caseData.instructionCount * caseData.averageCpi;
  const clockPeriodNs = 1 / caseData.frequencyGHz;
  const executionTimeNs = totalCycles * clockPeriodNs;
  const ips = (caseData.frequencyGHz * 1e9) / caseData.averageCpi;
  const responseTimes = CO_PERFORMANCE_REQUESTS.map((request) => request.finishMs - request.arrivalMs);
  return {
    ...caseData,
    totalCycles,
    clockPeriodNs,
    executionTimeNs,
    ips,
    mips: ips / 1e6,
    floatingOpsPerSecond: CO_PERFORMANCE_FLOATING_OPS_PER_SECOND,
    throughput: CO_PERFORMANCE_REQUESTS.length / (CO_PERFORMANCE_WINDOW_MS / 1000),
    averageResponseMs: responseTimes.reduce((total, value) => total + value, 0) / responseTimes.length,
    maxResponseMs: Math.max(...responseTimes),
  };
}

function coBuildLine(code = "", annotation = "") {
  return { code, annotation };
}

function coBuildCodeLines(lines, focusLines = []) {
  const focus = new Set(focusLines);
  return lines.map((line, index) => {
    const entry = typeof line === "string" ? coBuildLine(line) : line;
    const code = entry.code || "";
    const annotation = entry.annotation || "";
    const classes = [
      "co-build-code-line",
      focus.has(index) ? "is-focus" : "",
      annotation ? "has-annotation" : "",
      !code && annotation ? "is-comment-only" : "",
      !code && !annotation ? "is-empty" : "",
    ].filter(Boolean).join(" ");
    const note = annotation ? `<span class="co-build-code-note">${escapeHtml(annotation)}</span>` : "";
    return `<span class="${classes}"><i aria-hidden="true">${String(index + 1).padStart(2, "0")}</i><code>${escapeHtml(code || " ")}</code>${note}</span>`;
  }).join("");
}

function coBuildArtifactPanel(role, artifact) {
  return `<section class="co-build-file-panel ${artifact.tone || ""}" aria-label="${escapeHtml(`${role} ${artifact.file}`)}">
    <header><div><span>${escapeHtml(role)}</span><strong>${escapeHtml(artifact.file)}</strong></div><em>${escapeHtml(artifact.kind)}</em></header>
    <p>${escapeHtml(artifact.note)}</p>
    <pre>${coBuildCodeLines(artifact.lines, artifact.focus)}</pre>
  </section>`;
}

function coBuildStages() {
  const source = [
    coBuildLine("#include <stdio.h>", "引入 printf 的函数声明"),
    coBuildLine(`#define MESSAGE "${CO_BUILD_DEFAULT_MESSAGE}"`, "定义一个文本宏"),
    coBuildLine(),
    coBuildLine("int main(void) {"),
    coBuildLine("    printf(\"%s\\n\", MESSAGE);", "调用 printf，并使用 MESSAGE 宏"),
    coBuildLine("    return 0;", "main 正常结束"),
    coBuildLine("}"),
  ];
  const preprocessed = [
    coBuildLine("extern int printf(const char *format, ...);", "stdio.h 展开后的关键声明"),
    coBuildLine(),
    coBuildLine("int main(void) {"),
    coBuildLine(`    printf("%s\\n", "${CO_BUILD_DEFAULT_MESSAGE}");`, "MESSAGE 已被替换"),
    coBuildLine("    return 0;", "普通 C 语句保持不变"),
    coBuildLine("}"),
  ];
  const assembly = [
    coBuildLine("", "AT&T 语法：源操作数在前，目标寄存器在后"),
    coBuildLine(".section .rodata", "只读数据区域"),
    coBuildLine(`.LC0: .string "${CO_BUILD_DEFAULT_MESSAGE}"`, "printf 的第 2 个参数"),
    coBuildLine(".LC1: .string \"%s\\n\"", "printf 的第 1 个参数（格式串）"),
    coBuildLine(".section .text", "机器指令区域"),
    coBuildLine(".globl main", "让链接器能够找到 main"),
    coBuildLine("main:", "main 函数入口"),
    coBuildLine("    leaq .LC0(%rip), %rsi", "rsi = 字符串 .LC0 的地址"),
    coBuildLine("    leaq .LC1(%rip), %rdi", "rdi = 格式串 .LC1 的地址"),
    coBuildLine("    xorl %eax, %eax", "eax 清零：printf 没有浮点参数"),
    coBuildLine("    call printf@PLT", "调用外部函数 printf"),
    coBuildLine("    xorl %eax, %eax", "eax 清零：main 返回 0"),
    coBuildLine("    ret", "返回调用者"),
  ];
  const objectFile = [
    coBuildLine("文件类型", "可重定位目标文件（二进制）"),
    coBuildLine("地址占位", "00 00 00 00 表示待修正地址，不是最终地址"),
    coBuildLine("48 8D 35 00 00 00 00    leaq .LC0, %rsi", ".LC0 地址等待修正"),
    coBuildLine("48 8D 3D 00 00 00 00    leaq .LC1, %rdi", ".LC1 地址等待修正"),
    coBuildLine("31 C0                   xorl %eax, %eax", "eax 清零：无浮点参数"),
    coBuildLine("E8 00 00 00 00          call printf", "printf 地址等待修正"),
    coBuildLine("31 C0                   xorl %eax, %eax", "eax 清零：main 返回 0"),
    coBuildLine("C3                      ret", "返回调用者"),
    coBuildLine("符号 main", "已定义"),
    coBuildLine("符号 printf", "未定义"),
    coBuildLine("重定位记录", ".LC0、.LC1 和 printf 的地址需要链接器填写"),
  ];
  const executable = [
    coBuildLine("文件类型", "可执行文件"),
    coBuildLine("程序入口", "已确定"),
    coBuildLine("代码布局", "启动代码 + main"),
    coBuildLine("只读数据", `"${CO_BUILD_DEFAULT_MESSAGE}"`),
    coBuildLine("外部函数", "printf 已建立链接关系"),
    coBuildLine("保存位置", "磁盘文件 ./hello"),
  ];
  const process = [
    coBuildLine("进程的虚拟内存"),
    coBuildLine("代码区", "main 的机器指令"),
    coBuildLine("只读数据区", `"${CO_BUILD_DEFAULT_MESSAGE}"`),
    coBuildLine("共享库", "C 标准库"),
    coBuildLine("运行时栈", "函数调用现场"),
    coBuildLine("处理器", "从程序入口开始取指"),
    coBuildLine(),
    coBuildLine("$ ./hello"),
    coBuildLine(CO_BUILD_DEFAULT_MESSAGE),
    coBuildLine("$ echo $?  ->  0"),
  ];

  return [
    {
      tag: "预处理",
      title: "第 1 步：预处理",
      context: "生成可执行文件 · 1 / 4",
      input: { file: "hello.c", kind: "C 源程序 · 文本", note: "实际示例源文件", lines: source, focus: [0, 1, 4] },
      output: { file: "hello.i", kind: "修改后的 C 源程序 · 文本", note: "课堂关键片段：真实 hello.i 还包含大量头文件内容", lines: preprocessed, focus: [0, 3], tone: "is-output" },
      tool: "预处理器 cpp",
      command: "gcc -E hello.c -o hello.i",
      oneThing: "只处理以 # 开头的预处理指令，不翻译普通 C 语句。",
      watch: "#define 消失，MESSAGE 被替换成字符串；#include 变成 printf 的声明。",
      result: "得到 hello.i，它仍然是 C 文本。",
      missing: "处理器仍然看不懂 C 语言。",
      next: "编译器把 C 语义翻译成汇编语言。",
      advanced: ["真实 hello.i 往往很长，因为头文件会递归展开。", "条件编译和注释也在这个阶段处理。"],
    },
    {
      tag: "编译",
      title: "第 2 步：编译",
      context: "生成可执行文件 · 2 / 4",
      input: { file: "hello.i", kind: "修改后的 C 源程序 · 文本", note: "课堂关键片段", lines: preprocessed, focus: [2, 3] },
      output: { file: "hello.s", kind: "汇编语言源程序 · 文本", note: "x86-64 课堂关键片段；先读每行右侧中文注释", lines: assembly, focus: [6, 7, 8, 9, 10, 11, 12], tone: "is-output" },
      tool: "编译器 cc1",
      command: "gcc -S hello.i -o hello.s",
      oneThing: "理解 C 程序的含义，并把它翻译成目标处理器的汇编指令。",
      watch: "先看右侧注释：leaq 负责取地址，xorl 负责清零，call 负责调用 printf。",
      result: "得到 hello.s，它仍然是可阅读的文本。",
      missing: "汇编助记符还不是处理器能直接执行的二进制编码。",
      next: "汇编器把每条助记符编码成机器字节。",
      advanced: ["这里的“编译”采用教材中的狭义含义：C 语言翻译为汇编语言。", "寄存器名称和指令形式取决于目标处理器与编译器。"],
    },
    {
      tag: "汇编",
      title: "第 3 步：汇编",
      context: "生成可执行文件 · 3 / 4",
      input: { file: "hello.s", kind: "汇编语言源程序 · 文本", note: "x86-64 课堂关键片段；每行右侧是中文解释", lines: assembly, focus: [6, 7, 8, 9, 10, 11, 12] },
      output: { file: "hello.o", kind: "可重定位目标文件 · 二进制", note: "结构化教学视图：00 是地址占位，链接时再修正", lines: objectFile, focus: [1, 2, 3, 4, 5, 6, 7, 9, 10], tone: "is-binary" },
      tool: "汇编器 as",
      command: "gcc -c hello.s -o hello.o",
      oneThing: "把汇编助记符逐条编码为处理器能够识别的机器字节。",
      watch: "机器指令已经编码；所有 00 地址占位都由重定位记录说明，链接器稍后填写。",
      result: "得到 hello.o，机器码已经出现。",
      missing: "printf 在别处，调用地址尚未确定，所以 hello.o 还不能运行。",
      next: "链接器把外部文件合并起来，并修正未知地址。",
      advanced: ["目标文件还保存节表、符号表和重定位信息。", "E8 后面的占位值会在链接阶段根据最终地址修正。"],
    },
    {
      tag: "链接",
      title: "第 4 步：链接",
      context: "生成可执行文件 · 4 / 4",
      input: { file: "hello.o + 运行库", kind: "多个二进制目标文件", note: "重点观察 printf 从未知变为可连接", lines: objectFile.slice(8), focus: [1, 2] },
      output: { file: "hello", kind: "可执行文件 · 二进制", note: "结构化教学视图", lines: executable, focus: [1, 2, 4, 5], tone: "is-binary" },
      tool: "链接器 ld（由 gcc 驱动）",
      command: "gcc hello.o -o hello",
      oneThing: "合并目标文件和运行库，确定整体布局，并修正尚未确定的地址。",
      watch: "printf 从“未定义、地址待修正”变成“已经建立链接关系”。",
      result: "得到磁盘上的可执行文件 hello。",
      missing: "它现在只是文件，还没有进入内存，也没有被处理器执行。",
      next: "运行验证：操作系统把 hello 装入内存并创建进程。",
      advanced: ["gcc 会自动加入启动代码和 C 标准库，因此课堂命令不直接写 ld。", "PIE、PLT/GOT、crt 和动态链接细节属于后续深入内容。"],
    },
    {
      tag: "运行验证",
      title: "运行验证：可执行文件成为进程",
      context: "运行验证 · 不属于前面的四个生成步骤",
      input: { file: "hello", kind: "磁盘上的可执行文件", note: "链接阶段的最终产物", lines: executable, focus: [0, 5] },
      output: { file: "进程 + 终端输出", kind: "内存中的运行实例", note: "文件仍在磁盘上，操作系统另外创建进程", lines: process, focus: [0, 5, 7, 8, 9], tone: "is-running" },
      tool: "操作系统装载器 + CPU",
      command: "./hello",
      oneThing: "把可执行文件映射到内存，创建进程，然后让处理器从程序入口开始取指。",
      watch: "hello 文件本身没有变；新增的是一个运行中的进程，并产生终端输出。",
      result: `终端输出 ${CO_BUILD_DEFAULT_MESSAGE}，程序返回 0。`,
      missing: "没有缺口：程序已经成功运行。",
      next: "回到第 1 步，用“输入、工具、输出、还缺什么”复述全流程。",
      advanced: ["更精确的路径是 shell 发起执行请求，内核创建进程，装载器建立内存映射。", "程序通常先进入运行库启动代码，再调用 main；这些细节不影响本节主线。"],
    },
  ];
}

function coBuildStageVisual(stage) {
  const advanced = stage.advanced.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<article class="co-build-lesson">
    <p class="co-build-simulation-note">课堂关键片段 · 页面不会实际调用 GCC · 命令与概念采用 GCC/Linux 教学路径</p>
    <header class="co-build-transform">
      <span>${escapeHtml(stage.context)}</span>
      <div class="co-build-equation">
        <div><small>输入</small><strong>${escapeHtml(stage.input.file)}</strong><em>${escapeHtml(stage.input.kind)}</em></div>
        <div class="co-build-tool"><strong>${escapeHtml(stage.tool)}</strong><code>$ ${escapeHtml(stage.command)}</code><i aria-hidden="true">→</i></div>
        <div><small>输出</small><strong>${escapeHtml(stage.output.file)}</strong><em>${escapeHtml(stage.output.kind)}</em></div>
      </div>
    </header>
    <section class="co-build-one-thing"><span>本步只做一件事</span><strong>${escapeHtml(stage.oneThing)}</strong></section>
    <div class="co-build-compare">
      ${coBuildArtifactPanel("输入", stage.input)}
      ${coBuildArtifactPanel("输出", stage.output)}
    </div>
    <section class="co-build-watch"><span>请盯住这一处变化</span><strong>${escapeHtml(stage.watch)}</strong></section>
    <section class="co-build-bridge" aria-label="本阶段结论">
      <div><span>现在得到</span><strong>${escapeHtml(stage.result)}</strong></div>
      <div><span>还缺什么</span><strong>${escapeHtml(stage.missing)}</strong></div>
      <div><span>接下来</span><strong>${escapeHtml(stage.next)}</strong></div>
    </section>
    <details class="co-build-deep-dive"><summary>进一步了解</summary><ul>${advanced}</ul></details>
  </article>`;
}

class CoBuildPipelineLab extends CoBaseLab {
  constructor() { super("四步生成 + 运行验证"); }
  intro() { return this.run()[0]; }
  run() {
    const stages = coBuildStages();
    this.lastSummary = "四步生成 + 运行验证";
    return stages.map((stage) => demoStep(stage.tag, stage.title, stage.oneThing, stage.watch, coBuildStageVisual(stage)));
  }
}

const CO_HARDWARE_INSTRUCTIONS = [
  { address: 0, name: "取数", opcode: "000001", addrCode: "0000000101", operandAddress: 5, comment: "取数 a 至 ACC", formula: "LOAD 5: M[5] -> ACC", accAfter: "2" },
  { address: 1, name: "乘法", opcode: "000100", addrCode: "0000000110", operandAddress: 6, comment: "乘 b 得 ab，存于 ACC", formula: "MUL 6: ACC * M[6] -> ACC", accAfter: "6" },
  { address: 2, name: "加法", opcode: "000011", addrCode: "0000000111", operandAddress: 7, comment: "加 c 得 ab+c，存于 ACC", formula: "ADD 7: ACC + M[7] -> ACC", accAfter: "7" },
  { address: 3, name: "存数", opcode: "000010", addrCode: "0000001000", operandAddress: 8, comment: "将 ab+c 存于主存单元", formula: "STORE 8: ACC -> M[8]", accAfter: "7" },
  { address: 4, name: "停机", opcode: "000110", addrCode: "0000000000", operandAddress: null, comment: "停机", formula: "HALT", accAfter: "7" },
];

const CO_HARDWARE_DATA = [
  { address: 5, bits: "0000000000000010", comment: "原始数据 a=2" },
  { address: 6, bits: "0000000000000011", comment: "原始数据 b=3" },
  { address: 7, bits: "0000000000000001", comment: "原始数据 c=1" },
  { address: 8, bits: "0000000000000000", comment: "结果 y=0" },
];

const CO_HARDWARE_MICROS = [
  { id: "pc-mar", no: "#1", phase: "取指", formula: "(PC) -> MAR", effect: "把指令地址送入 MAR" },
  { id: "mem-mdr", no: "#3", phase: "取指", formula: "M(MAR) -> MDR", effect: "按 MAR 地址读出主存内容" },
  { id: "mdr-ir", no: "#4", phase: "取指", formula: "(MDR) -> IR", effect: "把指令送入 IR" },
  { id: "ir-cu", no: "#5", phase: "译码", formula: "OP(IR) -> CU", effect: "操作码送 CU 分析" },
  { id: "ir-mar", no: "#6", phase: "执行", formula: "Ad(IR) -> MAR", effect: "地址码送 MAR" },
  { id: "data-mdr", no: "#8", phase: "执行", formula: "M(MAR) -> MDR", effect: "读出操作数" },
  { id: "mdr-acc", no: "#9", phase: "执行", formula: "(MDR) -> ACC", effect: "操作数写入 ACC" },
];

const CO_HARDWARE_ROUTE_LABELS = [
  { id: "pc-mar", label: "1", x: 546, y: 352 },
  { id: "mar-memory", label: "2", x: 670, y: 248 },
  { id: "memory-mdr", label: "3", x: 872, y: 252 },
  { id: "mdr-ir", label: "4", x: 604, y: 298 },
  { id: "ir-cu", label: "5", x: 456, y: 236 },
  { id: "ir-mar", label: "6", x: 552, y: 92 },
  { id: "data-mdr", label: "8", x: 782, y: 234 },
  { id: "mdr-acc", label: "9", x: 458, y: 420 },
  { id: "acc-alu", label: "ALU", x: 164, y: 244 },
  { id: "acc-memory", label: "写回", x: 640, y: 420 },
];

function coHardwareInstructionWord(instruction) {
  return `${instruction.opcode} ${instruction.addrCode}`;
}

function coHardwareDataBits(snapshot, row) {
  if (row.address === 8 && snapshot.memoryYBits) return snapshot.memoryYBits;
  return row.bits;
}

function coHardwareDataRow(address) {
  return CO_HARDWARE_DATA.find((row) => row.address === address) || null;
}

function coHardwareDataValue(address) {
  const row = coHardwareDataRow(address);
  if (!row) return "--";
  return String(Number.parseInt(row.bits, 2));
}

function coHardwareBitsFromValue(value, width = 16) {
  const unsigned = Number(value) >>> 0;
  return unsigned.toString(2).padStart(width, "0").slice(-width);
}

function coHardwareSetClass(values, key, className) {
  return new Set(values || []).has(key) ? className : "";
}

function coHardwarePathClass(snapshot, key) {
  return [
    "co-hw-path",
    coHardwareSetClass(snapshot.activePaths, key, "is-active"),
    coHardwareSetClass(snapshot.usedPaths, key, "is-used"),
  ].filter(Boolean).join(" ");
}

function coHardwareRouteLabel(snapshot, route) {
  return `<text class="co-hw-route-label ${coHardwareSetClass(snapshot.activePaths, route.id, "is-active")} ${coHardwareSetClass(snapshot.usedPaths, route.id, "is-used")}" x="${route.x}" y="${route.y}">${escapeHtml(route.label)}</text>`;
}

function coHardwareValue(value, fallback = "--") {
  return escapeHtml(value === undefined || value === null || value === "" ? fallback : value);
}

function coHardwareNodeClass(snapshot, key) {
  return [
    "co-hw-node",
    coHardwareSetClass(snapshot.activeParts, key, "is-active"),
    coHardwareSetClass(snapshot.usedParts, key, "is-used"),
  ].filter(Boolean).join(" ");
}

function coHardwareNodeValue(key, value) {
  const text = value === undefined || value === null || value === "" ? "--" : String(value);
  if (text.length <= 12) return text;
  if (key === "ir") return "指令字";
  if (key === "mdr") return text.includes(" ") ? "指令字" : "数据字";
  return `${text.slice(0, 6)}...`;
}

function coHardwareSvgNode(snapshot, key, x, y, width, height, label, value, note = "") {
  const valueText = coHardwareValue(coHardwareNodeValue(key, value));
  const noteText = note ? `<text class="co-hw-node-note" x="${width / 2}" y="${height - 9}">${escapeHtml(note)}</text>` : "";
  return `<g class="${coHardwareNodeClass(snapshot, key)}" transform="translate(${x} ${y})"><rect width="${width}" height="${height}"></rect><text class="co-hw-node-label" x="${width / 2}" y="${note ? 25 : 24}">${escapeHtml(label)}</text><text class="co-hw-node-value" x="${width / 2}" y="${note ? 48 : 45}">${valueText}</text>${noteText}</g>`;
}

function coHardwareDiagram(snapshot) {
  return `
    <section class="co-hw-diagram" aria-label="整机部件框图">
      <svg class="co-hw-system" viewBox="0 0 980 500" role="img" aria-label="CPU、主存和输入输出设备的部件协同图">
        <defs><marker id="co-hw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke"></path></marker></defs>
        <rect class="co-hw-frame" x="36" y="34" width="540" height="410"></rect>
        <rect class="co-hw-frame" x="622" y="34" width="270" height="410"></rect>
        <rect class="co-hw-frame" x="918" y="34" width="48" height="410"></rect>
        <rect class="co-hw-zone-box" x="78" y="112" width="226" height="280"></rect>
        <rect class="co-hw-zone-box" x="336" y="112" width="196" height="280"></rect>
        <text class="co-hw-system-title" x="306" y="78">CPU</text>
        <text class="co-hw-system-title co-hw-memory-title" x="757" y="410">主存储器</text>
        <text class="co-hw-system-title co-hw-io-title" x="942" y="224">I/O</text>
        <text class="co-hw-zone-title" x="191" y="408">运算器</text>
        <text class="co-hw-zone-title" x="434" y="408">控制器</text>
        <path class="${coHardwarePathClass(snapshot, "pc-mar")}" d="M 480 361 H 590 V 306 H 640"></path>
        <path class="${coHardwarePathClass(snapshot, "mar-memory")}" d="M 685 275 V 232 H 757 V 193"></path>
        <path class="${coHardwarePathClass(snapshot, "memory-mdr")}" d="M 835 149 H 862 V 306 H 848"></path>
        <path class="${coHardwarePathClass(snapshot, "mdr-ir")}" d="M 758 306 H 600 V 281 H 480"></path>
        <path class="${coHardwarePathClass(snapshot, "ir-cu")}" d="M 435 252 V 226 H 417 V 213"></path>
        <path class="${coHardwarePathClass(snapshot, "ir-mar")}" d="M 480 281 H 548 V 98 H 685 V 275"></path>
        <path class="${coHardwarePathClass(snapshot, "data-mdr")}" d="M 757 193 V 238 H 803 V 275"></path>
        <path class="${coHardwarePathClass(snapshot, "mdr-acc")}" d="M 803 337 V 428 H 118 V 184 H 100"></path>
        <path class="${coHardwarePathClass(snapshot, "acc-alu")}" d="M 139 213 V 236 H 167 V 260"></path>
        <path class="${coHardwarePathClass(snapshot, "acc-memory")}" d="M 100 184 H 58 V 428 H 803 V 337"></path>
        ${CO_HARDWARE_ROUTE_LABELS.map((route) => coHardwareRouteLabel(snapshot, route)).join("")}
        ${coHardwareSvgNode(snapshot, "acc", 100, 154, 78, 58, "ACC", snapshot.acc)}
        ${coHardwareSvgNode(snapshot, "mq", 198, 154, 78, 58, "MQ", snapshot.mq)}
        ${coHardwareSvgNode(snapshot, "alu", 126, 260, 82, 58, "ALU", snapshot.alu)}
        ${coHardwareSvgNode(snapshot, "x", 126, 328, 82, 58, "X", snapshot.x)}
        ${coHardwareSvgNode(snapshot, "cu", 372, 154, 90, 58, "CU", snapshot.cu)}
        ${coHardwareSvgNode(snapshot, "ir", 390, 252, 90, 58, "IR", snapshot.ir)}
        ${coHardwareSvgNode(snapshot, "pc", 390, 332, 90, 58, "PC", snapshot.pc)}
        ${coHardwareSvgNode(snapshot, "memory", 655, 105, 180, 88, "存储体", snapshot.memory, "程序 + 数据")}
        ${coHardwareSvgNode(snapshot, "mar", 640, 275, 90, 62, "MAR", snapshot.mar)}
        ${coHardwareSvgNode(snapshot, "mdr", 758, 275, 90, 62, "MDR", snapshot.mdr)}
      </svg>
    </section>`;
}

function coHardwareMemoryTable(snapshot) {
  const instructionRows = CO_HARDWARE_INSTRUCTIONS.map((instruction) => {
    const active = snapshot.activeInstruction === instruction.address ? "is-active" : "";
    const target = snapshot.activeDataAddress !== null && snapshot.activeDataAddress === instruction.operandAddress ? "is-linked" : "";
    const hotOp = snapshot.hotField === "opcode" && active ? "is-hot" : "";
    const hotAddr = snapshot.hotField === "address" && active ? "is-hot" : "";
    const addressHint = instruction.operandAddress === null ? "无地址操作数" : `地址码 = ${instruction.operandAddress}，指向 M[${instruction.operandAddress}]`;
    return `<tr class="${active} ${target}"><td>${instruction.address}</td><td><span class="co-word-kind">指令字</span><span class="co-op ${hotOp}">OP ${instruction.opcode}</span><span class="co-addr ${hotAddr}">AD ${instruction.addrCode}</span><small>${escapeHtml(addressHint)}</small></td><td><strong>${escapeHtml(instruction.name)}</strong><span>${escapeHtml(instruction.comment)}</span></td></tr>`;
  }).join("");
  const dataRows = CO_HARDWARE_DATA.map((row) => {
    const active = snapshot.activeDataAddress === row.address ? "is-active" : "";
    return `<tr class="is-data ${active}"><td>${row.address}</td><td><span class="co-word-kind">数据字</span><span class="co-data-word">DATA ${coHardwareDataBits(snapshot, row)}</span><small>16 位补码数据</small></td><td><span>${escapeHtml(row.address === 8 && snapshot.memoryYLabel ? snapshot.memoryYLabel : row.comment)}</span></td></tr>`;
  }).join("");
  return `<section class="co-hw-table" aria-label="主存指令和数据表"><p class="co-hw-format">示例指令格式：16 位指令字 = 6 位操作码 OP + 10 位地址码 AD；AD 是主存地址，不是数据值。</p><table><thead><tr><th>主存地址</th><th>主存内容</th><th>含义</th></tr></thead><tbody>${instructionRows}${dataRows}</tbody></table></section>`;
}

function coHardwareMicroList(snapshot) {
  const micros = snapshot.microPlan || CO_HARDWARE_MICROS;
  return `<section class="co-hw-micro" aria-label="微操作列表"><div class="co-hw-phase"><span>取指 #1~#4</span><span>分析 #5</span><span>执行 #6~#9</span></div><ol>${micros.map((micro) => {
    const active = coHardwareSetClass(snapshot.activeMicros, micro.id, "is-active");
    const done = coHardwareSetClass(snapshot.doneMicros, micro.id, "is-done");
    return `<li class="${active} ${done}"><strong>${micro.no}</strong><span>${escapeHtml(micro.formula)}</span><em>${escapeHtml(micro.effect)}</em></li>`;
  }).join("")}</ol></section>`;
}

function coHardwareFlowVisual(snapshot, metrics = []) {
  const metricItems = metrics.length ? metrics : [
    { label: "PC", value: coHardwareValue(snapshot.pc) },
    { label: "当前阶段", value: snapshot.phase || "准备" },
    { label: "当前指令", value: snapshot.instructionName || "等待取指" },
    { label: "ACC", value: coHardwareValue(snapshot.acc) },
  ];
  return `<div class="co-visual co-hw-visual"><div class="co-visual-title"><strong>整机指令执行图</strong><span>${escapeHtml(snapshot.subtitle || "y = a*b + c")}</span></div>${coMetrics(metricItems)}<div class="co-hw-current"><strong>${escapeHtml(snapshot.microNo || "初")}</strong><span>${escapeHtml(snapshot.microText || "PC=0，准备取第一条指令")}</span></div><div class="co-hw-workbench">${coHardwareDiagram(snapshot)}${coHardwareMemoryTable(snapshot)}</div>${coHardwareMicroList(snapshot)}</div>`;
}

function coHardwareSnapshot(overrides = {}) {
  return {
    subtitle: "示例程序：y = a*b + c",
    phase: "准备",
    instructionName: "取数",
    pc: "0",
    mar: "--",
    mdr: "--",
    ir: "--",
    acc: "--",
    mq: "--",
    x: "--",
    alu: "--",
    cu: "等待",
    memory: "程序 + 数据",
    activeInstruction: 0,
    activeDataAddress: null,
    activeParts: ["pc"],
    usedParts: [],
    activePaths: [],
    usedPaths: [],
    activeMicros: [],
    doneMicros: [],
    microPlan: null,
    hotField: "",
    memoryYBits: "0000000000000000",
    memoryYLabel: "结果 y=0",
    ...overrides,
  };
}

function coHardwareStep(snapshot) {
  const visual = coHardwareFlowVisual(snapshot);
  return demoStep(snapshot.phase, snapshot.title, snapshot.text, snapshot.formula, visual);
}

class CoHardwareFlowLab extends CoBaseLab {
  constructor() { super("等待整机指令流程"); }
  intro() {
    const snapshot = coHardwareSnapshot({
      title: "整机部件协同过程",
      text: "右侧主存表存放 5 条指令和 4 个数据单元。点击播放后，每一拍会点亮工作的部件和数据通路。",
      formula: "课堂先记住主线：取指 -> 译码 -> 执行。",
      activeParts: ["pc", "memory"],
      activeInstruction: 0,
    });
    return coHardwareStep(snapshot);
  }
  run(mode = "load-detail") {
    if (mode === "program") return this.programOverview();
    return this.loadInstructionDetail();
  }
  loadInstructionDetail() {
    this.lastSummary = "取数指令：PC=0，M[5] -> ACC";
    return [
      coHardwareStep(coHardwareSnapshot({ title: "初始状态", text: "PC=0，指向第一条指令所在的主存地址。此时还没有把指令取到 CPU 内部。", formula: "初：(PC)=0", microNo: "初", microText: "(PC)=0，指向第一条指令", activeParts: ["pc"], activeInstruction: 0 })),
      coHardwareStep(coHardwareSnapshot({ phase: "取指", title: "#1 PC 的内容送入 MAR", text: "CPU 用 PC 保存下一条指令地址。第一拍把 PC 的值送入 MAR，主存接下来就知道要访问哪个地址。", formula: "#1: (PC) -> MAR，导致 (MAR)=0", microNo: "#1", microText: "(PC) -> MAR，(MAR)=0", mar: "0", activeParts: ["pc", "mar"], usedParts: ["pc"], activePaths: ["pc-mar"], activeMicros: ["pc-mar"], activeInstruction: 0 })),
      coHardwareStep(coHardwareSnapshot({ phase: "取指", title: "#3 按 MAR 地址读主存到 MDR", text: "MAR=0，所以主存读出 0 号单元的内容：这是一条取数指令，包含操作码和地址码。", formula: "#3: M(MAR) -> MDR，(MDR)=000001 0000000101", microNo: "#3", microText: "M(0) -> MDR，读出第一条指令", mar: "0", mdr: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), activeParts: ["mar", "memory", "mdr"], usedParts: ["pc", "mar"], activePaths: ["mar-memory", "memory-mdr"], usedPaths: ["pc-mar"], activeMicros: ["mem-mdr"], doneMicros: ["pc-mar"], activeInstruction: 0 })),
      coHardwareStep(coHardwareSnapshot({ phase: "取指", title: "#4 MDR 的内容送入 IR", text: "MDR 暂存刚从主存读出的内容。现在把这条指令送入 IR，CPU 才能开始分析它。", formula: "#4: (MDR) -> IR，(IR)=000001 0000000101", microNo: "#4", microText: "(MDR) -> IR，IR 得到完整指令", mar: "0", mdr: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), ir: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), activeParts: ["mdr", "ir"], usedParts: ["pc", "mar", "memory", "mdr"], activePaths: ["mdr-ir"], usedPaths: ["pc-mar", "mar-memory", "memory-mdr"], activeMicros: ["mdr-ir"], doneMicros: ["pc-mar", "mem-mdr"], activeInstruction: 0 })),
      coHardwareStep(coHardwareSnapshot({ phase: "译码", title: "#5 操作码送入 CU 分析", text: "IR 中左侧 6 位是操作码。CU 分析后知道：这是一条取数指令，需要去地址 5 取操作数并送入 ACC。", formula: "#5: OP(IR) -> CU，操作码 000001 表示取数", microNo: "#5", microText: "OP(IR) -> CU，CU 判断为取数", mar: "0", mdr: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), ir: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), cu: "取数", activeParts: ["ir", "cu"], usedParts: ["pc", "mar", "memory", "mdr", "ir"], activePaths: ["ir-cu"], usedPaths: ["pc-mar", "mar-memory", "memory-mdr", "mdr-ir"], activeMicros: ["ir-cu"], doneMicros: ["pc-mar", "mem-mdr", "mdr-ir"], activeInstruction: 0, hotField: "opcode" })),
      coHardwareStep(coHardwareSnapshot({ phase: "执行", title: "#6 地址码送入 MAR", text: "IR 中右侧地址码是 0000000101，也就是主存地址 5。执行取数指令时，先把这个地址送入 MAR。", formula: "#6: Ad(IR) -> MAR，导致 (MAR)=5", microNo: "#6", microText: "Ad(IR) -> MAR，MAR 指向 a 的地址 5", mar: "5", mdr: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), ir: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), cu: "取数", activeParts: ["ir", "mar"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu"], activePaths: ["ir-mar"], usedPaths: ["pc-mar", "mar-memory", "memory-mdr", "mdr-ir", "ir-cu"], activeMicros: ["ir-mar"], doneMicros: ["pc-mar", "mem-mdr", "mdr-ir", "ir-cu"], activeInstruction: 0, activeDataAddress: 5, hotField: "address" })),
      coHardwareStep(coHardwareSnapshot({ phase: "执行", title: "#8 读取操作数到 MDR", text: "现在 MAR=5，主存 5 号单元保存原始数据 a=2。主存把这个数据送入 MDR。", formula: "#8: M(MAR) -> MDR，(MDR)=0000000000000010", microNo: "#8", microText: "M(5) -> MDR，读出 a=2", mar: "5", mdr: "0000000000000010", ir: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), cu: "取数", activeParts: ["mar", "memory", "mdr"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu"], activePaths: ["mar-memory", "data-mdr"], usedPaths: ["pc-mar", "memory-mdr", "mdr-ir", "ir-cu", "ir-mar"], activeMicros: ["data-mdr"], doneMicros: ["pc-mar", "mem-mdr", "mdr-ir", "ir-cu", "ir-mar"], activeInstruction: 0, activeDataAddress: 5 })),
      coHardwareStep(coHardwareSnapshot({ phase: "执行", title: "#9 MDR 的内容送入 ACC", text: "MDR 中的操作数 2 被送入 ACC。第一条取数指令执行完成，ACC 里现在保存 a 的值。", formula: "#9: (MDR) -> ACC，导致 (ACC)=2", microNo: "#9", microText: "(MDR) -> ACC，ACC=2", mar: "5", mdr: "0000000000000010", ir: coHardwareInstructionWord(CO_HARDWARE_INSTRUCTIONS[0]), acc: "2", cu: "取数", activeParts: ["mdr", "acc"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu"], activePaths: ["mdr-acc"], usedPaths: ["pc-mar", "memory-mdr", "mdr-ir", "ir-cu", "ir-mar", "mar-memory", "data-mdr"], activeMicros: ["mdr-acc"], doneMicros: ["pc-mar", "mem-mdr", "mdr-ir", "ir-cu", "ir-mar", "data-mdr"], activeInstruction: 0, activeDataAddress: 5 })),
    ];
  }
  programOverview() {
    const state = { acc: "--", x: "--", alu: "--", memoryYBits: "0000000000000000", memoryYLabel: "结果 y=0" };
    const steps = [coHardwareStep(coHardwareSnapshot({
      title: "完整程序初始状态",
      text: "PC=0，主存 0~4 存放 5 条指令，主存 5~8 存放 a、b、c、y。下面按每条指令的每一拍展开。",
      formula: "程序：y = a*b + c；初值 a=2，b=3，c=1，y=0。",
      microNo: "初",
      microText: "PC=0，准备取第 0 条指令",
      activeParts: ["pc", "memory"],
      activeInstruction: 0,
    }))];
    CO_HARDWARE_INSTRUCTIONS.forEach((instruction) => {
      steps.push(...this.programInstructionMicroSteps(instruction, state));
    });
    this.lastSummary = `完整程序逐拍：${steps.length} 步，最终 y=7`;
    return steps;
  }

  programInstructionMicroSteps(instruction, state) {
    const word = coHardwareInstructionWord(instruction);
    const cuLabel = instruction.name === "停机" ? "HALT 指令" : instruction.name;
    const microPlan = this.programMicroPlan(instruction, state);
    const baseSnapshot = (overrides) => coHardwareStep(coHardwareSnapshot({
      pc: String(instruction.address),
      acc: state.acc,
      x: state.x,
      alu: state.alu,
      memoryYBits: state.memoryYBits,
      memoryYLabel: state.memoryYLabel,
      activeInstruction: instruction.address,
      microPlan,
      ...overrides,
    }));
    const fetchUsedPaths = ["pc-mar", "mar-memory", "memory-mdr", "mdr-ir", "ir-cu"];
    const fetchDoneMicros = ["pc-mar", "mem-mdr", "mdr-ir", "ir-cu"];
    const steps = [
      baseSnapshot({ phase: "取指", title: `I${instruction.address} #1 PC 的内容送入 MAR`, text: `PC=${instruction.address}，指向第 ${instruction.address} 条指令。先把 PC 的值送入 MAR，主存接下来按这个地址取指。`, formula: `#1: (PC) -> MAR，(MAR)=${instruction.address}`, microNo: `I${instruction.address} #1`, microText: `(PC) -> MAR，MAR=${instruction.address}`, mar: String(instruction.address), activeParts: ["pc", "mar"], usedParts: ["pc"], activePaths: ["pc-mar"], activeMicros: ["pc-mar"] }),
      baseSnapshot({ phase: "取指", title: `I${instruction.address} #3 主存指令读入 MDR`, text: `MAR=${instruction.address}，主存读出第 ${instruction.address} 条指令字，先暂存到 MDR。`, formula: `#3: M(MAR) -> MDR，(MDR)=${word}`, microNo: `I${instruction.address} #3`, microText: `M(${instruction.address}) -> MDR，取出${instruction.name}指令`, mar: String(instruction.address), mdr: word, activeParts: ["mar", "memory", "mdr"], usedParts: ["pc", "mar"], activePaths: ["mar-memory", "memory-mdr"], usedPaths: ["pc-mar"], activeMicros: ["mem-mdr"], doneMicros: ["pc-mar"] }),
      baseSnapshot({ phase: "取指", title: `I${instruction.address} #4 MDR 的内容送入 IR`, text: "IR 保存当前正在执行的指令。MDR 中的指令字送入 IR 后，CPU 才能进入译码。", formula: `#4: (MDR) -> IR，(IR)=${word}`, microNo: `I${instruction.address} #4`, microText: "(MDR) -> IR，IR 得到当前指令", mar: String(instruction.address), mdr: word, ir: word, activeParts: ["mdr", "ir"], usedParts: ["pc", "mar", "memory", "mdr"], activePaths: ["mdr-ir"], usedPaths: ["pc-mar", "mar-memory", "memory-mdr"], activeMicros: ["mdr-ir"], doneMicros: ["pc-mar", "mem-mdr"] }),
      baseSnapshot({ phase: instruction.name === "停机" ? "停机" : "译码", title: `I${instruction.address} #5 CU 分析操作码`, text: instruction.name === "停机" ? "CU 译码到 HALT 停机指令，程序到这里结束，不再继续取下一条指令。" : `IR 左侧 OP=${instruction.opcode}，CU 译码后确认当前指令是“${instruction.name}”。`, formula: `#5: OP(IR) -> CU，操作码 ${instruction.opcode} 表示${instruction.name}`, microNo: `I${instruction.address} #5`, microText: instruction.name === "停机" ? "OP(IR) -> CU，识别 HALT" : `OP(IR) -> CU，CU 判断为${instruction.name}`, mar: String(instruction.address), mdr: word, ir: word, cu: cuLabel, activeParts: ["ir", "cu"], usedParts: ["pc", "mar", "memory", "mdr", "ir"], activePaths: ["ir-cu"], usedPaths: ["pc-mar", "mar-memory", "memory-mdr", "mdr-ir"], activeMicros: ["ir-cu"], doneMicros: ["pc-mar", "mem-mdr", "mdr-ir"], hotField: "opcode" }),
    ];
    if (instruction.name === "停机") return steps;
    steps.push(...this.programExecuteMicroSteps(instruction, state, word, microPlan, fetchUsedPaths, fetchDoneMicros));
    return steps;
  }

  programExecuteMicroSteps(instruction, state, word, microPlan, fetchUsedPaths, fetchDoneMicros) {
    const operandAddress = instruction.operandAddress;
    const operandRow = coHardwareDataRow(operandAddress);
    const operandBits = operandRow ? operandRow.bits : "0000000000000000";
    const operandValue = coHardwareDataValue(operandAddress);
    const cuLabel = instruction.name;
    const baseSnapshot = (overrides) => coHardwareStep(coHardwareSnapshot({
      pc: String(instruction.address),
      mar: String(operandAddress),
      mdr: word,
      ir: word,
      cu: cuLabel,
      acc: state.acc,
      x: state.x,
      alu: state.alu,
      memoryYBits: state.memoryYBits,
      memoryYLabel: state.memoryYLabel,
      activeInstruction: instruction.address,
      activeDataAddress: operandAddress,
      microPlan,
      ...overrides,
    }));
    const steps = [baseSnapshot({ phase: "执行", title: `I${instruction.address} #6 地址码送入 MAR`, text: `IR 右侧 AD=${instruction.addrCode}，它不是数据值，而是操作数所在主存地址 ${operandAddress}。`, formula: `#6: Ad(IR) -> MAR，(MAR)=${operandAddress}`, microNo: `I${instruction.address} #6`, microText: `Ad(IR) -> MAR，MAR=${operandAddress}`, activeParts: ["ir", "mar"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu"], activePaths: ["ir-mar"], usedPaths: fetchUsedPaths, activeMicros: ["ir-mar"], doneMicros: fetchDoneMicros, hotField: "address" })];
    if (instruction.name === "存数") {
      const resultBits = coHardwareBitsFromValue(state.acc);
      steps.push(
        baseSnapshot({ phase: "执行", title: `I${instruction.address} #8 ACC 的结果送入 MDR`, text: `ACC 中已经保存 y=${state.acc}。执行存数指令时，先把这个结果送入 MDR，准备写回主存 ${operandAddress} 号单元。`, formula: `#8: (ACC) -> MDR，(MDR)=${resultBits}`, microNo: `I${instruction.address} #8`, microText: `(ACC) -> MDR，MDR=${state.acc}`, mdr: resultBits, activeParts: ["acc", "mdr"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu", "acc"], activePaths: ["acc-memory"], usedPaths: [...fetchUsedPaths, "ir-mar"], activeMicros: ["store-acc-mdr"], doneMicros: [...fetchDoneMicros, "ir-mar"] }),
        baseSnapshot({ phase: "写回", title: `I${instruction.address} #9 MDR 写入主存结果单元`, text: `MDR 中的 ${state.acc} 写入 M[${operandAddress}]，主存中的 y 从 0 更新为 ${state.acc}。`, formula: `#9: (MDR) -> M(MAR)，M[${operandAddress}]=${state.acc}`, microNo: `I${instruction.address} #9`, microText: `(MDR) -> M(${operandAddress})，y=${state.acc}`, mdr: resultBits, activeParts: ["mdr", "memory"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu", "acc"], activePaths: ["acc-memory"], usedPaths: [...fetchUsedPaths, "ir-mar"], activeMicros: ["store-mdr-mem"], doneMicros: [...fetchDoneMicros, "ir-mar", "store-acc-mdr"], memoryYBits: resultBits, memoryYLabel: `结果 y=${state.acc}` }),
      );
      state.memoryYBits = resultBits;
      state.memoryYLabel = `结果 y=${state.acc}`;
      state.x = "--";
      state.alu = "--";
      return steps;
    }
    steps.push(baseSnapshot({ phase: "访存", title: `I${instruction.address} #8 读取操作数到 MDR`, text: `MAR=${operandAddress}，主存 ${operandAddress} 号单元保存操作数 ${operandValue}。主存把它送入 MDR。`, formula: `#8: M(MAR) -> MDR，(MDR)=${operandBits}`, microNo: `I${instruction.address} #8`, microText: `M(${operandAddress}) -> MDR，读出 ${operandValue}`, mdr: operandBits, activeParts: ["mar", "memory", "mdr"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu"], activePaths: ["mar-memory", "data-mdr"], usedPaths: [...fetchUsedPaths, "ir-mar"], activeMicros: ["data-mdr"], doneMicros: [...fetchDoneMicros, "ir-mar"] }));
    if (instruction.name === "取数") {
      steps.push(baseSnapshot({ phase: "写回", title: `I${instruction.address} #9 MDR 的内容送入 ACC`, text: `取数指令不做 ALU 运算，MDR 中的操作数 ${operandValue} 直接写入 ACC。`, formula: `#9: (MDR) -> ACC，(ACC)=${operandValue}`, microNo: `I${instruction.address} #9`, microText: `(MDR) -> ACC，ACC=${operandValue}`, mdr: operandBits, acc: operandValue, activeParts: ["mdr", "acc"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu"], activePaths: ["mdr-acc"], usedPaths: [...fetchUsedPaths, "ir-mar", "mar-memory", "data-mdr"], activeMicros: ["mdr-acc"], doneMicros: [...fetchDoneMicros, "ir-mar", "data-mdr"] }));
      state.acc = operandValue;
      state.x = "--";
      state.alu = "--";
      return steps;
    }
    const prevAcc = state.acc;
    const operator = instruction.name === "乘法" ? "×" : "+";
    const aluText = `${prevAcc}${operator}${operandValue}`;
    steps.push(baseSnapshot({ phase: "运算", title: `I${instruction.address} #9 ALU 运算并写回 ACC`, text: `ALU 使用 ACC 中的 ${prevAcc} 和 MDR 读出的 ${operandValue}，完成 ${instruction.name}，结果 ${instruction.accAfter} 写回 ACC。`, formula: `#9: (ACC) ${operator} (MDR) -> ACC，(ACC)=${instruction.accAfter}`, microNo: `I${instruction.address} #9`, microText: `${aluText} -> ACC，ACC=${instruction.accAfter}`, mdr: operandBits, acc: instruction.accAfter, x: operandValue, alu: aluText, activeParts: ["acc", "mdr", "x", "alu"], usedParts: ["pc", "mar", "memory", "mdr", "ir", "cu", "acc"], activePaths: ["acc-alu"], usedPaths: [...fetchUsedPaths, "ir-mar", "mar-memory", "data-mdr"], activeMicros: ["alu-write"], doneMicros: [...fetchDoneMicros, "ir-mar", "data-mdr"] }));
    state.acc = instruction.accAfter;
    state.x = operandValue;
    state.alu = aluText;
    return steps;
  }

  programMicroPlan(instruction) {
    const fetch = CO_HARDWARE_MICROS.slice(0, 4);
    if (instruction.name === "停机") return [
      ...CO_HARDWARE_MICROS.slice(0, 3),
      { id: "ir-cu", no: "#5", phase: "停机", formula: "OP(IR) -> CU", effect: "识别 HALT，停止取指" },
    ];
    if (instruction.name === "存数") return [
      ...fetch,
      { id: "ir-mar", no: "#6", phase: "执行", formula: "Ad(IR) -> MAR", effect: "地址码送 MAR" },
      { id: "store-acc-mdr", no: "#8", phase: "执行", formula: "(ACC) -> MDR", effect: "结果送入 MDR" },
      { id: "store-mdr-mem", no: "#9", phase: "写回", formula: "(MDR) -> M(MAR)", effect: "写入主存结果单元" },
    ];
    const writeFormula = instruction.name === "取数" ? "(MDR) -> ACC" : `(ACC) ${instruction.name === "乘法" ? "×" : "+"} (MDR) -> ACC`;
    const writeEffect = instruction.name === "取数" ? "操作数写入 ACC" : "ALU 形成结果并写回 ACC";
    return [
      ...fetch,
      { id: "ir-mar", no: "#6", phase: "执行", formula: "Ad(IR) -> MAR", effect: "地址码送 MAR" },
      { id: "data-mdr", no: "#8", phase: "访存", formula: "M(MAR) -> MDR", effect: "读出操作数" },
      { id: instruction.name === "取数" ? "mdr-acc" : "alu-write", no: "#9", phase: instruction.name === "取数" ? "写回" : "运算", formula: writeFormula, effect: writeEffect },
    ];
  }
}

class CoRadixLab extends CoBaseLab {
  constructor() { super("等待输入十进制数"); }
  intro() {
    return demoStep("进制", "二进制转换", "输入十进制数，先拆出整数部分和小数部分，再分别演示除 2 取余、乘 2 取整。", "整数部分读余数的倒序；小数部分读每次乘 2 得到的整数位。", emptyVisual("二进制转换实验", "输入整数或小数后开始。"));
  }
  run(value) {
    const absolute = Math.abs(value);
    const integerPart = Math.floor(absolute);
    const fractionPart = absolute - integerPart;
    const integerRows = coRadixIntegerRows(integerPart);
    const fractionTrace = coRadixFractionRows(value);
    const baseValue = (base) => coFormatRadixValue(value, base);
    const binary = baseValue(2);
    const octal = baseValue(8);
    const hex = baseValue(16);
    this.lastSummary = `${value} → 二进制 ${baseValue(2)}`;
    const steps = [demoStep("拆分", "先拆出整数部分和小数部分", `${value} = ${integerPart} + ${coRadixDecimal(fractionPart)}。两部分的计算方法不同：整数看除法余数，小数看乘法后取出的整数位。`, "不要把小数部分叫作“取余”：它保留的是乘 2 后剩下的小数，下一轮继续乘 2。", coRadixVisual({ value, binary, octal, hex, integerPart, fractionPart, integerRows, fractionRows: fractionTrace.rows, terminated: fractionTrace.terminated, focus: "split" }))];
    if (integerPart > 0 || value === 0) {
      steps.push(demoStep("整数", "整数部分：除 2 取余", `${integerPart} 不断除以 2，商继续参与下一轮，余数依次记录；最后从下往上读余数，得到整数部分的二进制。`, "被除数 ÷ 2 = 商 …… 余数；余数倒序排列。", coRadixVisual({ value, binary, octal, hex, integerPart, fractionPart, integerRows, fractionRows: fractionTrace.rows, terminated: fractionTrace.terminated, focus: "integer" })));
    }
    if (fractionPart > 1e-12) {
      steps.push(demoStep("小数", "小数部分：乘 2 取整", `小数部分反复乘 2，每次只取结果的整数部分作为下一位；乘完剩下的小数继续参与下一轮。${fractionTrace.terminated ? "本例刚好结束。" : `展示前 ${CONFIG.coFractionDigits} 位，后续仍在循环。`}`, "当前小数 × 2 = 整数位 + 下一轮小数；整数位按正序排列。", coRadixVisual({ value, binary, octal, hex, integerPart, fractionPart, integerRows, fractionRows: fractionTrace.rows, terminated: fractionTrace.terminated, focus: "fraction" })));
    }
    steps.push(demoStep("分组", "拼接二进制，再分组得到 8 / 16 进制", `整数部分和小数部分拼接成 ${binary}。八进制从小数点向两侧每 3 位分组，十六进制每 4 位分组。`, "2³ = 8；2⁴ = 16。分组只是在二进制上重新标记，不需要重新计算。", coRadixVisual({ value, binary, octal, hex, integerPart, fractionPart, integerRows, fractionRows: fractionTrace.rows, terminated: fractionTrace.terminated, focus: "group", showGroups: true })));
    return steps;
  }
}

class CoArithmeticLab extends CoBaseLab {
  constructor() {
    super("等待加减乘输入");
    this.lastResult = null;
  }

  intro(operation = "add") {
    const spec = CO_SIMPLE_OPERATIONS[operation] || CO_SIMPLE_OPERATIONS.add;
    this.lastSummary = `等待${spec.label}输入`;
    this.lastResult = null;
    const [a, b] = spec.defaults;
    const width = CO_ARITHMETIC.width;
    const aBits = coBitsOfUnsigned(coToUnsigned(a, width), width);
    const bBits = coBitsOfUnsigned(coToUnsigned(b, width), width);
    return demoStep("开始", `选择${spec.shortLabel}并生成算式`, "这里只看十进制等式、二进制竖式和最终结果。硬件内部过程放在后面的加法器、乘法器实验。", "每种运算固定三步：写编码 → 列算式 → 读结果。", coSimpleArithmeticVisual({
      operation,
      step: 0,
      phase: "等待输入",
      decimalExpression: `${a} ${spec.symbol} ${b} = ?`,
      rows: [
        { operator: "A", bits: aBits, note: `A = ${a}`, signed: spec.signed },
        { operator: "B", bits: bBits, note: `B = ${b}`, signed: spec.signed },
      ],
      rule: "输入两个数后，只用三步看懂这道算式。",
      conclusion: `默认示例：${a} ${spec.symbol} ${b}`,
      signed: spec.signed,
    }));
  }

  run(a, b, operation) {
    const spec = CO_SIMPLE_OPERATIONS[operation];
    if (!spec) throw new Error("请选择加法、减法或乘法。");
    if (!Number.isInteger(a) || !Number.isInteger(b)) throw new Error("两个操作数都必须是整数。");
    if (spec.signed) {
      const range = coSignedRange(CO_ARITHMETIC.width);
      if (a < range.min || a > range.max || b < range.min || b > range.max) throw new Error(`补码加减的输入范围是 ${range.min} 到 ${range.max}。`);
    } else {
      coAssertArithmeticInput(a, b);
    }
    if (operation === "add") return this.runAdd(a, b);
    if (operation === "sub") return this.runSub(a, b);
    return this.runMultiply(a, b);
  }

  runAdd(a, b) {
    const width = CO_ARITHMETIC.width;
    const ua = coToUnsigned(a, width);
    const ub = coToUnsigned(b, width);
    const aBits = coBitsOfUnsigned(ua, width);
    const bBits = coBitsOfUnsigned(ub, width);
    const trace = coTraceAdd(ua, ub, width, 0);
    const resultUnsigned = Number(BigInt(`0b${trace.resultBits}`));
    const resultSigned = coSignedFromUnsigned(BigInt(resultUnsigned), width);
    const signA = aBits[0];
    const signB = bBits[0];
    const signR = trace.resultBits[0];
    const flags = { CF: trace.carryOut, OF: signA === signB && signR !== signA ? 1 : 0, ZF: resultUnsigned === 0 ? 1 : 0, SF: Number(signR) };
    const carryIntoSign = trace.carries[width - 1];
    const carryOutOfSign = trace.carries[width];
    const carryOverflow = carryIntoSign ^ carryOutOfSign;
    const extendedWidth = width + 1;
    const signExtensionMask = 1n << BigInt(width);
    const extendedA = signA === "1" ? ua | signExtensionMask : ua;
    const extendedB = signB === "1" ? ub | signExtensionMask : ub;
    const extendedABits = coBitsOfUnsigned(extendedA, extendedWidth);
    const extendedBBits = coBitsOfUnsigned(extendedB, extendedWidth);
    const extendedSumBits = coBitsOfUnsigned((extendedA + extendedB) & coMask(extendedWidth), extendedWidth);
    const doubleSignBits = extendedSumBits.slice(0, 2);
    const doubleSignOverflow = Number(doubleSignBits[0]) ^ Number(doubleSignBits[1]);
    const overflowMethodValues = { sign: flags.OF, carry: carryOverflow, doubleSign: doubleSignOverflow };
    // 三种判别法必须等价，避免教学界面同时展示矛盾结论。
    if (new Set(Object.values(overflowMethodValues)).size !== 1) throw new Error("三种溢出判别结果不一致。");
    const mathematical = a + b;
    const decimalExpression = `${coSimpleArithmeticOperand(a)} + ${coSimpleArithmeticOperand(b)}`;
    this.lastResult = { operation: "add", mathematical, register: resultUnsigned, signed: resultSigned, flags, overflowMethods: overflowMethodValues };
    this.lastSummary = flags.OF ? `${decimalExpression} = ${mathematical}，4 位结果 ${resultSigned}，OF=1` : `${decimalExpression} = ${resultSigned}`;
    const encodingRows = [
      { operator: "A", bits: aBits, note: `A = ${a}`, signed: true },
      { operator: "B", bits: bBits, note: `B = ${b}`, signed: true },
    ];
    const formulaRows = [
      { bits: aBits, note: `[A]补 = ${a}`, signed: true },
      { operator: "+", bits: bBits, note: `[B]补 = ${b}`, signed: true },
      { bits: trace.resultBits, note: `机器结果读作 ${resultSigned}`, signed: true, dividerBefore: true, state: flags.OF ? "is-bad" : "is-result" },
    ];
    const overflowRule = flags.OF ? "两个加数同号，结果却变号，所以溢出。" : "没有出现“同号相加却变号”，所以不溢出。";
    const overflowMethods = {
      overflow: Boolean(flags.OF),
      rows: [
        {
          title: "一位符号位",
          formula: `V = AₛBₛ¬Sₛ + ¬Aₛ¬BₛSₛ = ${flags.OF}`,
          detail: `Aₛ=${signA}，Bₛ=${signB}，Sₛ=${signR}；${signA === signB ? `两数同号，结果${signR === signA ? "未变号" : "变号"}` : "两数异号"}`,
        },
        {
          title: "进位异或",
          formula: `V = C₄ ⊕ C₃ = ${carryOutOfSign} ⊕ ${carryIntoSign} = ${carryOverflow}`,
          detail: "C₃ 进入符号位，C₄ 从符号位输出",
        },
        {
          title: "双符号位",
          formula: `V = Sₛ₁ ⊕ Sₛ₂ = ${doubleSignBits[0]} ⊕ ${doubleSignBits[1]} = ${doubleSignOverflow}`,
          detail: `${extendedABits} + ${extendedBBits} = ${extendedSumBits}，双符号位为 ${doubleSignBits}`,
        },
      ],
    };
    return [
      demoStep("编码", "先把两个数写成 4 位补码", `A=${a} 写成 ${aBits}，B=${b} 写成 ${bBits}。正数前面补 0，负数使用补码。`, "[A+B]补 = [A]补 + [B]补。", coSimpleArithmeticVisual({ operation: "add", step: 1, phase: "写补码", decimalExpression: `${decimalExpression} = ?`, rows: encodingRows, rule: "两个数先统一写成 4 位补码。", conclusion: `${a} → ${aBits}，${b} → ${bBits}`, signed: true })),
      demoStep("列式", "像普通二进制一样从右向左相加", `${aBits} + ${bBits} = ${trace.resultBits}。最低位开始，逢二进一；最高位以外的进位不写进 4 位结果。`, "二进制加法：0+0=0，0+1=1，1+1=10。", coSimpleArithmeticVisual({ operation: "add", step: 2, phase: "列竖式相加", decimalExpression: `${decimalExpression} = ${mathematical}`, rows: formulaRows, rule: "从最右边开始相加，逢二进一。", conclusion: `得到 4 位结果 ${trace.resultBits}`, signed: true })),
      demoStep("结果", "读出补码，用三种方法判断溢出", flags.OF ? `数学结果 ${mathematical} 超出 4 位补码范围 -8 到 7，因此 ${trace.resultBits} 不能当作正确真值。下方三种判别方法都得到 V=1。` : `${trace.resultBits} 按补码解释为 ${resultSigned}，与数学结果一致。下方三种判别方法都得到 V=0。`, "三种方法必须得到同一个 V：V=0 无溢出，V=1 有溢出。", coSimpleArithmeticVisual({ operation: "add", step: 3, phase: flags.OF ? "结果溢出" : "读出结果", decimalExpression: `${decimalExpression} = ${mathematical}`, rows: formulaRows, rule: overflowRule, conclusion: flags.OF ? `OF=1，数学结果 ${mathematical} 无法用 4 位补码表示` : `${trace.resultBits} = ${resultSigned}，OF=0`, overflow: Boolean(flags.OF), signed: true, overflowMethods })),
    ];
  }

  runSub(a, b) {
    const width = CO_ARITHMETIC.width;
    const mask = coMask(width);
    const ua = coToUnsigned(a, width);
    const ub = coToUnsigned(b, width);
    const invertedB = (~ub) & mask;
    const aBits = coBitsOfUnsigned(ua, width);
    const bBits = coBitsOfUnsigned(ub, width);
    const invertedBits = coBitsOfUnsigned(invertedB, width);
    const trace = coTraceAdd(ua, invertedB, width, 1);
    const resultUnsigned = Number(BigInt(`0b${trace.resultBits}`));
    const resultSigned = coSignedFromUnsigned(BigInt(resultUnsigned), width);
    const signA = aBits[0];
    const signB = bBits[0];
    const signR = trace.resultBits[0];
    const flags = { CF: trace.carryOut, OF: signA !== signB && signR !== signA ? 1 : 0, ZF: resultUnsigned === 0 ? 1 : 0, SF: Number(signR) };
    const mathematical = a - b;
    const aText = coSimpleArithmeticOperand(a);
    const bText = coSimpleArithmeticOperand(b);
    const negativeBText = coSimpleArithmeticOperand(-b);
    const decimalExpression = `${aText} - ${bText}`;
    this.lastResult = { operation: "sub", mathematical, register: resultUnsigned, signed: resultSigned, flags };
    this.lastSummary = flags.OF ? `${decimalExpression} = ${mathematical}，4 位结果 ${resultSigned}，OF=1` : `${decimalExpression} = ${resultSigned}`;
    const negativeBBits = coBitsOfUnsigned((invertedB + 1n) & mask, width);
    const transformRows = [
      { operator: "B", bits: bBits, note: `[B]补 = ${b}`, signed: true },
      { operator: "~", bits: invertedBits, note: "全部位取反", signed: true },
      { operator: "+1", bits: negativeBBits, note: "得到 [-B]补", signed: true, state: "is-result" },
    ];
    const formulaRows = [
      { bits: aBits, note: `[A]补 = ${a}`, signed: true },
      { operator: "+", bits: negativeBBits, note: "[-B]补", signed: true },
      { bits: trace.resultBits, note: `机器结果读作 ${resultSigned}`, signed: true, dividerBefore: true, state: flags.OF ? "is-bad" : "is-result" },
    ];
    const overflowRule = flags.OF ? "A 与 B 异号，结果却与 A 异号，所以溢出。" : "没有出现“被减数与减数异号且结果变号”，所以不溢出。";
    return [
      demoStep("变号", "把减法改写成加法", `先写成 ${decimalExpression} = ${aText} + ${negativeBText}。求 [-B]补时，把 [B]补=${bBits} 的全部位取反得到 ${invertedBits}，再加 1 得到 ${negativeBBits}。`, "[A-B]补 = [A]补 + [-B]补。", coSimpleArithmeticVisual({ operation: "sub", step: 1, phase: "求 [-B]补", decimalExpression: `${decimalExpression} = ${aText} + ${negativeBText}`, rows: transformRows, rule: "减法先变加法：B 全部位取反，再加 1。", conclusion: `[-B]补 = ${negativeBBits}`, signed: true })),
      demoStep("列式", "用同一套二进制加法", `${aBits} + ${negativeBBits} = ${trace.resultBits}。减法变成加法后，仍然从最右边开始，逢二进一。`, "[A-B]补 = [A]补 + [-B]补。", coSimpleArithmeticVisual({ operation: "sub", step: 2, phase: "列竖式相加", decimalExpression: `${decimalExpression} = ${mathematical}`, rows: formulaRows, rule: "把 [A]补 与 [-B]补直接相加。", conclusion: `得到 4 位结果 ${trace.resultBits}`, signed: true })),
      demoStep("结果", "把结果补码读成真值", flags.OF ? `数学结果 ${mathematical} 超出 4 位补码范围 -8 到 7，因此发生溢出。` : `${trace.resultBits} 按补码解释为 ${resultSigned}，所以 ${decimalExpression} = ${resultSigned}。`, "减法溢出：A、B 异号且结果与 A 异号。", coSimpleArithmeticVisual({ operation: "sub", step: 3, phase: flags.OF ? "结果溢出" : "读出结果", decimalExpression: `${decimalExpression} = ${mathematical}`, rows: formulaRows, rule: overflowRule, conclusion: flags.OF ? `OF=1，数学结果 ${mathematical} 无法用 4 位补码表示` : `${trace.resultBits} = ${resultSigned}，OF=0`, overflow: Boolean(flags.OF), signed: true })),
    ];
  }

  runMultiply(multiplicand, multiplier) {
    const width = CO_ARITHMETIC.width;
    const aBits = coBitsOfUnsigned(BigInt(multiplicand), width);
    const bBits = coBitsOfUnsigned(BigInt(multiplier), width);
    const product = multiplicand * multiplier;
    const productBits = coBitsOfUnsigned(BigInt(product), CO_ARITHMETIC.productWidth);
    const partialRows = [];
    for (let bit = 0; bit < width; bit += 1) {
      if (((multiplier >> bit) & 1) === 0) continue;
      partialRows.push({
        operator: partialRows.length === 0 ? "" : "+",
        bits: coBitsOfUnsigned(BigInt(multiplicand << bit), CO_ARITHMETIC.productWidth),
        note: `乘数第 ${bit} 位为 1：${multiplicand} 左移 ${bit} 位`,
        dividerBefore: partialRows.length === 0,
        state: "is-active",
      });
    }
    if (!partialRows.length) partialRows.push({ bits: "0".repeat(CO_ARITHMETIC.productWidth), note: "乘数为 0，部分积为 0", dividerBefore: true, state: "is-active" });
    const encodingRows = [
      { operator: "X", bits: aBits, note: `被乘数 = ${multiplicand}` },
      { operator: "Q", bits: bBits, note: `乘数 = ${multiplier}` },
    ];
    const factorRows = [
      { bits: aBits.padStart(CO_ARITHMETIC.productWidth, "0"), note: `被乘数 ${multiplicand}` },
      { operator: "×", bits: bBits.padStart(CO_ARITHMETIC.productWidth, "0"), note: `乘数 ${multiplier}` },
      ...partialRows,
    ];
    const resultRows = [
      ...factorRows,
      { bits: productBits, note: `乘积 = ${product}`, dividerBefore: true, state: "is-result" },
    ];
    this.lastResult = { operation: "mul", product, high: product >> width, low: product & CO_ARITHMETIC.max };
    this.lastSummary = `${multiplicand} × ${multiplier} = ${product}`;
    return [
      demoStep("编码", "把两个因数写成二进制", `被乘数 ${multiplicand} 写成 ${aBits}，乘数 ${multiplier} 写成 ${bBits}。本实验只讲无符号乘法。`, "四位无符号数的乘积最多需要 8 位。", coSimpleArithmeticVisual({ operation: "mul", step: 1, phase: "写二进制", decimalExpression: `${multiplicand} × ${multiplier} = ?`, rows: encodingRows, rule: "先把两个因数写成 4 位二进制。", conclusion: `${multiplicand} → ${aBits}，${multiplier} → ${bBits}` })),
      demoStep("部分积", "乘数哪一位是 1，就写一行左移后的被乘数", partialRows.map((row) => row.note).join("；") + "。", "部分积 = 被乘数 × 当前乘数位，再按位左移。", coSimpleArithmeticVisual({ operation: "mul", step: 2, phase: "写部分积", decimalExpression: `${multiplicand} × ${multiplier} = ${product}`, rows: factorRows, rule: "乘数位为 1 就写被乘数并左移；为 0 就不贡献。", conclusion: multiplier === 0 ? "乘数为 0，因此乘积为 0" : `共有 ${partialRows.length} 行部分积需要相加` })),
      demoStep("结果", "把部分积相加", `所有部分积相加得到 ${productBits}，十进制就是 ${product}。`, "乘积 = 所有左移部分积之和。", coSimpleArithmeticVisual({ operation: "mul", step: 3, phase: "相加得乘积", decimalExpression: `${multiplicand} × ${multiplier} = ${product}`, rows: resultRows, rule: "最后把所有部分积相加。", conclusion: `${productBits} = ${product}` })),
    ];
  }

}

function coAssertArithmeticInput(a, b) {
  const values = [a, b];
  if (values.some((value) => !Number.isInteger(value) || value < CO_ARITHMETIC.min || value > CO_ARITHMETIC.max)) {
    throw new Error(`两个输入都需要是 ${CO_ARITHMETIC.min} 到 ${CO_ARITHMETIC.max} 的整数。`);
  }
}

class CoAdderLab extends CoBaseLab {
  constructor() { super("等待四位加法器输入"); }
  intro() {
    return demoStep("加法器", "寄存器如何通过 ALU 完成四位加法", "输入两个 0 到 15 的无符号数，观察 A、B 寄存器进入 ALU，进位在四个全加器间传播，最后把 C:S 写回结果寄存器。", "一次 ADD 中完成 C0→C4 的组合传播，逐位播放只是为了看清内部结构。", emptyVisual("四位加法器数据通路", "输入两个 0 到 15 的整数后开始。"));
  }
  run(a, b) {
    coAssertArithmeticInput(a, b);
    const width = CO_ARITHMETIC.width;
    const aBits = coBitsOfUnsigned(BigInt(a), width);
    const bBits = coBitsOfUnsigned(BigInt(b), width);
    const trace = coTraceAdd(BigInt(a), BigInt(b), width);
    const sum = a + b;
    this.lastSummary = `${a} + ${b} = ${sum}`;
    const steps = [
      demoStep("装载", "A、B 寄存器把操作数送入 ALU", `A=${aBits}，B=${bBits}。控制单元选择 ADD，两个寄存器的四位数据并行送到 ALU 输入端。`, "(A) → ALU.A；(B) → ALU.B；C0 = 0。", coAdderDatapathVisual({ aBits, bBits, trace, sum, phase: "load" })),
    ];
    // 逐帧展开组合进位链，帮助学生观察同一次 ALU 加法内部的传播过程。
    for (let bit = 0; bit < width; bit += 1) {
      const displayIndex = width - 1 - bit;
      const structure = bit === 0 ? "C0 固定为 0，因此 FA0 此时等价于半加器。" : `FA${bit} 接收 FA${bit - 1} 产生的 C${bit}。`;
      steps.push(demoStep("ALU 进位", `观察 FA${bit} 的组合传播`, `${structure} 当前输入为 A${bit}=${aBits[displayIndex]}、B${bit}=${bBits[displayIndex]}、C${bit}=${trace.carries[bit]}，得到 S${bit}=${trace.resultBits[displayIndex]}、C${bit + 1}=${trace.carries[bit + 1]}。`, `A${bit} + B${bit} + C${bit} = ${trace.carries[bit + 1]}${trace.resultBits[displayIndex]}₂。`, coAdderDatapathVisual({ aBits, bBits, trace, sum, phase: "propagate", activeBit: bit })));
    }
    steps.push(demoStep("写回", "ALU 把 C4:S3..S0 写入结果寄存器", `进位链稳定后，ALU 输出 ${trace.carryOut}:${trace.resultBits}。结果寄存器锁存完整五位无符号和 ${coBitsOfUnsigned(BigInt(sum), width + 1)}，即十进制 ${sum}。`, "{C4, S3..S0} ← ALU.OUT。", coAdderDatapathVisual({ aBits, bBits, trace, sum, phase: "write", activeBit: width - 1 })));
    return steps;
  }
}

class CoMultiplierLab extends CoBaseLab {
  constructor() { super("等待四位乘法器输入"); }
  intro() {
    return demoStep("乘法器", "ALU 累加与 C:ACC:MQ 联合右移", "输入两个 0 到 15 的无符号数。X 固定保存被乘数，MQ0 控制 ALU 加 X 或加 0，随后 C、ACC、MQ 作为一个整体右移。", "MQ0=1：{C,ACC}←ACC+X；随后 C:ACC:MQ 整体右移一位。", emptyVisual("四位乘法器数据通路", "输入两个 0 到 15 的整数后开始。"));
  }
  run(multiplicand, multiplier) {
    coAssertArithmeticInput(multiplicand, multiplier);
    const width = CO_ARITHMETIC.width;
    const mask = CO_ARITHMETIC.max;
    let carry = 0;
    let accumulator = 0;
    let mq = multiplier;
    const steps = [demoStep("准备", "装入 X、MQ，并把 C、ACC 清零", `X=${coBitsOfUnsigned(BigInt(multiplicand), width)} 保存被乘数，MQ=${coBitsOfUnsigned(BigInt(multiplier), width)} 保存乘数。C=0、ACC=0000，准备执行四轮。`, "X←被乘数；MQ←乘数；C←0；ACC←0000。", coMultiplierDatapathVisual({ phase: "init", round: 0, multiplicand, multiplier, accumulator, mq, carry }))];
    // 每轮分成 ALU 累加和联合右移两个微操作，贴近真实寄存器数据通路。
    for (let round = 0; round < width; round += 1) {
      const lowBit = mq & 1;
      const accumulatorBefore = accumulator;
      const addend = lowBit ? multiplicand : 0;
      const aluSum = accumulatorBefore + addend;
      carry = aluSum >> width;
      accumulator = aluSum & mask;
      steps.push(demoStep("ALU 累加", `第 ${round + 1} 轮：MQ0=${lowBit}，${lowBit ? "ACC 加 X" : "ACC 加 0"}`, `控制器读取 MQ 最低位 ${lowBit}。${lowBit ? `X=${multiplicand} 经数据通路进入 ALU，与 ACC=${accumulatorBefore} 相加。` : `X 通路关闭，ALU 的第二输入选择 0，ACC=${accumulatorBefore} 保持不变。`}ALU 输出 C:ACC=${carry}:${coBitsOfUnsigned(BigInt(accumulator), width)}。`, `{C,ACC} ← ${accumulatorBefore} + ${addend} = ${coBitsOfUnsigned(BigInt(aluSum), width + 1)}₂。`, coMultiplierDatapathVisual({ phase: "alu", round: round + 1, multiplicand, multiplier, accumulator, mq, carry, q0: lowBit, accumulatorBefore, addend, aluSum })));

      const combinedBefore = (carry << (width * 2)) | (accumulator << width) | mq;
      const combinedAfter = combinedBefore >> 1;
      const shiftBefore = coBitsOfUnsigned(BigInt(combinedBefore), width * 2 + 1);
      const shiftAfter = coBitsOfUnsigned(BigInt(combinedAfter), width * 2 + 1);
      accumulator = (combinedAfter >> width) & mask;
      mq = combinedAfter & mask;
      carry = 0;
      steps.push(demoStep("联合移位", `第 ${round + 1} 轮：C、ACC、MQ 整体右移`, `把 ${shiftBefore} 看成一个九位联合寄存器并整体右移。最高位补 0，原 C 进入 ACC3，原 ACC0 进入 MQ3，原 MQ0 移出。`, `C:ACC:MQ ← ${shiftBefore} >> 1 = ${shiftAfter}。`, coMultiplierDatapathVisual({ phase: "shift", round: round + 1, multiplicand, multiplier, accumulator, mq, carry, q0: lowBit, shiftBefore, shiftAfter })));
    }
    const product = (accumulator << width) | mq;
    this.lastSummary = `${multiplicand} × ${multiplier} = ${product}`;
    steps.push(demoStep("完成", "四轮结束，从 ACC:MQ 读取八位乘积", `ACC=${coBitsOfUnsigned(BigInt(accumulator), width)} 是乘积高四位，MQ=${coBitsOfUnsigned(BigInt(mq), width)} 是乘积低四位。拼接得到 ${coBitsOfUnsigned(BigInt(product), CO_ARITHMETIC.productWidth)}，即十进制 ${product}。`, "乘积 = ACC[3:0] : MQ[3:0]，C 不属于最终结果。", coMultiplierDatapathVisual({ phase: "final", round: width, multiplicand, multiplier, accumulator, mq, carry })));
    return steps;
  }
}

class CoFloatLab extends CoBaseLab {
  constructor() { super("等待单精度编码"); }
  intro() {
    const sample = coDecodeFloat32(0x3f800000);
    return demoStep("结构", "binary32 = 1 位符号 + 8 位阶码 + 23 位尾数", "先用 1.0 的编码认识字段，再通过下方判别表理解 ±0、非规格化数、±∞ 和 NaN。", "任何位串都必须先看 E 和 F 分类，再选择解释公式。", coFloatVisual(sample, [{ label: "结构样例", value: "1.0" }, { label: "位数", value: "1 + 8 + 23 = 32" }]));
  }
  runEncode(value) {
    const bits = coFloatBitsFromNumber(value);
    const info = coDecodeFloat32(bits);
    const inputValueText = Object.is(Number(value), -0) ? "-0" : String(value);
    this.lastSummary = `${inputValueText} -> ${coHex32(bits)}`;
    const roundingDifference = Number.isFinite(info.value) ? info.value - Number(value) : "超出有限范围";
    return [
      demoStep("编码", "十进制先量化为 32 位单精度", `输入 ${inputValueText} 写入 binary32 后得到 ${coHex32(bits)}，实际存储值为 ${info.valueText}。`, "binary32 = S[31] | E[30:23] | F[22:0]。", coFloatVisual(info, [{ label: "输入值", value: inputValueText }, { label: "存储值", value: info.valueText }], { showClassification: false })),
      demoStep("分类", "先看阶码 E，再看尾数字段 F", `当前 E=${info.exponent}、F=${info.fraction}，所以它属于${coFloatKindLabel(info.kind)}。表中高亮行就是本位串采用的解释规则。`, "E 全 0 或全 1 时，不能套用普通规格化数公式。", coFloatVisual(info, [{ label: "E", value: info.exponent }, { label: "F", value: info.fraction }, { label: "分类", value: coFloatKindLabel(info.kind) }])),
      demoStep("解释", "套用当前分类对应的数值公式", `按当前字段解释得到 ${info.valueText}。输入与实际存储值之差为 ${roundingDifference}。`, info.formula, coFloatVisual(info, [{ label: "位模式", value: coHex32(bits) }, { label: "舍入差", value: roundingDifference }], { showClassification: false })),
    ];
  }
  runDecode(hex) {
    const clean = String(hex).trim().replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]{8}$/.test(clean)) throw new Error("请输入 8 位十六进制，例如 40490FDB。 ");
    const bits = Number.parseInt(clean, 16) >>> 0;
    const info = coDecodeFloat32(bits);
    this.lastSummary = `${coHex32(bits)} -> ${info.valueText}`;
    return [
      demoStep("拆字段", "把十六进制展开为 S / E / F", `${coHex32(bits)} 展开后，最高 1 位是 S，中间 8 位是 E，最后 23 位是 F。`, "binary32 = 1 + 8 + 23 位。", coFloatVisual(info, [{ label: "十六进制", value: coHex32(bits) }, { label: "完整位串", value: info.bitsText }], { showClassification: false })),
      demoStep("分类", "用 E 和 F 判定普通数或特殊值", `当前 E=${info.exponent}、F=${info.fraction}，判定为${coFloatKindLabel(info.kind)}。`, "判别顺序：先 E，再 F；S 只在分类后解释。", coFloatVisual(info, [{ label: "E", value: info.exponent }, { label: "F", value: info.fraction }, { label: "当前类型", value: coFloatKindLabel(info.kind) }])),
      demoStep("解释", "按对应公式得到最终含义", `当前位串解释为 ${info.valueText}。无穷大和 NaN 没有普通数的真实阶码与有效尾数。`, info.formula, coFloatVisual(info, [{ label: "最终解释", value: info.valueText }, { label: "分类", value: coFloatKindLabel(info.kind) }], { showClassification: false })),
    ];
  }
}

class CoFloatAddLab extends CoBaseLab {
  constructor() { super("等待浮点加减"); }
  intro() {
    const trace = coFloat32AddTrace(coFloatBitsFromNumber(1.5), coFloatBitsFromNumber(0.25), "add");
    return demoStep("流程", "浮点加减固定经过五个阶段", "以 1.5 + 0.25 为结构样例。运行后可逐步观察对阶、尾数运算、规格化、RNE 舍入和溢出判断。", "输入先量化为 binary32；所有移出位进入 G/R/S。", coFloatAddVisual(trace, 0));
  }
  run(a, b, op) {
    if (op !== "add" && op !== "sub") throw new Error("请选择加法或减法。 ");
    const av = Math.fround(a);
    const bv = Math.fround(b);
    const aBits = coFloatBitsFromNumber(av);
    const bBits = coFloatBitsFromNumber(bv);
    const trace = coFloat32AddTrace(aBits, bBits, op);
    const operator = op === "sub" ? "−" : "+";
    const diff = Math.abs(trace.aExponent - trace.bExponent);
    const finalText = trace.resultInfo.valueText;
    this.lastSummary = `${trace.aInfo.valueText} ${operator} ${trace.sourceBInfo.valueText} = ${finalText}`;
    return [
      demoStep("1 · 对阶", "比较有效阶码，小阶尾数右移", `两个输入已先写成 binary32。对阶有效阶码差 ΔE_eff=${diff}，小阶尾数右移并保留 G/R/S。零没有真实阶码，运算时约定按 −126 对齐。`, `ΔE_eff = |E_eff,A − E_eff,B| = ${diff}。`, coFloatAddVisual(trace, 0)),
      demoStep("2 · 尾数加减", trace.aInfo.sign === trace.bInfo.sign ? "同号尾数相加" : "异号尾数相减", trace.aInfo.sign === trace.bInfo.sign ? "对阶后符号相同，两个有效尾数直接相加。" : "对阶后符号不同，用绝对值较大的尾数减去较小尾数，结果符号取较大数符号。", "符号相同做加法，符号不同做减法。", coFloatAddVisual(trace, 1)),
      demoStep("3 · 规格化", "移动尾数，同时反向补偿阶码", trace.exactMagnitude === 0n ? "尾数完全抵消，结果规格化为 0。" : trace.exactExponent < CO_FLOAT_MIN_EXPONENT ? `阶码停在 ${CO_FLOAT_MIN_EXPONENT}，尾数保持 0.x，结果进入非规格化区。` : `规格化后的真实阶码为 ${trace.normalizedExponent}，尾数调整为 1.x。`, "尾数右移一位则阶码 +1；尾数左移一位则阶码 −1。", coFloatAddVisual(trace, 2)),
      demoStep("4 · 舍入", "读取 G / R / S，按 RNE 决定是否进位", trace.rounding.increment ? "保护位为 1，且后续仍有 1 或保留位为奇数，因此尾数加 1。" : trace.rounding.inexact ? "存在被移出的低位，但它们不足以让保留尾数进位。" : trace.overflow ? "G、R、S 全为 0，尾数无需进位；下一步仍要检查阶码范围。" : "G、R、S 全为 0，尾数无需舍入。", "RNE 进位 = G ∧ (R ∨ S ∨ LSB)。", coFloatAddVisual(trace, 3)),
      demoStep("5 · 溢出判断", trace.overflow ? "阶码上溢，写回同号无穷大" : "检查边界并写回 S / E / F", trace.overflow ? `舍入后的真实阶码 ${trace.roundedExponent} 超过 ${CO_FLOAT_MAX_EXPONENT}，结果写为 ${finalText}。` : `最终分类为${coFloatKindLabel(trace.resultInfo.kind)}，写回 ${coHex32(trace.resultBits)}，十进制结果为 ${finalText}。`, "上溢：真实阶码 > 127；下溢：结果微小且不精确。", coFloatAddVisual(trace, 4)),
    ];
  }
}

class CoPerformanceLab extends CoBaseLab {
  constructor() { super("一个程序串起性能指标"); }
  intro() {
    return this.run()[0];
  }
  run() {
    const metrics = coPerformanceMetrics(CO_PERFORMANCE_CASES[0]);
    this.lastSummary = `${coPerformanceFormatTimeNs(metrics.executionTimeNs)} · ${coPerformanceNumber(metrics.mips)} MIPS`;
    return [
      demoStep("概念讲解", "用一个程序串起性能指标", "本页不做动画，直接用固定例子把 CPU 时间、指令速率与系统请求指标串起来。", "CPU 时间 = IC × CPI / f。", coPerformanceLesson()),
    ];
  }
}

const CO_SSD = Object.freeze({
  chipCount: 4,
  blocksPerChip: 2,
  pagesPerBlock: 4,
  pageBytes: 4096,
  logicalPages: 8,
  staticWearGap: 4,
  gcFreePageThreshold: 8,
  gcDemoFreePages: 4,
});

function coSsdPhysicalLabel(block, page) {
  const chip = Math.floor(block / CO_SSD.blocksPerChip);
  const localBlock = block % CO_SSD.blocksPerChip;
  return `芯片${chip} / 块${localBlock} / 页${page}`;
}

function coSsdPage(logical, version = 1, state = "valid") {
  return logical === null ? null : { logical, version, state };
}

function coSsdBlock(eraseCount, pages, state = "idle") {
  return { eraseCount, pages, state };
}

function coSsdCloneBlocks(blocks) {
  return blocks.map((block) => ({ ...block, pages: block.pages.map((page) => page ? { ...page } : null) }));
}

function coSsdMapping(blocks) {
  const mapping = Array(CO_SSD.logicalPages).fill(null);
  blocks.forEach((block, blockIndex) => {
    block.pages.forEach((page, pageIndex) => {
      // 背景页只用于表现空间压力，FTL 只展示本课堂例子中的 L0 到 L7。
      if (Number.isInteger(page?.logical) && page.logical >= 0 && page.logical < CO_SSD.logicalPages && (page.state === "valid" || page.state === "selected" || page.state === "migrating")) {
        mapping[page.logical] = { block: blockIndex, page: pageIndex, version: page.version };
      }
    });
  });
  return mapping;
}

function coSsdVisual(state) {
  const mapping = coSsdMapping(state.blocks);
  const ftlRows = mapping.map((target, logical) => {
    const current = logical === state.focusLogical;
    const targetLabel = target ? coSsdPhysicalLabel(target.block, target.page) : "未映射";
    return `<tr class="${current ? "is-current" : ""}"><th>L${logical}</th><td>${escapeHtml(targetLabel)}</td><td>${target ? `v${target.version}` : "—"}</td></tr>`;
  }).join("");
  const chips = Array.from({ length: CO_SSD.chipCount }, (_, chip) => {
    const blocks = Array.from({ length: CO_SSD.blocksPerChip }, (_, localBlock) => {
      const blockIndex = chip * CO_SSD.blocksPerChip + localBlock;
      const block = state.blocks[blockIndex];
      const pages = block.pages.map((page, pageIndex) => {
        const pageState = page?.state || (block.state === "erase-target" ? "erase-target-empty" : "free");
        const label = page ? `L${page.logical} · v${page.version}` : "空闲";
        const detail = pageState === "invalid" ? "旧版本，不能单独擦除" : pageState === "migrating" ? "正在迁移" : pageState === "programming" ? "正在编程，FTL 未切换" : pageState === "erase-target" ? "随整块一起擦除" : pageState === "erase-target-empty" ? "也被块命令覆盖" : pageState === "selected" ? "本步焦点" : page ? "有效数据" : "可直接编程";
        return `<li class="co-ssd-page is-${pageState}" data-page="${blockIndex}-${pageIndex}"><span>页 ${pageIndex}</span><strong>${label}</strong><small>${detail}</small></li>`;
      }).join("");
      const stateLabel = {
        victim: "GC 目标",
        dynamic: "动态均衡候选",
        "write-target": "新页写入块",
        static: "冷数据所在块",
        destination: "迁移目标",
        "erase-target": "整块擦除中",
        erased: "已回到空闲池",
      }[block.state] || "正常块";
      return `<section class="co-ssd-block is-${block.state}" data-state="${stateLabel}"><header><div><strong>块 ${localBlock}</strong><span>擦除计数 ${block.eraseCount}</span></div><em>${stateLabel}</em></header><ol>${pages}</ol><footer><span>擦除单位：整个块</span><strong>${CO_SSD.pagesPerBlock} 页同进同出</strong></footer></section>`;
    }).join("");
    return `<section class="co-ssd-chip ${state.focusChip === chip ? "is-current" : ""}"><header><span>NAND 芯片 ${chip}</span><strong>${CO_SSD.blocksPerChip} 块 / x8</strong></header>${blocks}</section>`;
  }).join("");
  const chain = state.chain.map((item, index) => `<div class="co-ssd-chain-step ${index === state.chainIndex ? "is-current" : index < state.chainIndex ? "is-done" : ""}"><b>${index + 1}</b><span>${escapeHtml(item)}</span></div>`).join("");
  return `<article class="co-ssd-visual">
    <header class="co-ssd-stage-head"><div><span>SSD 工作台 · ${escapeHtml(state.chapter)}</span><strong>${escapeHtml(state.heading)}</strong></div><p>${escapeHtml(state.subtitle)}</p></header>
    <div class="co-ssd-signal-path" aria-label="主机逻辑页经过 FTL 到达 NAND 物理页的数据路径"><span>主机写入</span><b aria-hidden="true">→</b><strong>逻辑页 LPN</strong><b aria-hidden="true">→</b><strong>FTL 映射</strong><b aria-hidden="true">→</b><strong>芯片 / 块 / 页</strong><small>${escapeHtml(state.hostRequest)}</small></div>
    <div class="co-ssd-workbench">
      <section class="co-ssd-ftl-panel" aria-label="闪存翻译层映射表"><header><span>FTL 映射表</span><strong>逻辑页现在位于哪里</strong></header><table><thead><tr><th>逻辑页</th><th>物理位置</th><th>版本</th></tr></thead><tbody>${ftlRows}</tbody></table><p>主机只认 LPN。每次覆盖写后，FTL 改指向新页，旧页不再被读取。</p></section>
      <section class="co-ssd-nand-panel" aria-label="四颗 NAND 闪存芯片"><header><div><span>NAND Flash 阵列</span><strong>${CO_SSD.chipCount} 颗芯片 · ${CO_SSD.chipCount * CO_SSD.blocksPerChip} 块 · ${CO_SSD.chipCount * CO_SSD.blocksPerChip * CO_SSD.pagesPerBlock} 页</strong></div><small>页可编程 · 块可擦除</small></header><div class="co-ssd-chip-grid">${chips}</div></section>
    </div>
    <section class="co-ssd-command-panel" aria-label="当前控制器命令"><header><span>这一拍控制器正在做什么</span><strong>${escapeHtml(state.command)}</strong></header><dl><div><dt>请求</dt><dd>${escapeHtml(state.hostRequest)}</dd></div><div><dt>动作</dt><dd>${escapeHtml(state.controllerAction)}</dd></div><div><dt>为什么</dt><dd>${escapeHtml(state.reason)}</dd></div></dl></section>
    <footer class="co-ssd-operation-chain" aria-label="当前操作链">${chain}</footer>
  </article>`;
}

function coSsdSnapshot({ chapter, heading, subtitle, command, hostRequest, controllerAction, reason, blocks, focusLogical = null, focusChip = null, chain, chainIndex }) {
  return { chapter, heading, subtitle, command, hostRequest, controllerAction, reason, blocks: coSsdCloneBlocks(blocks), focusLogical, focusChip, chain, chainIndex };
}

class SsdLab extends CoBaseLab {
  constructor() { super("等待 SSD 写入流程"); }

  intro() {
    const [firstStep] = this.run("overwrite");
    this.lastSummary = "等待：从 L2 的一次覆盖写开始";
    return firstStep;
  }

  run(mode = "overwrite") {
    const scenario = ["overwrite", "gc", "dynamic", "static"].includes(mode) ? mode : "overwrite";
    const base = [
      coSsdBlock(1, [coSsdPage(0), coSsdPage(1), coSsdPage(2), coSsdPage(3)]),
      coSsdBlock(5, [coSsdPage(4), coSsdPage(5), coSsdPage(6), null]),
      coSsdBlock(3, [coSsdPage(7), null, null, null]),
      coSsdBlock(7, [null, null, null, null]),
      coSsdBlock(6, [null, null, null, null]),
      coSsdBlock(8, [null, null, null, null]),
      coSsdBlock(4, [null, null, null, null]),
      coSsdBlock(9, [null, null, null, null]),
    ];
    const steps = [];
    const writeChain = ["主机写 L2", "选择可写块", "新页编程", "切换 FTL 映射"];
    steps.push(demoStep("覆盖写", "主机再次写入逻辑页 L2", "FTL 记录 L2 当前位于芯片 0 的块 0、页 2。这个页已经写过，NAND 不能在原页直接覆盖。", "覆盖写不是改原页，而是写新页并更新 FTL。", coSsdVisual(coSsdSnapshot({ chapter: "覆盖写", heading: "先找到 L2 的旧物理页", subtitle: "主机只写 L2；物理位置由 FTL 管理", command: "查找 FTL[L2]", hostRequest: "WRITE L2 · 新版本 v2 · 4KB", controllerAction: "查到：芯片 0 / 块 0 / 页 2", reason: "LPN 是主机地址；物理位置不直接暴露给主机", blocks: (() => { const blocks = coSsdCloneBlocks(base); blocks[0].pages[2].state = "selected"; return blocks; })(), focusLogical: 2, focusChip: 0, chain: writeChain, chainIndex: 0 }))));
    steps.push(demoStep("动态均衡", "新数据优先写进擦除次数较少的可写块", "块 0 已满，不能再写；可写候选中，芯片 1 的块 0 擦除计数为 3，低于其他候选块，因此被选为热写目标。", "动态磨损均衡只决定新写入落点，不搬动已经很少变化的冷数据。", coSsdVisual(coSsdSnapshot({ chapter: "动态磨损均衡", heading: "选择芯片 1 的块 0 作为新页落点", subtitle: "旧 L2 仍有效，FTL 暂时不变", command: "选择可写块", hostRequest: "WRITE L2 · 新版本 v2", controllerAction: "候选擦除计数：3、4、5、6、7…；选择 3", reason: "所有候选都看擦除计数；优先使用计数较小且仍有空闲页的块", blocks: (() => { const blocks = coSsdCloneBlocks(base); blocks[2].state = "dynamic"; return blocks; })(), focusLogical: 2, focusChip: 1, chain: writeChain, chainIndex: 1 }))));
    steps.push(demoStep("页编程", "先把新版本写进空闲页，旧映射暂时不动", "芯片 1 的块 0、页 1 原本空闲，可以写入 L2 的 v2。新页还在编程中，FTL 仍指向旧 L2，因此主机不会读到一半的新数据。", "先 PROGRAM 新页，再切换 FTL；覆盖写过程不能让 L2 暂时失去有效映射。", coSsdVisual(coSsdSnapshot({ chapter: "覆盖写", heading: "L2 v2 正在写入新的空闲页", subtitle: "此时旧 L2 仍是 FTL 指向的有效版本", command: "PROGRAM 新页", hostRequest: "WRITE L2 · v2", controllerAction: "编程芯片 1 / 块 0 / 页 1；FTL[L2] 仍指向旧页", reason: "先让新页可靠写好，才能安全替换旧映射", blocks: (() => { const blocks = coSsdCloneBlocks(base); blocks[2].pages[1] = coSsdPage(2, 2, "programming"); blocks[2].state = "dynamic"; return blocks; })(), focusLogical: 2, focusChip: 1, chain: writeChain, chainIndex: 2 }))));
    steps.push(demoStep("FTL 切换", "新页写好后，FTL 先改指向 L2 v2", "FTL 已改为指向芯片 1 的块 0、页 1；旧 L2 的物理页仍保留在原块，下一步才把它标记为失效。", "先有新映射，再撤销旧映射；任何时刻 L2 都有完整可读版本。", coSsdVisual(coSsdSnapshot({ chapter: "覆盖写", heading: "FTL 已指向新页，旧页暂未物理清除", subtitle: "更新映射不等于执行擦除命令", command: "提交 FTL 映射", hostRequest: "WRITE L2 · v2", controllerAction: "FTL[L2] → 芯片 1 / 块 0 / 页 1", reason: "主机之后读取 L2 时，只会读到新版本 v2", blocks: (() => { const blocks = coSsdCloneBlocks(base); blocks[2].pages[1] = coSsdPage(2, 2, "selected"); blocks[2].state = "write-target"; return blocks; })(), focusLogical: 2, focusChip: 1, chain: writeChain, chainIndex: 3 }))));
    steps.push(demoStep("旧页失效", "旧 L2 标为失效，但不会马上擦块", "旧 L2 不再被 FTL 指向，只是占据块内空间。当前仍有充足空闲页，因此控制器不触发垃圾回收，更不会立刻发送 ERASE 命令。", "产生失效页 ≠ 立即整块擦除；GC 只在空闲页紧张时独立触发。", coSsdVisual(coSsdSnapshot({ chapter: "覆盖写完成", heading: "旧 L2 等待未来回收，当前不执行 GC", subtitle: "写入结束：只更新 FTL 并留下一个失效页", command: "标记旧页失效", hostRequest: "WRITE L2 · v2", controllerAction: "旧页 → 失效；空闲页仍充足；不发送 ERASE", reason: "擦除单位是块，控制器会延后回收以减少无谓迁移", blocks: (() => { const blocks = coSsdCloneBlocks(base); blocks[0].pages[2].state = "invalid"; blocks[2].pages[1] = coSsdPage(2, 2, "selected"); blocks[2].state = "write-target"; return blocks; })(), focusLogical: 2, focusChip: 1, chain: [...writeChain, "标旧页失效"], chainIndex: 4 }))));

    const gcBase = [
      coSsdBlock(1, [coSsdPage(0), coSsdPage(1), coSsdPage(2, 1, "invalid"), coSsdPage(3)]),
      // L2 的新版本已在别处有效，块 0 里的旧 L2 才能安全作为回收垃圾。
      coSsdBlock(5, [coSsdPage(4), coSsdPage(5), coSsdPage(6), coSsdPage(2, 2)]),
      coSsdBlock(3, [coSsdPage(7), coSsdPage(9), coSsdPage(10), coSsdPage(11)]),
      coSsdBlock(7, [coSsdPage(12), coSsdPage(13), coSsdPage(14), coSsdPage(15)]),
      coSsdBlock(6, [coSsdPage(16), coSsdPage(17), coSsdPage(18), coSsdPage(19)]),
      coSsdBlock(8, [coSsdPage(20), coSsdPage(21), coSsdPage(22), coSsdPage(23)]),
      coSsdBlock(4, [coSsdPage(24), coSsdPage(25), coSsdPage(26), coSsdPage(27)]),
      coSsdBlock(9, [null, null, null, null]),
    ];
    const gcChain = ["空闲页告警", "选择回收块", "复制有效页", "擦除整个块", "返回空闲池"];
    steps.push(demoStep("垃圾回收", "空闲页低于课堂警戒线，后台 GC 才启动", `这是一张独立的“空间紧张”快照：全盘只剩 ${CO_SSD.gcDemoFreePages} 个空闲页，低于课堂警戒线 ${CO_SSD.gcFreePageThreshold} 页。它不是刚才覆盖写的下一拍。`, `空闲页 ${CO_SSD.gcDemoFreePages} < 警戒线 ${CO_SSD.gcFreePageThreshold}，触发后台 GC。`, coSsdVisual(coSsdSnapshot({ chapter: "垃圾回收", heading: "空闲页紧张，控制器开始准备回收", subtitle: "只有空间压力出现时，控制器才需要回收整个块", command: "检测空闲页余量", hostRequest: "后台垃圾回收", controllerAction: `空闲页 ${CO_SSD.gcDemoFreePages} < 警戒线 ${CO_SSD.gcFreePageThreshold}`, reason: "先回收出可写空间，避免后续主机写入无页可用", blocks: gcBase, focusLogical: null, focusChip: null, chain: gcChain, chainIndex: 0 }))));
    steps.push(demoStep("垃圾回收", "选择含失效页的块 0 作为回收目标", "块 0 内有 1 个失效页和 3 个有效页。块是擦除单位，控制器必须先迁走 L0、L1、L3，不能只删旧 L2。", "垃圾回收必须遵守：复制有效页 → 整块擦除 → 获得空闲块。", coSsdVisual(coSsdSnapshot({ chapter: "垃圾回收", heading: "选择芯片 0 的块 0 作为回收目标", subtitle: "块内失效页越多，迁移越少；但有效页一个也不能丢", command: "选择 GC 目标", hostRequest: "后台垃圾回收", controllerAction: "块 0：3 个有效页 + 1 个失效页", reason: "失效页不能单独擦，且块内仍有有效数据", blocks: (() => { const blocks = coSsdCloneBlocks(gcBase); blocks[0].state = "victim"; return blocks; })(), focusLogical: 2, focusChip: 0, chain: gcChain, chainIndex: 1 }))));
    steps.push(demoStep("有效页迁移", "先复制 L0、L1、L3；不复制失效的旧 L2", "三个有效页被写入空闲块的页 0、1、2，FTL 逐项改指向新位置。旧 L2 已失效，不复制也不会丢失最新数据。", "GC 只搬 FTL 仍指向的有效页；失效页是被回收掉的空间。", coSsdVisual(coSsdSnapshot({ chapter: "垃圾回收", heading: "三个有效页迁出，旧 L2 留在原块", subtitle: "迁移的数据量就是垃圾回收的额外写入成本", command: "复制有效页", hostRequest: "后台垃圾回收", controllerAction: "复制 L0、L1、L3；FTL 改指向空闲块", reason: "只有整块内不再有有效数据时，才能安全擦除", blocks: (() => { const blocks = coSsdCloneBlocks(gcBase); blocks[0].state = "victim"; blocks[0].pages[0].state = "migrating"; blocks[0].pages[1].state = "migrating"; blocks[0].pages[3].state = "migrating"; blocks[7].pages[0] = coSsdPage(0, 1, "migrating"); blocks[7].pages[1] = coSsdPage(1, 1, "migrating"); blocks[7].pages[2] = coSsdPage(3, 1, "migrating"); blocks[7].state = "destination"; return blocks; })(), focusLogical: 0, focusChip: 3, chain: gcChain, chainIndex: 2 }))));
    steps.push(demoStep("整块擦除", "ERASE 命令选中块 0 的全部 4 页", "现在块 0 已经没有有效数据。擦除命令的目标是整个块，页 0 到页 3 同时进入擦除状态，不能只选择其中的旧 L2。", "擦除单位 = Block；一次擦除覆盖块内全部页。", coSsdVisual(coSsdSnapshot({ chapter: "整块擦除", heading: "块 0 的 4 个页被同时选中擦除", subtitle: "先看清楚：这不是“删除一页”，而是一个块级命令", command: "ERASE 块 0", hostRequest: "后台垃圾回收", controllerAction: "选中芯片 0 的块 0：页 0、1、2、3 一起擦除", reason: "NAND 不能以页为单位清空已写数据", blocks: (() => { const blocks = coSsdCloneBlocks(gcBase); blocks[0].state = "erase-target"; blocks[0].pages = blocks[0].pages.map((page) => page ? { ...page, state: "erase-target" } : null); blocks[7].pages[0] = coSsdPage(0); blocks[7].pages[1] = coSsdPage(1); blocks[7].pages[2] = coSsdPage(3); blocks[7].state = "destination"; return blocks; })(), focusLogical: null, focusChip: 0, chain: gcChain, chainIndex: 3 }))));
    steps.push(demoStep("整块擦除", "块 0 的四个页同时回到空闲状态", "擦除完成后，块 0 的页 0 到页 3 均为空闲，擦除计数从 1 增加到 2。它重新进入空闲块池，之后可再次分配写入。", "ERASE(块 0) ⇒ 4 页全部空闲；擦除计数 1 → 2。", coSsdVisual(coSsdSnapshot({ chapter: "整块擦除完成", heading: "块 0 已清空，成为可重写的空闲块", subtitle: "GC 在空间紧张时通过整块擦除真正释放空间", command: "ERASE 完成", hostRequest: "后台垃圾回收", controllerAction: "块 0：4 页全部空闲；擦除计数 1 → 2", reason: "有效页已经迁出，整块擦除不会损失最新数据", blocks: (() => { const blocks = coSsdCloneBlocks(gcBase); blocks[0] = coSsdBlock(2, [null, null, null, null], "erased"); blocks[7].pages[0] = coSsdPage(0); blocks[7].pages[1] = coSsdPage(1); blocks[7].pages[2] = coSsdPage(3); blocks[7].state = "destination"; return blocks; })(), focusLogical: null, focusChip: 0, chain: gcChain, chainIndex: 4 }))));

    const staticBlocks = [
      coSsdBlock(2, [coSsdPage(7), null, null, null]),
      coSsdBlock(5, [coSsdPage(0), coSsdPage(1), coSsdPage(4), coSsdPage(5)]),
      coSsdBlock(6, [coSsdPage(2, 2), coSsdPage(3), coSsdPage(6), null]),
      coSsdBlock(8, [null, null, null, null]),
      coSsdBlock(7, [null, null, null, null]),
      coSsdBlock(9, [null, null, null, null]),
      coSsdBlock(4, [null, null, null, null]),
      coSsdBlock(10, [null, null, null, null]),
    ];
    const staticChain = ["检测磨损差", "识别冷数据", "迁移冷数据", "释放低磨损块", "留给热写"];
    steps.push(demoStep("静态均衡", "冷数据占住了低擦除块，动态均衡解决不了", "芯片 0 的块 0 擦除计数只有 2，却长期存着几乎不改写的 L7；芯片 1 的块 1 已经擦了 8 次。新写只能在空闲页里选，无法自动移动这份冷数据。", `静态均衡在擦除次数差达到 ${CO_SSD.staticWearGap} 次以上时，主动迁走冷数据。`, coSsdVisual(coSsdSnapshot({ chapter: "静态磨损均衡", heading: "L7 很冷，却占着擦除次数最低的块 0", subtitle: "这就是只做动态均衡仍会产生磨损不均的原因", command: "扫描擦除计数", hostRequest: "后台静态均衡", controllerAction: "芯片 0 的块 0 = 2 次；芯片 1 的块 1 = 8 次；差值 6 次", reason: "L7 很少改写，块 0 因而长期得不到重新分配", blocks: (() => { const blocks = coSsdCloneBlocks(staticBlocks); blocks[0].state = "static"; blocks[3].state = "destination"; return blocks; })(), focusLogical: 7, focusChip: 0, chain: staticChain, chainIndex: 1 }))));
    steps.push(demoStep("静态均衡", "先迁出冷 L7，再把低擦除块交给未来热写", "控制器把 L7 复制到擦除次数较高但可用的芯片 1、块 1，然后更新 FTL。迁移后，块 0 就可以进入整块擦除流程。", "静态均衡的关键是主动移动冷数据，而不只是给新写挑位置。", coSsdVisual(coSsdSnapshot({ chapter: "静态磨损均衡", heading: "冷 L7 正在迁出低擦除块 0", subtitle: "腾出低擦除块，让它接收以后频繁写入的热数据", command: "迁移冷数据", hostRequest: "后台静态均衡", controllerAction: "L7：芯片 0 / 块 0 / 页 0 → 芯片 1 / 块 1 / 页 0", reason: "释放擦除次数较低的块，缩小未来磨损差", blocks: (() => { const blocks = coSsdCloneBlocks(staticBlocks); blocks[0].state = "static"; blocks[0].pages[0].state = "migrating"; blocks[3].pages[0] = coSsdPage(7, 1, "migrating"); blocks[3].state = "destination"; return blocks; })(), focusLogical: 7, focusChip: 1, chain: staticChain, chainIndex: 2 }))));
    steps.push(demoStep("静态均衡", "冷数据迁出后，块 0 的 4 个页一起进入擦除", "静态均衡也不能跳过 NAND 的物理限制。L7 已迁出，控制器仍然下达块级 ERASE 命令，让块 0 的页 0 到页 3 同时被擦除。", "无论是 GC 还是静态均衡，已写空间都只能按整个块释放。", coSsdVisual(coSsdSnapshot({ chapter: "静态磨损均衡", heading: "释放低擦除块，仍然是一次整块擦除", subtitle: "页 0、1、2、3 一起被选择，不存在“只擦冷 L7”", command: "ERASE 块 0", hostRequest: "后台静态均衡", controllerAction: "选中芯片 0 的块 0：页 0、1、2、3 一起擦除", reason: "迁走冷 L7 后，块 0 才没有有效数据", blocks: (() => { const blocks = coSsdCloneBlocks(staticBlocks); blocks[0].state = "erase-target"; blocks[0].pages = blocks[0].pages.map((page) => page ? { ...page, state: "erase-target" } : null); blocks[3].pages[0] = coSsdPage(7, 1, "selected"); blocks[3].state = "destination"; return blocks; })(), focusLogical: 7, focusChip: 0, chain: staticChain, chainIndex: 3 }))));
    steps.push(demoStep("静态均衡", "块 0 清空后，重新加入未来热写的空闲池", "块 0 的 4 页同时回到空闲状态，擦除计数从 2 变为 3。低擦除块被释放，后续热点写入会优先使用它，使各块擦除次数逐渐接近。", "静态均衡：迁冷数据 → 整块擦除低擦除块 → 交给未来热写。", coSsdVisual(coSsdSnapshot({ chapter: "静态磨损均衡", heading: "块 0 已清空，准备承接以后的热写", subtitle: "目的不是加速冷 L7，而是缩小所有块的擦除次数差", command: "ERASE 完成", hostRequest: "后台静态均衡", controllerAction: "页 0、1、2、3 全部清空；擦除计数 2 → 3", reason: "冷数据已迁出，低擦除块现在可安全复用", blocks: (() => { const blocks = coSsdCloneBlocks(staticBlocks); blocks[0] = coSsdBlock(3, [null, null, null, null], "erased"); blocks[3].pages[0] = coSsdPage(7, 1, "selected"); blocks[3].state = "destination"; return blocks; })(), focusLogical: 7, focusChip: 0, chain: staticChain, chainIndex: 4 }))));

    const dynamicIntro = demoStep("动态均衡", "接收对 L2 的新写请求", "这是动态均衡自己的独立快照。控制器先确认 L2 的旧页仍然有效，再比较所有可写块的擦除次数，为新版本选择较低磨损的落点。", "动态均衡只决定本次新写的位置；不会因为这次写入直接触发 GC。", coSsdVisual(coSsdSnapshot({ chapter: "动态磨损均衡", heading: "为 L2 v2 准备一次新的低磨损写入", subtitle: "从独立的初始状态开始比较可写块", command: "接收 WRITE L2", hostRequest: "WRITE L2 · 新版本 v2", controllerAction: "旧页：芯片 0 / 块 0 / 页 2；准备选择新落点", reason: "NAND 已编程页不能覆盖，且控制器要分散各块的擦除次数", blocks: (() => { const blocks = coSsdCloneBlocks(base); blocks[0].pages[2].state = "selected"; return blocks; })(), focusLogical: 2, focusChip: 0, chain: writeChain, chainIndex: 0 })));
    const staticIntro = demoStep("静态均衡", "先检测各块擦除次数是否长期失衡", `这是一张独立的后台快照。块 0 只擦除 2 次、块 1 已擦除 8 次，差值为 6 次，超过课堂阈值 ${CO_SSD.staticWearGap} 次。`, `擦除次数差 6 ≥ ${CO_SSD.staticWearGap}，需要检查低磨损块是否被冷数据占用。`, coSsdVisual(coSsdSnapshot({ chapter: "静态磨损均衡", heading: "控制器发现擦除次数存在明显差距", subtitle: "静态均衡处理的是长期不改写的数据造成的失衡", command: "扫描擦除计数", hostRequest: "后台静态均衡", controllerAction: "最低 2 次；最高 8 次；差值 6 次", reason: "仅给新写选址无法释放被冷数据长期占住的低磨损块", blocks: (() => { const blocks = coSsdCloneBlocks(staticBlocks); blocks[0].state = "static"; return blocks; })(), focusLogical: null, focusChip: 0, chain: staticChain, chainIndex: 0 })));
    const selected = scenario === "overwrite" ? [steps[0], steps[2], steps[3], steps[4]] : scenario === "gc" ? steps.slice(5, 10) : scenario === "dynamic" ? [dynamicIntro, ...steps.slice(1, 5)] : [staticIntro, ...steps.slice(-4)];
    this.lastSummary = scenario === "static" ? "静态均衡：迁冷数据后整块擦除" : scenario === "dynamic" ? "动态均衡：新写优先选择较少擦除的块" : scenario === "gc" ? "垃圾回收：空闲页紧张时迁移有效页再整块擦除" : "覆盖写：旧页失效，但当前不执行整块擦除";
    return selected;
  }
}

const CO_CACHE_MAPPING = Object.freeze({
  addressBits: 16,
  mainMemoryBytes: 64 * 1024,
  cacheBytes: 64,
  blockBytes: 16,
  lineCount: 4,
  setCount: 2,
  setWays: 2,
  addresses: Object.freeze([0x0020, 0x0060, 0x0024]),
});

const CO_CACHE_MAPPING_MODES = Object.freeze({
  direct: Object.freeze({
    label: "直接映射",
    shortLabel: "一块只能去一行",
    tagBits: 10,
    indexBits: 2,
    indexLabel: "行号",
    rule: "Cache 行号 = 主存块号 mod 4",
    scope: "只比较唯一候选行",
  }),
  set: Object.freeze({
    label: "2 路组相联",
    shortLabel: "一块先定组，再选两路",
    tagBits: 11,
    indexBits: 1,
    indexLabel: "组号",
    rule: "Cache 组号 = 主存块号 mod 2",
    scope: "只比较目标组内的 2 路",
  }),
  full: Object.freeze({
    label: "全相联映射",
    shortLabel: "一块可以进入任意行",
    tagBits: 12,
    indexBits: 0,
    indexLabel: "",
    rule: "没有行号或组号，主存块可放入任意空行",
    scope: "同时比较全部 4 行的 Tag",
  }),
});

function coCacheMappingHex(value, width = 4) {
  return `0x${Math.trunc(value).toString(16).toUpperCase().padStart(width, "0")}`;
}

function coCacheMappingPlainAddress(value) {
  return `地址 ${Math.trunc(value)}（${coCacheMappingHex(value)}）`;
}

function coCacheMappingAddress(mode, address) {
  const config = CO_CACHE_MAPPING_MODES[mode];
  const block = Math.floor(address / CO_CACHE_MAPPING.blockBytes);
  const offset = address % CO_CACHE_MAPPING.blockBytes;
  const indexBase = mode === "direct" ? CO_CACHE_MAPPING.lineCount : mode === "set" ? CO_CACHE_MAPPING.setCount : 1;
  const index = config.indexBits ? block % indexBase : null;
  const tag = Math.floor(block / indexBase);
  const bits = address.toString(2).padStart(CO_CACHE_MAPPING.addressBits, "0");
  return {
    address,
    hex: coCacheMappingHex(address),
    bits,
    block,
    offset,
    index,
    tag,
    tagText: tag.toString(2).padStart(config.tagBits, "0"),
    indexText: config.indexBits ? index.toString(2).padStart(config.indexBits, "0") : "",
    offsetText: offset.toString(2).padStart(4, "0"),
  };
}

function coCacheMappingEmptyLines(mode) {
  return Array.from({ length: CO_CACHE_MAPPING.lineCount }, (_, line) => ({
    line,
    set: mode === "set" ? Math.floor(line / CO_CACHE_MAPPING.setWays) : mode === "full" ? 0 : line,
    way: mode === "set" ? line % CO_CACHE_MAPPING.setWays : line,
    valid: false,
    tag: null,
    block: null,
  }));
}

function coCacheMappingCandidateLines(mode, decoded) {
  if (mode === "direct") return [decoded.index];
  if (mode === "set") {
    const firstLine = decoded.index * CO_CACHE_MAPPING.setWays;
    return [firstLine, firstLine + 1];
  }
  return Array.from({ length: CO_CACHE_MAPPING.lineCount }, (_, line) => line);
}

function coCacheMappingLoad(lines, mode, decoded, targetLine) {
  const next = lines.map((line) => ({ ...line }));
  next[targetLine] = {
    ...next[targetLine],
    valid: true,
    tag: decoded.tag,
    block: decoded.block,
  };
  return next;
}

function coCacheMappingLineName(mode, line) {
  if (mode === "direct") return `Cache 行 ${line.line}`;
  if (mode === "set") return `组 ${line.set} · 路 ${line.way}`;
  return `Cache 行 ${line.line}`;
}

function coCacheMappingFieldMarkup(state, decoded) {
  const config = CO_CACHE_MAPPING_MODES[state.mode];
  const fields = [
    { name: "Tag", bits: config.tagBits, value: decoded.tagText, kind: "tag" },
    ...(config.indexBits ? [{ name: config.indexLabel, bits: config.indexBits, value: decoded.indexText, kind: "index" }] : []),
    { name: "块内偏移", bits: 4, value: decoded.offsetText, kind: "offset" },
  ];
  return fields.map((field) => `<div class="co-cache-map-field is-${field.kind}" style="--field-bits:${field.bits}"><span>${escapeHtml(field.name)} · ${field.bits} 位</span><code>${escapeHtml(field.value)}</code></div>`).join("");
}

function coCacheMappingMemoryMarkup(state) {
  const visibleBlocks = [0, 1, 2, 3, 4, 5, 6, 7];
  return visibleBlocks.map((block) => {
    const start = block * CO_CACHE_MAPPING.blockBytes;
    const active = state.memoryBlock === block;
    const moving = state.phase === "load" && active;
    return `<li class="${active ? "is-active" : ""} ${moving ? "is-moving" : ""}"><span>主存块 ${block}</span><strong>第 ${start}～${start + CO_CACHE_MAPPING.blockBytes - 1} 字节</strong><code>十六进制：${coCacheMappingHex(start)}～${coCacheMappingHex(start + CO_CACHE_MAPPING.blockBytes - 1)}</code><small>${CO_CACHE_MAPPING.blockBytes}B</small></li>`;
  }).join("");
}

function coCacheMappingCacheMarkup(state) {
  const decoded = state.decoded;
  return state.lines.map((line) => {
    const candidate = state.candidates.includes(line.line);
    const tagMatch = Boolean(candidate && decoded && line.valid && line.tag === decoded.tag);
    const tagConflict = Boolean(candidate && decoded && line.valid && line.tag !== decoded.tag);
    const loading = state.phase === "load" && state.targetLine === line.line;
    const classes = [
      line.valid ? "is-valid" : "is-empty",
      candidate ? "is-candidate" : "",
      tagMatch ? "is-hit" : "",
      tagConflict ? "is-conflict" : "",
      loading ? "is-loading" : "",
    ].filter(Boolean).join(" ");
    const tagBits = line.valid ? line.tag.toString(2).padStart(CO_CACHE_MAPPING_MODES[state.mode].tagBits, "0") : "—";
    const blockRange = line.valid ? `${coCacheMappingHex(line.block * CO_CACHE_MAPPING.blockBytes)}–${coCacheMappingHex((line.block + 1) * CO_CACHE_MAPPING.blockBytes - 1)}` : "等待装入";
    const compareText = loading
      ? `正在装入主存块 ${line.block}`
      : tagMatch
        ? "Tag 相同，命中"
        : tagConflict
          ? `Tag 不同：当前是块 ${line.block}`
          : candidate
            ? "候选位置为空"
            : "本次不比较";
    return `<li class="co-cache-map-line ${classes}">
      <header><strong>${escapeHtml(coCacheMappingLineName(state.mode, line))}</strong><em>${escapeHtml(compareText)}</em></header>
      <div class="co-cache-map-line-meta"><span><b>V</b>${line.valid ? "1" : "0"}</span><span><b>Tag</b><code>${escapeHtml(tagBits)}</code></span><span><b>主存块</b>${line.valid ? line.block : "—"}</span></div>
      <div class="co-cache-map-data"><i></i><i></i><i></i><i></i><strong>${escapeHtml(blockRange)}</strong><small>整行保存 ${CO_CACHE_MAPPING.blockBytes}B 数据块</small></div>
    </li>`;
  }).join("");
}

function coCacheMappingLedger(state) {
  return CO_CACHE_MAPPING.addresses.map((address, index) => {
    const decoded = coCacheMappingAddress(state.mode, address);
    const visible = index < state.revealedAccesses;
    const current = index === state.accessIndex;
    let result = "尚未访问";
    if (visible) {
      result = index < 2 ? "未命中 · 调入整块" : state.mode === "direct" ? "未命中 · 块 2 已被替换" : "命中 · 块 2 仍在 Cache";
    } else if (current) {
      result = "正在比较 Tag";
    }
    return `<li class="${current ? "is-current" : ""} ${visible ? "is-visible" : ""}"><span>访问 ${index + 1}</span><code>地址 ${address}</code><small>${coCacheMappingHex(address)} · 主存块 ${decoded.block} · 偏移 ${decoded.offset}</small><strong>${escapeHtml(result)}</strong></li>`;
  }).join("");
}

function coCacheMappingVisual(state) {
  const config = CO_CACHE_MAPPING_MODES[state.mode];
  const decoded = state.decoded || coCacheMappingAddress(state.mode, CO_CACHE_MAPPING.addresses[0]);
  const resultClass = state.result === "hit" ? "is-hit" : state.result === "miss" ? "is-miss" : "is-checking";
  const resultLabel = state.result === "hit" ? "命中 HIT" : state.result === "miss" ? "未命中 MISS" : state.phase === "load" ? "搬入 16B 数据块" : "正在定位";
  const compareLabel = state.phase === "load"
    ? `主存块 ${state.memoryBlock} 的 ${CO_CACHE_MAPPING.blockBytes}B 数据正在整体搬入 Cache`
    : state.candidates.length
      ? `${config.scope}：${state.candidates.map((line) => coCacheMappingLineName(state.mode, state.lines[line])).join("、")}`
      : "先按地址格式拆出 Tag、索引和块内偏移";
  return `<article class="co-cache-map-visual">
    <header class="co-cache-map-stage-head"><div><span>固定课堂模型</span><strong>${escapeHtml(config.label)}</strong><small>${escapeHtml(config.shortLabel)}</small></div><p>${escapeHtml(config.rule)}</p><b class="${resultClass}">${escapeHtml(resultLabel)}</b></header>
    <section class="co-cache-map-address" aria-label="16 位地址字段拆分">
      <header><div><span>CPU 发出 16 位字节地址</span><strong>地址 ${decoded.address}</strong><small>十六进制写作 ${escapeHtml(decoded.hex)}</small></div><code>${escapeHtml(decoded.bits)}</code></header>
      <div class="co-cache-map-field-grid">${coCacheMappingFieldMarkup(state, decoded)}</div>
      <footer><span>先除以 ${CO_CACHE_MAPPING.blockBytes} 找主存块</span><strong>块号 ${decoded.block}</strong><i>+</i><strong>块内偏移 ${decoded.offset}</strong></footer>
    </section>
    <div class="co-cache-map-workbench">
      <section class="co-cache-map-memory"><header><span>主存 · ${CO_CACHE_MAPPING.mainMemoryBytes / 1024}KB</span><strong>按 ${CO_CACHE_MAPPING.blockBytes}B 分块</strong></header><ol>${coCacheMappingMemoryMarkup(state)}</ol><footer><strong>怎么看：</strong>“第 0～15 字节”就是第一个数据块；<code>0x</code> 只表示后面的数字采用十六进制。完整主存共有 ${CO_CACHE_MAPPING.mainMemoryBytes / CO_CACHE_MAPPING.blockBytes} 块。</footer></section>
      <section class="co-cache-map-transfer ${state.phase === "load" ? "is-active" : ""}" aria-label="主存与 Cache 之间的数据通路"><span>${state.phase === "load" ? "MISS" : "比较"}</span><i aria-hidden="true">→</i><strong>${escapeHtml(compareLabel)}</strong><small>${state.phase === "load" ? "不是只搬当前字节" : "索引只负责缩小比较范围"}</small></section>
      <section class="co-cache-map-cache"><header><span>Cache · ${CO_CACHE_MAPPING.cacheBytes}B</span><strong>${CO_CACHE_MAPPING.lineCount} 行 × 每行 ${CO_CACHE_MAPPING.blockBytes}B</strong></header><ol class="is-${state.mode}">${coCacheMappingCacheMarkup(state)}</ol></section>
    </div>
    <section class="co-cache-map-access-log" aria-label="固定地址访问序列"><header><span>同一组地址，观察最后一次是否还能找到块 2</span><strong>${CO_CACHE_MAPPING.addresses.map((address) => `地址 ${address}`).join(" → ")}</strong></header><ol>${coCacheMappingLedger(state)}</ol></section>
  </article>`;
}

function coCacheMappingSnapshot({ mode, phase, lines, accessIndex = -1, revealedAccesses = 0, result = "checking", targetLine = null }) {
  const decoded = accessIndex >= 0 ? coCacheMappingAddress(mode, CO_CACHE_MAPPING.addresses[accessIndex]) : null;
  return {
    mode,
    phase,
    lines: lines.map((line) => ({ ...line })),
    accessIndex,
    revealedAccesses,
    result,
    targetLine,
    decoded,
    memoryBlock: decoded?.block ?? null,
    candidates: decoded ? coCacheMappingCandidateLines(mode, decoded) : [],
  };
}

class CoCacheMappingLab extends CoBaseLab {
  constructor() { super("等待：从直接映射开始"); }

  intro() {
    const [firstStep] = this.run("direct");
    this.lastSummary = "等待：从直接映射开始";
    return firstStep;
  }

  run(mode = "direct") {
    const selectedMode = Object.hasOwn(CO_CACHE_MAPPING_MODES, mode) ? mode : "direct";
    const config = CO_CACHE_MAPPING_MODES[selectedMode];
    const first = coCacheMappingAddress(selectedMode, CO_CACHE_MAPPING.addresses[0]);
    const second = coCacheMappingAddress(selectedMode, CO_CACHE_MAPPING.addresses[1]);
    const third = coCacheMappingAddress(selectedMode, CO_CACHE_MAPPING.addresses[2]);
    const firstTarget = selectedMode === "direct" ? first.index : 0;
    const secondTarget = selectedMode === "direct" ? second.index : 1;
    const emptyLines = coCacheMappingEmptyLines(selectedMode);
    const afterFirst = coCacheMappingLoad(emptyLines, selectedMode, first, firstTarget);
    const afterSecond = coCacheMappingLoad(afterFirst, selectedMode, second, secondTarget);
    const finalResult = selectedMode === "direct" ? "miss" : "hit";
    const indexSentence = selectedMode === "full"
      ? "地址中没有行号或组号，必须把 Tag 与 4 行同时比较。"
      : `地址中的${config.indexLabel}先选出${selectedMode === "direct" ? "唯一一行" : "唯一一组"}，再比较 Tag。`;
    const secondPlacement = selectedMode === "direct"
      ? "块 6 和块 2 都只能映射到 Cache 行 2，因此块 6 会覆盖块 2。"
      : selectedMode === "set"
        ? "块 6 与块 2 都进入组 0，但组内有两路，块 6 可以放入另一空路。"
        : "全相联没有固定位置，块 6 可以放入另一条空闲 Cache 行。";
    const finalReason = selectedMode === "direct"
      ? "行 2 里现在是块 6，Tag 不同，所以虽然 0x0024 与 0x0020 属于同一主存块，仍然未命中。"
      : selectedMode === "set"
        ? "组 0 的路 0 仍保存块 2，Tag 相同；块内偏移 4 直接选中该块中的第 5 个字节。"
        : "四行并行比较时找到仍保存块 2 的 Cache 行，Tag 相同，块内偏移为 4。";
    const steps = [
      demoStep("映射规则", `${config.label}先决定“去哪里找”`, `${config.rule}。${indexSentence}`, `地址格式：Tag ${config.tagBits} 位${config.indexBits ? ` + ${config.indexLabel} ${config.indexBits} 位` : ""} + 块内偏移 4 位 = ${CO_CACHE_MAPPING.addressBits} 位。`, coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "rule", lines: emptyLines }))),
      demoStep("第一次访问", `${coCacheMappingPlainAddress(first.address)}被拆成主存块 2、块内偏移 0`, `Cache 初始为空。${config.scope}后没有找到有效且 Tag 相同的行，因此第一次访问必然未命中。`, `${first.address} ÷ ${CO_CACHE_MAPPING.blockBytes} ⇒ 主存块 ${first.block}，余数 ${first.offset}。`, coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "lookup", lines: emptyLines, accessIndex: 0, result: "miss" }))),
      demoStep("整块调入", "MISS 后把主存块 2 的 16B 全部搬入 Cache", `CPU 只访问地址 ${first.address}，但 Cache 与主存交换的是完整数据块，因此第 ${first.block * CO_CACHE_MAPPING.blockBytes}～${(first.block + 1) * CO_CACHE_MAPPING.blockBytes - 1} 字节会一起进入一条 Cache 行。`, `调入范围：第 ${first.block * CO_CACHE_MAPPING.blockBytes}～${(first.block + 1) * CO_CACHE_MAPPING.blockBytes - 1} 字节，共 ${CO_CACHE_MAPPING.blockBytes}B。`, coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "load", lines: afterFirst, accessIndex: 0, revealedAccesses: 1, result: "miss", targetLine: firstTarget }))),
      demoStep("第二次访问", `${coCacheMappingPlainAddress(second.address)}指向主存块 6`, `块 6 的块内偏移仍为 0。${config.scope}后没有找到块 6，发生第二次未命中。`, `${second.address} ÷ ${CO_CACHE_MAPPING.blockBytes} ⇒ 主存块 ${second.block}，余数 ${second.offset}。`, coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "lookup", lines: afterFirst, accessIndex: 1, revealedAccesses: 1, result: "miss" }))),
      demoStep("位置冲突", `${config.label}如何安放主存块 6`, secondPlacement, selectedMode === "direct" ? "块 2 mod 4 = 块 6 mod 4 = 2，二者争用同一 Cache 行。" : selectedMode === "set" ? "块 2 mod 2 = 块 6 mod 2 = 0，但组 0 有两路。" : "无固定索引：优先使用空行，本实验不触发替换算法。", coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "load", lines: afterSecond, accessIndex: 1, revealedAccesses: 2, result: "miss", targetLine: secondTarget }))),
      demoStep("第三次访问", `${coCacheMappingPlainAddress(third.address)}与第一次地址属于同一个主存块`, `地址 ${third.address} 不是一个新块：它仍属于主存块 2，只是块内偏移从 0 变为 4。现在先按本映射方式缩小 Tag 比较范围。`, `${third.address} ÷ ${CO_CACHE_MAPPING.blockBytes} ⇒ 主存块 ${third.block}，余数 ${third.offset}。`, coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "lookup", lines: afterSecond, accessIndex: 2, revealedAccesses: 2, result: "checking" }))),
      demoStep("结果对比", selectedMode === "direct" ? "直接映射发生冲突未命中" : `${config.label}保住了主存块 2`, finalReason, selectedMode === "direct" ? "唯一候选行有效，但 Tag 不同 ⇒ MISS。" : "候选范围内存在 Valid=1 且 Tag 相同的行 ⇒ HIT。", coCacheMappingVisual(coCacheMappingSnapshot({ mode: selectedMode, phase: "result", lines: afterSecond, accessIndex: 2, revealedAccesses: 3, result: finalResult }))),
    ];
    this.lastSummary = selectedMode === "direct" ? "直接映射：第三次访问冲突未命中" : `${config.label}：第三次访问命中`;
    return steps;
  }
}

function coMemoryIsPowerOfTwo(value) {
  return Number.isInteger(value) && value > 0 && (value & (value - 1)) === 0;
}

function coMemoryAssertPowerOfTwo(value, label, min, max) {
  if (!coMemoryIsPowerOfTwo(value) || value < min || value > max) {
    throw new Error(`${label}必须是 ${min} 到 ${max} 之间的 2 的幂。`);
  }
  return value;
}

function coMemoryAssertPositive(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${label}必须是正数。`);
  return value;
}

function coMemoryAssertSequence(values, { min = CO_MEMORY.minSequenceItems, max = CO_MEMORY.maxSequenceItems, label = "地址序列" } = {}) {
  if (!Array.isArray(values) || values.length < min || values.length > max) {
    throw new Error(`${label}需要 ${min} 到 ${max} 项。`);
  }
  if (values.some((value) => !Number.isInteger(value) || value < 0)) {
    throw new Error(`${label}只支持非负整数。`);
  }
  return values;
}

function coMemoryFormat(value, digits = 2) {
  if (!Number.isFinite(value)) return "—";
  return Number(value.toFixed(digits)).toString();
}

function coMemoryBinary(value, width) {
  if (width <= 0) return "";
  return Math.trunc(value).toString(2).padStart(width, "0").slice(-width);
}

function coMemoryHex(value, width = 2) {
  return `0x${Math.trunc(value).toString(16).toUpperCase().padStart(width, "0")}`;
}

function coMemoryMetrics(items) {
  if (!items?.length) return "";
  return `<dl class="co-memory-metrics">${items.map((item) => `<div data-state="${escapeHtml(item.state || "完成")}"><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`).join("")}</dl>`;
}

const CO_MEMORY_STATE_CLASSES = Object.freeze({
  当前: "is-current is-active",
  访问中: "is-active",
  完成: "is-done",
  命中: "is-hit is-done",
  未命中: "is-miss",
  冲突: "is-conflict",
  脏: "is-dirty",
  缺页: "is-fault",
  跳过: "is-bypassed",
  失效: "is-invalid",
  有效: "is-valid",
  写入: "is-writing is-active",
  擦除: "is-erasing is-active",
});

const CO_MEMORY_VISUAL_DOMAINS = Object.freeze({
  "co-memory-hierarchy": "hierarchy",
  "co-main-memory": "main",
  "co-dram-refresh": "refresh",
  "co-memory-expansion": "expansion",
  "co-memory-interleave": "interleave",
  "co-external-storage": "storage",
  "co-cache-locality": "locality",
  "co-cache-mapping": "mapping",
  "co-cache-replacement": "replacement",
  "co-cache-write": "write",
  "co-virtual-memory": "vm",
});

function coMemoryStateClass(state) {
  return CO_MEMORY_STATE_CLASSES[state] || "";
}

function coMemoryVisual(domain, title, subtitle, content, metrics = []) {
  const safeDomain = escapeHtml(domain);
  const readout = metrics.length ? `<aside class="co-memory-readout" aria-label="本步数据">${coMemoryMetrics(metrics)}</aside>` : "";
  return `<article class="co-memory-visual co-memory-visual--${safeDomain}">
    <header class="co-memory-stage"><div><span>课堂主图</span><strong>${escapeHtml(title)}</strong></div><small>${escapeHtml(subtitle)}</small></header>
    <div class="co-memory-classroom ${readout ? "" : "is-full"}"><section class="co-memory-board co-memory-${safeDomain}-board">${content}</section>${readout}</div>
    <!--co-memory-lesson-->
  </article>`;
}

function coMemoryDecorateStep(step) {
  const marker = "<!--co-memory-lesson-->";
  if (!step?.visual?.includes(marker)) return step;
  const state = /缺页/.test(step.tag) ? "缺页" : /冲突/.test(step.tag) ? "冲突" : /未命中/.test(step.tag) ? "未命中" : /命中/.test(step.tag) ? "命中" : /完成|汇总/.test(step.tag) ? "完成" : "当前";
  const lesson = `<footer class="co-memory-lesson">
    <div class="co-memory-now" data-state="${state}"><span>当前动作</span><strong>${escapeHtml(step.title)}</strong><p>${escapeHtml(step.text)}</p></div>
    <div class="co-memory-takeaway" data-state="${state === "完成" ? "完成" : "当前"}"><span>本步结论</span><strong>${escapeHtml(step.formula)}</strong></div>
  </footer>`;
  return { ...step, visual: step.visual.replace(marker, lesson) };
}

function coMemoryNode(label, value, state = "", meta = "") {
  const stateText = state || "等待";
  return `<div class="co-memory-node" data-state="${escapeHtml(stateText)}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${meta ? `<small>${escapeHtml(meta)}</small>` : ""}</div>`;
}

function coMemoryIntroVisual(domain, title, steps) {
  return coMemoryVisual(domain, title, "先看状态改变，再读公式", `<div class="co-memory-scroll" tabindex="0" aria-label="实验流程，可横向滚动"><div class="co-memory-flow co-memory-intro-flow">${steps.map((step, index) => `${index ? `<b aria-hidden="true">→</b>` : ""}${coMemoryNode(`第 ${index + 1} 步`, step, index ? "等待" : "当前")}`).join("")}</div></div>`);
}

function coMemoryHierarchyVisual(state) {
  const levelStates = [
    state.stage === 0 ? "当前" : "完成",
    state.stage === 1 ? "命中" : state.stage === 2 ? "未命中" : state.stage > 2 ? "完成" : "等待",
    state.stage === 2 ? "当前" : state.stage > 2 ? "完成" : state.stage === 1 ? "跳过" : "等待",
    "跳过",
  ];
  const levels = [
    ["CPU / 寄存器", "本次访存", "速度最快，容量最小"],
    ["Cache", `${state.cacheNs} ns`, `命中率 H=${coMemoryFormat(state.hitRate * 100)}%`],
    ["主存", `${state.memoryNs} ns`, `存取周期 ${state.memoryCycleNs} ns`],
    ["外存", "缺页才访问", "本例不发生缺页"],
  ];
  const hierarchy = `<div class="co-memory-scroll" tabindex="0" aria-label="存储层次主图，可横向滚动"><div class="co-memory-hierarchy">${levels.map(([label, value, note], index) => `<div class="co-memory-level ${coMemoryStateClass(levelStates[index])}" data-state="${levelStates[index]}"><span>L${index}</span><strong>${escapeHtml(label)}</strong><output class="co-memory-level-value">${escapeHtml(value)}</output><small>${escapeHtml(note)}</small></div>`).join("")}</div></div>`;
  const missPathNs = state.mode === "serial" ? state.cacheNs + state.memoryNs : Math.max(state.cacheNs, state.memoryNs);
  const equations = [
    [`H=${coMemoryFormat(state.hitRate * 100)}%，tc=${state.cacheNs} ns，Ta=${state.memoryNs} ns`, "先判断 Cache"],
    [`Thit = tc = ${state.cacheNs} ns`, `${state.cacheNs} ns`],
    [state.mode === "serial" ? `Tmiss = tc + Ta = ${state.cacheNs} + ${state.memoryNs}` : `Tmiss = max(tc, Ta) = max(${state.cacheNs}, ${state.memoryNs})`, `${missPathNs} ns`],
    [`Tavg = H×Thit + (1-H)×Tmiss`, `${coMemoryFormat(state.averageNs)} ns`],
  ];
  const equation = equations[state.stage];
  const metrics = state.stage >= 3 ? [
    { label: "平均访问", value: `${coMemoryFormat(state.averageNs)} ns`, state: "完成" },
    { label: "理想带宽", value: `${coMemoryFormat(state.bandwidth)} GB/s`, state: "完成" },
  ] : [{ label: "当前路径", value: state.stage === 1 ? "Cache 命中返回" : state.stage === 2 ? "Cache 未命中 → 主存" : "CPU 发起访问", state: state.stage === 2 ? "未命中" : "当前" }];
  return coMemoryVisual("hierarchy", "一条请求如何穿过存储层次", state.mode === "serial" ? "串行：Cache 未命中后才启动主存" : "并行：Cache 与主存同时启动", `${hierarchy}<div class="co-memory-equation" data-state="${state.stage >= 3 ? "完成" : "当前"}"><code>${escapeHtml(equation[0])}</code><output>${escapeHtml(equation[1])}</output></div>`, metrics);
}

function coMemoryMainVisual(state) {
  const mdrValue = state.operation === "write" || state.stage >= 4 ? state.afterValue : state.beforeValue;
  const marState = state.stage === 1 ? "当前" : state.stage > 1 ? "完成" : "等待";
  const decoderState = state.stage === 2 ? "当前" : state.stage > 2 ? "完成" : "等待";
  const memoryState = state.stage === 2 ? "当前" : state.stage >= 3 ? (state.stage === 4 ? "完成" : "当前") : "等待";
  const mdrState = state.stage === 3 ? "当前" : state.stage > 3 ? "完成" : "等待";
  const cells = state.nearby.map((cell) => {
    const selected = cell.address === state.byteAddress;
    const visible = state.stage >= 2;
    const revealData = state.operation === "write" ? state.stage >= 2 : state.stage >= 3;
    const value = selected && state.stage >= 4 ? state.afterValue : cell.value;
    const cellClass = selected && visible ? (state.stage >= 4 ? "is-done is-selected" : "is-active is-selected") : "";
    return `<div class="co-memory-cell ${cellClass}" data-state="${selected && visible ? (state.stage >= 4 ? "完成" : "当前") : "等待"}"><small>${escapeHtml(coMemoryHex(cell.address, 3))}</small><strong>${revealData ? escapeHtml(coMemoryHex(value, state.accessBytes * 2)) : selected && visible ? "已选中" : "—"}</strong></div>`;
  }).join("");
  const operationLabel = state.operation === "read" ? "读" : "写";
  const path = `<div class="co-memory-scroll" tabindex="0" aria-label="主存寄存器与存储阵列通路，可横向滚动"><div class="co-memory-main-path">
    <div class="co-memory-register ${coMemoryStateClass(marState)}" data-state="${marState}"><span class="co-memory-register-label">地址寄存器 MAR</span><strong class="co-memory-register-value">${state.stage >= 1 ? escapeHtml(state.addressText) : "等待地址"}</strong></div>
    <div class="co-memory-arrow ${state.stage >= 1 ? "is-done" : ""}"><span>地址</span></div>
    <div class="co-memory-decoder ${coMemoryStateClass(decoderState)}" data-state="${decoderState}">${state.stage >= 2 ? `译码选中<br>单元 ${state.unitAddress}` : "地址译码器"}</div>
    <div class="co-memory-arrow ${state.stage >= 2 ? "is-done" : ""}"><span>片选</span></div>
    <div class="co-memory-cell-bank ${coMemoryStateClass(memoryState)}" data-state="${memoryState}"><span>存储阵列 · 蓝框为目标单元</span><div class="co-memory-cell-grid" style="--co-memory-columns:${state.nearby.length}">${cells}</div></div>
    <div class="co-memory-arrow ${state.stage >= 3 ? "is-active" : ""} ${state.operation === "write" ? "is-reverse" : ""}" data-direction="${state.operation === "write" ? "left" : "right"}"><span>${state.operation === "read" ? "读出 →" : "← 写入"}</span></div>
    <div class="co-memory-register ${coMemoryStateClass(mdrState)}" data-state="${mdrState}"><span class="co-memory-register-label">数据寄存器 MDR</span><strong class="co-memory-register-value">${state.stage >= 3 ? escapeHtml(coMemoryHex(mdrValue, state.accessBytes * 2)) : "等待数据"}</strong></div>
  </div></div>`;
  const buses = `<div class="co-memory-main-buses"><div class="co-memory-bus" data-state="${state.stage <= 2 ? "当前" : "完成"}"><strong>地址总线</strong><span>CPU → MAR → 地址译码器</span></div><div class="co-memory-bus" data-state="${state.stage >= 3 ? "当前" : "等待"}"><strong>数据总线</strong><span>${state.operation === "read" ? "存储单元 → MDR → CPU" : "CPU → MDR → 存储单元"}</span></div></div>`;
  return coMemoryVisual("main", `${operationLabel}主存：地址走 MAR，数据走 MDR`, `${state.capacityBytes} B · ${state.addressing === "byte" ? "按字节" : "按字"}寻址`, `${path}${buses}`, [
    { label: "地址线", value: `${state.addressBits} 根` },
    { label: "本次传送", value: `${state.accessBytes * 8} bit` },
    { label: "当前方向", value: state.stage >= 3 ? (state.operation === "read" ? "M[MAR] → MDR" : "MDR → M[MAR]") : "CPU → MAR", state: "当前" },
  ]);
}

function coMemoryRefreshVisual(state) {
  const modeLabel = { concentrated: "集中刷新", distributed: "分散刷新", async: "异步刷新" }[state.mode];
  const rowSlots = Math.min(state.rows, 8);
  const rowNumbers = Array.from({ length: rowSlots }, (_, index) => index === rowSlots - 1 ? state.rows - 1 : index);
  const activeRow = state.stage >= 4 ? state.rows - 1 : 0;
  const rows = rowNumbers.map((row) => `<div class="co-memory-row ${row === activeRow && state.stage >= 1 ? "is-refreshing" : ""}" data-state="${row === activeRow && state.stage >= 1 ? "当前" : "等待"}"><span>Row ${row}</span><span>${row === activeRow && state.stage === 1 ? "电荷被读出" : row === activeRow && state.stage === 2 ? "正在再生" : row === activeRow && state.stage >= 3 ? "刷新到此行" : "电容阵列"}</span></div>`).join("");
  const processStates = [state.stage === 0 ? "当前" : "完成", state.stage === 1 ? "当前" : state.stage > 1 ? "完成" : "等待", state.stage === 2 ? "当前" : state.stage > 2 ? "完成" : "等待"];
  const process = `<div class="co-memory-refresh-process">${[
    ["行地址锁存", `${state.rowAddressBits} 位选择一行`],
    ["感应放大", "整行电荷被读出"],
    ["再生写回", "把 0/1 恢复进电容"],
  ].map(([label, value], index) => `<div class="co-memory-refresh-action ${coMemoryStateClass(processStates[index])}" data-state="${processStates[index]}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join(`<b aria-hidden="true">→</b>`)}</div>`;
  const timeline = state.timeline.map((item, index) => {
    const stepState = index === state.activeIndex ? "当前" : index < state.activeIndex ? "完成" : "等待";
    const typeClass = item.type === "刷新" ? "is-refresh" : "is-read";
    return `<span class="co-memory-cycle ${typeClass} ${index === state.activeIndex ? "is-active" : index < state.activeIndex ? "is-complete" : ""}" data-state="${stepState}"><strong>${escapeHtml(item.type)}</strong><small>${escapeHtml(item.time)}</small></span>`;
  }).join("");
  const schedule = state.stage >= 3
    ? `<div class="co-memory-scroll" tabindex="0" aria-label="刷新时间轴，可横向滚动"><div class="co-memory-timeline" style="--co-memory-cycles:${state.timeline.length}">${timeline}</div></div><div class="co-memory-refresh-window"><strong>${modeLabel}</strong>：${escapeHtml(state.scheduleMetricLabel)} = ${escapeHtml(state.scheduleMetricValue)}</div>`
    : `<div class="co-memory-refresh-preview"><strong>刷新调度尚未展开</strong><span>先看清一次 DRAM 行访问为何必须“读出后再生”。</span></div>`;
  const layout = `<div class="co-memory-scroll" tabindex="0" aria-label="DRAM 行阵列与刷新过程，可横向滚动"><div class="co-memory-refresh-layout"><div class="co-memory-row-stack"><strong>DRAM 行阵列（示意）</strong>${rows}<small>共 ${state.rows} 行，省略中间行</small></div><div class="co-memory-refresh-work">${process}${schedule}</div></div></div>`;
  const metrics = [{ label: "行地址线", value: `${state.rowAddressBits} 根` }];
  if (state.stage >= 3) metrics.push({ label: "窗口内总刷新", value: `${coMemoryFormat(state.totalRefreshUs)} μs`, state: "完成" });
  return coMemoryVisual("refresh", `破坏性读出之后，必须立即再生`, `${modeLabel} · ${state.rows} 行须在 ${state.windowMs} ms 内全部刷新`, layout, metrics);
}

function coMemoryExpansionVisual(state) {
  const visibleWordGroups = state.stage < 2 ? 1 : state.wordGroups;
  const groups = [];
  for (let wordGroup = 0; wordGroup < visibleWordGroups; wordGroup += 1) {
    const visibleBitGroups = state.stage === 0 ? 1 : state.bitGroups;
    const chips = [];
    for (let bitGroup = 0; bitGroup < visibleBitGroups; bitGroup += 1) {
      const selected = state.stage === 3 && wordGroup === state.selectedGroup;
      const chipState = selected ? "当前" : state.stage > 0 ? "完成" : "等待";
      const lowBit = bitGroup * state.sourceWidth;
      const highBit = lowBit + state.sourceWidth - 1;
      chips.push(`<div class="co-memory-chip ${selected ? "is-selected" : ""} ${coMemoryStateClass(chipState)}" data-state="${chipState}"><span>芯片 ${wordGroup * state.bitGroups + bitGroup + 1}</span><strong>${state.sourceWords / 1024}K×${state.sourceWidth}</strong><small>D${highBit}${highBit === lowBit ? "" : `…D${lowBit}`}</small></div>`);
    }
    groups.push(`<section class="co-memory-chip-group ${state.stage === 3 && wordGroup === state.selectedGroup ? "is-selected" : ""}" data-group="${wordGroup}"><header><strong>字组 ${wordGroup + 1}</strong><span>${state.stage === 3 && wordGroup === state.selectedGroup ? "高位译码选中 · CS=1" : "CS=0 / 等待"}</span></header><div class="co-memory-chip-group-row">${chips.join("")}</div></section>`);
  }
  const wireState = (minimumStage) => state.stage === minimumStage ? "当前" : state.stage > minimumStage ? "完成" : "等待";
  const wires = `<div class="co-memory-expansion-control"><div class="co-memory-expansion-cpu" data-state="${state.stage === 0 ? "当前" : "完成"}"><span>CPU / MAR / MDR</span><strong>${state.targetWords / 1024}K × ${state.targetWidth} 位主存请求</strong></div><div class="co-memory-wire-list">
    <div class="co-memory-wire ${coMemoryStateClass(wireState(0))}"><strong>目标字长</strong><code>${state.targetWidth} ÷ ${state.sourceWidth}</code><span>${state.stage >= 1 ? `${state.bitGroups} 片并联` : "待计算"}</span></div>
    <div class="co-memory-wire ${coMemoryStateClass(wireState(1))}"><strong>数据总线</strong><code>D${state.targetWidth - 1}…D0</code><span>${state.stage >= 1 ? "分接各位组" : "等待位扩展"}</span></div>
    <div class="co-memory-wire ${coMemoryStateClass(wireState(2))}"><strong>低位地址</strong><code>${state.stage >= 3 ? `A${state.sourceAddressBits - 1}…A0` : "待连接"}</code><span>${state.stage >= 3 ? "接所有芯片" : "等待片内寻址"}</span></div>
    <div class="co-memory-wire ${coMemoryStateClass(wireState(3))}"><strong>高位地址</strong><code>${state.stage >= 3 ? state.selectBits ? `${state.selectBits} 位 → 译码器` : "无需额外高位" : "待译码"}</code><span>${state.stage >= 3 ? `选择字组 ${state.selectedGroup + 1}` : "等待片选"}</span></div>
  </div></div>`;
  const content = `<div class="co-memory-scroll" tabindex="0" aria-label="CPU 总线与存储芯片阵列，可横向滚动"><div class="co-memory-expansion">${wires}<div class="co-memory-chip-rack" style="--co-memory-chip-columns:${Math.max(1, state.bitGroups)}">${groups.join("")}</div></div></div>`;
  const metrics = [];
  if (state.stage >= 1) metrics.push({ label: "位扩展倍数", value: `${state.bitGroups}` });
  if (state.stage >= 2) metrics.push({ label: "字扩展倍数", value: `${state.wordGroups}` });
  if (state.stage >= 3) metrics.push({ label: "芯片总数", value: `${state.chipCount} 片`, state: "完成" }, { label: "当前片选", value: `字组 ${state.selectedGroup + 1}`, state: "当前" });
  return coMemoryVisual("expansion", "CPU 总线如何连接位扩展与字扩展芯片组", `${state.sourceWords / 1024}K×${state.sourceWidth} 芯片 → ${state.targetWords / 1024}K×${state.targetWidth} 主存`, content, metrics);
}

function coMemoryInterleaveVisual(state) {
  const finished = state.activeBank < 0 && state.scheduled.length === state.sequence.length && state.scheduled.length > 0;
  const currentAddress = state.currentIndex >= 0 && !finished ? state.sequence[state.currentIndex] : null;
  const router = `<div class="co-memory-bank-router" data-state="${finished ? "完成" : state.activeWait ? "冲突" : "当前"}"><span>${finished ? "调度结果" : "当前地址"}</span><strong>${finished ? `${state.scheduled.length} 次访问完成` : currentAddress === null ? "等待请求" : currentAddress}</strong><b aria-hidden="true">→</b><output>${finished ? `${state.conflicts} 次同体冲突` : state.activeBank < 0 ? (state.mode === "low" ? `地址 mod ${state.bankCount}` : `floor(地址/${CO_MEMORY.interleaveWordsPerBank}) mod ${state.bankCount}`) : `Bank ${state.activeBank}`}</output>${state.activeWait ? `<em>同体忙，等待 ${state.activeWait} ns</em>` : ""}</div>`;
  const banks = Array.from({ length: state.bankCount }, (_, bank) => {
    const bankState = bank === state.activeBank ? (state.activeWait ? "冲突" : "当前") : state.bankReady[bank] ? "完成" : "等待";
    return `<div class="co-memory-bank ${coMemoryStateClass(bankState)}" data-state="${bankState}"><span>Bank ${bank}</span><strong>${state.bankReady[bank] ? `忙到 ${state.bankReady[bank]} ns` : "空闲"}</strong><small>${state.mode === "low" ? `地址低位 = ${bank}` : `地址段 ${bank * CO_MEMORY.interleaveWordsPerBank}～${((bank + 1) * CO_MEMORY.interleaveWordsPerBank) - 1}`}</small></div>`;
  }).join("");
  const totalNs = Math.max(state.totalNs, state.cycleNs);
  const axisTicks = [0, Math.round(totalNs / 2), totalNs];
  const axis = `<div class="co-memory-time-axis"><span>0 ns</span><span>${axisTicks[1]} ns</span><span>${axisTicks[2]} ns</span></div>`;
  const ganttRows = Array.from({ length: state.bankCount }, (_, bank) => {
    const bars = state.scheduled.filter((event) => event.bank === bank).map((event) => {
      const left = (event.startNs / totalNs) * 100;
      const width = ((event.finishNs - event.startNs) / totalNs) * 100;
      const wait = event.waitNs ? `<i class="co-memory-gantt-wait is-conflict" style="left:${(event.issueNs / totalNs) * 100}%;width:${(event.waitNs / totalNs) * 100}%" title="等待 ${event.waitNs} ns">等待</i>` : "";
      return `${wait}<span class="co-memory-gantt-bar ${event.address === currentAddress ? "is-current" : "is-complete"}" style="left:${left}%;width:${width}%" data-state="${event.waitNs ? "冲突" : event.address === currentAddress ? "当前" : "完成"}"><strong>A${event.address}</strong><small>${event.startNs}–${event.finishNs}</small></span>`;
    }).join("");
    return `<div class="co-memory-gantt-row"><strong>Bank ${bank}</strong><div class="co-memory-gantt-track">${bars}</div></div>`;
  }).join("");
  const timing = `<div class="co-memory-bank-timing">${axis}${ganttRows}</div>`;
  const content = `<div class="co-memory-scroll" tabindex="0" aria-label="存储体阵列与并行时间条，可横向滚动"><div class="co-memory-interleave">${router}<div class="co-memory-bank-row" style="--co-memory-bank-count:${state.bankCount}">${banks}</div>${timing}</div></div>`;
  return coMemoryVisual("interleave", state.mode === "low" ? "低位交叉：连续地址分散到不同 Bank" : "高位交叉：连续地址留在同一 Bank", `${state.bankCount} 体 · 启动间隔 ${state.busNs} ns · 每体周期 ${state.cycleNs} ns`, content, [
    { label: "总耗时", value: `${state.totalNs} ns` },
    { label: "同体冲突", value: `${state.conflicts} 次`, state: state.conflicts ? "冲突" : "完成" },
    { label: finished ? "调度状态" : "当前请求", value: finished ? "全部完成" : currentAddress === null ? "等待" : `A${currentAddress} → Bank ${state.activeBank}`, state: finished ? "完成" : state.activeWait ? "冲突" : "当前" },
  ]);
}

function coMemoryStorageVisual(state) {
  if (state.mode === "disk") {
    const phaseState = (phase) => state.stage === phase ? "当前" : state.stage > phase ? "完成" : "等待";
    const cylinderBits = Math.ceil(Math.log2(state.tracks));
    const surfaceBits = Math.ceil(Math.log2(state.surfaces));
    const sectorBits = Math.ceil(Math.log2(state.sectorsPerTrack));
    const address = `<div class="co-memory-disk-address" aria-label="磁盘地址三段"><div data-state="${state.stage === 0 ? "当前" : "完成"}"><span>柱面号</span><strong>${cylinderBits} 位</strong><small>决定寻道位置</small></div><div data-state="${state.stage >= 1 ? "当前" : "等待"}"><span>盘面号</span><strong>${surfaceBits} 位</strong><small>选择磁头</small></div><div data-state="${state.stage >= 2 ? "当前" : "等待"}"><span>扇区号</span><strong>${sectorBits} 位</strong><small>等待旋转到位</small></div></div>`;
    const disk = `<div class="co-memory-disk ${state.stage === 1 ? "is-seeking" : state.stage === 2 ? "is-rotating" : state.stage >= 3 ? "is-reading" : ""}" data-state="${state.stage === 1 ? "寻道" : state.stage === 2 ? "旋转" : state.stage >= 3 ? "传输" : "容量"}"><div class="co-memory-sector" style="--co-memory-sector-angle:${state.stage >= 2 ? 38 : 0}deg"></div><div class="co-memory-disk-arm" style="--co-memory-arm-angle:${state.stage >= 1 ? -38 : -12}deg"></div><span class="co-memory-disk-center">${state.rpm}<small>RPM</small></span></div>`;
    const phases = [
      ["寻道", state.stage >= 1 ? `${state.seekMs} ms` : "待执行", "磁臂移到目标柱面"],
      ["旋转", state.stage >= 2 ? `${coMemoryFormat(state.rotationMs)} ms` : "待执行", "平均等待半圈"],
      ["传输", state.stage >= 3 ? `${coMemoryFormat(state.transferMs)} ms` : "待执行", `${state.requestedSectors} 个连续扇区`],
    ].map(([label, value, note], index) => {
      const visualState = phaseState(index + 1);
      return `<div class="co-memory-storage-phase ${coMemoryStateClass(visualState)}" data-state="${visualState}"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`;
    }).join("");
    const equation = state.stage >= 4
      ? `Taccess = ${state.seekMs} + ${coMemoryFormat(state.rotationMs)} + ${coMemoryFormat(state.transferMs)} = ${coMemoryFormat(state.totalMs)} ms`
      : state.stage === 3 ? `Ttransfer = ${coMemoryFormat(state.transferBytes / 1024)} KiB ÷ ${state.transferMBps} MB/s` : state.stage === 2 ? `Trotation = 30 000 ÷ ${state.rpm}` : state.stage === 1 ? `Tseek = ${state.seekMs} ms` : `容量 = ${state.tracks} × ${state.surfaces} × ${state.sectorsPerTrack} × ${state.sectorBytes} B`;
    const content = `<div class="co-memory-scroll" tabindex="0" aria-label="磁盘地址、机械动作与访问时间，可横向滚动"><div class="co-memory-storage-layout"><div class="co-memory-disk-view">${disk}<strong>当前机械动作：${state.stage === 1 ? "移动磁臂" : state.stage === 2 ? "等待目标扇区" : state.stage >= 3 ? "磁头下连续传输" : "识别磁盘几何结构"}</strong></div><div class="co-memory-storage-process">${address}<div class="co-memory-disk-phases">${phases}</div><div class="co-memory-equation"><code>${escapeHtml(equation)}</code><output>${state.stage >= 4 ? `${coMemoryFormat(state.totalMs)} ms` : "逐段计算"}</output></div></div></div></div>`;
    const metrics = [{ label: "磁盘容量", value: `${coMemoryFormat(state.capacityGB)} GB`, state: state.stage === 0 ? "当前" : "完成" }];
    if (state.stage >= 3) metrics.push({ label: "本次数据", value: `${coMemoryFormat(state.transferBytes / 1024)} KiB` });
    if (state.stage >= 4) metrics.push({ label: "平均访问", value: `${coMemoryFormat(state.totalMs)} ms`, state: "完成" });
    return coMemoryVisual("storage", "磁盘地址定位后，依次经历寻道、旋转与传输", `${state.tracks} 柱面 · ${state.surfaces} 盘面 · ${state.sectorsPerTrack} 扇区/道`, content, metrics);
  }
  const finished = state.phase === "done";
  const currentLogical = state.currentIndex >= 0 && !finished ? state.writes[state.currentIndex] : null;
  const mappings = Object.entries(state.mapping).sort((left, right) => Number(left[0]) - Number(right[0]));
  const ftl = mappings.length ? mappings.map(([logical, physical]) => {
    const current = Number(physical) === state.activePhysical;
    return `<div class="${current ? "is-current" : "is-done"}" data-state="${current ? "当前" : "完成"}"><span>L${logical}</span><b aria-hidden="true">→</b><strong>P${physical}</strong><small>B${Math.floor(physical / CO_MEMORY.ssdPagesPerBlock)}</small></div>`;
  }).join("") : `<div class="is-empty" data-state="等待"><span>逻辑页 L</span><b aria-hidden="true">→</b><strong>尚未映射</strong></div>`;
  const blocks = Array.from({ length: CO_MEMORY.ssdBlockCount }, (_, block) => {
    const first = block * CO_MEMORY.ssdPagesPerBlock;
    const erasing = state.phase === "gc" && block === state.victim;
    const pages = Array.from({ length: CO_MEMORY.ssdPagesPerBlock }, (_, offset) => {
      const physical = first + offset;
      const page = state.pages[physical];
      const pageState = erasing ? "擦除" : physical === state.activePhysical ? "写入" : page?.valid === false ? "失效" : page ? "有效" : "等待";
      const pageClass = erasing ? "is-erasing" : physical === state.activePhysical ? "is-writing" : page?.valid === false ? "is-invalid" : page ? "is-valid" : "is-free";
      return `<div class="co-memory-ssd-page ${pageClass}" data-state="${pageState}"><strong>P${physical}</strong><span>${page ? `L${page.logical}` : "空闲"}</span><small>${erasing ? "整块擦除" : page?.valid === false ? "旧版本" : page ? "有效页" : "可编程"}</small></div>`;
    }).join("");
    return `<section class="co-memory-ssd-block ${erasing ? "is-erasing" : ""}" data-state="${erasing ? "擦除" : "完成"}"><header><strong>物理块 B${block}</strong><span>擦除 ${state.eraseCounts[block]} 次</span></header><div class="co-memory-ssd-block-pages">${pages}</div></section>`;
  }).join("");
  const request = `<div class="co-memory-ssd-request" data-state="${finished ? "完成" : state.phase === "gc" ? "擦除" : state.phase === "write" ? "写入" : "当前"}"><span>${finished ? "写入结果" : "CPU 逻辑写"}</span><strong>${finished ? "全部逻辑写完成" : currentLogical === null ? "等待 L 页号" : `L${currentLogical}`}</strong><b aria-hidden="true">→ FTL →</b><output>${finished ? "映射表已稳定" : state.activePhysical >= 0 ? `P${state.activePhysical}` : state.phase === "gc" ? `擦除 B${state.victim}` : "查映射表"}</output></div>`;
  const content = `<div class="co-memory-scroll" tabindex="0" aria-label="SSD 逻辑页映射、物理块和页状态，可横向滚动"><div class="co-memory-storage-layout co-memory-ssd-layout"><div class="co-memory-ssd-control">${request}<div class="co-memory-ftl" aria-label="FTL 映射表">${ftl}</div><p>${escapeHtml(state.stageLabel)}</p></div><div class="co-memory-ssd-view"><div class="co-memory-ssd-grid" style="--co-memory-ssd-columns:${CO_MEMORY.ssdBlockCount}">${blocks}</div></div></div></div>`;
  return coMemoryVisual("storage", "SSD 写入：逻辑页先经过 FTL，再落到物理块中的空闲页", state.stageLabel, content, [
    { label: "空闲页", value: `${state.pages.filter((page) => !page).length}` },
    { label: "失效页", value: `${state.pages.filter((page) => page && !page.valid).length}` },
    { label: "块擦除", value: `${state.eraseCounts.reduce((sum, value) => sum + value, 0)} 次`, state: state.phase === "gc" ? "当前" : "完成" },
  ]);
}

function coMemoryLocalityVisual(state) {
  const finished = state.activeLine < 0 && state.accesses === state.sequence.length && state.accesses > 0;
  const currentAddress = state.currentIndex >= 0 && !finished ? state.sequence[state.currentIndex] : null;
  const currentBlock = currentAddress === null ? null : Math.floor(currentAddress / state.blockBytes);
  const currentLine = currentBlock === null ? null : currentBlock % state.lineCount;
  const references = state.sequence.map((address, index) => {
    const referenceState = finished || index < state.currentIndex ? "完成" : index === state.currentIndex ? "当前" : "等待";
    return `<span class="co-memory-reference ${referenceState === "当前" ? "is-current" : referenceState === "完成" ? "is-past" : ""}" data-state="${referenceState}"><strong>${address}</strong><small>${state.labels[index] || `A${index + 1}`}</small></span>`;
  }).join("");
  const route = `<div class="co-memory-cache-route" data-state="${finished ? "完成" : state.currentIndex < 0 ? "等待" : state.hit ? "命中" : "未命中"}"><div><span>${finished ? "访问次数" : "地址"}</span><strong>${finished ? state.accesses : currentAddress === null ? "?" : currentAddress}</strong></div><b aria-hidden="true">${finished ? "→" : `÷ ${state.blockBytes}`}</b><div><span>${finished ? "命中次数" : "主存块"}</span><strong>${finished ? state.hits : currentBlock === null ? "?" : currentBlock}</strong></div><b aria-hidden="true">${finished ? "→" : `mod ${state.lineCount}`}</b><div><span>${finished ? "平均时间" : "Cache 行"}</span><strong>${finished ? `${coMemoryFormat(state.averageNs)} ns` : currentLine === null ? "?" : currentLine}</strong></div><output class="co-memory-result-badge ${finished ? "is-done" : state.hit ? "is-hit" : state.currentIndex >= 0 ? "is-miss" : ""}">${finished ? `命中率 ${coMemoryFormat((state.hits / state.accesses) * 100)}%` : state.currentIndex < 0 ? "等待访问" : state.result}</output></div>`;
  const blockAddresses = currentBlock === null ? [] : Array.from({ length: state.blockBytes }, (_, offset) => (currentBlock * state.blockBytes) + offset);
  const blockTape = blockAddresses.length ? `<div class="co-memory-block-tape"><strong>一次调入整块 ${currentBlock}</strong><div>${blockAddresses.map((address) => `<span class="${address === currentAddress ? "is-current" : ""}" data-state="${address === currentAddress ? "当前" : "同块"}">地址 ${address}</span>`).join("")}</div></div>` : `<div class="co-memory-block-tape is-empty"><strong>访问地址后，这里展开同一块中的相邻字节</strong></div>`;
  const sets = state.lines.map((line, index) => {
    const lineState = index === state.activeLine ? (state.hit ? "命中" : "未命中") : line === null ? "等待" : "完成";
    return `<div class="co-memory-cache-set" style="--co-memory-way-count:1" data-state="${lineState}"><span class="co-memory-cache-set-label">Line ${index}</span><div class="co-memory-cache-line ${index === state.activeLine ? state.hit ? "is-hit" : "is-loaded" : ""}" data-state="${lineState}"><span>V=${line === null ? 0 : 1}</span><strong>${line === null ? "空" : `块 ${line}`}</strong><small>${index === state.activeLine ? state.result : "等待访问"}</small></div></div>`;
  }).join("");
  const content = `<div class="co-memory-reference-strip" aria-label="访问序列">${references}</div><div class="co-memory-scroll" tabindex="0" aria-label="地址分块与 Cache 行，可横向滚动"><div class="co-memory-cache-layout"><div class="co-memory-locality-route">${route}${blockTape}</div><div class="co-memory-cache-sets">${sets}</div></div></div>`;
  return coMemoryVisual("locality", "地址先落入主存块，再映射到 Cache 行", `块长 ${state.blockBytes} B · ${state.lineCount} 行直接映射`, content, [
    { label: "当前地址", value: state.currentIndex >= 0 ? `${state.sequence[state.currentIndex]}` : "等待" },
    { label: "命中 / 访问", value: `${state.hits} / ${state.accesses}` },
    { label: "命中率", value: state.accesses ? `${coMemoryFormat((state.hits / state.accesses) * 100)}%` : "0%", state: state.hit ? "命中" : state.currentIndex >= 0 ? "未命中" : "等待" },
  ]);
}

function coMemoryMappingVisual(state) {
  const tagEnd = state.tagBitCount;
  const indexEnd = state.tagBitCount + state.indexBitCount;
  const bitCells = state.bits.split("").map((bit, index) => {
    const rawField = index < tagEnd ? "tag" : index < indexEnd ? "index" : "offset";
    const revealed = rawField === "offset" ? state.stage >= 1 : rawField === "index" ? state.stage >= 2 : state.stage >= 3;
    const field = revealed ? rawField : "raw";
    const fieldLabel = revealed ? rawField === "tag" ? "Tag" : rawField === "index" ? "Index" : "Offset" : "地址";
    return `<span class="co-memory-bit ${revealed ? `is-${rawField}` : ""}" data-field="${field}" data-state="${revealed ? (rawField === "tag" && state.stage === 3 || rawField === "index" && state.stage === 2 || rawField === "offset" && state.stage === 1 ? "当前" : "完成") : "等待"}"><strong>${bit}</strong><small>${fieldLabel}</small></span>`;
  }).join("");
  const legends = [
    state.stage >= 3 ? `<span class="is-tag"><i></i>Tag ${state.tagBitCount} 位：区分同组主存块</span>` : "",
    state.stage >= 2 ? `<span class="is-index"><i></i>Index ${state.indexBitCount} 位：只选择 Set ${state.setIndex}</span>` : "",
    state.stage >= 1 ? `<span class="is-offset"><i></i>Offset ${state.offsetBitCount} 位：块内第 ${state.offsetBitsText ? Number.parseInt(state.offsetBitsText, 2) : 0} 字节</span>` : "",
  ].filter(Boolean).join("");
  const addressBoard = `<div class="co-memory-mapping-address"><div class="co-memory-address-strip">${bitCells}</div><div class="co-memory-field-legend">${legends || `<span>先把 ${state.addressBits} 位地址完整展开</span>`}</div></div>`;
  const ways = Array.from({ length: state.ways }, (_, way) => {
    const compared = state.stage >= 4;
    const matched = compared && way === state.matchingWay;
    const wayState = !compared ? "等待" : matched ? "命中" : "未命中";
    return `<div class="co-memory-cache-line ${matched ? "is-hit is-loaded" : compared ? "is-miss" : ""}" data-state="${wayState}"><span>V=${compared ? 1 : "?"}</span><strong>Way ${way}</strong><small>${compared ? `Cache Tag ${state.sampleTags[way]} · ${matched ? "匹配" : "不匹配"}` : "等待并行比较"}</small></div>`;
  }).join("");
  const setBoard = state.stage >= 2
    ? `<div class="co-memory-cache-set is-selected" style="--co-memory-way-count:${state.ways}" data-state="${state.stage >= 4 ? "命中" : "当前"}"><span class="co-memory-cache-set-label">Set ${state.setIndex}<small>Index 只负责选组</small></span>${ways}</div>`
    : `<div class="co-memory-cache-set is-placeholder" data-state="等待"><span class="co-memory-cache-set-label">Cache</span><div class="co-memory-cache-line"><span>V</span><strong>先拆地址</strong><small>再定位组</small></div></div>`;
  const route = `<div class="co-memory-mapping-rule"><div><span>Index</span><strong>${state.stage >= 2 ? state.indexBitsText || "无" : "?"}</strong><small>选择 Set</small></div><b aria-hidden="true">→</b><div><span>Tag</span><strong>${state.stage >= 3 ? state.tagBitsText : "?"}</strong><small>组内并行比较</small></div><b aria-hidden="true">→</b><output>${state.stage >= 4 ? `命中 Way ${state.matchingWay}` : "等待比较"}</output></div>`;
  const content = `<div class="co-memory-scroll" tabindex="0" aria-label="地址字段与 Cache 组相联比较，可横向滚动">${addressBoard}<div class="co-memory-cache-layout"><div class="co-memory-mapping-side">${route}<p>地址不会直接选择 Way；只有 Tag 比较后才能知道命中哪一路。</p></div><div class="co-memory-cache-sets">${setBoard}</div></div></div>`;
  const metrics = [{ label: "完整地址", value: coMemoryHex(state.address, Math.ceil(state.addressBits / 4)) }];
  if (state.stage >= 1) metrics.push({ label: "块内偏移", value: `${state.offsetBitCount} 位`, state: state.stage === 1 ? "当前" : "完成" });
  if (state.stage >= 2) metrics.push({ label: "目标组", value: `Set ${state.setIndex}`, state: state.stage === 2 ? "当前" : "完成" });
  if (state.stage >= 4) metrics.push({ label: "比较结果", value: `Way ${state.matchingWay} 命中`, state: "命中" });
  return coMemoryVisual("mapping", "大地址条拆成 Tag｜Index｜Offset，再进入目标 Cache 组", `${state.mappingLabel} · ${state.cacheBytes} B Cache · ${state.blockBytes} B/块`, content, metrics);
}

function coMemoryReplacementVisual(state) {
  const finished = state.result === "完成";
  const references = state.sequence.map((block, index) => {
    const referenceState = finished || index < state.currentIndex ? "完成" : index === state.currentIndex ? "当前" : "等待";
    return `<span class="co-memory-reference ${referenceState === "当前" ? "is-current" : referenceState === "完成" ? "is-past" : ""}" data-state="${referenceState}"><strong>${block}</strong><small>${state.labels[index] || `#${index + 1}`}</small></span>`;
  }).join("");
  const metadata = (frame) => {
    if (!frame) return "等待装入";
    if (state.policy === "fifo") return `装入时刻 ${frame.loadedAt}`;
    if (state.policy === "lru") return `最近使用 ${frame.lastUsed}`;
    if (state.policy === "lfu") return `频次 ${frame.count} · 装入 ${frame.loadedAt}`;
    return "固定种子决定候选帧";
  };
  const frameLines = state.frames.map((frame, index) => {
    const active = index === state.activeFrame;
    const hit = active && state.result === "命中";
    const frameState = active ? hit ? "命中" : "未命中" : frame ? "完成" : "等待";
    return `<div class="co-memory-cache-line ${active ? hit ? "is-hit" : "is-loaded" : ""}" data-state="${frameState}"><span>F${index}<small>V=${frame ? 1 : 0}</small></span><strong>${frame ? `块 ${frame.block}` : "空帧"}</strong><small>${metadata(frame)}</small></div>`;
  }).join("");
  const currentBlock = state.currentIndex >= 0 && !finished ? state.sequence[state.currentIndex] : null;
  const actionState = finished ? "完成" : state.result === "命中" ? "命中" : state.currentIndex >= 0 ? "未命中" : "等待";
  const action = `<div class="co-memory-replacement-action" data-state="${actionState}"><span>${finished ? "替换结果" : "当前访问"}</span><strong>${finished ? `${state.accesses} 次访问结束` : currentBlock === null ? "等待块号" : `块 ${currentBlock}`}</strong><b aria-hidden="true">→</b><output>${finished ? `命中 ${state.hits} 次 / 未命中 ${state.misses} 次` : state.currentIndex < 0 ? `${state.policyLabel} 元数据已清空` : state.result}${state.evicted === null ? "" : ` · 原块 ${state.evicted} 被淘汰`}</output></div>`;
  const policyRule = state.policy === "fifo" ? "找装入时间最早者" : state.policy === "lru" ? "找最近最久未使用者" : state.policy === "lfu" ? "找频次最小者；平局淘汰最早装入者" : `用固定种子 ${CO_MEMORY.randomSeed} 产生可重放选择`;
  const content = `<div class="co-memory-reference-strip" aria-label="块访问序列">${references}</div><div class="co-memory-scroll" tabindex="0" aria-label="替换策略与 Cache 帧，可横向滚动"><div class="co-memory-replacement-board">${action}<div class="co-memory-policy-rule"><span>${state.policyLabel} 规则</span><strong>${policyRule}</strong></div><div class="co-memory-cache-set" style="--co-memory-way-count:${state.frameCount}" data-state="${actionState}"><span class="co-memory-cache-set-label">Cache 帧</span>${frameLines}</div></div></div>`;
  return coMemoryVisual("replacement", `${state.policyLabel}：未命中且无空帧时才选择牺牲块`, state.policy === "rand" ? `RAND 固定随机种子 ${CO_MEMORY.randomSeed}，重放结果不变` : `${state.policyLabel} 只显示本策略需要的元数据`, content, [
    { label: "命中", value: `${state.hits}` },
    { label: "未命中", value: `${state.misses}` },
    { label: "命中率", value: state.accesses ? `${coMemoryFormat((state.hits / state.accesses) * 100)}%` : "0%" },
    { label: "刚淘汰", value: state.evicted === null ? "无" : `块 ${state.evicted}`, state: state.evicted === null ? "完成" : "未命中" },
  ]);
}

function coMemoryWriteVisual(state) {
  const finished = state.result === "完成";
  const currentOperation = state.currentIndex >= 0 && !finished ? state.operations[state.currentIndex] : null;
  const accessOutcome = state.currentIndex >= 0 && !finished ? state.labels[state.currentIndex] : "";
  const hit = accessOutcome === "HIT";
  const miss = accessOutcome === "MISS";
  const isWrite = currentOperation?.startsWith("W") || false;
  const touchesMemory = Boolean(state.bufferAction) || /主存/.test(state.result);
  const references = state.operations.map((operation, index) => {
    const referenceState = finished || index < state.currentIndex ? "完成" : index === state.currentIndex ? "当前" : "等待";
    return `<span class="co-memory-reference ${referenceState === "当前" ? "is-current" : referenceState === "完成" ? "is-past" : ""}" data-state="${referenceState}"><strong>${escapeHtml(operation)}</strong><small>${state.labels[index] || `#${index + 1}`}</small></span>`;
  }).join("");
  const cacheLine = state.activeLine >= 0 ? state.lines[state.activeLine] : null;
  const nodeData = [
    ["CPU", finished ? "序列完成" : currentOperation || "等待请求", finished ? "完成" : currentOperation ? "当前" : "等待", isWrite ? "发出写操作" : currentOperation ? "发出读操作" : ""],
    ["Cache", state.activeLine >= 0 ? `Line ${state.activeLine}` : `${state.lineCount} 行`, cacheLine?.dirty ? "脏" : hit ? "命中" : miss ? "未命中" : "等待", cacheLine ? `V=1 · 块 ${cacheLine.block} · D=${cacheLine.dirty ? 1 : 0}` : "检查标记与有效位"],
    ["写缓冲", state.bufferAction || "空", state.bufferAction ? "当前" : "跳过", state.writePolicy === "through" ? "吸收写直达请求" : "只在脏块换出时使用"],
    ["主存", touchesMemory ? "本步参与" : "本步未访问", touchesMemory ? "当前" : "跳过", state.result],
  ];
  const path = `<div class="co-memory-write-path">${nodeData.map(([label, value, nodeState, note]) => `<div class="co-memory-write-node ${coMemoryStateClass(nodeState)}" data-state="${nodeState}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`).join("")}</div>`;
  const lines = state.lines.map((line, index) => {
    const active = index === state.activeLine;
    const lineState = line?.dirty ? "脏" : active ? hit ? "命中" : "未命中" : line ? "完成" : "等待";
    return `<div class="co-memory-cache-line ${active ? hit ? "is-hit" : "is-loaded" : ""} ${line?.dirty ? "is-dirty" : ""}" data-state="${lineState}"><span>Line ${index}</span><strong>${line ? `V=1 · 块 ${line.block}` : "V=0 · 空"}</strong><small>D=${line?.dirty ? 1 : 0}${active ? ` · ${state.result}` : ""}</small></div>`;
  }).join("");
  const resultState = finished ? "完成" : cacheLine?.dirty ? "脏" : hit ? "命中" : miss ? "未命中" : "等待";
  const content = `<div class="co-memory-reference-strip" aria-label="读写访问序列">${references}</div><div class="co-memory-scroll" tabindex="0" aria-label="CPU、Cache、写缓冲和主存通路，可横向滚动"><div class="co-memory-write-board">${path}<div class="co-memory-write-result" data-state="${resultState}"><span>${finished ? "最终结果" : "本步路径"}</span><strong>${finished ? `主存写 ${state.memoryWrites} 次 · 脏块换出 ${state.dirtyEvictions} 次` : escapeHtml(state.result)}</strong><small>${state.writePolicyLabel}决定命中写向；${state.allocatePolicyLabel}决定写未命中是否调块。</small></div><div class="co-memory-cache-set" style="--co-memory-way-count:${state.lineCount}"><span class="co-memory-cache-set-label">Cache 行</span>${lines}</div></div></div>`;
  return coMemoryVisual("write", "写策略决定数据走 Cache、写缓冲还是直接到主存", `${state.writePolicyLabel} + ${state.allocatePolicyLabel}`, content, [
    { label: "主存写入", value: `${state.memoryWrites} 次` },
    { label: "写缓冲", value: state.bufferAction || "空" },
    { label: "脏块换出", value: `${state.dirtyEvictions} 次` },
    { label: "本步判定", value: accessOutcome || "等待", state: resultState },
  ]);
}

function coMemoryVirtualVisual(state) {
  const nodeState = (key) => {
    if (key === "page" && state.pageTableText === "跳过") return "跳过";
    if (key === "memory" && state.memoryText === "未访问") return "跳过";
    if (key === state.active) return key === "page" && state.failed.includes(key) ? "缺页" : "当前";
    if (state.failed.includes(key)) return key === "page" ? "缺页" : "未命中";
    if (state.completed.includes(key)) return "完成";
    return "等待";
  };
  const physicalFrame = state.physicalAddress === null ? null : Math.floor(state.physicalAddress / CO_MEMORY.vmPageBytes);
  const addressTranslation = `<div class="co-memory-address-translation"><div class="co-memory-address-word" data-state="完成"><div class="co-memory-address-field"><span>虚页号 VPN</span><strong>${escapeHtml(state.vpnBits)}</strong><small>${state.vpnBits.length} 位</small></div><div class="co-memory-address-field is-offset"><span>页内偏移</span><strong>${escapeHtml(state.offsetBits)}</strong><small>${state.offsetBits.length} 位</small></div></div><div class="co-memory-translation-arrow">地址转换 →</div><div class="co-memory-address-word" data-state="${state.physicalAddress === null ? "等待" : "完成"}"><div class="co-memory-address-field"><span>物理页框 PFN</span><strong>${physicalFrame === null ? "????????" : coMemoryBinary(physicalFrame, 8)}</strong><small>${physicalFrame === null ? "等待 TLB / 页表" : coMemoryHex(physicalFrame, 2)}</small></div><div class="co-memory-address-field is-offset"><span>页内偏移</span><strong>${escapeHtml(state.offsetBits)}</strong><small>原样保留</small></div></div></div>`;
  const nodeData = [
    ["VA", coMemoryHex(state.address, 4), "va", "拆 VPN / Offset"],
    ["TLB", state.tlbText, "tlb", "快表先查"],
    ["页表", state.pageTableText, "page", state.pageTableText === "跳过" ? "TLB 命中后绕过" : "检查有效位 V"],
    ["PA", state.physicalAddress === null ? "等待形成" : coMemoryHex(state.physicalAddress, 4), "pa", "PFN 拼接原 Offset"],
    ["Cache", state.cacheText, "cache", "用物理地址查块"],
    ["主存 / 外存", state.memoryText, "memory", /外存/.test(state.memoryText) ? "缺页调入" : "返回主存块"],
  ];
  const flow = `<div class="co-memory-scroll" tabindex="0" aria-label="TLB、页表、Cache 与主存访问通路，可横向滚动"><div class="co-memory-vm-flow">${nodeData.map(([label, value, key, note]) => {
    const visualState = nodeState(key);
    return `<div class="co-memory-vm-node ${coMemoryStateClass(visualState)}" data-state="${visualState}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`;
  }).join("")}</div></div>`;
  const invariant = `<div class="co-memory-invariant" data-state="${state.physicalAddress === null ? "当前" : "完成"}"><strong>始终不变</strong><span>地址转换只替换页号：VA 的页内偏移 ${coMemoryHex(state.offset, 2)} 原样进入 PA。</span></div>`;
  return coMemoryVisual("vm", "虚拟地址先翻译页号，再用物理地址访问 Cache", state.scenarioLabel, `${addressTranslation}${flow}${invariant}`, [
    { label: "VPN", value: coMemoryHex(state.vpn, 2) },
    { label: "页内偏移", value: coMemoryHex(state.offset, 2) },
    { label: "物理地址", value: state.physicalAddress === null ? "等待形成" : coMemoryHex(state.physicalAddress, 4), state: state.physicalAddress === null ? "等待" : "完成" },
    { label: "本步结论", value: state.result, state: state.failed.length ? state.failed.includes("page") ? "缺页" : "未命中" : "当前" },
  ]);
}

class CoMemoryLab extends CoBaseLab {
  constructor() { super("等待存储系统实验"); }

  intro(moduleId) {
    const introductions = {
      "co-memory-hierarchy": ["存储层次与性能", "发出访问", "判断命中", "计算平均时间"],
      "co-main-memory": ["主存读写与寻址", "地址进 MAR", "译码选单元", "数据经 MDR"],
      "co-dram-refresh": ["SRAM、DRAM 与刷新", "读出电荷", "再生写回", "安排刷新"],
      "co-memory-expansion": ["主存扩展与片选", "算位扩展", "算字扩展", "连接片选线"],
      "co-memory-interleave": ["多模块交叉存储", "地址分体", "错峰启动", "统计冲突"],
      "co-external-storage": ["磁盘与 SSD", "定位数据", "完成传输", "比较介质动作"],
      "co-cache-locality": ["Cache 局部性与性能", "地址分块", "检查命中", "更新命中率"],
      "co-cache-mapping": ["Cache 地址映射", "切偏移", "切组号", "比较 Tag"],
      "co-cache-replacement": ["Cache 替换算法", "访问块", "命中或淘汰", "更新元数据"],
      "co-cache-write": ["Cache 写策略", "判断读写", "处理命中/未命中", "维护脏位"],
      "co-virtual-memory": ["虚拟存储器与 TLB", "拆 VPN/偏移", "查 TLB/页表", "访问 Cache/主存"],
    };
    const [title, ...steps] = introductions[moduleId] || introductions["co-memory-hierarchy"];
    this.lastSummary = `等待开始：${title}`;
    const domain = CO_MEMORY_VISUAL_DOMAINS[moduleId] || "hierarchy";
    return coMemoryDecorateStep(demoStep("实验导览", title, "输入参数或选择推荐案例后，播放器只展示当前一步已经发生的状态。", "返回上一步不会重新随机或改变算法结果。", coMemoryIntroVisual(domain, title, steps)));
  }

  run(moduleId, input = {}) {
    const handlers = {
      "co-memory-hierarchy": coMemoryRunHierarchy,
      "co-main-memory": coMemoryRunMain,
      "co-dram-refresh": coMemoryRunRefresh,
      "co-memory-expansion": coMemoryRunExpansion,
      "co-memory-interleave": coMemoryRunInterleave,
      "co-external-storage": coMemoryRunExternal,
      "co-cache-locality": coMemoryRunLocality,
      "co-cache-mapping": coMemoryRunMapping,
      "co-cache-replacement": coMemoryRunReplacement,
      "co-cache-write": coMemoryRunWrite,
      "co-virtual-memory": coMemoryRunVirtual,
    };
    const handler = handlers[moduleId];
    if (!handler) throw new Error("未知的存储系统实验。 ");
    const result = handler(input);
    this.lastSummary = result.summary;
    result.steps = result.steps.map((step, index) => {
      step.summary = index === result.steps.length - 1 ? result.summary : `进行中 · ${step.tag}`;
      return coMemoryDecorateStep(step);
    });
    return result.steps;
  }
}

function coMemoryRunHierarchy(input) {
  const hitPercent = Number(input.hitPercent);
  const cacheNs = coMemoryAssertPositive(Number(input.cacheNs), "Cache 时间");
  const memoryNs = coMemoryAssertPositive(Number(input.memoryNs), "主存时间");
  const memoryCycleNs = coMemoryAssertPositive(Number(input.memoryCycleNs), "主存存取周期");
  if (memoryCycleNs < memoryNs) throw new Error("主存存取周期不能小于主存存取时间。 ");
  const transferBytes = coMemoryAssertPowerOfTwo(Number(input.transferBytes), "传送块大小", 1, 1024);
  const mode = input.mode === "parallel" ? "parallel" : "serial";
  if (!Number.isFinite(hitPercent) || hitPercent < 0 || hitPercent > 100) throw new Error("命中率必须在 0% 到 100% 之间。 ");
  const hitRate = hitPercent / 100;
  const missPathNs = mode === "serial" ? cacheNs + memoryNs : Math.max(cacheNs, memoryNs);
  const averageNs = (hitRate * cacheNs) + ((1 - hitRate) * missPathNs);
  const bandwidth = transferBytes / memoryCycleNs;
  const base = { hitRate, cacheNs, memoryNs, memoryCycleNs, transferBytes, mode, averageNs, bandwidth };
  const steps = [
    demoStep("层次", "CPU 先把地址交给存储层次", `命中率 H=${hitPercent}%，Cache=${cacheNs} ns，主存存取时间 Ta=${memoryNs} ns，存取周期 Tm=${memoryCycleNs} ns。`, "越靠近 CPU 越快、越小、单位成本越高；存取周期通常不小于存取时间。", coMemoryHierarchyVisual({ ...base, stage: 0 })),
    demoStep("命中", "Cache 命中：在上层直接返回", `有 ${hitPercent}% 的访问只需 ${cacheNs} ns，不再继续访问主存。`, `P(hit) = H = ${hitRate}。`, coMemoryHierarchyVisual({ ...base, stage: 1 })),
    demoStep("未命中", `Cache 未命中：${mode === "serial" ? "再启动主存" : "等待并行主存返回"}`, `未命中路径耗时 ${missPathNs} ns，概率为 ${coMemoryFormat((1 - hitRate) * 100)}%。`, mode === "serial" ? "Tmiss = tc + Ta。" : "Tmiss = max(tc, Ta)。", coMemoryHierarchyVisual({ ...base, stage: 2 })),
    demoStep("汇总", "平均时间看访问路径，带宽看存取周期", `平均访问时间 ${coMemoryFormat(averageNs)} ns；主存每 ${memoryCycleNs} ns 传送 ${transferBytes} B，理想带宽约 ${coMemoryFormat(bandwidth)} GB/s。`, "Tavg = H×Thit + (1-H)×Tmiss；带宽 = 传送字节数 / 存取周期。", coMemoryHierarchyVisual({ ...base, stage: 3 })),
  ];
  return { summary: `平均访问 ${coMemoryFormat(averageNs)} ns · 带宽 ${coMemoryFormat(bandwidth)} GB/s`, steps };
}

function coMemoryRunMain(input) {
  const capacityBytes = coMemoryAssertPowerOfTwo(Number(input.capacityBytes), "主存容量", CO_MEMORY.minCapacityBytes, CO_MEMORY.maxCapacityBytes);
  const wordBytes = coMemoryAssertPowerOfTwo(Number(input.wordBytes), "字长（字节）", 1, 4);
  if (wordBytes > capacityBytes) throw new Error("字长不能超过主存容量。 ");
  const addressing = input.addressing === "word" ? "word" : "byte";
  const operation = input.operation === "write" ? "write" : "read";
  const accessBytes = addressing === "byte" ? 1 : wordBytes;
  const unitCount = addressing === "byte" ? capacityBytes : capacityBytes / wordBytes;
  const unitAddress = Number(input.address);
  if (!Number.isInteger(unitAddress) || unitAddress < 0 || unitAddress >= unitCount) throw new Error(`地址必须在 0 到 ${unitCount - 1} 之间。`);
  const byteAddress = addressing === "byte" ? unitAddress : unitAddress * wordBytes;
  const addressBits = Math.log2(unitCount);
  const maxValue = (2 ** (accessBytes * 8)) - 1;
  const writeValue = Number(input.writeValue);
  if (operation === "write" && (!Number.isInteger(writeValue) || writeValue < 0 || writeValue > maxValue)) throw new Error(`写入数据必须在 0 到 ${maxValue} 之间。`);
  const beforeValue = ((byteAddress * CO_MEMORY.mainMemoryPatternMultiplier) + CO_MEMORY.mainMemoryPatternBias) % (maxValue + 1);
  const afterValue = operation === "write" ? writeValue : beforeValue;
  const accessibleUnits = capacityBytes / accessBytes;
  const nearbyCount = Math.min(CO_MEMORY.mainMemoryWindowUnits, accessibleUnits);
  const selectedUnit = byteAddress / accessBytes;
  const firstNearbyUnit = Math.min(Math.max(0, selectedUnit - 2), accessibleUnits - nearbyCount);
  const nearby = Array.from({ length: nearbyCount }, (_, index) => {
    const address = (firstNearbyUnit + index) * accessBytes;
    return { address, value: ((address * CO_MEMORY.mainMemoryPatternMultiplier) + CO_MEMORY.mainMemoryPatternBias) % (maxValue + 1) };
  });
  const addressText = `${coMemoryHex(unitAddress, Math.ceil(addressBits / 4))} / ${coMemoryBinary(unitAddress, addressBits)}`;
  const base = { capacityBytes, wordBytes, accessBytes, addressing, operation, unitCount, unitAddress, byteAddress, addressBits, beforeValue, afterValue, nearby, addressText };
  const operationLabel = operation === "read" ? "读" : "写";
  const steps = [
    demoStep("寻址", `先确定${addressing === "byte" ? "字节" : "字"}地址范围`, `共有 ${unitCount} 个可寻址单元，所以需要 ${addressBits} 根地址线。`, `2^${addressBits} = ${unitCount} 个地址。`, coMemoryMainVisual({ ...base, stage: 0 })),
    demoStep("MAR", "CPU 把目标地址送入 MAR", `MAR 锁存地址 ${unitAddress}，数据尚未读出或写入。`, "MAR 只保存地址，不保存数据。", coMemoryMainVisual({ ...base, stage: 1 })),
    demoStep("译码", "地址译码器选中唯一存储单元", `${addressing === "word" ? `字地址 ${unitAddress} 对应字节首地址 ${byteAddress}` : `字节地址 ${byteAddress}`}。`, addressing === "word" ? "字节首地址 = 字地址 × 每字字节数。" : "按字节寻址时地址直接定位字节。", coMemoryMainVisual({ ...base, stage: 2 })),
    demoStep("MDR", `${operationLabel}数据先经过 MDR`, operation === "read" ? `选中单元把 ${coMemoryHex(beforeValue, accessBytes * 2)} 送到 MDR。` : `CPU 把 ${coMemoryHex(afterValue, accessBytes * 2)} 送到 MDR，准备写入。`, operation === "read" ? "MDR ← M[MAR]。" : "MDR ← CPU 数据。", coMemoryMainVisual({ ...base, stage: 3 })),
    demoStep("完成", `${operationLabel}操作完成`, operation === "read" ? `MDR 把 ${coMemoryHex(afterValue, accessBytes * 2)} 返回 CPU。` : `存储单元从 ${coMemoryHex(beforeValue, accessBytes * 2)} 更新为 ${coMemoryHex(afterValue, accessBytes * 2)}。`, operation === "read" ? "CPU ← MDR。" : "M[MAR] ← MDR。", coMemoryMainVisual({ ...base, stage: 4 })),
  ];
  return { summary: `${operationLabel}地址 ${unitAddress} · 数据 ${coMemoryHex(afterValue, accessBytes * 2)}`, steps };
}

function coMemoryRunRefresh(input) {
  const rows = coMemoryAssertPowerOfTwo(Number(input.rows), "DRAM 行数", 16, 1024);
  const windowMs = coMemoryAssertPositive(Number(input.windowMs), "刷新周期");
  const rowCycleUs = coMemoryAssertPositive(Number(input.rowCycleUs), "单行刷新时间");
  const modes = ["concentrated", "distributed", "async"];
  const mode = modes.includes(input.mode) ? input.mode : "async";
  const windowUs = windowMs * 1000;
  const intervalUs = windowUs / rows;
  const totalRefreshUs = rows * rowCycleUs;
  if (totalRefreshUs > windowUs) throw new Error("全部行的刷新时间已经超过刷新窗口，当前参数无法完成刷新。 ");
  const rowAddressBits = Math.log2(rows);
  const timeline = Array.from({ length: CO_MEMORY.refreshTimelineSlots }, (_, index) => {
    if (mode === "concentrated") {
      const inDeadZone = index >= CO_MEMORY.refreshConcentratedNormalSlots;
      return { type: inDeadZone ? "刷新" : "读写", time: inDeadZone ? `集中死区 ${index - CO_MEMORY.refreshConcentratedNormalSlots + 1}` : `正常时隙 ${index + 1}` };
    }
    if (mode === "distributed") return { type: index % 2 ? "刷新" : "读写", time: `${coMemoryFormat((index + 1) * rowCycleUs)} μs` };
    const intervalIndex = Math.floor(index / 2) + 1;
    return { type: index % 2 ? "刷新" : "读写窗口", time: index % 2 ? `${coMemoryFormat(intervalIndex * intervalUs)} μs` : `第 ${intervalIndex} 个间隔` };
  });
  const scheduleMetricLabel = mode === "concentrated" ? "集中死区" : mode === "distributed" ? "等效访存周期" : "异步刷新间隔";
  const scheduleMetricValue = mode === "concentrated" ? `${coMemoryFormat(totalRefreshUs)} μs` : mode === "distributed" ? `${coMemoryFormat(rowCycleUs * 2)} μs` : `${coMemoryFormat(intervalUs)} μs`;
  const scheduleText = mode === "concentrated"
    ? `在刷新窗口末尾连续刷新 ${rows} 行，形成 ${coMemoryFormat(totalRefreshUs)} μs 集中死区。`
    : mode === "distributed"
      ? `每个 ${rowCycleUs} μs 读写时隙后插入一次刷新时隙，等效访存周期为 ${coMemoryFormat(rowCycleUs * 2)} μs。`
      : `每隔约 ${coMemoryFormat(intervalUs)} μs 刷新一行，每次只暂停 ${rowCycleUs} μs。`;
  const scheduleFormula = mode === "concentrated"
    ? `集中死区 = ${rows} × ${rowCycleUs} μs = ${coMemoryFormat(totalRefreshUs)} μs。`
    : mode === "distributed"
      ? `等效访存周期 = ${rowCycleUs} + ${rowCycleUs} = ${coMemoryFormat(rowCycleUs * 2)} μs。`
      : `异步间隔 = ${windowUs} μs ÷ ${rows} = ${coMemoryFormat(intervalUs)} μs。`;
  const base = { rows, windowMs, rowCycleUs, mode, intervalUs, totalRefreshUs, rowAddressBits, timeline, scheduleMetricLabel, scheduleMetricValue };
  const modeLabel = { concentrated: "集中", distributed: "分散", async: "异步" }[mode];
  const firstRefreshIndex = timeline.findIndex((item) => item.type === "刷新");
  const steps = [
    demoStep("结构", "DRAM 用电容保存 0/1，并复用行列地址", `${rows} 行只需 ${rowAddressBits} 根行地址线；先送行地址，再送列地址。`, "行列地址分时复用可以减少地址引脚。", coMemoryRefreshVisual({ ...base, stage: 0, activeIndex: -1 })),
    demoStep("读出", "感应放大器读出整行，原电荷被破坏", "DRAM 读出会扰动电容，因此读操作不能停在“看见数据”这一步。", "DRAM 是破坏性读出；SRAM 读出不破坏原状态。", coMemoryRefreshVisual({ ...base, stage: 1, activeIndex: -1 })),
    demoStep("再生", "把刚读出的整行立即写回", "感应放大器放大微弱电荷后，再生写回同一行，恢复存储状态。", "读出 → 放大 → 再生，三者属于同一次 DRAM 行访问。", coMemoryRefreshVisual({ ...base, stage: 2, activeIndex: -1 })),
    demoStep("刷新", `${modeLabel}刷新安排到时间轴`, scheduleText, scheduleFormula, coMemoryRefreshVisual({ ...base, stage: 3, activeIndex: firstRefreshIndex })),
    demoStep("完成", "刷新窗口内所有行都获得一次再生", `${modeLabel}刷新改变的是刷新时刻，不改变“每行在窗口内至少刷新一次”的要求。`, `总刷新开销 = ${rows} × ${rowCycleUs} μs = ${coMemoryFormat(totalRefreshUs)} μs。`, coMemoryRefreshVisual({ ...base, stage: 4, activeIndex: timeline.length - 1 })),
  ];
  return { summary: `${modeLabel}刷新 · ${scheduleMetricLabel} ${scheduleMetricValue}`, steps };
}

function coMemoryRunExpansion(input) {
  const sourceWords = coMemoryAssertPowerOfTwo(Number(input.sourceWords), "芯片字数", 1024, 65536);
  const targetWords = coMemoryAssertPowerOfTwo(Number(input.targetWords), "目标字数", 1024, 262144);
  const sourceWidth = coMemoryAssertPowerOfTwo(Number(input.sourceWidth), "芯片位数", 1, 32);
  const targetWidth = coMemoryAssertPowerOfTwo(Number(input.targetWidth), "目标位数", 1, 64);
  if (targetWords < sourceWords || targetWords % sourceWords) throw new Error("目标字数必须是芯片字数的整数倍。 ");
  if (targetWidth < sourceWidth || targetWidth % sourceWidth) throw new Error("目标位数必须是芯片位数的整数倍。 ");
  const bitGroups = targetWidth / sourceWidth;
  const wordGroups = targetWords / sourceWords;
  const chipCount = bitGroups * wordGroups;
  const sourceAddressBits = Math.log2(sourceWords);
  const selectBits = Math.log2(wordGroups);
  const selectedGroup = Math.min(CO_MEMORY.expansionSelectedGroup, wordGroups - 1);
  const base = { sourceWords, targetWords, sourceWidth, targetWidth, bitGroups, wordGroups, chipCount, sourceAddressBits, selectBits, selectedGroup };
  const steps = [
    demoStep("需求", "先比较单片规格与目标主存规格", `单片 ${sourceWords / 1024}K×${sourceWidth}，目标 ${targetWords / 1024}K×${targetWidth}。字数与位数要分开计算。`, "芯片数 = 位扩展倍数 × 字扩展倍数。", coMemoryExpansionVisual({ ...base, stage: 0 })),
    demoStep("位扩展", `每组并联 ${bitGroups} 片，凑出 ${targetWidth} 位字长`, `这些芯片共用地址线和片选线，各自提供 ${sourceWidth} 位，合并成一个 ${targetWidth} 位数据字。`, `${targetWidth} ÷ ${sourceWidth} = ${bitGroups} 片并联。`, coMemoryExpansionVisual({ ...base, stage: 1 })),
    demoStep("字扩展", `复制 ${wordGroups} 个字组，凑出 ${targetWords / 1024}K 字`, `每个字组仍有 ${sourceWords / 1024}K 个字；高位地址经过译码后，一次只选中一个字组。`, `${targetWords / 1024}K ÷ ${sourceWords / 1024}K = ${wordGroups} 组。`, coMemoryExpansionVisual({ ...base, stage: 2 })),
    demoStep("片选", "低位接片内地址，高位负责组选", `A0～A${sourceAddressBits - 1} 接所有芯片的片内地址；${selectBits ? `再用 ${selectBits} 根高位地址译码选择 ${wordGroups} 组` : "无需额外片选地址线"}。`, `总芯片数 = ${bitGroups} × ${wordGroups} = ${chipCount}。`, coMemoryExpansionVisual({ ...base, stage: 3 })),
  ];
  return { summary: `${sourceWords / 1024}K×${sourceWidth} → ${targetWords / 1024}K×${targetWidth} · ${chipCount} 片`, steps };
}

function coMemoryRunInterleave(input) {
  const bankCount = coMemoryAssertPowerOfTwo(Number(input.bankCount), "存储体数量", 2, 8);
  const cycleNs = coMemoryAssertPositive(Number(input.cycleNs), "存取周期");
  const busNs = coMemoryAssertPositive(Number(input.busNs), "总线启动间隔");
  const mode = input.mode === "high" ? "high" : "low";
  const sequence = coMemoryAssertSequence(input.sequence);
  const maxAddress = bankCount * CO_MEMORY.interleaveWordsPerBank;
  if (sequence.some((address) => address >= maxAddress)) throw new Error(`地址必须在 0 到 ${maxAddress - 1} 之间。`);
  const bankReady = Array(bankCount).fill(0);
  const scheduled = [];
  const labels = Array(sequence.length).fill("");
  const snapshot = (currentIndex, activeBank = -1, activeWait = 0) => {
    const totalNs = scheduled.length ? Math.max(...scheduled.map((event) => event.finishNs)) : 0;
    return { mode, bankCount, cycleNs, busNs, sequence: [...sequence], scheduled: scheduled.map((event) => ({ ...event })), labels: [...labels], bankReady: [...bankReady], currentIndex, activeBank, activeWait, conflicts: scheduled.filter((event) => event.waitNs > 0).length, totalNs };
  };
  const steps = [demoStep("编址", mode === "low" ? "低位交叉用地址低位选择存储体" : "高位交叉用地址高位选择存储体", mode === "low" ? "相邻地址轮流落到不同 Bank，适合连续访问流水化。" : `每 ${CO_MEMORY.interleaveWordsPerBank} 个连续地址留在同一 Bank，跨段后才切换。`, mode === "low" ? `bank = address mod ${bankCount}。` : `bank = floor(address / ${CO_MEMORY.interleaveWordsPerBank}) mod ${bankCount}。`, coMemoryInterleaveVisual(snapshot(-1)))];
  let nextIssueNs = 0;
  sequence.forEach((address, index) => {
    const bank = mode === "low" ? address % bankCount : Math.floor(address / CO_MEMORY.interleaveWordsPerBank) % bankCount;
    const issueNs = nextIssueNs;
    const startNs = Math.max(issueNs, bankReady[bank]);
    const waitNs = startNs - issueNs;
    const finishNs = startNs + cycleNs;
    bankReady[bank] = finishNs;
    nextIssueNs = startNs + busNs;
    scheduled.push({ address, bank, issueNs, startNs, finishNs, waitNs });
    labels[index] = waitNs ? `Bank ${bank} 冲突` : `Bank ${bank}`;
    steps.push(demoStep(waitNs ? "体冲突" : "发出访问", `地址 ${address} → Bank ${bank}${waitNs ? `，等待 ${waitNs} ns` : ""}`, waitNs ? `Bank ${bank} 上一次访问尚未结束，本次只能从 ${startNs} ns 开始。` : `Bank ${bank} 空闲，本次在 ${startNs} ns 立即开始。`, `完成时刻 = max(发出时刻, Bank 可用时刻) + ${cycleNs} ns = ${finishNs} ns。`, coMemoryInterleaveVisual(snapshot(index, bank, waitNs))));
  });
  const final = snapshot(sequence.length - 1);
  steps.push(demoStep("汇总", "连续访问调度完成", `总耗时 ${final.totalNs} ns，发生 ${final.conflicts} 次同体冲突。`, "低位交叉只有在相邻请求落入不同存储体时才能形成理想流水。", coMemoryInterleaveVisual(final)));
  return { summary: `${bankCount} 体${mode === "low" ? "低位" : "高位"}交叉 · ${final.conflicts} 次冲突`, steps };
}

function coMemorySsdTrace(writes) {
  const pageCount = CO_MEMORY.ssdBlockCount * CO_MEMORY.ssdPagesPerBlock;
  const pages = Array(pageCount).fill(null);
  const mapping = {};
  const eraseCounts = Array(CO_MEMORY.ssdBlockCount).fill(0);
  const events = [];
  let version = 0;
  const snapshot = (detail) => ({
    ...detail,
    writes: [...writes],
    pages: pages.map((page) => page ? { ...page } : null),
    mapping: { ...mapping },
    eraseCounts: [...eraseCounts],
  });
  const freeIndices = () => pages.map((page, index) => page ? -1 : index).filter((index) => index >= 0);
  const invalidCount = (block) => pages.slice(block * CO_MEMORY.ssdPagesPerBlock, (block + 1) * CO_MEMORY.ssdPagesPerBlock).filter((page) => page && !page.valid).length;

  events.push(snapshot({ phase: "start", stageLabel: "物理页初始为空，FTL 映射表尚未建立", currentIndex: -1, activePhysical: -1, labels: Array(writes.length).fill("") }));
  const labels = Array(writes.length).fill("");
  writes.forEach((logical, currentIndex) => {
    const candidates = Array.from({ length: CO_MEMORY.ssdBlockCount }, (_, block) => block)
      .filter((block) => invalidCount(block) > 0)
      .sort((left, right) => invalidCount(right) - invalidCount(left) || eraseCounts[left] - eraseCounts[right] || left - right);
    if (freeIndices().length <= CO_MEMORY.ssdPagesPerBlock && candidates.length) {
      const victim = candidates[0];
      const start = victim * CO_MEMORY.ssdPagesPerBlock;
      const end = start + CO_MEMORY.ssdPagesPerBlock;
      const validPages = pages.slice(start, end).map((page, offset) => ({ page, physical: start + offset })).filter(({ page }) => page?.valid);
      const copyTargets = freeIndices().filter((physical) => physical < start || physical >= end);
      if (copyTargets.length < validPages.length) throw new Error("SSD 教学模型缺少可用于垃圾回收的预留页。 ");
      validPages.forEach(({ page }, index) => {
        const target = copyTargets[index];
        pages[target] = { ...page, version: ++version };
        mapping[page.logical] = target;
      });
      for (let physical = start; physical < end; physical += 1) pages[physical] = null;
      eraseCounts[victim] += 1;
      events.push(snapshot({ phase: "gc", stageLabel: `垃圾回收：搬走 ${validPages.length} 个有效页并擦除 B${victim}`, currentIndex: Math.max(currentIndex - 1, -1), activePhysical: start, labels: [...labels], victim }));
    }

    const oldPhysical = Object.prototype.hasOwnProperty.call(mapping, logical) ? mapping[logical] : null;
    if (oldPhysical !== null) pages[oldPhysical].valid = false;
    const target = freeIndices()[0];
    if (target === undefined) throw new Error("SSD 教学模型没有空闲物理页。 ");
    pages[target] = { logical, valid: true, dirty: true, version: ++version };
    mapping[logical] = target;
    labels[currentIndex] = oldPhysical === null ? `P${target}` : `P${oldPhysical}→P${target}`;
    events.push(snapshot({ phase: "write", stageLabel: oldPhysical === null ? `首次写 L${logical}：FTL 建立 L${logical} → P${target}` : `改写 L${logical}：旧 P${oldPhysical} 失效，新数据写入 P${target}`, currentIndex, activePhysical: target, labels: [...labels], oldPhysical }));
  });
  events.push(snapshot({ phase: "done", stageLabel: "所有逻辑写入完成；有效页位置以 FTL 映射为准", currentIndex: writes.length - 1, activePhysical: -1, labels: [...labels] }));
  return events;
}

function coMemoryRunExternal(input) {
  const mode = input.mode === "ssd" ? "ssd" : "disk";
  if (mode === "ssd") {
    const writes = coMemoryAssertSequence(input.writes, { label: "逻辑页写入序列" });
    if (writes.some((logical) => logical >= CO_MEMORY.ssdLogicalPages)) throw new Error(`逻辑页号必须在 0 到 ${CO_MEMORY.ssdLogicalPages - 1} 之间。`);
    const events = coMemorySsdTrace(writes);
    const steps = events.map((state) => {
      if (state.phase === "start") return demoStep("FTL", "SSD 不能原地覆盖页", "FTL 保存逻辑页到物理页的映射；新盘的物理页均为空闲。", "写入以页为单位，擦除以块为单位。", coMemoryStorageVisual({ ...state, mode }));
      if (state.phase === "gc") return demoStep("垃圾回收", state.stageLabel, "选择失效页最多的块，把仍有效的页搬到预留空间，再整块擦除。相同收益时优先擦除次数更少的块。", "页可编程，块才可擦除；磨损均衡要避免总擦同一块。", coMemoryStorageVisual({ ...state, mode }));
      if (state.phase === "done") return demoStep("完成", "FTL 映射给出每个逻辑页的最新版本", `共执行 ${writes.length} 次逻辑页写入，产生 ${state.eraseCounts.reduce((sum, value) => sum + value, 0)} 次块擦除。`, "读取逻辑页时只查 FTL 指向的有效物理页。", coMemoryStorageVisual({ ...state, mode }));
      return demoStep("页写入", state.stageLabel, state.oldPhysical === null ? "空闲物理页可以直接编程。" : "NAND Flash 不能在原页直接覆盖，因此旧页只标记失效。", state.oldPhysical === null ? "FTL[L] ← 新物理页。" : "旧页失效；FTL[L] ← 新物理页。", coMemoryStorageVisual({ ...state, mode }));
    });
    const final = events.at(-1);
    return { summary: `SSD ${writes.length} 次写入 · ${final.eraseCounts.reduce((sum, value) => sum + value, 0)} 次擦除`, steps };
  }
  const tracks = Number(input.tracks);
  const surfaces = Number(input.surfaces);
  const sectorsPerTrack = Number(input.sectorsPerTrack);
  const sectorBytes = coMemoryAssertPowerOfTwo(Number(input.sectorBytes), "扇区字节数", 128, 4096);
  const requestedSectors = Number(input.requestedSectors);
  const seekMs = coMemoryAssertPositive(Number(input.seekMs), "平均寻道时间");
  const rpm = coMemoryAssertPositive(Number(input.rpm), "转速");
  const transferMBps = coMemoryAssertPositive(Number(input.transferMBps), "传输率");
  if (![tracks, surfaces, sectorsPerTrack, requestedSectors].every((value) => Number.isInteger(value) && value > 0)) throw new Error("柱面、盘面、扇区和传输扇区数必须是正整数。 ");
  if (requestedSectors > sectorsPerTrack) throw new Error("单次连续传输扇区数不能超过每道扇区数。 ");
  const capacityBytes = tracks * surfaces * sectorsPerTrack * sectorBytes;
  const capacityGB = capacityBytes / 1e9;
  const rotationMs = 30000 / rpm;
  const transferBytes = requestedSectors * sectorBytes;
  const transferMs = (transferBytes / (transferMBps * 1e6)) * 1000;
  const totalMs = seekMs + rotationMs + transferMs;
  const base = { mode, tracks, surfaces, sectorsPerTrack, sectorBytes, requestedSectors, seekMs, rpm, transferMBps, capacityGB, rotationMs, transferBytes, transferMs, totalMs };
  const steps = [
    demoStep("容量", "柱面 × 盘面 × 每道扇区 × 扇区字节数", `磁盘容量约 ${coMemoryFormat(capacityGB)} GB。`, "容量 = 柱面数 × 盘面数 × 每道扇区数 × 每扇区字节数。", coMemoryStorageVisual({ ...base, stage: 0 })),
    demoStep("寻道", "磁头先移动到目标磁道", `平均寻道耗时 ${seekMs} ms，通常是机械磁盘访问的重要组成。`, "寻道时间取决于磁臂移动距离。", coMemoryStorageVisual({ ...base, stage: 1 })),
    demoStep("旋转", "等待目标扇区转到磁头下方", `${rpm} RPM 时转一圈用 ${coMemoryFormat(60000 / rpm)} ms，平均等待半圈 ${coMemoryFormat(rotationMs)} ms。`, "平均旋转等待 = 30 000 / RPM（ms）。", coMemoryStorageVisual({ ...base, stage: 2 })),
    demoStep("传输", `连续传输 ${requestedSectors} 个扇区`, `${coMemoryFormat(transferBytes / 1024)} KiB 按 ${transferMBps} MB/s 传输，用时 ${coMemoryFormat(transferMs)} ms。`, "传输时间 = 数据量 / 传输率。", coMemoryStorageVisual({ ...base, stage: 3 })),
    demoStep("汇总", "三段时间相加得到平均访问时间", `寻道 ${seekMs} + 旋转 ${coMemoryFormat(rotationMs)} + 传输 ${coMemoryFormat(transferMs)} = ${coMemoryFormat(totalMs)} ms。`, "Taccess = Tseek + Trotation + Ttransfer。", coMemoryStorageVisual({ ...base, stage: 4 })),
  ];
  return { summary: `磁盘平均访问 ${coMemoryFormat(totalMs)} ms`, steps };
}

function coMemoryRunLocality(input) {
  const sequence = coMemoryAssertSequence(input.sequence);
  const blockBytes = coMemoryAssertPowerOfTwo(Number(input.blockBytes), "块长", 1, 16);
  const lineCount = coMemoryAssertPowerOfTwo(Number(input.lineCount), "Cache 行数", 2, 8);
  const cacheNs = coMemoryAssertPositive(Number(input.cacheNs), "Cache 时间");
  const memoryNs = coMemoryAssertPositive(Number(input.memoryNs), "主存时间");
  const lines = Array(lineCount).fill(null);
  const seen = new Set();
  const seenAddresses = new Set();
  const labels = Array(sequence.length).fill("");
  let hits = 0;
  const snapshot = (currentIndex, activeLine = -1, hit = false, result = "等待访问") => {
    const accesses = Math.max(currentIndex + 1, 0);
    const averageNs = accesses ? cacheNs + ((1 - (hits / accesses)) * memoryNs) : 0;
    return { sequence: [...sequence], blockBytes, lineCount, cacheNs, memoryNs, lines: [...lines], labels: [...labels], currentIndex, activeLine, hit, result, hits, accesses, averageNs };
  };
  const steps = [demoStep("局部性", "一个块会把相邻字节一起带入 Cache", `块长 ${blockBytes} B；地址连续时，后续地址可能直接命中刚调入的同一块。`, "块号 = floor(地址 / 块长)。", coMemoryLocalityVisual(snapshot(-1)))];
  sequence.forEach((address, index) => {
    const block = Math.floor(address / blockBytes);
    const line = block % lineCount;
    const hit = lines[line] === block;
    const firstSeen = !seen.has(block);
    const repeatedAddress = seenAddresses.has(address);
    const adjacentAccess = index > 0 && Math.abs(address - sequence[index - 1]) === 1;
    if (hit) hits += 1;
    else lines[line] = block;
    const relation = repeatedAddress ? "时间局部性" : !firstSeen || adjacentAccess ? "空间局部性" : "首次访问";
    seen.add(block);
    seenAddresses.add(address);
    const result = hit ? `命中 · ${relation}` : firstSeen ? `冷未命中 · ${relation}` : `再次未命中 · ${relation}`;
    labels[index] = hit ? "HIT" : "MISS";
    steps.push(demoStep(hit ? "命中" : "未命中", `地址 ${address} → 块 ${block} → Line ${line}`, hit ? `Line ${line} 已保存块 ${block}，直接读取。` : `Line ${line} 未保存块 ${block}，从主存调入整个 ${blockBytes} B 块。`, hit ? "命中：valid 且块号相同。" : `未命中代价：先查 Cache，再访问主存 ${memoryNs} ns。`, coMemoryLocalityVisual(snapshot(index, line, hit, result))));
  });
  const final = snapshot(sequence.length - 1);
  steps.push(demoStep("汇总", "命中率把局部性转化为性能", `${sequence.length} 次访问命中 ${hits} 次，命中率 ${coMemoryFormat((hits / sequence.length) * 100)}%，平均访问约 ${coMemoryFormat(final.averageNs)} ns。`, "Tavg = tc + (1-H)×tm。", coMemoryLocalityVisual(final)));
  return { summary: `Cache 命中率 ${coMemoryFormat((hits / sequence.length) * 100)}% · ${coMemoryFormat(final.averageNs)} ns`, steps };
}

function coMemoryRunMapping(input) {
  const addressBits = Number(input.addressBits);
  if (!Number.isInteger(addressBits) || addressBits < CO_MEMORY.minAddressBits || addressBits > CO_MEMORY.maxAddressBits) throw new Error(`地址位数必须在 ${CO_MEMORY.minAddressBits} 到 ${CO_MEMORY.maxAddressBits} 之间。`);
  const cacheBytes = coMemoryAssertPowerOfTwo(Number(input.cacheBytes), "Cache 容量", 16, 4096);
  const blockBytes = coMemoryAssertPowerOfTwo(Number(input.blockBytes), "块长", 1, 256);
  if (blockBytes > cacheBytes) throw new Error("块长不能超过 Cache 容量。 ");
  const lineCount = cacheBytes / blockBytes;
  const ways = input.ways === "full" ? lineCount : Number(input.ways);
  if (!coMemoryIsPowerOfTwo(ways) || ways < 1 || ways > lineCount) throw new Error("相联度必须是 1、2、4 或全相联，并且不能超过 Cache 行数。 ");
  const setCount = lineCount / ways;
  const address = Number(input.address);
  if (!Number.isInteger(address) || address < 0 || address >= 2 ** addressBits) throw new Error(`地址必须在 0 到 ${2 ** addressBits - 1} 之间。`);
  const offsetBitCount = Math.log2(blockBytes);
  const indexBitCount = Math.log2(setCount);
  if (offsetBitCount + indexBitCount >= addressBits) {
    throw new Error("当前 Cache 容量与相联度没有为 Tag 留下至少 1 位，请增大地址位数或减小 Cache。 ");
  }
  const tagBitCount = addressBits - offsetBitCount - indexBitCount;
  const bits = coMemoryBinary(address, addressBits);
  const tagBitsText = bits.slice(0, tagBitCount);
  const indexBitsText = indexBitCount ? bits.slice(tagBitCount, tagBitCount + indexBitCount) : "";
  const offsetBitsText = offsetBitCount ? bits.slice(-offsetBitCount) : "";
  const setIndex = indexBitCount ? Number.parseInt(indexBitsText, 2) : 0;
  const matchingWay = setIndex % ways;
  const tagValue = tagBitsText ? Number.parseInt(tagBitsText, 2) : 0;
  const tagSpace = 2 ** tagBitCount;
  const sampleTags = Array.from({ length: ways }, (_, way) => {
    if (way === matchingWay) return tagBitsText;
    const nonMatchingOffset = (way % (tagSpace - 1)) + 1;
    return coMemoryBinary((tagValue + nonMatchingOffset) % tagSpace, tagBitCount);
  });
  const mappingLabel = ways === lineCount ? "全相联" : ways === 1 ? "直接映射" : `${ways} 路组相联`;
  const base = { addressBits, cacheBytes, blockBytes, lineCount, ways, setCount, address, offsetBitCount, indexBitCount, tagBitCount, bits, tagBitsText, indexBitsText, offsetBitsText, setIndex, matchingWay, sampleTags, mappingLabel };
  const steps = [
    demoStep("地址", "先把地址写成固定宽度二进制", `${coMemoryHex(address, Math.ceil(addressBits / 4))} 展开为 ${bits}。`, `地址总位数 = ${addressBits}。`, coMemoryMappingVisual({ ...base, stage: 0 })),
    demoStep("块内偏移", `最低 ${offsetBitCount} 位选择块内字节`, offsetBitCount ? `Offset=${offsetBitsText}，表示块内第 ${Number.parseInt(offsetBitsText, 2)} 个字节。` : "块长为 1 B，不需要块内偏移位。", `Offset 位数 = log₂${blockBytes} = ${offsetBitCount}。`, coMemoryMappingVisual({ ...base, stage: 1 })),
    demoStep("组索引", setCount === 1 ? "全相联只有一组，不需要 Index" : `接下来的 ${indexBitCount} 位定位 Set ${setIndex}`, setCount === 1 ? "所有 Cache 行都属于同一组，Tag 要与所有行并行比较。" : `Index=${indexBitsText}，只在 Set ${setIndex} 的 ${ways} 路中比较。`, `Index 位数 = log₂${setCount} = ${indexBitCount}。`, coMemoryMappingVisual({ ...base, stage: 2 })),
    demoStep("标记", `剩余高 ${tagBitCount} 位是 Tag`, `Tag=${tagBitsText}，它用来区分映射到同一组的不同主存块。`, `Tag 位数 = ${addressBits} - ${indexBitCount} - ${offsetBitCount} = ${tagBitCount}。`, coMemoryMappingVisual({ ...base, stage: 3 })),
    demoStep("比较", `Set ${setIndex} 内 ${ways} 路并行比较 Tag`, `Way ${matchingWay} 的有效标记与地址 Tag 一致，因此本例命中该路。`, "命中 = Valid ∧ (地址 Tag = Cache Tag)。", coMemoryMappingVisual({ ...base, stage: 4 })),
  ];
  return { summary: `${mappingLabel} · Tag/Index/Offset=${tagBitCount}/${indexBitCount}/${offsetBitCount}`, steps };
}

function coMemoryRunReplacement(input) {
  const sequence = coMemoryAssertSequence(input.sequence, { label: "块访问序列" });
  const frameCount = Number(input.frameCount);
  if (!Number.isInteger(frameCount) || frameCount < 2 || frameCount > 6) throw new Error("Cache 帧数必须在 2 到 6 之间。 ");
  const policies = ["fifo", "lru", "lfu", "rand"];
  const policy = policies.includes(input.policy) ? input.policy : "lru";
  const policyLabel = { fifo: "FIFO", lru: "LRU", lfu: "LFU", rand: "RAND" }[policy];
  const frames = Array(frameCount).fill(null);
  const labels = Array(sequence.length).fill("");
  let hits = 0;
  let misses = 0;
  let randomState = CO_MEMORY.randomSeed >>> 0;
  const nextRandom = () => {
    randomState = ((CO_MEMORY.randomMultiplier * randomState) + CO_MEMORY.randomIncrement) >>> 0;
    return randomState / CO_MEMORY.randomModulus;
  };
  const snapshot = (currentIndex, activeFrame = -1, result = "等待访问", evicted = null) => ({
    sequence: [...sequence], frameCount, policy, policyLabel, frames: frames.map((frame) => frame ? { ...frame } : null), labels: [...labels], currentIndex, activeFrame, result, evicted, hits, misses, accesses: Math.max(currentIndex + 1, 0), randomState,
  });
  const steps = [demoStep("初始化", `${policyLabel}：准备 ${frameCount} 个 Cache 帧`, policy === "rand" ? `随机替换使用固定种子 ${CO_MEMORY.randomSeed}，所以每次重放选择相同。` : "元数据初始为空，第一次访问必然未命中。", policy === "lfu" ? "LFU 平局时淘汰最早装入者。" : `${policyLabel} 只在未命中且无空帧时选择牺牲块。`, coMemoryReplacementVisual(snapshot(-1)))];
  sequence.forEach((block, time) => {
    const hitIndex = frames.findIndex((frame) => frame?.block === block);
    let activeFrame = hitIndex;
    let evicted = null;
    let result;
    if (hitIndex >= 0) {
      hits += 1;
      frames[hitIndex].lastUsed = time;
      frames[hitIndex].count += 1;
      result = "命中";
      labels[time] = "HIT";
    } else {
      misses += 1;
      activeFrame = frames.findIndex((frame) => frame === null);
      if (activeFrame < 0) {
        if (policy === "fifo") activeFrame = frames.reduce((best, frame, index) => frame.loadedAt < frames[best].loadedAt ? index : best, 0);
        if (policy === "lru") activeFrame = frames.reduce((best, frame, index) => frame.lastUsed < frames[best].lastUsed ? index : best, 0);
        if (policy === "lfu") activeFrame = frames.reduce((best, frame, index) => frame.count < frames[best].count || (frame.count === frames[best].count && frame.loadedAt < frames[best].loadedAt) ? index : best, 0);
        if (policy === "rand") activeFrame = Math.floor(nextRandom() * frameCount);
        evicted = frames[activeFrame].block;
      }
      frames[activeFrame] = { block, loadedAt: time, lastUsed: time, count: 1 };
      result = evicted === null ? "未命中，装入空帧" : `未命中，淘汰块 ${evicted}`;
      labels[time] = "MISS";
    }
    const rule = policy === "fifo" ? "比较装入时刻" : policy === "lru" ? "比较最近使用时刻" : policy === "lfu" ? "先比较频次，平局再比较装入时刻" : `固定伪随机状态=${randomState}`;
    steps.push(demoStep(hitIndex >= 0 ? "命中" : "未命中", `访问块 ${block}：${result}`, hitIndex >= 0 ? `块 ${block} 已在 Frame ${activeFrame}，只更新使用元数据。` : evicted === null ? `仍有空帧，块 ${block} 直接装入 Frame ${activeFrame}。` : `Cache 已满，按 ${policyLabel} 选择 Frame ${activeFrame}。`, hitIndex >= 0 ? "命中时不执行替换。" : `替换依据：${rule}。`, coMemoryReplacementVisual(snapshot(time, activeFrame, hitIndex >= 0 ? "命中" : "未命中", evicted))));
  });
  const final = snapshot(sequence.length - 1, -1, "完成", null);
  steps.push(demoStep("汇总", `${policyLabel} 演示完成`, `${sequence.length} 次访问命中 ${hits} 次、未命中 ${misses} 次，命中率 ${coMemoryFormat((hits / sequence.length) * 100)}%。`, "命中率 = 命中次数 / 总访问次数。", coMemoryReplacementVisual(final)));
  return { summary: `${policyLabel} · 命中率 ${coMemoryFormat((hits / sequence.length) * 100)}%`, steps };
}

function coMemoryRunWrite(input) {
  const operations = Array.isArray(input.operations) ? input.operations.map((operation) => String(operation).toUpperCase()) : [];
  if (operations.length < CO_MEMORY.minSequenceItems || operations.length > CO_MEMORY.maxSequenceItems) throw new Error(`读写序列需要 ${CO_MEMORY.minSequenceItems} 到 ${CO_MEMORY.maxSequenceItems} 项。`);
  if (operations.some((operation) => !/^[RW]\d+$/.test(operation))) throw new Error("读写序列使用 R0、W1 的格式。 ");
  const lineCount = coMemoryAssertPowerOfTwo(Number(input.lineCount), "Cache 行数", 2, 8);
  const writePolicy = input.writePolicy === "through" ? "through" : "back";
  const allocatePolicy = input.allocatePolicy === "no-allocate" ? "no-allocate" : "allocate";
  const writePolicyLabel = writePolicy === "through" ? "写直达" : "写回";
  const allocatePolicyLabel = allocatePolicy === "allocate" ? "写分配" : "非写分配";
  const lines = Array(lineCount).fill(null);
  const labels = Array(operations.length).fill("");
  let memoryWrites = 0;
  let dirtyEvictions = 0;
  const snapshot = (currentIndex, activeLine = -1, result = "等待访问", bufferAction = "") => ({
    operations: [...operations], lineCount, writePolicy, allocatePolicy, writePolicyLabel, allocatePolicyLabel, lines: lines.map((line) => line ? { ...line } : null), labels: [...labels], currentIndex, activeLine, result, bufferAction, memoryWrites, dirtyEvictions,
  });
  const steps = [demoStep("策略", `${writePolicyLabel} + ${allocatePolicyLabel}`, writePolicy === "through" ? "写命中时 Cache 与主存同时更新，写缓冲吸收较慢的主存写。" : "写命中时只改 Cache 并置脏位，直到换出才写回主存。", allocatePolicy === "allocate" ? "写未命中先调块，再在 Cache 中写。" : "写未命中绕过 Cache，直接写主存。", coMemoryWriteVisual(snapshot(-1)))];
  operations.forEach((operation, index) => {
    const isWrite = operation.startsWith("W");
    const block = Number(operation.slice(1));
    const lineIndex = block % lineCount;
    const current = lines[lineIndex];
    const hit = current?.block === block;
    let result = hit ? `${isWrite ? "写" : "读"}命中` : `${isWrite ? "写" : "读"}未命中`;
    let bufferAction = "";
    if (!isWrite) {
      if (!hit) {
        if (current?.dirty) {
          memoryWrites += 1;
          dirtyEvictions += 1;
          bufferAction = `脏块 ${current.block} 先写回`;
        }
        lines[lineIndex] = { block, dirty: false };
        result += "，从主存调块";
      }
    } else if (hit) {
      if (writePolicy === "through") {
        memoryWrites += 1;
        lines[lineIndex].dirty = false;
        bufferAction = `W${block} 进入写缓冲`;
        result += "，同步写主存";
      } else {
        lines[lineIndex].dirty = true;
        result += "，置 D=1";
      }
    } else if (allocatePolicy === "no-allocate") {
      memoryWrites += 1;
      bufferAction = `W${block} 绕过 Cache`;
      result += "，直接写主存";
    } else {
      if (current?.dirty) {
        memoryWrites += 1;
        dirtyEvictions += 1;
        bufferAction = `先写回脏块 ${current.block}`;
      }
      lines[lineIndex] = { block, dirty: writePolicy === "back" };
      if (writePolicy === "through") {
        memoryWrites += 1;
        bufferAction = `调块后 W${block} 写主存`;
      }
      result += writePolicy === "back" ? "，调块并置 D=1" : "，调块后同步写主存";
    }
    labels[index] = hit ? "HIT" : "MISS";
    const missRule = isWrite && !hit ? (allocatePolicy === "allocate" ? "写分配：先调入 Cache。" : "非写分配：绕过 Cache。") : "";
    steps.push(demoStep(hit ? "命中" : "未命中", `${operation}：${result}`, `块 ${block} 映射到 Line ${lineIndex}。${bufferAction ? ` ${bufferAction}。` : ""}`, `${writePolicyLabel}决定命中时写到哪里；${allocatePolicyLabel}决定写未命中时是否调块。${missRule}`, coMemoryWriteVisual(snapshot(index, lineIndex, result, bufferAction))));
  });
  const final = snapshot(operations.length - 1, -1, "完成", "");
  steps.push(demoStep("汇总", "观察主存写次数和最终脏位", `共发生 ${memoryWrites} 次主存写入、${dirtyEvictions} 次脏块换出。`, "写直达减少脏块管理；写回减少主存写次数。", coMemoryWriteVisual(final)));
  return { summary: `${writePolicyLabel}+${allocatePolicyLabel} · 主存写 ${memoryWrites} 次`, steps };
}

function coMemoryRunVirtual(input) {
  const scenarios = ["tlb-hit", "cache-miss", "page-hit", "page-fault"];
  const scenario = scenarios.includes(input.scenario) ? input.scenario : "tlb-hit";
  const address = Number(input.address);
  const maxAddress = 2 ** CO_MEMORY.vmAddressBits;
  if (!Number.isInteger(address) || address < 0 || address >= maxAddress) throw new Error(`虚拟地址必须在 0 到 ${maxAddress - 1} 之间。`);
  const offsetBitCount = Math.log2(CO_MEMORY.vmPageBytes);
  const vpn = Math.floor(address / CO_MEMORY.vmPageBytes);
  const offset = address % CO_MEMORY.vmPageBytes;
  const vpnBits = coMemoryBinary(vpn, CO_MEMORY.vmAddressBits - offsetBitCount);
  const offsetBits = coMemoryBinary(offset, offsetBitCount);
  const scenarioLabel = { "tlb-hit": "TLB 命中 + Cache 命中", "cache-miss": "TLB 命中 + Cache 未命中", "page-hit": "TLB 未命中 + 页表命中", "page-fault": "页表无效 + 缺页调入" }[scenario];
  const tlbHit = scenario === "tlb-hit" || scenario === "cache-miss";
  const pageFault = scenario === "page-fault";
  const cacheHit = scenario === "tlb-hit";
  let pfn = ((vpn * CO_MEMORY.vmPfnMultiplier) + CO_MEMORY.vmPfnBias) % CO_MEMORY.vmPhysicalFrameCount;
  let physicalAddress = null;
  const base = { scenario, scenarioLabel, address, vpn, offset, vpnBits, offsetBits };
  const makeState = ({ active, completed = [], failed = [], tlbText = "未检查", pageTableText = "未检查", cacheText = "未检查", memoryText = "未访问", result = "等待地址转换" }) => ({ ...base, active, completed: [...completed], failed: [...failed], tlbText, pageTableText, cacheText, memoryText, result, physicalAddress });
  const steps = [demoStep("拆分", "虚拟地址先拆成 VPN 与页内偏移", `VA=${coMemoryHex(address, 4)}，VPN=${coMemoryHex(vpn, 2)}，页内偏移=${coMemoryHex(offset, 2)}。`, `页大小 ${CO_MEMORY.vmPageBytes} B，所以偏移占 ${offsetBitCount} 位。`, coMemoryVirtualVisual(makeState({ active: "va", result: "地址字段已拆分" })) )];
  if (tlbHit) {
    steps.push(demoStep("TLB 命中", "TLB 直接给出物理页框号", `VPN ${coMemoryHex(vpn, 2)} 在 TLB 中命中，得到 PFN=${coMemoryHex(pfn, 2)}，无需访问内存中的页表。`, "TLB 保存最近使用的页表项。", coMemoryVirtualVisual(makeState({ active: "tlb", completed: ["va"], tlbText: `HIT → PFN ${coMemoryHex(pfn, 2)}`, pageTableText: "跳过", result: "TLB 命中" }))));
  } else {
    steps.push(demoStep("TLB 未命中", "TLB 中没有当前 VPN", "这不是缺页，只表示快表里没有缓存该页表项，下一步必须查页表。", "TLB miss ≠ page fault。", coMemoryVirtualVisual(makeState({ active: "tlb", completed: ["va"], failed: ["tlb"], tlbText: "MISS", result: "转查页表" }))));
    if (pageFault) {
      steps.push(demoStep("缺页", "页表项有效位为 0", `VPN ${coMemoryHex(vpn, 2)} 当前不在主存，CPU 产生缺页异常。`, "页表项 V=0 → 缺页；操作系统接管。", coMemoryVirtualVisual(makeState({ active: "page", completed: ["va"], failed: ["tlb", "page"], tlbText: "MISS", pageTableText: "V=0", result: "缺页异常" }))));
      pfn = (pfn + CO_MEMORY.vmFaultFrameDelta) % CO_MEMORY.vmPhysicalFrameCount;
      steps.push(demoStep("调页", "操作系统从外存调入空闲页框", `页面被装入 PFN=${coMemoryHex(pfn, 2)}，页表项和 TLB 随后更新。`, "调页完成后重新执行引发缺页的访存指令。", coMemoryVirtualVisual(makeState({ active: "memory", completed: ["va", "page"], failed: ["tlb"], tlbText: `更新 PFN ${coMemoryHex(pfn, 2)}`, pageTableText: `V=1 / PFN ${coMemoryHex(pfn, 2)}`, memoryText: "外存 → 主存", result: "缺页处理完成" }))));
    } else {
      steps.push(demoStep("页表命中", "页表项有效，补入 TLB", `页表项 V=1，得到 PFN=${coMemoryHex(pfn, 2)}，本次不访问外存。`, "页表命中后可把该项写入 TLB。", coMemoryVirtualVisual(makeState({ active: "page", completed: ["va"], failed: ["tlb"], tlbText: "MISS，随后补入", pageTableText: `V=1 / PFN ${coMemoryHex(pfn, 2)}`, result: "页表命中" }))));
    }
  }
  physicalAddress = (pfn * CO_MEMORY.vmPageBytes) + offset;
  steps.push(demoStep("形成 PA", "物理页框号与原页内偏移拼接", `PFN=${coMemoryHex(pfn, 2)}，偏移仍为 ${coMemoryHex(offset, 2)}，所以 PA=${coMemoryHex(physicalAddress, 4)}。`, "地址转换只替换页号，页内偏移一位不变。", coMemoryVirtualVisual(makeState({ active: "pa", completed: ["va", "tlb", "page"], failed: [], tlbText: tlbHit ? `HIT → PFN ${coMemoryHex(pfn, 2)}` : "已补入", pageTableText: pageFault ? "调页后 V=1" : tlbHit ? "跳过" : "V=1", result: "物理地址已形成" }))));
  const cacheBlock = Math.floor(physicalAddress / CO_MEMORY.vmCacheBlockBytes);
  const cacheText = cacheHit ? `HIT · 块 ${coMemoryHex(cacheBlock, 3)}` : `MISS · 块 ${coMemoryHex(cacheBlock, 3)}`;
  steps.push(demoStep(cacheHit ? "Cache 命中" : "Cache 未命中", cacheHit ? "物理地址在 Cache 中命中" : "Cache 中没有目标主存块", cacheHit ? "处理器直接从 Cache 取得数据，访问结束。" : `主存把包含 PA=${coMemoryHex(physicalAddress, 4)} 的 ${CO_MEMORY.vmCacheBlockBytes} B 块调入 Cache。`, cacheHit ? "TLB 解决地址转换；Cache 解决数据是否在高速层。" : "Cache miss 不等于缺页：目标页此时已经在主存。", coMemoryVirtualVisual(makeState({ active: "cache", completed: ["va", "tlb", "page", "pa"], failed: cacheHit ? [] : ["cache"], tlbText: tlbHit ? "HIT" : "已补入", pageTableText: pageFault ? "调页后 V=1" : tlbHit ? "跳过" : "V=1", cacheText, result: cacheHit ? "Cache 命中" : "转访问主存" }))));
  if (!cacheHit) {
    steps.push(demoStep("主存", "主存返回目标块并回填 Cache", "目标数据已在主存中；本步只发生 Cache 块调入，不发生磁盘缺页。", "先完成地址转换，再用 PA 访问 Cache/主存。", coMemoryVirtualVisual(makeState({ active: "memory", completed: ["va", "tlb", "page", "pa", "cache"], failed: [], tlbText: tlbHit ? "HIT" : "已补入", pageTableText: pageFault ? "调页后 V=1" : tlbHit ? "跳过" : "V=1", cacheText: "MISS，已回填", memoryText: `返回块 ${coMemoryHex(cacheBlock, 3)}`, result: "数据返回 CPU" }))));
  }
  const finalState = makeState({ active: "", completed: ["va", "tlb", "page", "pa", "cache", "memory"], failed: [], tlbText: tlbHit ? "HIT" : "已补入", pageTableText: pageFault ? "调页后 V=1" : tlbHit ? "跳过" : "V=1", cacheText: cacheHit ? "HIT" : "MISS 后已回填", memoryText: pageFault ? "完成调页与读块" : cacheHit ? "未访问" : "已返回数据", result: "访问完成" });
  steps.push(demoStep("完成", "串起地址转换与存储层次访问", `${scenarioLabel} 路径完成；VA 偏移 ${coMemoryHex(offset, 2)} 在 PA 中保持不变。`, "TLB miss、Cache miss、Page fault 是三个不同层次的事件。", coMemoryVirtualVisual(finalState)));
  return { summary: `${scenarioLabel} · PA=${coMemoryHex(physicalAddress, 4)}`, steps };
}

function hashTableVisual(table, states = {}, labels = {}, metrics = []) {
  const metricHtml = metrics.length ? `<div class="hash-metrics">${metrics.map((item) => `<span><strong>${escapeHtml(item.label)}</strong>${escapeHtml(item.value)}</span>`).join("")}</div>` : "";
  const legend = [
    ["hash-cell-active", "正在探测"],
    ["hash-cell-bad", "冲突占用"],
    ["hash-cell-good", "放入/命中"],
    ["hash-cell-path", "空槽/失败点"],
  ].map(([kind, text]) => `<span><i class="${kind}"></i>${text}</span>`).join("");
  const slots = table.map((value, index) => {
    const empty = value === null || value === undefined;
    const state = states[index] || "";
    const display = empty ? "空" : value;
    const stateText = state === "active" ? "探测中" : state === "bad" ? "冲突" : state === "good" ? "可用" : state === "path" ? "终止" : empty ? "空槽" : "已占";
    const caption = labels[index] || stateText;
    return `<div class="hash-cell ${empty ? "hash-cell-empty" : "hash-cell-filled"} ${state}"><span class="hash-cell-index">table[${index}]</span><strong>${escapeHtml(display)}</strong><em>${escapeHtml(caption)}</em></div>`;
  }).join("");
  return `<div class="hash-board hash-array-board">${metricHtml}<div class="hash-array-scroll" style="--hash-size:${table.length}"><div class="hash-array-row">${slots}</div></div><div class="hash-legend">${legend}</div></div>`;
}

function hashChainVisual(buckets, activeIndex = -1, metrics = []) {
  const metricHtml = metrics.length ? `<div class="hash-metrics">${metrics.map((item) => `<span><strong>${escapeHtml(item.label)}</strong>${escapeHtml(item.value)}</span>`).join("")}</div>` : "";
  const rows = buckets.map((bucket, index) => {
    const nodes = bucket.length ? bucket.map((value) => `<span class="chain-node">${escapeHtml(value)}</span>`).join(`<b class="chain-arrow">→</b>`) : `<span class="chain-empty">空链</span>`;
    return `<div class="chain-row ${index === activeIndex ? "active" : ""}"><strong class="chain-index">${index}</strong><div class="chain-list">${nodes}</div></div>`;
  }).join("");
  return `<div class="hash-board">${metricHtml}<div class="chain-table">${rows}</div></div>`;
}

function setSteps(steps, { start = 0, play = false } = {}) {
  stopPlayback();
  app.steps = steps.length ? steps : [demoStep("空", "暂无步骤", "请先在左侧执行一次操作。", "等待输入。", emptyVisual("等待输入", "选择模块后执行人工操作。"))];
  app.stepIndex = clamp(start, 0, app.steps.length - 1);
  renderStep();
  if (play && app.steps.length > 1) startPlayback();
}

function updatePlayerState() {
  const hasSequence = app.steps.length > 1;
  els.playBtn.disabled = !hasSequence;
  els.playBtn.setAttribute("aria-pressed", String(Boolean(app.timer)));

  if (!hasSequence) {
    els.playBtn.textContent = "等待操作";
  } else if (app.timer) {
    els.playBtn.textContent = "暂停";
  } else if (app.stepIndex >= app.steps.length - 1) {
    els.playBtn.textContent = "重新播放";
  } else {
    els.playBtn.textContent = "播放流程";
  }
}

const SORT_PHASE_RULES = {
  insertion: [["准备", /初始/], ["取出 key", /取出/], ["元素后移", /后移/], ["完成插入", /插入到/]],
  binaryInsertion: [["准备", /初始/], ["折半定位", /查找/], ["整体后移", /插入到/]],
  shell: [["准备", /初始/], ["选择增量", /本轮增量/], ["组内移动", /后移/], ["完成", /整体有序/]],
  bubble: [["准备", /初始/], ["相邻比较", /比较/], ["交换", /交换相邻/], ["本趟完成", /趟结束|提前结束/]],
  quick: [["准备", /初始/], ["选择 pivot", /选择 pivot/], ["扫描分区", /比较|进入左区|留在右区/], ["固定位置", /pivot 放到|单元素区间/]],
  selection: [["准备", /初始/], ["扫描最小值", /扫描无序区/], ["确定位置", /放到位置|排序完成/]],
  heap: [["结构映射", /数组映射/], ["建立大根堆", /比较父节点|满足堆|交换/], ["取出堆顶", /最大值放到/], ["完成", /排序完成/]],
  merge: [["准备", /初始/], ["递归分解", /分解区间/], ["双指针归并", /合并 \[/], ["写回", /写入|复制剩余/], ["区间完成", /已有序/]],
  radix: [["准备", /初始/], ["选择数位", /准备按/], ["分配入桶", /放入桶/], ["稳定收集", /收集桶|处理完成/]],
  external: [
    ["装入工作区", /置换选择：装入/],
    ["输出与冻结", /置换选择：输出|置换选择：封口/],
    ["计算段权", /最佳归并树：段长权值/],
    ["构造最佳树", /最佳归并树：补入|最佳归并树：无需|最佳归并树：选择/],
    ["执行归并", /败者树执行：读取最佳计划|败者树执行：任务/],
    ["完成", /置换选择完成|最佳归并树规划完成|外部排序完成/],
  ],
};

function getModulePhases(module) {
  const rules = module.phaseRules || SORT_PHASE_RULES[module.sortMethod] || [];
  return rules.map(([label, test]) => {
    const stepIndex = app.steps.findIndex((step) => test.test(step.title));
    return { label, stepIndex };
  }).filter((phase) => phase.stepIndex >= 0);
}

function renderStepNavigation(module) {
  if (module.id === "co-function-call") {
    const restoreFocus = document.activeElement?.classList.contains("co-call-progress");
    els.stepDots.classList.remove("is-phase-nav");
    els.stepDots.innerHTML = `<label class="co-call-progress-wrap"><span>教学步骤</span><input class="co-call-progress" type="range" min="0" max="${app.steps.length - 1}" value="${app.stepIndex}" aria-label="函数调用演示步骤" aria-valuetext="${escapeHtml(app.steps[app.stepIndex].title)}"><output>${app.stepIndex + 1} / ${app.steps.length}</output></label>`;
    const progress = els.stepDots.querySelector(".co-call-progress");
    progress.addEventListener("input", () => {
      const target = Number(progress.value);
      progress.setAttribute("aria-valuetext", app.steps[target].title);
      els.stepDots.querySelector("output").textContent = `${target + 1} / ${app.steps.length}`;
    });
    progress.addEventListener("change", () => {
      stopPlayback();
      app.stepIndex = Number(progress.value);
      renderStep();
    });
    if (restoreFocus) progress.focus({ preventScroll: true });
    return;
  }
  const phases = getModulePhases(module);
  if (!phases.length) {
    els.stepDots.classList.remove("is-phase-nav");
    els.stepDots.innerHTML = app.steps.map((step, index) => `<button class="step-dot ${index === app.stepIndex ? "active" : index < app.stepIndex ? "past" : ""}" data-step="${index}" aria-label="第 ${index + 1} 步：${escapeHtml(step.title)}" aria-current="${index === app.stepIndex ? "step" : "false"}" title="${escapeHtml(step.title)}">${index + 1}</button>`).join("");
  } else {
    const activePhaseIndex = Math.max(0, phases.findLastIndex((phase) => phase.stepIndex <= app.stepIndex));
    const phaseNavLabel = module.id === "co-build-pipeline"
      ? "源程序转换阶段"
      : module.id === "co-performance"
        ? "性能指标讲解阶段"
        : module.id === "co-cpu-cycle"
          ? "指令周期阶段"
          : module.id === "co-controller"
            ? "控制器工作阶段"
        : "算法阶段";
    els.stepDots.classList.add("is-phase-nav");
    els.stepDots.innerHTML = `
      <div class="phase-buttons" role="group" aria-label="${phaseNavLabel}">${phases.map((phase, index) => {
        const marker = module.phaseMarkers ? module.phaseMarkers[index] : index + 1;
        const markerHtml = marker === "" ? "" : `<span>${escapeHtml(marker)}</span>`;
        return `<button class="step-phase ${index === activePhaseIndex ? "active" : index < activePhaseIndex ? "past" : ""}" data-step="${phase.stepIndex}" aria-current="${index === activePhaseIndex ? "step" : "false"}">${markerHtml}${escapeHtml(phase.label)}</button>`;
      }).join("")}</div>
      <label class="step-progress-wrap"><span>逐拍</span><input class="step-progress" type="range" min="0" max="${Math.max(app.steps.length - 1, 0)}" value="${app.stepIndex}" aria-label="当前演示步骤"><output>${app.stepIndex + 1} / ${app.steps.length}</output></label>`;
    const progress = els.stepDots.querySelector(".step-progress");
    progress.addEventListener("input", () => {
      stopPlayback();
      app.stepIndex = Number(progress.value);
      renderStep();
    });
  }
  els.stepDots.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      stopPlayback();
      app.stepIndex = Number(button.dataset.step);
      renderStep();
    });
  });
}

function renderStep() {
  const current = app.steps[app.stepIndex];
  const previousCallFrame = els.visualStage.querySelector(".co-call-lesson")?.dataset.callFrame;
  const keepCpuTimelineOpen = document.body.classList.contains("co-cpu-cycle-mode")
    && Boolean(els.visualStage.querySelector(".co-cpu-timeline")?.open);
  els.stageTitle.textContent = current.title;
  els.visualStage.innerHTML = current.visual;
  if (app.moduleId === "co-function-call") {
    coFunctionLayoutMotion(els.visualStage, labs.coFunctionCall.frames[app.stepIndex], previousCallFrame !== undefined && Number(previousCallFrame) + 1 === app.stepIndex);
    els.visualStage.querySelectorAll("[data-call-step]").forEach((button) => {
      button.addEventListener("click", () => {
        stopPlayback();
        app.stepIndex = Number(button.dataset.callStep);
        renderStep();
        els.visualStage.querySelector(`[data-call-step="${button.dataset.callStep}"]`)?.focus({ preventScroll: true });
      });
    });
  }
  if (keepCpuTimelineOpen) {
    const timeline = els.visualStage.querySelector(".co-cpu-timeline");
    if (timeline) timeline.open = true;
  }
  focusCurrentHashSlot();
  els.stepTag.textContent = current.tag;
  els.stepTitle.textContent = current.title;
  els.stepText.textContent = current.text;
  els.formula.textContent = current.formula;
  if (els.stageBrief) els.stageBrief.textContent = current.text;
  if (els.stageInvariant) els.stageInvariant.textContent = current.formula;
  els.stepCounter.textContent = `${app.stepIndex + 1} / ${app.steps.length} 步`;
  els.prevBtn.disabled = app.stepIndex === 0;
  els.nextBtn.disabled = app.stepIndex >= app.steps.length - 1;
  const activeModule = getActiveModule();
  els.stateSummary.textContent = current.summary || activeModule.lab.summary();
  renderStepNavigation(activeModule);
  updatePlayerState();
}

function focusCurrentHashSlot() {
  const target = els.visualStage.querySelector(CONFIG.hashFocusSelector);
  if (!target || typeof target.scrollIntoView !== "function") return;
  target.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
}

function nextStep() {
  if (app.stepIndex < app.steps.length - 1) {
    app.stepIndex += 1;
    if (app.stepIndex >= app.steps.length - 1 && app.timer) stopPlayback(false);
    renderStep();
    focusBuildStageOnMobile();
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
    focusBuildStageOnMobile();
  }
}

function focusBuildStageOnMobile() {
  if (getActiveModule().id !== "co-build-pipeline" || window.innerWidth > CONFIG.coBuildMobileMaxWidth) return;
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.requestAnimationFrame(() => els.stageTitle.scrollIntoView({ block: "start", behavior }));
}

function startPlayback() {
  if (getActiveModule().manualOnly) return;
  if (app.steps.length <= 1) return;
  stopPlayback(false);
  if (app.stepIndex >= app.steps.length - 1) {
    app.stepIndex = 0;
    renderStep();
  }
  const baseDelay = CONFIG.speedDelay[els.speed.value] || CONFIG.speedDelay[3];
  app.timer = window.setInterval(() => nextStep(), baseDelay * (getActiveModule().playbackDelayScale || 1));
  updatePlayerState();
}

function stopPlayback(render = true) {
  if (app.timer) window.clearInterval(app.timer);
  app.timer = null;
  if (render && els.playBtn) updatePlayerState();
}

function getActiveModule() {
  return MODULES.find((module) => module.id === app.moduleId) || MODULES[0];
}

function getModuleDomain(module) {
  return module.domain || "ds";
}

function getActiveDomain() {
  return getModuleDomain(getActiveModule());
}

function getVisibleModules() {
  const activeDomain = getActiveDomain();
  return MODULES.filter((module) => getModuleDomain(module) === activeDomain);
}

function getModuleKnowledge(module) {
  const points = module.knowledgePoints || module.notes || [];
  return {
    title: module.knowledgeTitle || module.title,
    text: module.knowledgeText || module.intro,
    points: points.slice(0, 3),
  };
}

const DEFAULT_LEGEND_ITEMS = [
  { className: "active", label: "当前访问" },
  { className: "path", label: "路径 / 区间" },
  { className: "good", label: "已确定" },
  { className: "bad", label: "冲突 / 失衡" },
  { className: "rotate", label: "旋转 / 分裂" },
  { className: "thread", label: "线索 / 链接" },
];

const HARDWARE_LEGEND_ITEMS = [
  { className: "active", label: "当前工作的部件" },
  { className: "good", label: "已参与过的部件" },
  { className: "path", label: "当前数据通路" },
  { className: "thread", label: "已经走过的通路" },
];

function renderLegend(module) {
  if (!els.legendGrid) return;
  const legendCard = els.legendGrid.closest(".note-card");
  const items = Object.prototype.hasOwnProperty.call(module, "legendItems")
    ? module.legendItems
    : module.id === "co-hardware-flow" ? HARDWARE_LEGEND_ITEMS : DEFAULT_LEGEND_ITEMS;
  if (legendCard) legendCard.hidden = items.length === 0;
  els.legendGrid.innerHTML = items.map((item) => `<span><i class="dot ${item.className}"></i>${escapeHtml(item.label)}</span>`).join("");
}

function renderShellMeta(module) {
  const meta = COURSE_META[getModuleDomain(module)] || COURSE_META.ds;
  if (els.labBrand) els.labBrand.href = meta.protocolHref;
  if (els.labBrandCode) els.labBrandCode.textContent = meta.code;
  if (els.labBrandText) els.labBrandText.textContent = meta.brand;
  if (els.labProtocolLink) {
    els.labProtocolLink.href = meta.protocolHref;
    els.labProtocolLink.textContent = meta.protocolLabel;
  }
  if (els.labHeroKicker) els.labHeroKicker.textContent = `${meta.course} · ${module.category}`;
  if (els.labHeroTitle) els.labHeroTitle.textContent = module.title;
  if (els.labHeroCopy) els.labHeroCopy.textContent = module.intro;
  const knowledge = getModuleKnowledge(module);
  if (els.knowledgeTitle) els.knowledgeTitle.textContent = knowledge.title;
  if (els.knowledgeText) els.knowledgeText.textContent = knowledge.text;
  if (els.knowledgeList) {
    els.knowledgeList.innerHTML = knowledge.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("");
  }
  renderLegend(module);
  document.title = `${module.title} - ${meta.brand}`;
}

function useLabSteps(steps, autoPlay = false) {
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
    return demoStep("B/B+树", "手动插入多路查找树关键字", "选择 B 树或 B+ 树后输入关键字。B 树重点看中间关键字上升；B+ 树按考研教材画法，重点看内部节点如何保存各孩子最大值边界。", "本演示容量简化为最多 3 个关键字，超过就分裂。", this.render());
  }

  overview() {
    return [
      demoStep("B/B+考点", "m 阶多路查找树约束", "B 树和 B+ 树都是多路平衡查找树，常用于外存索引。考试重点不是背代码，而是会判断关键字个数、孩子个数、分裂和合并是否合法。", "m 阶 B 树：最多 m 个孩子、m-1 个关键字；除根外至少 ceil(m/2) 个孩子。", conceptVisual([
        { title: "关键字有序", text: "节点内关键字升序，k 个关键字划分 k+1 个查找区间。", meta: "多路查找基础。", kind: "good" },
        { title: "所有叶同层", text: "B/B+ 树始终保持多路平衡，叶节点在同一层。", meta: "高度平衡。", kind: "active" },
        { title: "关键字上下限", text: "插入溢出要分裂，删除下溢要借位或合并。", meta: "最常考边界。", kind: "bad" },
      ])),
      demoStep("B/B+考点", "B 树和 B+ 树区别", "B 树的每个节点都可以保存记录；B+ 树内部节点只保存边界索引，真实记录都在叶子层，叶子还按关键字顺序链接。", "本页采用考研教材常见画法：B+ 树内部节点第 i 个关键字 = 第 i 个孩子子树最大关键字。", conceptVisual([
        { title: "B 树", text: "内部节点和叶节点都可保存记录，查找可能提前结束。", meta: "命中路径不一定到叶。", kind: "path" },
        { title: "B+ 树", text: "内部节点保存边界值，所有记录都在叶子。", meta: "查找一定到叶。", kind: "rotate" },
        { title: "叶链", text: "B+ 树叶子层有序相连，范围查询顺着叶链扫。", meta: "数据库索引常考。", kind: "thread" },
      ])),
      demoStep("B/B+考点", "插入与删除口诀", "插入：先找到叶子，满了就分裂。B 树提升中间关键字；B+ 树真实记录留在叶子，父索引刷新为各孩子最大值。删除：能借位先借位，不能借再合并。", "插入看分裂；删除看借位、合并、索引边界刷新。", conceptVisual([
        { title: "插入分裂", text: "满节点分裂，父节点可能继续溢出。", meta: "可能向上连锁。", kind: "rotate" },
        { title: "删除借位", text: "兄弟关键字数超过下限，优先借位。", meta: "不降低树高。", kind: "good" },
        { title: "删除合并", text: "兄弟不能借时合并，父节点关键字减少。", meta: "可能根收缩。", kind: "bad" },
      ])),
    ];
  }

  render(highlight = {}) {
    return this.mode === "bplus" ? drawBPlus(this.leaves, highlight) : drawBTree(this.root, highlight);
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
    const originalKeys = [...child.keys];
    const medianIndex = Math.floor(originalKeys.length / 2);
    const median = originalKeys[medianIndex];
    const leftKeys = originalKeys.slice(0, medianIndex);
    const rightKeys = originalKeys.slice(medianIndex + 1);
    const splitPlan = { nodeId: child.id, leftKeys, median, rightKeys };
    this.add("发现满节点", `P${index} 指向的孩子 [${originalKeys.join(",")}] 已满`, "下降前先检查孩子容量。这个孩子已经达到关键字上限，若继续插入会溢出，所以必须先分裂再决定往左还是往右走。", `P${index} = ${bTreeChildInterval(parent.keys, index)}；满节点关键字数=${CONFIG.bTreeMaxKeys}。`, { nodes: [parent.id], badNodes: [child.id], ports: [{ node: parent.id, index }], splitPlan });
    this.add("确定中位数", `中位关键字 ${median} 上升`, `把满节点 [${originalKeys.join(",")}] 按中位数切开：左边保留 [${leftKeys.join(",")}]，中位数 ${median} 上升到父节点，右边分出 [${rightKeys.join(",")}].`, "B 树分裂口诀：左留，中王上升，右分。", { badNodes: [child.id], splitPlan });
    right.keys = rightKeys;
    child.keys = leftKeys;
    if (!child.leaf) {
      right.children = child.children.slice(medianIndex + 1);
      child.children = child.children.slice(0, medianIndex + 1);
    }
    parent.keys.splice(index, 0, median);
    parent.children.splice(index + 1, 0, right);
    parent.leaf = false;
    this.add("分裂完成", `父节点接收 ${median}，产生左右两个孩子`, `父节点现在多了关键字 ${median}；原孩子变成左孩子 [${child.keys.join(",")}]，新孩子成为右孩子 [${right.keys.join(",")}]. 注意父节点下方相邻两个端口分别连向左右孩子。`, `完成后：P${index} -> [${child.keys.join(",")}]，P${index + 1} -> [${right.keys.join(",")}].`, { nodes: [parent.id, child.id, right.id], goodNodes: [child.id, right.id], ports: [{ node: parent.id, index }, { node: parent.id, index: index + 1 }] });
    return median;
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
    this.add("下降", `走 P${i}：${bTreeChildInterval(node.keys, i)}`, `${value} 落在节点 [${node.keys.join(",")}] 的 P${i} 区间，所以沿这个端口进入对应孩子。图中父节点底部的 P${i} 就是这条指针。`, `节点有 ${node.keys.length} 个关键字，就有 ${node.keys.length + 1} 个孩子区间。`, { nodes: [node.id, node.children[i].id], ports: [{ node: node.id, index: i }] });
    if (node.children[i].keys.length === CONFIG.bTreeMaxKeys) {
      const median = this.splitChild(node, i);
      const nextIndex = value > median ? i + 1 : i;
      this.add("重选区间", `分裂后重新判断 ${value} 该走哪边`, `${median} 已经上升到父节点。现在用 ${value} 和 ${median} 比较：${value > median ? `${value} > ${median}，改走右侧 P${nextIndex}` : `${value} < ${median}，继续走左侧 P${nextIndex}`}。`, `分裂后必须重新比较，因为父节点多了一个分隔关键字 ${median}。`, { nodes: [node.id, node.children[nextIndex].id], ports: [{ node: node.id, index: nextIndex }] });
      i = nextIndex;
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
    const hit = index < node.keys.length && node.keys[index] === value;
    const lookupHighlight = hit || node.leaf ? { nodes: [node.id] } : { nodes: [node.id, node.children[index].id], ports: [{ node: node.id, index }] };
    this.add("查找", `在节点 [${node.keys.join(",")}] 中定位 ${value}`, hit ? "关键字命中，按叶节点或内部节点规则删除。" : node.leaf ? "关键字不在当前叶节点，查找结束。" : `${value} 不在当前节点内，它落在 P${index} 区间：${bTreeChildInterval(node.keys, index)}，所以下一步沿 P${index} 下降。`, hit ? "命中关键字后再区分叶节点 / 内部节点。" : "B 树删除必须保证下降到孩子前，孩子关键字数不少于最小值。", lookupHighlight);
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
      this.add("补足孩子", `下降前检查 P${childIndex} 孩子`, `P${childIndex} 孩子只有最小关键字数，若直接下降后删除可能下溢。先尝试向兄弟借位，不能借再合并。`, "B 树删除原则：不向关键字数不足的孩子下降。", { nodes: [node.id, node.children[childIndex].id], ports: [{ node: node.id, index: childIndex }] });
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
    const oldParentKey = parent.keys[index - 1];
    const siblingMax = sibling.keys[sibling.keys.length - 1];
    child.keys.unshift(oldParentKey);
    if (!child.leaf) child.children.unshift(sibling.children.pop());
    parent.keys[index - 1] = sibling.keys.pop();
    this.add("向左兄弟借位", `左兄弟 ${siblingMax} 上移，父关键字 ${oldParentKey} 下移`, `左兄弟关键字数超过下限，够借。操作不是把 ${siblingMax} 直接塞进目标孩子，而是：左兄弟最大值 ${siblingMax} 上移替换父关键字，父原关键字 ${oldParentKey} 下移到目标孩子。`, `借位前后仍保持顺序：左兄弟最大值 < 父关键字 < 目标孩子。`, { nodes: [parent.id, child.id, sibling.id] });
  }

  borrowFromNext(parent, index) {
    const child = parent.children[index];
    const sibling = parent.children[index + 1];
    const oldParentKey = parent.keys[index];
    const siblingMin = sibling.keys[0];
    child.keys.push(oldParentKey);
    if (!child.leaf) child.children.push(sibling.children.shift());
    parent.keys[index] = sibling.keys.shift();
    this.add("向右兄弟借位", `右兄弟 ${siblingMin} 上移，父关键字 ${oldParentKey} 下移`, `右兄弟关键字数超过下限，够借。操作不是把 ${siblingMin} 直接塞进目标孩子，而是：右兄弟最小值 ${siblingMin} 上移替换父关键字，父原关键字 ${oldParentKey} 下移到目标孩子。`, "借位优先于合并，因为它不降低树高。", { nodes: [parent.id, child.id, sibling.id] });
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
      const firstLeaf = new BNode(true);
      firstLeaf.keys = [value];
      this.leaves.push(firstLeaf);
      this.add("插入", `创建第一个叶节点 ${value}`, "B+ 树的记录保存在叶子层。当前只有一个叶节点，内部索引为空。", "叶节点保存真实记录。", { leafIndex: 0 });
      return;
    }
    let index = this.leaves.findIndex((leaf) => value <= leaf.keys[leaf.keys.length - 1]);
    if (index === -1) index = this.leaves.length - 1;
    const leaf = this.leaves[index];
    if (this.leaves.length > 1) {
      const leafMaxKeys = this.leaves.map((item) => bPlusMaxKey(item));
      this.add("定位叶子", bPlusLeafBoundary(leafMaxKeys, index), `B+ 树内部节点保存的是各孩子子树的最大关键字。查找 ${value} 时，逐层选择第一个最大值 >= ${value} 的孩子，最终落到叶节点 [${leaf.keys.join(",")}].`, "教材版 B+ 树：内部节点关键字数 = 孩子数，每个关键字代表对应孩子的最大值。", { leafIndex: index });
    }
    leaf.keys.push(value);
    leaf.keys.sort((a, b) => a - b);
    this.add("插入", `把 ${value} 插入目标叶节点`, `先在叶子内部保持有序插入，当前叶节点变为 [${leaf.keys.join(",")}]. 如果叶节点超过上限，再分裂叶节点并更新父索引。`, "B+ 树查找最终落到叶子。", { leafIndex: index });
    if (leaf.keys.length > CONFIG.bTreeMaxKeys) {
      const mid = Math.ceil(leaf.keys.length / 2);
      const beforeKeys = [...leaf.keys];
      const leftKeys = beforeKeys.slice(0, mid);
      const rightKeys = beforeKeys.slice(mid);
      const leftMax = leftKeys[leftKeys.length - 1];
      const rightMax = rightKeys[rightKeys.length - 1];
      const splitPlan = { nodeId: leaf.id, leftKeys, median: rightMax, rightKeys, leftLabel: `左max=${leftMax}`, middleLabel: "写父索引", rightLabel: `右max=${rightMax}`, offsetY: -72 };
      this.add("叶满分裂", `叶节点 [${beforeKeys.join(",")}] 超过上限`, `B+ 树叶节点分裂时，真实记录仍然都在叶子层。左叶变成 [${leftKeys.join(",")}]，右叶变成 [${rightKeys.join(",")}]. 父索引要记录两个孩子的最大值：左孩子最大 ${leftMax}，右孩子最大 ${rightMax}。`, "对比 B 树：B 树把中位关键字上升；教材版 B+ 树不把记录上升，只把孩子最大值写成索引边界。", { leafIndex: index, splitPlan });
      leaf.keys = leftKeys;
      const right = new BNode(true);
      right.keys = rightKeys;
      this.leaves.splice(index + 1, 0, right);
      const leafMaxKeys = this.leaves.map((item) => bPlusMaxKey(item));
      this.add("分裂完成", `父索引刷新为孩子最大值`, `现在每个叶子都有自己的边界：左叶 ${bPlusLeafBoundary(leafMaxKeys, index)}，右叶 ${bPlusLeafBoundary(leafMaxKeys, index + 1)}。内部节点显示的关键字就是这些孩子最大值的索引副本。`, "教材版 B+ 树看边界：第 i 个关键字 = 第 i 个孩子子树最大关键字。", { leafIndex: index + 1 });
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
    if (this.leaves.length > 1) {
      const leafMaxKeys = this.leaves.map((item) => bPlusMaxKey(item));
      this.add("定位叶子", bPlusLeafBoundary(leafMaxKeys, index), `${value} 只会在叶子层删除。内部索引按“孩子最大值”逐层定位，最终走到叶节点 [${leaf.keys.join(",")}].`, "B+ 树内部节点只是边界索引，不保存真实记录。", { leafIndex: index });
    }
    leaf.keys = leaf.keys.filter((key) => key !== value);
    this.add("叶删", `从叶节点删除 ${value}`, "B+ 树删除真实记录只发生在叶子层。删除后检查叶节点关键字数是否低于下限。", "叶子下限：除根外至少 ceil(maxKeys/2) 个关键字。", { leafIndex: index });
    if (this.leaves.length === 1 || leaf.keys.length >= CONFIG.bPlusMinKeys) return;
    const left = this.leaves[index - 1];
    const right = this.leaves[index + 1];
    if (left && left.keys.length > CONFIG.bPlusMinKeys) {
      leaf.keys.unshift(left.keys.pop());
      this.add("向左叶借位", "从左兄弟借最大关键字", "左叶关键字数超过下限，可以把最大关键字借给当前叶；借位后父索引按各孩子新的最大值重新刷新。", "B+ 树借位后刷新的是孩子最大值边界。", { leafIndex: index });
      return;
    }
    if (right && right.keys.length > CONFIG.bPlusMinKeys) {
      leaf.keys.push(right.keys.shift());
      this.add("向右叶借位", "从右兄弟借最小关键字", "右叶关键字数超过下限，可以把最小关键字借给当前叶；借位后当前叶最大值可能变化，父索引随之刷新。", "B+ 树叶节点借位不改变叶链顺序。", { leafIndex: index });
      return;
    }
    if (left) {
      left.keys.push(...leaf.keys);
      this.leaves.splice(index, 1);
      this.add("叶合并", "与左兄弟合并", "左右叶都不能借位，只能合并叶节点；父索引中对应孩子消失，剩余索引继续按孩子最大值重算。叶链也要跳过被删除叶。", "合并可能让索引层继续下溢。", { leafIndex: index - 1 });
      return;
    }
    if (right) {
      leaf.keys.push(...right.keys);
      this.leaves.splice(index + 1, 1);
      this.add("叶合并", "与右兄弟合并", "右兄弟不能借位时，与当前叶合并；父索引少一个孩子边界，并按合并后叶子的最大值刷新。", "B+ 树范围查询依赖叶链保持有序。", { leafIndex: index });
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
      this.steps.push(demoStep("范围查询", `扫描第 ${index + 1} 个叶节点 [${leaf.keys.join(",")}]`, inRange.length ? `命中 ${inRange.join(", ")}，继续沿叶链向右扫描。` : leaf.keys[0] > end ? "当前叶最小值已经超过右边界，范围查询可以停止。" : "当前叶没有命中，继续沿叶链。", "B+ 树范围查询：先定位起点叶，再顺着叶链扫描。", this.render({ leafIndex: index })));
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

function hashComparisonVisual(rows) {
  return `<div class="hash-comparison"><table><thead><tr><th>方法</th><th>装填因子</th><th>平均探测/查找</th><th>冲突/最长链</th><th>核心结论</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.alpha)}</td><td>${escapeHtml(row.avg)}</td><td>${escapeHtml(row.conflict)}</td><td>${escapeHtml(row.note)}</td></tr>`).join("")}</tbody></table></div>`;
}

class HashLab {
  constructor() {
    this.steps = [];
    this.lastSummary = "Hash：等待输入";
  }

  summary() { return this.lastSummary; }

  intro() {
    return demoStep("Hash", "散列表冲突处理实验", "输入关键字、表长和冲突处理方法，观察 h(key)、冲突位置、探测序列、拉链挂接和性能指标。", "装填因子 α = n / m；冲突处理决定 ASL 和失败查找路径。", this.overviewVisual());
  }

  overviewVisual() {
    return conceptVisual([
      { title: "开放地址", text: "冲突后在同一张表里继续探测空槽。", meta: "线性/平方/双散列/伪随机。", kind: "active" },
      { title: "拉链法", text: "每个桶后挂同义词链表，冲突元素进入链。", meta: "链长影响查找。", kind: "thread" },
      { title: "性能分析", text: "重点看装填因子、平均探测次数、冲突次数和最长链。", meta: "α 越大越慢。", kind: "bad" },
    ]);
  }

  run(values, target, method = "linear", size = CONFIG.hashDefaultSize) {
    this.steps = [];
    const tableSize = Math.max(3, Math.trunc(size) || CONFIG.hashDefaultSize);
    if (method === "overview") this.overview();
    else if (method === "performance") this.performance(values, tableSize);
    else if (method === "chaining") this.chaining(values, target, tableSize);
    else this.openAddress(values, target, method, tableSize);
    this.lastSummary = `Hash：${this.methodName(method)}，m=${tableSize}，n=${values.length}`;
    return this.steps;
  }

  overview() {
    this.steps.push(demoStep("Hash 总览", "散列查找为什么快", "散列表先用散列函数把关键字映射到表地址，理想情况下 O(1) 命中。真正考试重点是：冲突发生后怎么办。", "h(key)=key mod m；冲突就是多个 key 映射到同一地址。", this.overviewVisual()));
    this.steps.push(demoStep("Hash 总览", "开放地址法", "发生冲突时不额外挂链，而是在表内按探测序列继续找下一个候选位置。表不满时，线性探测一定能找到空槽。", "Hi=(H(key)+di) mod m。", conceptVisual([
      { title: "线性探测", text: "di=0,1,2,...,m-1。", meta: "容易产生堆积。", kind: "bad" },
      { title: "平方探测", text: "di=0,1²,-1²,2²,-2²,...。", meta: "减轻堆积。", kind: "active" },
      { title: "双散列", text: "di=i*H2(key)。", meta: "分布通常更均匀。", kind: "good" },
    ])));
    this.steps.push(demoStep("Hash 总览", "拉链法与性能", "拉链法把同义词放在同一个桶的链表里。性能分析重点看装填因子 α、成功 ASL、失败 ASL、最长链。", "α=n/m；拉链法失败查找平均约看 α 个结点。", conceptVisual([
      { title: "拉链法", text: "冲突进链表，不需要寻找新表槽。", meta: "删除也简单。", kind: "thread" },
      { title: "成功 ASL", text: "平均找到一个已有关键字要比较几次。", meta: "越小越好。", kind: "good" },
      { title: "失败 ASL", text: "找不到时平均要检查多少位置或链结点。", meta: "常和 α 有关。", kind: "path" },
    ])));
  }

  methodName(method) {
    return ({ linear: "线性探测", quadratic: "平方探测", double: "双散列", random: "伪随机探测", chaining: "拉链法", performance: "性能分析", overview: "考点总览" })[method] || "线性探测";
  }

  hash(value, size) { return ((Math.abs(value) % size) + size) % size; }

  secondHash(value, size) {
    if (size <= 3) return 1;
    return 1 + (Math.abs(value) % (size - 2));
  }

  probeOffset(method, value, probe, size) {
    if (probe === 0) return { offset: 0, label: "d0=0" };
    if (method === "quadratic") {
      const k = Math.ceil(probe / 2);
      const sign = probe % 2 === 1 ? 1 : -1;
      return { offset: sign * k * k, label: `d${probe}=${sign > 0 ? "+" : "-"}${k}²` };
    }
    if (method === "double") {
      const step = this.secondHash(value, size);
      return { offset: probe * step, label: `d${probe}=${probe}×${step}` };
    }
    if (method === "random") {
      const offset = CONFIG.hashRandomOffsets[(probe - 1) % CONFIG.hashRandomOffsets.length];
      return { offset, label: `d${probe}=R${probe}=${offset}` };
    }
    return { offset: probe, label: `d${probe}=+${probe}` };
  }

  probeIndex(method, value, probe, size) {
    const base = this.hash(value, size);
    const { offset, label } = this.probeOffset(method, value, probe, size);
    return { index: ((base + offset) % size + size) % size, base, offset, label };
  }

  metrics(table, insertedCount, totalProbes, conflicts, extra = {}) {
    return [
      { label: "m", value: table.length },
      { label: "n", value: insertedCount },
      { label: "α", value: (insertedCount / table.length).toFixed(2) },
      { label: "冲突", value: conflicts },
      { label: "平均探测", value: insertedCount ? (totalProbes / insertedCount).toFixed(2) : "0.00" },
      ...Object.entries(extra).map(([label, value]) => ({ label, value })),
    ];
  }

  openAddress(values, target, method, size) {
    const table = Array(size).fill(null);
    let totalProbes = 0;
    let conflicts = 0;
    this.steps.push(demoStep("开放地址", `${this.methodName(method)}建表`, `表长 m=${size}，散列函数 h(key)=key mod ${size}。冲突后按 ${this.methodName(method)} 的探测序列继续找空槽。`, this.openFormula(method, size), hashTableVisual(table, {}, {}, this.metrics(table, 0, 0, 0))));
    values.forEach((value) => {
      const base = this.hash(value, size);
      this.steps.push(demoStep("散列函数", `插入 ${value}：h(${value})=${base}`, `先计算初始地址 ${base}。若该槽为空就直接放入；若已占用就按探测序列继续。`, `h(${value}) = ${value} mod ${size} = ${base}。`, hashTableVisual(table, { [base]: "active" }, { [base]: "h(key)" }, this.metrics(table, table.filter((item) => item !== null).length, totalProbes, conflicts))));
      for (let probe = 0; probe < size; probe += 1) {
        const { index, label } = this.probeIndex(method, value, probe, size);
        const states = { [index]: table[index] === null ? "good" : "bad" };
        const labels = { [index]: label };
        if (table[index] === null) {
          table[index] = value;
          totalProbes += probe + 1;
          this.steps.push(demoStep("插入", `${value} 放入 table[${index}]`, probe === 0 ? "初始地址为空，没有冲突。" : `前面发生 ${probe} 次冲突，按 ${label} 找到空槽。`, this.openFormula(method, size), hashTableVisual(table, { [index]: "good" }, labels, this.metrics(table, table.filter((item) => item !== null).length, totalProbes, conflicts))));
          return;
        }
        conflicts += 1;
        this.steps.push(demoStep("冲突", `table[${index}] 已有 ${table[index]}`, `${value} 想放入 table[${index}]，但该位置已被 ${table[index]} 占用，所以继续探测。`, this.openFormula(method, size), hashTableVisual(table, states, labels, this.metrics(table, table.filter((item) => item !== null).length, totalProbes, conflicts))));
      }
      this.steps.push(demoStep("失败", `${value} 插入失败`, "探测一整轮仍找不到空槽，说明表过满或探测序列覆盖不足。", "开放地址法要求控制装填因子。", hashTableVisual(table, {}, {}, this.metrics(table, table.filter((item) => item !== null).length, totalProbes, conflicts))));
    });
    this.searchOpen(table, target, method, size, totalProbes, conflicts);
  }

  openFormula(method, size) {
    if (method === "quadratic") return "平方探测：di = 0, 1², -1², 2², -2²...；常要求 m 为 4k+3 型素数。";
    if (method === "double") return "双散列：Hi=(H(key)+i*H2(key)) mod m，H2(key) 不能为 0。";
    if (method === "random") return "伪随机探测：di 来自固定伪随机序列，减少规律性堆积。";
    return `线性探测：Hi=(H(key)+i) mod ${size}，容易产生堆积。`;
  }

  searchOpen(table, target, method, size, totalProbes, conflicts) {
    const insertedCount = table.filter((item) => item !== null).length;
    this.steps.push(demoStep("查找", `查找 ${target}`, `按同一套探测序列查找 ${target}。遇到目标则成功；遇到空槽则失败，因为插入时若存在一定会经过这里。`, this.openFormula(method, size), hashTableVisual(table, {}, {}, this.metrics(table, insertedCount, totalProbes, conflicts))));
    for (let probe = 0; probe < size; probe += 1) {
      const { index, label } = this.probeIndex(method, target, probe, size);
      const hit = table[index] === target;
      const empty = table[index] === null;
      this.steps.push(demoStep("查找", `探测 table[${index}]`, hit ? `table[${index}]=${target}，查找成功，探测 ${probe + 1} 次。` : empty ? `table[${index}] 为空，查找失败，探测 ${probe + 1} 次。` : `table[${index}]=${table[index]}，不是 ${target}，继续探测。`, `${label}；ASL 本质就是平均探测次数。`, hashTableVisual(table, { [index]: hit ? "good" : empty ? "path" : "active" }, { [index]: label }, this.metrics(table, insertedCount, totalProbes, conflicts, { "本次查找": probe + 1 }))));
      if (hit || empty) return;
    }
    this.steps.push(demoStep("查找", "查找失败", "探测完整张表仍未命中，判定失败。", "开放地址失败查找最坏可能检查 m 个槽。", hashTableVisual(table, {}, {}, this.metrics(table, insertedCount, totalProbes, conflicts, { "本次查找": size }))));
  }

  chaining(values, target, size) {
    const buckets = Array.from({ length: size }, () => []);
    let collisions = 0;
    this.steps.push(demoStep("拉链法", "按桶建同义词链", `表长 m=${size}，h(key)=key mod ${size}。冲突时不找新槽，而是把关键字挂到对应桶的链表后面。`, "拉链法：bucket[h(key)].push(key)。", hashChainVisual(buckets, -1, this.chainMetrics(buckets, values.length, collisions))));
    values.forEach((value) => {
      const index = this.hash(value, size);
      if (buckets[index].length) collisions += 1;
      this.steps.push(demoStep("定位桶", `插入 ${value}：h(${value})=${index}`, buckets[index].length ? `桶 ${index} 已有 ${buckets[index].join(" → ")}，发生冲突，直接挂链。` : `桶 ${index} 为空，作为链表第一个结点。`, `h(${value}) = ${value} mod ${size} = ${index}。`, hashChainVisual(buckets, index, this.chainMetrics(buckets, buckets.flat().length, collisions))));
      buckets[index].push(value);
      this.steps.push(demoStep("挂链", `${value} 挂到桶 ${index}`, `桶 ${index} 当前链为：${buckets[index].join(" → ")}。拉链法不会因为表槽被占而继续探测其它槽。`, "同义词链越长，查找比较次数越多。", hashChainVisual(buckets, index, this.chainMetrics(buckets, buckets.flat().length, collisions))));
    });
    this.searchChain(buckets, target, size, collisions);
  }

  chainMetrics(buckets, insertedCount, collisions) {
    const longest = Math.max(0, ...buckets.map((bucket) => bucket.length));
    const successCost = buckets.reduce((sum, bucket) => sum + bucket.reduce((inner, _, index) => inner + index + 1, 0), 0);
    return [
      { label: "m", value: buckets.length },
      { label: "n", value: insertedCount },
      { label: "α", value: (insertedCount / buckets.length).toFixed(2) },
      { label: "冲突", value: collisions },
      { label: "最长链", value: longest },
      { label: "成功ASL", value: insertedCount ? (successCost / insertedCount).toFixed(2) : "0.00" },
    ];
  }

  searchChain(buckets, target, size, collisions) {
    const index = this.hash(target, size);
    this.steps.push(demoStep("查找", `查找 ${target}：先到桶 ${index}`, `拉链法查找只需要扫描 h(${target})=${index} 这一条链，不会检查其它桶。`, "失败查找成本约等于该桶链长。", hashChainVisual(buckets, index, this.chainMetrics(buckets, buckets.flat().length, collisions))));
    const bucket = buckets[index];
    for (let i = 0; i < bucket.length; i += 1) {
      const hit = bucket[i] === target;
      this.steps.push(demoStep("查找链", `比较链上第 ${i + 1} 个结点 ${bucket[i]}`, hit ? `找到 ${target}，查找成功，比较 ${i + 1} 次。` : `${bucket[i]} 不是 ${target}，继续看下一个链结点。`, "拉链法成功 ASL 是链内位置的平均值。", hashChainVisual(buckets, index, this.chainMetrics(buckets, buckets.flat().length, collisions))));
      if (hit) return;
    }
    this.steps.push(demoStep("查找失败", `桶 ${index} 链扫描完`, `桶 ${index} 中没有 ${target}，查找失败。`, `失败比较次数 = 链长 ${bucket.length}。`, hashChainVisual(buckets, index, this.chainMetrics(buckets, buckets.flat().length, collisions))));
  }

  performance(values, size) {
    const rows = ["linear", "quadratic", "double", "random"].map((method) => this.openStats(values, method, size));
    rows.push(this.chainStats(values, size));
    this.steps.push(demoStep("性能分析", "同一组关键字对比冲突处理", `关键字：${values.join(", ")}，表长 m=${size}。装填因子相同，但冲突处理不同，平均探测次数和堆积程度会不同。`, "α = n / m；ASL 越小表示平均查找越快。", hashComparisonVisual(rows)));
    this.steps.push(demoStep("性能结论", "怎么选冲突处理方法", "线性探测实现最简单但容易堆积；平方探测减轻堆积但可能探测不全；双散列通常更均匀；拉链法适合装填因子较大或需要频繁删除的场景。", "没有万能方法，考试先写清冲突处理规则，再算探测序列和 ASL。", conceptVisual([
      { title: "线性探测", text: "相邻元素容易聚成一团。", meta: "堆积明显。", kind: "bad" },
      { title: "双散列", text: "第二散列函数决定步长。", meta: "避免固定步长。", kind: "good" },
      { title: "拉链法", text: "冲突转化为链表查找。", meta: "看最长链。", kind: "thread" },
    ])));
  }

  openStats(values, method, size) {
    const table = Array(size).fill(null);
    let probes = 0;
    let conflicts = 0;
    let inserted = 0;
    values.forEach((value) => {
      for (let probe = 0; probe < size; probe += 1) {
        const { index } = this.probeIndex(method, value, probe, size);
        if (table[index] === null) {
          table[index] = value;
          probes += probe + 1;
          inserted += 1;
          return;
        }
        conflicts += 1;
      }
    });
    return { name: this.methodName(method), alpha: (inserted / size).toFixed(2), avg: inserted ? (probes / inserted).toFixed(2) : "0.00", conflict: `${conflicts} 次冲突`, note: method === "linear" ? "可能堆积" : method === "quadratic" ? "减轻堆积" : method === "double" ? "步长随 key 变" : "依赖伪随机序列" };
  }

  chainStats(values, size) {
    const buckets = Array.from({ length: size }, () => []);
    let conflicts = 0;
    values.forEach((value) => {
      const index = this.hash(value, size);
      if (buckets[index].length) conflicts += 1;
      buckets[index].push(value);
    });
    const metrics = this.chainMetrics(buckets, values.length, conflicts);
    const successAsl = metrics.find((item) => item.label === "成功ASL").value;
    const longest = metrics.find((item) => item.label === "最长链").value;
    return { name: "拉链法", alpha: (values.length / size).toFixed(2), avg: successAsl, conflict: `最长链 ${longest}`, note: "删除简单，链长决定效率" };
  }
}

globalThis.HashLab = HashLab;

class SortLab {
  constructor() { this.steps = []; this.lastSummary = "排序：等待输入"; }
  summary() { return this.lastSummary; }
  intro() { return demoStep("排序", "输入序列并选择算法", "排序模块按教材分类覆盖插入类、交换类、选择类、归并类、分配类。每一步都标出本趟不变量和考点。", "看排序时要追问：前提、趟数、不变量、稳定性、最好/最坏复杂度。", this.overviewVisual()); }
  run(values, method, options = {}) {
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
      external: () => this.external(values, options.externalMode),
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
    this.steps.push(demoStep("插入排序", "初始序列", "直接插入排序维护左侧有序区，每次把一个新元素插入到正确位置。", "不变量：a[0..i-1] 已有序。", insertionVisual(arr)));
    for (let i = 1; i < arr.length; i += 1) {
      const key = arr[i];
      let j = i - 1;
      this.steps.push(demoStep("插入排序", `取出 a[${i}] = ${key}`, "把当前位置看作待插入元素，向左寻找插入点。", "若 a[j] > key，则 a[j] 后移。", insertionVisual(arr, { sortedEnd: i - 1, key, keyIndex: i })));
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        this.steps.push(demoStep("插入排序", `${arr[j + 1]} 后移`, "左侧元素比 key 大，需要向右移动一个位置，为 key 腾出空间。", "稳定排序：只移动大于 key 的元素。", insertionVisual(arr, { sortedEnd: i - 1, key, insertIndex: j, shiftIndex: j + 1 })));
        j -= 1;
      }
      arr[j + 1] = key;
      this.steps.push(demoStep("插入排序", `插入到位置 ${j + 1}`, "本趟结束后，左侧有序区扩大 1 个元素。", "a[0..i] 已有序。", insertionVisual(arr, { sortedEnd: i, key, insertIndex: j + 1 })));
    }
  }

  binaryInsertion(values) {
    const arr = [...values];
    this.steps.push(demoStep("折半插入", "初始序列", "折半插入排序仍然是插入排序，只是用二分查找确定插入位置，移动次数并不会减少。", "比较次数约 O(nlogn)，移动次数仍 O(n^2)，稳定。", binaryInsertionVisual(arr)));
    for (let i = 1; i < arr.length; i += 1) {
      const key = arr[i];
      let low = 0;
      let high = i - 1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        this.steps.push(demoStep("折半插入", `在有序区查找 ${key} 的位置`, key < arr[mid] ? `${key} 小于 a[${mid}]=${arr[mid]}，插入点在左半。` : `${key} 不小于 a[${mid}]=${arr[mid]}，插入点在右半。`, "折半只优化比较次数，不优化元素后移次数。", binaryInsertionVisual(arr, { sortedEnd: i - 1, key, keyIndex: i, low, high, mid })));
        if (key < arr[mid]) high = mid - 1; else low = mid + 1;
      }
      for (let j = i - 1; j >= low; j -= 1) arr[j + 1] = arr[j];
      arr[low] = key;
      this.steps.push(demoStep("折半插入", `插入到位置 ${low}`, "从插入点到 i-1 的元素整体后移，左侧有序区扩大。", "稳定性来自：相等元素插到已有相等元素之后。", binaryInsertionVisual(arr, { sortedEnd: i, key, insertAt: low })));
    }
  }

  shell(values) {
    const arr = [...values];
    this.steps.push(demoStep("希尔排序", "初始序列", "希尔排序按增量分组做插入排序，让元素先大步移动，最后 gap=1 时基本有序。", "不稳定；复杂度与增量序列有关。", shellVisual(arr)));
    for (let gap = Math.floor(arr.length / 2); gap >= 1; gap = Math.floor(gap / 2)) {
      this.steps.push(demoStep("希尔排序", `本轮增量 gap=${gap}`, `把相距 ${gap} 的元素分为一组，在每组内做插入排序。`, "gap 逐步缩小，最后一轮 gap=1。", shellVisual(arr, { gap })));
      for (let i = gap; i < arr.length; i += 1) {
        const temp = arr[i];
        let j = i;
        while (j >= gap && arr[j - gap] > temp) {
          arr[j] = arr[j - gap];
          this.steps.push(demoStep("希尔排序", `${arr[j]} 按 gap 后移`, `a[${j - gap}] 大于待插入值 ${temp}，沿同一组后移。`, "希尔排序允许跨距离移动，所以通常不稳定。", shellVisual(arr, { gap, activeIndex: j, sourceIndex: j - gap })));
          j -= gap;
        }
        arr[j] = temp;
      }
    }
    this.steps.push(demoStep("希尔排序", "gap=1 后整体有序", "最后一轮就是直接插入排序，但此时序列已经基本有序。", "希尔排序适合中等规模内部排序。", shellVisual(arr, { gap: 1, done: true })));
  }

  bubble(values) {
    const arr = [...values];
    this.steps.push(demoStep("冒泡排序", "初始序列", "冒泡排序每一趟把当前无序区最大值交换到末尾。若一趟没有交换，可提前结束。", "稳定；最好 O(n)，最坏 O(n^2)。", bubbleVisual(arr)));
    for (let end = arr.length - 1; end > 0; end -= 1) {
      let swapped = false;
      let swapCount = 0;
      for (let i = 0; i < end; i += 1) {
        const needSwap = arr[i] > arr[i + 1];
        this.steps.push(demoStep("冒泡排序", `比较 a[${i}] 和 a[${i + 1}]`, needSwap ? `${arr[i]} > ${arr[i + 1]}，需要交换。` : `${arr[i]} <= ${arr[i + 1]}，保持相对顺序。`, "只交换相邻逆序对，因此冒泡排序稳定。", bubbleVisual(arr, { end, left: i, right: i + 1, swapCount })));
        if (needSwap) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          swapped = true;
          swapCount += 1;
          this.steps.push(demoStep("冒泡排序", "交换相邻逆序对", "较大的元素继续向右冒泡。", "一趟结束后，无序区最大值到达末尾。", bubbleVisual(arr, { end, left: i, right: i + 1, swapCount })));
        }
      }
      this.steps.push(demoStep("冒泡排序", `第 ${arr.length - end} 趟结束`, `位置 ${end} 已经确定为当前最大值。`, "有序区从右端向左扩展。", bubbleVisual(arr, { end: end - 1, swapCount })));
      if (!swapped) {
        this.steps.push(demoStep("冒泡排序", "提前结束", "本趟没有发生交换，说明序列已经有序。", "冒泡排序的最好情况是 O(n)。", bubbleVisual(arr, { end: -1, swapCount, done: true })));
        break;
      }
    }
  }

  quick(values) {
    const arr = [...values];
    const fixed = {};
    this.steps.push(demoStep("快速排序", "初始序列", "快速排序的核心不是简单交换，而是围绕 pivot 做一趟分区：小的放左边，大的放右边。", "分区后 pivot 的最终位置确定，递归处理左右区间。", quickVisual(arr, 0, arr.length - 1, arr.length - 1, -1, -1, fixed)));
    const partition = (low, high) => {
      const pivot = arr[high];
      let i = low - 1;
      this.steps.push(demoStep("快速排序", `选择 pivot=${pivot}`, `对子区间 [${low}, ${high}] 分区。pivot 先放在最右侧，j 从 low 扫到 high-1。`, "维护：a[low..i] <= pivot，a[i+1..j-1] > pivot。", quickVisual(arr, low, high, high, i, low, fixed)));
      for (let j = low; j < high; j += 1) {
        this.steps.push(demoStep("快速排序", `比较 a[${j}] 与 pivot`, `${arr[j]} ${arr[j] <= pivot ? "<=" : ">"} pivot ${pivot}。`, "j 是扫描指针，i 是小元素区的右边界。", quickVisual(arr, low, high, high, i, j, fixed)));
        if (arr[j] <= pivot) {
          i += 1;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          this.steps.push(demoStep("快速排序", `${arr[i]} 进入左区`, i === j ? "当前元素已经在小元素区边界，不需要跨位置交换。" : `交换 a[${i}] 与 a[${j}]，把不大于 pivot 的元素放进左区。`, "a[low..i] 都不大于 pivot。", quickVisual(arr, low, high, high, i, j, fixed)));
        } else {
          this.steps.push(demoStep("快速排序", `${arr[j]} 留在右区`, "当前元素大于 pivot，不交换，继续让它留在大元素区。", "a[i+1..j] 暂时都大于 pivot。", quickVisual(arr, low, high, high, i, j, fixed)));
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      fixed[i + 1] = true;
      this.steps.push(demoStep("快速排序", `pivot 放到 ${i + 1}`, "把 pivot 与 a[i+1] 交换。此时 pivot 左边都不大于它，右边都不小于它，所以这个位置最终确定。", "分区完成：pivotIndex = i + 1。", quickVisual(arr, low, high, i + 1, i, high, fixed)));
      return i + 1;
    };
    const quickSort = (low, high) => {
      if (low > high) return;
      if (low === high) {
        fixed[low] = true;
        this.steps.push(demoStep("快速排序", `单元素区间 [${low}, ${high}]`, "区间只有一个元素，不需要分区，位置直接确定。", "递归边界：low >= high。", quickVisual(arr, low, high, low, low, low, fixed)));
        return;
      }
      const pivotIndex = partition(low, high);
      quickSort(low, pivotIndex - 1);
      quickSort(pivotIndex + 1, high);
    };
    quickSort(0, arr.length - 1);
  }

  selection(values) {
    const arr = [...values];
    this.steps.push(demoStep("简单选择", "初始序列", "简单选择排序每一趟从无序区选出最小值，放到无序区开头。", "比较次数固定约 n(n-1)/2；通常不稳定。", selectionVisual(arr)));
    for (let i = 0; i < arr.length - 1; i += 1) {
      let min = i;
      for (let j = i + 1; j < arr.length; j += 1) {
        if (arr[j] < arr[min]) min = j;
        this.steps.push(demoStep("简单选择", `扫描无序区：当前最小 ${arr[min]}`, `比较 a[${j}]=${arr[j]} 与当前最小值。`, "每趟只交换一次，但比较次数不随初态变化。", selectionVisual(arr, { sortedEnd: i - 1, scan: j, min, target: i })));
      }
      if (min !== i) [arr[i], arr[min]] = [arr[min], arr[i]];
      this.steps.push(demoStep("简单选择", `把最小值放到位置 ${i}`, "本趟确定一个最终位置。由于可能跨越相等元素交换，简单选择排序通常不稳定。", "有序区从左端向右扩展。", selectionVisual(arr, { sortedEnd: i, target: i })));
    }
    this.steps.push(demoStep("简单选择", "排序完成", "所有位置都已经依次确定。", "简单选择排序的比较次数不受初始次序影响。", selectionVisual(arr, { done: true })));
  }

  heap(values) {
    const arr = [...values];
    const heapify = (n, i) => {
      let largest = i;
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      const compareStates = { [i]: "active" };
      if (left < n) compareStates[left] = "path";
      if (right < n) compareStates[right] = "path";
      this.steps.push(demoStep("堆排序", `比较父节点 a[${i}] 和孩子`, "堆排序把数组看成完全二叉树：左孩子 2i+1，右孩子 2i+2。大根堆要求父节点不小于左右孩子。", "大根堆性质：a[i] >= a[2i+1] 且 a[i] >= a[2i+2]。", heapVisual(arr, n, compareStates)));
      if (left < n && arr[left] > arr[largest]) largest = left;
      if (right < n && arr[right] > arr[largest]) largest = right;
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        this.steps.push(demoStep("堆排序", `交换 a[${i}] 与 a[${largest}]`, "较大的孩子上浮到子树根，被换下去的元素还可能破坏下面的堆，所以要继续向下调整。", "heapify 可能沿一条路径继续。", heapVisual(arr, n, { [i]: "rotate", [largest]: "rotate" })));
        heapify(n, largest);
      } else {
        this.steps.push(demoStep("堆排序", `以 a[${i}] 为根已经满足堆`, "父节点已经不小于左右孩子，这棵子树不用交换。", "局部满足大根堆后，继续处理前面的非叶子节点。", heapVisual(arr, n, { [i]: "good" })));
      }
    };
    this.steps.push(demoStep("堆排序", "数组映射成完全二叉树", "堆排序不是只看数组柱子，而是把数组按层序看成完全二叉树。先从最后一个非叶子节点开始向前建大根堆。", "最后一个非叶子：floor(n/2)-1；孩子下标：2i+1、2i+2。", heapVisual(arr, arr.length)));
    for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i -= 1) heapify(arr.length, i);
    this.steps.push(demoStep("堆排序", "大根堆建立完成", "现在堆顶 a[0] 是当前无序区最大值。接下来每趟把堆顶交换到无序区末尾，再重新调整剩余堆。", "选择排序思想：每趟确定一个最大值。", heapVisual(arr, arr.length, { 0: "good" })));
    for (let end = arr.length - 1; end > 0; end -= 1) {
      [arr[0], arr[end]] = [arr[end], arr[0]];
      this.steps.push(demoStep("堆排序", `最大值放到末尾 ${end}`, "堆顶最大值与当前无序区末尾交换，末尾元素进入最终有序区，不再参与后续 heapify。", "有序区从数组右端向左扩展。", heapVisual(arr, end, { [end]: "good", 0: "rotate" })));
      heapify(end, 0);
    }
    this.steps.push(demoStep("堆排序", "排序完成", "所有元素都已经从大根堆中依次取出，数组升序排列。", "堆排序时间 O(nlogn)，空间 O(1)，通常不稳定。", heapVisual(arr, 0, Object.fromEntries(arr.map((_, index) => [index, "good"])))));
  }

  merge(values) {
    const arr = [...values];
    this.steps.push(demoStep("归并排序", "初始序列", "二路归并排序先递归分解，再把两个有序子表合并。核心考点是稳定性和 O(n) 辅助空间。", "时间 O(nlogn)，空间 O(n)，稳定。", mergeVisual(arr)));
    const mergeRange = (left, mid, right, depth) => {
      const leftPart = arr.slice(left, mid + 1);
      const rightPart = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;
      const output = [];
      this.steps.push(demoStep("归并排序", `合并 [${left},${mid}] 与 [${mid + 1},${right}]`, "两个子区间已经各自有序，依次取较小值写回原数组。", "相等时先取左表元素，因此归并排序稳定。", mergeVisual(arr, { left, mid, right, leftPart, rightPart, depth, phase: "merge" })));
      while (i < leftPart.length && j < rightPart.length) {
        const takeLeft = leftPart[i] <= rightPart[j];
        const value = takeLeft ? leftPart[i++] : rightPart[j++];
        arr[k] = value;
        output.push(value);
        this.steps.push(demoStep("归并排序", `写入 a[${k}] = ${value}`, takeLeft ? "左表表头更小或相等，先取左表。相等时保持原相对次序。" : "右表表头更小，取右表并移动右指针。", "双指针每次只前进一个，归并一段的代价是 O(right-left+1)。", mergeVisual(arr, { left, mid, right, leftPart, rightPart, leftPointer: i, rightPointer: j, output, writeIndex: k, depth, phase: "merge" })));
        k += 1;
      }
      while (i < leftPart.length || j < rightPart.length) {
        const value = i < leftPart.length ? leftPart[i++] : rightPart[j++];
        arr[k] = value;
        output.push(value);
        this.steps.push(demoStep("归并排序", `复制剩余元素 ${value}`, "一侧子表已经用完，另一侧剩余元素可按原顺序直接写回。", "剩余部分本来有序，不再需要两两比较。", mergeVisual(arr, { left, mid, right, leftPart, rightPart, leftPointer: i, rightPointer: j, output, writeIndex: k, depth, phase: "merge" })));
        k += 1;
      }
      this.steps.push(demoStep("归并排序", `区间 [${left},${right}] 已有序`, "本次合并结束，形成更长的有序区间。", "归并排序每层总合并代价 O(n)。", mergeVisual(arr, { left, mid, right, leftPart, rightPart, leftPointer: i, rightPointer: j, output, depth, phase: "done" })));
    };
    const sort = (left, right, depth = 0) => {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      this.steps.push(demoStep("归并排序", `分解区间 [${left},${right}]`, `把当前区间从 mid=${mid} 处分成 [${left},${mid}] 和 [${mid + 1},${right}]。`, "递归一直分到单元素；单元素天然有序。", mergeVisual(arr, { left, mid, right, depth, phase: "split" })));
      sort(left, mid, depth + 1);
      sort(mid + 1, right, depth + 1);
      mergeRange(left, mid, right, depth);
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
    this.steps.push(demoStep("基数排序", "初始序列和 10 个桶", "最低位优先 LSD 基数排序不是比较大小，而是按个位、十位、百位依次分配到 0..9 号桶，再按桶序收集。", "桶号 = floor(key / exp) mod 10；每趟分配和收集都必须稳定。", radixVisual(arr, Array.from({ length: 10 }, () => []), 1)));
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      const buckets = Array.from({ length: 10 }, () => []);
      this.steps.push(demoStep("基数排序", `准备按${radixDigitLabel(exp)}分配`, `这一轮只看每个数的${radixDigitLabel(exp)}，其它位暂时不比较。`, "低位优先 LSD：先排低位，再排高位。", radixVisual(arr, buckets, exp)));
      arr.forEach((value, index) => {
        const digit = Math.floor(value / exp) % 10;
        buckets[digit].push(value);
        this.steps.push(demoStep("基数排序", `${value} 放入桶 ${digit}`, `${value} 的${radixDigitLabel(exp)}是 ${digit}，所以进入 ${digit} 号桶。桶内追加到末尾，保证稳定性。`, "稳定性关键：同一桶内保持原数组的先后顺序。", radixVisual(arr, buckets, exp, digit, "distribute", index)));
      });
      let cursor = 0;
      const collected = [];
      buckets.forEach((bucket) => {
        bucket.forEach((value) => {
          arr[cursor++] = value;
          collected.push(value);
        });
        if (bucket.length) {
          this.steps.push(demoStep("基数排序", `收集桶 ${buckets.indexOf(bucket)}`, "从 0 号桶到 9 号桶依次收集，当前桶内仍按进入顺序取出。", "收集顺序固定为 0 -> 1 -> ... -> 9。", radixVisual(arr, buckets, exp, buckets.indexOf(bucket), "collect", -1, collected)));
        }
      });
      this.steps.push(demoStep("基数排序", `${radixDigitLabel(exp)}处理完成`, `按${radixDigitLabel(exp)}分配和收集后，数组对当前位已经有序。继续处理更高一位。`, "LSD 必须保证每趟分配/收集稳定。", radixVisual(arr, buckets, exp, -1, "collect", -1, collected)));
    }
  }

  external(values, mode = EXTERNAL_MODES.replacement) {
    const selectedMode = Object.values(EXTERNAL_MODES).includes(mode) ? mode : EXTERNAL_MODES.replacement;
    const replacement = externalReplacementSelection(values);
    const plan = externalBuildOptimalMergePlan(replacement.runs);

    if (selectedMode === EXTERNAL_MODES.replacement) {
      replacement.events.forEach((event) => {
        this.steps.push(demoStep(
          "外部排序 · 置换选择",
          event.title,
          event.text,
          event.formula,
          replacementSelectionVisual(event),
        ));
      });
      return;
    }

    if (selectedMode === EXTERNAL_MODES.optimal) {
      plan.events.forEach((event) => {
        this.steps.push(demoStep(
          "外部排序 · 最佳归并树",
          event.title,
          event.text,
          event.formula,
          optimalMergeVisual(plan, event),
        ));
      });
      return;
    }

    this.externalLoserTree(replacement, plan);
  }

  externalLoserTree(replacement, plan) {
    const planSummary = plan.events[plan.events.length - 1];
    this.steps.push(demoStep(
      "外部排序 · 败者树",
      "败者树执行：读取最佳计划",
      `置换选择先生成 ${replacement.runs.length} 个初始段；最佳归并树再给出 ${plan.merges.length} 个归并任务。败者树只负责执行每个任务中的段头选择。`,
      `最佳计划 WPL=${plan.wpl}，归并 I/O=2×WPL=${plan.mergeIo}`,
      optimalMergeVisual(plan, planSummary),
    ));

    // 计划按父段生成顺序执行，后续任务可以直接读取前一任务写回的归并段。
    const runMap = new Map(replacement.runs.map((run) => [run.id, externalCloneRun(run)]));
    if (!plan.merges.length) {
      const onlyRun = runMap.get(plan.rootId);
      this.steps.push(demoStep(
        "外部排序 · 败者树",
        "外部排序完成",
        `置换选择已经生成唯一有序段 ${onlyRun.label}，无需执行多路归并。`,
        "r=1 → WPL=0 → 不建立败者树",
        externalVisual({
          segments: [onlyRun],
          output: onlyRun.values,
          winnerSegment: 0,
          stage: "最终有序文件",
          stageMeta: `${onlyRun.weight} 条记录 · 无归并 I/O`,
        }),
      ));
      return;
    }

    plan.merges.forEach((task) => {
      const group = task.childrenIds.map((id) => runMap.get(id)).filter(Boolean);
      const virtualCount = EXTERNAL_MERGE_WAY - group.length;
      const pointers = Array(group.length).fill(0);
      const outputRecords = [];
      const segmentState = () => group.map((run, index) => ({ ...run, pointer: pointers[index] }));
      let heads = externalCreateHeads(group, pointers);
      const taskLabel = `任务 ${task.index}/${plan.merges.length}`;
      const childLabels = task.childrenIds.map((id) => {
        const node = plan.nodes.find((item) => item.id === id);
        return `${node.label}(${node.weight})`;
      }).join("、");

      this.steps.push(demoStep(
        "外部排序 · 败者树",
        `败者树执行：${taskLabel} 装入段头`,
        `最佳计划要求先合并 ${childLabels}，输出 ${task.outputId}(${task.weight})。真实归并段各装入一个段头，${virtualCount} 个虚段或空路补 +∞。`,
        "叶子存当前段头；内部结点存败者；LS[0] 存全局胜者",
        externalVisual({
          segments: segmentState(),
          buffers: externalBuffersFromHeads(heads),
          output: [],
          stage: `${taskLabel} · ${task.outputId}`,
          stageMeta: `实际 ${group.length} 路 · 空路 ${virtualCount} · 目标长度 ${task.weight}`,
          loserTree: {
            heads,
            losers: Array(EXTERNAL_MERGE_WAY).fill(null),
            winner: null,
            phase: "load",
            note: "最佳归并树决定本组成员；败者树从这里开始决定每次输出谁。",
          },
        }),
      ));

      const built = externalBuildLoserTree(heads);
      built.snapshots.forEach((snapshot, buildIndex) => {
        const match = snapshot.trace[0];
        const winner = heads[match.winner];
        const loser = heads[match.loser];
        this.steps.push(demoStep(
          "外部排序 · 败者树",
          `败者树执行：${taskLabel} 建树比较 ${buildIndex + 1}`,
          `${externalMatchReason(match, heads)}；${externalHeadSummary(loser)} 留在 LS[${match.node}]。`,
          `固定 4 路建树比较 k−1=3 次；本次为 ${buildIndex + 1}/3`,
          externalVisual({
            segments: segmentState(),
            buffers: externalBuffersFromHeads(heads),
            output: outputRecords.map((record) => record.value),
            stage: `${taskLabel} · 建立败者树`,
            stageMeta: `建树比较 ${buildIndex + 1} / ${EXTERNAL_MERGE_WAY - 1}`,
            loserTree: {
              heads,
              ...snapshot,
              activeStream: null,
              pathNodes: [],
              phase: "build",
              note: `胜者 ${externalHeadLabel(winner)} 继续向根，败者 ${externalHeadLabel(loser)} 留在当前结点。`,
            },
          }),
        ));
      });

      let tree = { losers: [...built.losers], winner: built.winner };
      while (!heads[tree.winner].exhausted) {
        const winnerSlot = tree.winner;
        const winnerHead = heads[winnerSlot];
        const winnerRecord = externalCloneRecord(winnerHead.record);
        outputRecords.push(winnerRecord);
        const outputValues = outputRecords.map((record) => record.value);
        this.steps.push(demoStep(
          "外部排序 · 败者树",
          `败者树执行：${taskLabel} 胜者输出 ${winnerRecord.value}`,
          `读取 LS[0] 得到 ${winnerHead.label} 的 ${winnerRecord.value}，写入 ${task.outputId}。相等关键字按原文件位置 F${winnerRecord.sourceIndex + 1} 保持稳定。`,
          "读取 LS[0] 的代价为 O(1)",
          externalVisual({
            segments: segmentState(),
            buffers: externalBuffersFromHeads(heads, winnerSlot, "winner"),
            output: outputValues,
            winnerSegment: winnerSlot,
            highlightOutput: outputValues.length - 1,
            stage: `${taskLabel} · 读取 LS[0]`,
            stageMeta: `${winnerHead.label} 胜出 · 输出 ${winnerRecord.value}`,
            loserTree: {
              heads,
              losers: tree.losers,
              winner: tree.winner,
              activeStream: winnerSlot,
              pathNodes: externalWinnerPath(winnerSlot),
              trace: [],
              phase: "output",
              note: "先输出胜者，再从同一归并段补入新段头。",
            },
          }),
        ));

        pointers[winnerSlot] += 1;
        heads = externalCreateHeads(group, pointers);
        const adjusted = externalAdjustLoserTree(tree, heads, winnerSlot);
        tree = { losers: adjusted.losers, winner: adjusted.winner };
        const replacementHead = heads[winnerSlot];
        this.steps.push(demoStep(
          "外部排序 · 败者树",
          `败者树执行：${taskLabel} 沿路径重赛`,
          `${winnerHead.label} 指针后移，补入 ${externalHeadText(replacementHead)}；只沿该叶子到根重新比较 ${adjusted.trace.length} 次。`,
          "4 路败者树每次调整只需 log₂4=2 次比较",
          externalVisual({
            segments: segmentState(),
            buffers: externalBuffersFromHeads(heads, winnerSlot),
            output: outputRecords.map((record) => record.value),
            activeSegment: winnerSlot,
            stage: `${taskLabel} · 补入并重赛`,
            stageMeta: `${winnerHead.label} 新段头 = ${externalHeadText(replacementHead)}`,
            loserTree: {
              heads,
              losers: adjusted.losers,
              winner: adjusted.winner,
              activeStream: winnerSlot,
              pathNodes: adjusted.pathNodes,
              trace: adjusted.trace,
              phase: "adjust",
              note: "蓝色路径是本次重赛范围，另一侧子树无需重复比较。",
            },
          }),
        ));
      }

      const mergedRun = externalMakeRun(task.outputId, outputRecords);
      runMap.set(task.outputId, mergedRun);
      this.steps.push(demoStep(
        "外部排序 · 败者树",
        `败者树执行：${taskLabel} 形成 ${task.outputId}`,
        `本任务输出 ${mergedRun.weight} 条记录并写回磁盘：${mergedRun.values.join(", ")}。`,
        `本次父段权值 ${task.weight}；累计 WPL = ${task.cumulativeWpl}`,
        externalVisual({
          segments: [mergedRun],
          output: mergedRun.values,
          winnerSegment: 0,
          stage: `${taskLabel} · ${task.outputId} 写回磁盘`,
          stageMeta: `长度 ${mergedRun.weight} · 累计 WPL ${task.cumulativeWpl}`,
        }),
      ));
    });

    const finalRun = runMap.get(plan.rootId);
    this.steps.push(demoStep(
      "外部排序 · 败者树",
      "外部排序完成",
      `最终只剩一个全局有序文件：${finalRun.values.join(", ")}。最佳归并树减少磁盘读写，败者树减少每次段头选择的比较次数。`,
      `r=${replacement.runs.length}，虚段=${plan.dummyCount}，WPL=${plan.wpl}，归并 I/O=${plan.mergeIo}`,
      externalVisual({
        segments: [finalRun],
        output: finalRun.values,
        winnerSegment: 0,
        stage: "最终有序文件",
        stageMeta: `${finalRun.weight} 条记录 · 最佳计划节省 ${plan.savedIo} 次记录传输`,
      }),
    ));
  }
}

let traversalNodeId = 1;

class TraversalNode {
  constructor(value) {
    this.id = `tr-${traversalNodeId++}`;
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

function buildTraversalTree(tokens) {
  if (!tokens.length || /^(#|null|nil)$/i.test(tokens[0])) throw new Error("根节点不能为空。 ");
  const values = tokens.filter((token) => !/^(#|null|nil)$/i.test(token));
  if (new Set(values).size !== values.length) throw new Error("为便于观察访问状态，节点标签请不要重复。 ");
  const nodes = tokens.map((token) => /^(#|null|nil)$/i.test(token) ? null : new TraversalNode(token));
  nodes.forEach((node, index) => {
    if (!node) return;
    node.left = nodes[index * 2 + 1] || null;
    node.right = nodes[index * 2 + 2] || null;
  });
  return nodes[0];
}

function traversalVisual(root, { active = null, frontier = [], visited = [], structure = "栈", caption = "" } = {}) {
  const frontierValues = frontier.map((item) => item?.node?.value ?? item?.value ?? item).filter((value) => value !== undefined);
  const tree = drawBinaryTree(root, {
    activeValues: active ? [active.value ?? active] : [],
    pathValues: frontierValues,
    goodValues: visited,
    caption,
  });
  const frontierHtml = frontierValues.length
    ? frontierValues.map((value, index) => `<span><small>${index === frontierValues.length - 1 && structure === "栈" ? "TOP" : index === 0 && structure === "队列" ? "HEAD" : ""}</small>${escapeHtml(value)}</span>`).join("")
    : `<em>空</em>`;
  const outputHtml = visited.length ? visited.map((value, index) => `<span><small>${index + 1}</small>${escapeHtml(value)}</span>`).join("") : `<em>尚未访问节点</em>`;
  return `<div class="ds-tree-workbench">
    <div class="tree-figure">${tree}</div>
    <div class="traversal-registers">
      <section><header>${escapeHtml(structure)}</header><div class="frontier-register">${frontierHtml}</div></section>
      <section><header>访问序列</header><div class="visit-register">${outputHtml}</div></section>
    </div>
  </div>`;
}

class TraversalLab {
  constructor() {
    this.steps = [];
    this.lastSummary = "二叉树遍历：等待输入";
  }

  summary() { return this.lastSummary; }

  run(tokens, method) {
    const root = buildTraversalTree(tokens);
    this.steps = [];
    const runners = {
      preorder: () => this.preorder(root),
      inorder: () => this.inorder(root),
      postorder: () => this.postorder(root),
      level: () => this.levelOrder(root),
    };
    (runners[method] || runners.preorder)();
    this.lastSummary = `${this.methodLabel(method)}：${tokens.filter((token) => !/^(#|null|nil)$/i.test(token)).length} 个节点`;
    return this.steps;
  }

  methodLabel(method) {
    return { preorder: "前序遍历", inorder: "中序遍历", postorder: "后序遍历", level: "层序遍历" }[method] || "二叉树遍历";
  }

  add(tag, title, text, formula, root, state) {
    this.steps.push(demoStep(tag, title, text, formula, traversalVisual(root, state)));
  }

  preorder(root) {
    const stack = [root];
    const visited = [];
    this.add("准备", "根节点入栈", "前序顺序是根、左、右。为了让左子树先处理，栈中要先压右孩子、再压左孩子。", "不变量：栈顶是下一次要访问的子树根。", root, { frontier: stack, visited, structure: "栈", caption: "Preorder = Root → Left → Right" });
    while (stack.length) {
      const node = stack.pop();
      visited.push(node.value);
      this.add("访问", `访问 ${node.value}`, `弹出栈顶 ${node.value} 并立即输出。`, "前序在第一次遇到节点时访问。", root, { active: node, frontier: stack, visited, structure: "栈" });
      if (node.right) stack.push(node.right);
      if (node.left) stack.push(node.left);
      this.add("展开", `展开 ${node.value} 的孩子`, `按“右后左先”的栈规则加入孩子，下一步优先进入${node.left ? `左子树 ${node.left.value}` : node.right ? `右子树 ${node.right.value}` : "其它待处理子树"}。`, "LIFO：后入栈的左孩子先弹出。", root, { active: node, frontier: stack, visited, structure: "栈" });
    }
    this.add("完成", "前序遍历完成", `访问序列：${visited.join(" → ")}。`, "每个节点恰好入栈、出栈一次，时间 O(n)。", root, { visited, structure: "栈" });
  }

  inorder(root) {
    const stack = [];
    const visited = [];
    let current = root;
    this.add("准备", "从根节点寻找最左路径", "中序顺序是左、根、右。当前节点及其祖先先入栈，直到左边走不动。", "不变量：栈保存尚未访问、但左子树正在处理的祖先。", root, { active: current, frontier: stack, visited, structure: "栈", caption: "Inorder = Left → Root → Right" });
    while (current || stack.length) {
      while (current) {
        stack.push(current);
        this.add("入栈", `${current.value} 入栈并继续向左`, "当前节点不能立刻访问，要先完成它的左子树。", "沿左链入栈，直到 current = null。", root, { active: current, frontier: stack, visited, structure: "栈" });
        current = current.left;
      }
      const node = stack.pop();
      visited.push(node.value);
      this.add("访问", `弹栈并访问 ${node.value}`, "左子树已经处理完，当前节点现在可以输出。", "中序访问发生在左子树返回之后。", root, { active: node, frontier: stack, visited, structure: "栈" });
      current = node.right;
      if (current) this.add("转向", `进入 ${node.value} 的右子树`, `右孩子 ${current.value} 成为新的 current，随后仍先寻找它的最左路径。`, "访问根后处理右子树。", root, { active: current, frontier: stack, visited, structure: "栈" });
    }
    this.add("完成", "中序遍历完成", `访问序列：${visited.join(" → ")}。`, "二叉搜索树的中序序列按关键字递增。", root, { visited, structure: "栈" });
  }

  postorder(root) {
    const stack = [{ node: root, expanded: false }];
    const visited = [];
    this.add("准备", "根节点以未展开状态入栈", "后序顺序是左、右、根。一个节点第一次出栈时只展开，第二次出栈时才访问。", "栈帧的 expanded 标志区分“进入”和“返回”。", root, { frontier: stack, visited, structure: "栈", caption: "Postorder = Left → Right → Root" });
    while (stack.length) {
      const frame = stack.pop();
      const node = frame.node;
      if (frame.expanded) {
        visited.push(node.value);
        this.add("访问", `左右子树完成，访问 ${node.value}`, "带已展开标志的栈帧再次出现，说明两个孩子都已经处理完。", "后序在离开节点时访问。", root, { active: node, frontier: stack, visited, structure: "栈" });
        continue;
      }
      stack.push({ node, expanded: true });
      if (node.right) stack.push({ node: node.right, expanded: false });
      if (node.left) stack.push({ node: node.left, expanded: false });
      this.add("展开", `展开 ${node.value}`, "先压回当前节点的已展开帧，再压右孩子和左孩子，确保左、右、根的处理次序。", "入栈顺序：Root(返回) → Right → Left。", root, { active: node, frontier: stack, visited, structure: "栈" });
    }
    this.add("完成", "后序遍历完成", `访问序列：${visited.join(" → ")}。`, "删除树或计算子树属性时常用后序遍历。", root, { visited, structure: "栈" });
  }

  levelOrder(root) {
    const queue = [root];
    const visited = [];
    this.add("准备", "根节点入队", "层序遍历按从上到下、从左到右的顺序访问，队列保存下一层尚未处理的节点。", "不变量：队首是下一次访问节点。", root, { frontier: queue, visited, structure: "队列", caption: "Level order = BFS on tree" });
    while (queue.length) {
      const node = queue.shift();
      visited.push(node.value);
      this.add("访问", `队首 ${node.value} 出队并访问`, "取出当前层最早进入队列的节点。", "FIFO 保证同层节点按从左到右访问。", root, { active: node, frontier: queue, visited, structure: "队列" });
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
      this.add("入队", `把 ${node.value} 的孩子加入队尾`, "左孩子先入队，右孩子后入队；队列中自然形成下一层的访问顺序。", "每个节点只入队一次，额外空间 O(width)。", root, { active: node, frontier: queue, visited, structure: "队列" });
    }
    this.add("完成", "层序遍历完成", `访问序列：${visited.join(" → ")}。`, "层序遍历本质是二叉树上的 BFS。", root, { visited, structure: "队列" });
  }
}

let huffmanNodeId = 1;

class HuffmanNode {
  constructor(label, weight, left = null, right = null) {
    this.id = `hf-${huffmanNodeId++}`;
    this.label = label;
    this.weight = weight;
    this.left = left;
    this.right = right;
  }
}

function huffmanTreeSvg(root, activeIds = []) {
  if (!root) return emptyVisual("等待合并", "优先队列中选出两个最小权值后生成父节点。 ");
  const active = new Set(activeIds);
  const positions = new Map();
  let leafCursor = 0;
  let maxDepth = 0;
  const layout = (node, depth) => {
    maxDepth = Math.max(maxDepth, depth);
    if (!node.left && !node.right) {
      const x = 70 + leafCursor * 100;
      leafCursor += 1;
      positions.set(node, { x, y: 58 + depth * 88 });
      return x;
    }
    const leftX = layout(node.left, depth + 1);
    const rightX = layout(node.right, depth + 1);
    const x = (leftX + rightX) / 2;
    positions.set(node, { x, y: 58 + depth * 88 });
    return x;
  };
  layout(root, 0);
  const width = Math.max(520, leafCursor * 100 + 40);
  const height = Math.max(290, (maxDepth + 1) * 88 + 54);
  const nodes = [...positions.keys()];
  const edges = nodes.flatMap((node) => [node.left, node.right].filter(Boolean).map((child) => {
    const from = positions.get(node);
    const to = positions.get(child);
    return `<line x1="${from.x}" y1="${from.y + 25}" x2="${to.x}" y2="${to.y - 25}" class="huffman-edge"></line>`;
  })).join("");
  const nodeSvg = nodes.map((node) => {
    const point = positions.get(node);
    const selected = active.has(node.id);
    const leaf = !node.left && !node.right;
    return `<g class="huffman-node ${selected ? "active" : ""} ${leaf ? "leaf" : "branch"}"><circle cx="${point.x}" cy="${point.y}" r="25"></circle><text x="${point.x}" y="${point.y - 3}">${leaf ? escapeHtml(node.label) : "Σ"}</text><text class="weight" x="${point.x}" y="${point.y + 14}">${node.weight}</text></g>`;
  }).join("");
  return svg(edges + nodeSvg, width, height);
}

function huffmanVisual(forest, { activeIds = [], currentRoot = null, codes = {}, wpl = null } = {}) {
  const queue = [...forest].sort((a, b) => a.weight - b.weight || a.id.localeCompare(b.id));
  const queueHtml = queue.map((node, index) => `<span class="huffman-queue-node ${activeIds.includes(node.id) ? "active" : ""}"><small>${index + 1}</small><b>${escapeHtml(node.label)}</b><strong>${node.weight}</strong></span>`).join("");
  const codeRows = Object.keys(codes).length
    ? Object.entries(codes).map(([label, code]) => `<span><b>${escapeHtml(label)}</b><code>${escapeHtml(code)}</code></span>`).join("")
    : `<em>建树完成后，从根向左记 0、向右记 1。</em>`;
  return `<div class="huffman-workbench">
    <section class="huffman-queue"><header><strong>最小优先队列</strong><span>每轮取前两个</span></header><div>${queueHtml}</div></section>
    <section class="huffman-tree-stage">${huffmanTreeSvg(currentRoot, activeIds)}</section>
    <section class="huffman-code-table"><header><strong>编码结果</strong><span>${wpl === null ? "WPL 待计算" : `WPL = ${wpl}`}</span></header><div>${codeRows}</div></section>
  </div>`;
}

class HuffmanLab {
  constructor() {
    this.steps = [];
    this.lastSummary = "哈夫曼树：等待权值";
  }

  summary() { return this.lastSummary; }

  run(items) {
    if (items.length < 2) throw new Error("至少输入两个带权字符。 ");
    const forest = items.map((item) => new HuffmanNode(item.label, item.weight));
    this.steps = [demoStep("准备", "按权值建立最小优先队列", "所有叶节点按权值升序排列，每轮都选择当前权值最小的两棵树。", "贪心选择：局部最小的两个权值成为最深兄弟。", huffmanVisual(forest))];
    let currentRoot = null;
    while (forest.length > 1) {
      forest.sort((a, b) => a.weight - b.weight || a.id.localeCompare(b.id));
      const left = forest.shift();
      const right = forest.shift();
      this.steps.push(demoStep("选择", `选出 ${left.weight} 和 ${right.weight}`, `当前最小的两棵树分别是 ${left.label}(${left.weight}) 与 ${right.label}(${right.weight})。`, "哈夫曼算法每轮只比较森林根节点权值。", huffmanVisual([left, right, ...forest], { activeIds: [left.id, right.id], currentRoot })));
      currentRoot = new HuffmanNode(`${left.label}${right.label}`, left.weight + right.weight, left, right);
      forest.push(currentRoot);
      this.steps.push(demoStep("合并", `生成父节点 ${currentRoot.weight}`, `把两棵最小树作为左右孩子，新父节点权值为 ${left.weight}+${right.weight}=${currentRoot.weight}，再放回队列。`, "父权值 = 左子树权值 + 右子树权值。", huffmanVisual(forest, { activeIds: [currentRoot.id], currentRoot })));
    }
    const codes = {};
    const buildCodes = (node, code = "") => {
      if (!node.left && !node.right) {
        codes[node.label] = code || "0";
        return;
      }
      buildCodes(node.left, `${code}0`);
      buildCodes(node.right, `${code}1`);
    };
    buildCodes(currentRoot);
    const weightMap = new Map(items.map((item) => [item.label, item.weight]));
    const wpl = Object.entries(codes).reduce((sum, [label, code]) => sum + weightMap.get(label) * code.length, 0);
    this.steps.push(demoStep("编码", "从根到叶生成前缀编码", "左边记 0、右边记 1；每个叶子的根路径就是编码。任何字符编码都不是另一个编码的前缀。", "WPL = Σ(weight × codeLength)。", huffmanVisual(forest, { currentRoot, codes, wpl })));
    this.lastSummary = `哈夫曼树：${items.length} 个字符，WPL=${wpl}`;
    return this.steps;
  }
}

function parseGraphInput(raw, weighted = false) {
  const parts = String(raw || "").split(/[\n,，;；]+/).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error("请输入至少一条边，例如 A-B 或 A-B:4。 ");
  if (parts.length > 24) throw new Error("课堂演示建议不超过 24 条边。 ");
  const edges = parts.map((part) => {
    const match = part.match(/^([^\s:：\-–—>]+)\s*[-–—>]\s*([^\s:：\-–—>]+)(?:\s*[:：]\s*(\d+(?:\.\d+)?))?$/);
    if (!match) throw new Error(`无法识别边“${part}”，请使用 A-B 或 A-B:4。`);
    const from = match[1];
    const to = match[2];
    const weight = weighted ? Number(match[3]) : 1;
    if (from === to) throw new Error("当前实验不使用自环边。 ");
    if (weighted && (!match[3] || !Number.isFinite(weight) || weight <= 0)) throw new Error(`边“${part}”需要正权值。`);
    return { from, to, weight };
  });
  const nodes = [...new Set(edges.flatMap((edge) => [edge.from, edge.to]))].sort((a, b) => a.localeCompare(b, "zh-CN"));
  if (nodes.length > 8) throw new Error("课堂演示建议不超过 8 个顶点。 ");
  const seen = new Set();
  const uniqueEdges = [];
  edges.forEach((edge) => {
    const key = [edge.from, edge.to].sort().join("::");
    if (seen.has(key)) return;
    seen.add(key);
    uniqueEdges.push(edge);
  });
  return { nodes, edges: uniqueEdges, weighted };
}

function graphEdgeKey(from, to) {
  return [from, to].sort().join("::");
}

function graphAdjacency(graph) {
  const adjacency = Object.fromEntries(graph.nodes.map((node) => [node, []]));
  graph.edges.forEach((edge) => {
    adjacency[edge.from].push({ node: edge.to, weight: edge.weight, edge });
    adjacency[edge.to].push({ node: edge.from, weight: edge.weight, edge });
  });
  Object.values(adjacency).forEach((list) => list.sort((a, b) => a.node.localeCompare(b.node, "zh-CN")));
  return adjacency;
}

function graphSvg(graph, { activeNode = null, visited = [], frontier = [], activeEdge = null, treeEdges = [], rejectedEdges = [] } = {}) {
  const width = 760;
  const height = 420;
  const centerX = width / 2;
  const centerY = 202;
  const radiusX = graph.nodes.length <= 4 ? 240 : 285;
  const radiusY = graph.nodes.length <= 4 ? 125 : 150;
  const positions = new Map(graph.nodes.map((node, index) => {
    const angle = (-Math.PI / 2) + (index * Math.PI * 2) / graph.nodes.length;
    return [node, { x: centerX + Math.cos(angle) * radiusX, y: centerY + Math.sin(angle) * radiusY }];
  }));
  const visitedSet = new Set(visited);
  const frontierSet = new Set(frontier);
  const treeSet = new Set(treeEdges.map((edge) => typeof edge === "string" ? edge : graphEdgeKey(edge.from, edge.to)));
  const rejectedSet = new Set(rejectedEdges.map((edge) => typeof edge === "string" ? edge : graphEdgeKey(edge.from, edge.to)));
  const activeKey = activeEdge ? graphEdgeKey(activeEdge.from, activeEdge.to) : "";
  const edges = graph.edges.map((edge) => {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    const key = graphEdgeKey(edge.from, edge.to);
    const classes = [key === activeKey ? "active" : "", treeSet.has(key) ? "tree" : "", rejectedSet.has(key) ? "rejected" : ""].filter(Boolean).join(" ");
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const label = graph.weighted ? `<g class="graph-weight"><rect x="${midX - 16}" y="${midY - 13}" width="32" height="24"></rect><text x="${midX}" y="${midY}">${escapeHtml(edge.weight)}</text></g>` : "";
    return `<g class="graph-edge ${classes}"><line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"></line>${label}</g>`;
  }).join("");
  const nodes = graph.nodes.map((node) => {
    const point = positions.get(node);
    const state = node === activeNode ? "active" : visitedSet.has(node) ? "visited" : frontierSet.has(node) ? "frontier" : "";
    return `<g class="graph-node ${state}"><circle cx="${point.x}" cy="${point.y}" r="29"></circle><text x="${point.x}" y="${point.y}">${escapeHtml(node)}</text></g>`;
  }).join("");
  return svg(edges + nodes, width, height);
}

function graphValueList(values, emptyText = "空") {
  return values.length ? values.map((value) => `<span>${escapeHtml(value)}</span>`).join("") : `<em>${escapeHtml(emptyText)}</em>`;
}

function graphVisual(graph, { activeNode = null, visited = [], frontier = [], frontierLabel = "前沿集合", activeEdge = null, treeEdges = [], rejectedEdges = [], output = [], table = "", note = "" } = {}) {
  return `<div class="graph-workbench">
    <div class="graph-figure">${graphSvg(graph, { activeNode, visited, frontier, activeEdge, treeEdges, rejectedEdges })}</div>
    <div class="graph-registers">
      <section><header>${escapeHtml(frontierLabel)}</header><div>${graphValueList(frontier)}</div></section>
      <section><header>已确定 / 输出</header><div>${graphValueList(output.length ? output : visited, "尚未确定")}</div></section>
    </div>
    ${table ? `<div class="graph-table-wrap">${table}</div>` : ""}
    ${note ? `<p class="graph-stage-note">${escapeHtml(note)}</p>` : ""}
  </div>`;
}

function distanceTable(nodes, distances, predecessors = {}, activeNode = null, changedNode = null) {
  return `<table class="algorithm-table"><thead><tr><th>顶点</th>${nodes.map((node) => `<th>${escapeHtml(node)}</th>`).join("")}</tr></thead><tbody><tr><th>dist</th>${nodes.map((node) => `<td class="${node === activeNode ? "active" : node === changedNode ? "changed" : ""}">${Number.isFinite(distances[node]) ? escapeHtml(distances[node]) : "∞"}</td>`).join("")}</tr><tr><th>prev</th>${nodes.map((node) => `<td>${escapeHtml(predecessors[node] ?? "—")}</td>`).join("")}</tr></tbody></table>`;
}

function floydTable(nodes, matrix, { k = -1, i = -1, j = -1, changed = false } = {}) {
  return `<table class="algorithm-table floyd-table"><thead><tr><th>D</th>${nodes.map((node, index) => `<th class="${index === k ? "pivot" : ""}">${escapeHtml(node)}</th>`).join("")}</tr></thead><tbody>${nodes.map((node, row) => `<tr><th class="${row === k ? "pivot" : ""}">${escapeHtml(node)}</th>${nodes.map((_, column) => `<td class="${row === i && column === j ? changed ? "changed" : "active" : row === k || column === k ? "via" : ""}">${Number.isFinite(matrix[row][column]) ? escapeHtml(matrix[row][column]) : "∞"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

class GraphLab {
  constructor() {
    this.steps = [];
    this.lastSummary = "图算法：等待输入";
  }

  summary() { return this.lastSummary; }

  run(graph, method, start = graph.nodes[0]) {
    if (!graph.nodes.includes(start)) throw new Error(`起点 ${start} 不在图中。`);
    this.steps = [];
    const runners = {
      dfs: () => this.dfs(graph, start),
      bfs: () => this.bfs(graph, start),
      dijkstra: () => this.dijkstra(graph, start),
      floyd: () => this.floyd(graph),
      prim: () => this.prim(graph, start),
      kruskal: () => this.kruskal(graph),
    };
    (runners[method] || runners.dfs)();
    this.lastSummary = `${this.methodLabel(method)}：|V|=${graph.nodes.length}，|E|=${graph.edges.length}`;
    return this.steps;
  }

  methodLabel(method) {
    return { dfs: "深度优先遍历", bfs: "广度优先遍历", dijkstra: "Dijkstra", floyd: "Floyd", prim: "Prim", kruskal: "Kruskal" }[method] || "图算法";
  }

  add(tag, title, text, formula, graph, state) {
    this.steps.push(demoStep(tag, title, text, formula, graphVisual(graph, state)));
  }

  dfs(graph, start) {
    const adjacency = graphAdjacency(graph);
    const stack = [start];
    const discovered = new Set([start]);
    const visited = [];
    this.add("准备", `起点 ${start} 入栈`, "深度优先遍历沿一条路径尽量向深处走，走不动时依靠栈回退。", "不变量：栈保存已经发现但尚未访问的顶点。", graph, { activeNode: start, frontier: stack, frontierLabel: "栈（右端为 TOP）", output: visited });
    while (stack.length) {
      const current = stack.pop();
      visited.push(current);
      this.add("访问", `弹栈并访问 ${current}`, `${current} 成为当前顶点，加入访问序列。`, "每个顶点只在首次发现时入栈。", graph, { activeNode: current, visited, frontier: stack, frontierLabel: "栈（右端为 TOP）", output: visited });
      const nextNodes = adjacency[current].map((item) => item.node).filter((node) => !discovered.has(node)).reverse();
      nextNodes.forEach((node) => {
        discovered.add(node);
        stack.push(node);
      });
      this.add("展开", `压入 ${current} 的未访问邻接点`, nextNodes.length ? `按逆序压栈 ${nextNodes.join("、")}，保证字母序较小的顶点先弹出。` : `${current} 没有新的邻接点，下一步将回退到栈顶。`, "DFS 前沿采用 LIFO。", graph, { activeNode: current, visited, frontier: stack, frontierLabel: "栈（右端为 TOP）", output: visited });
    }
    this.add("完成", "DFS 遍历完成", `访问序列：${visited.join(" → ")}。`, "邻接点次序不同可能得到不同 DFS 序列，但生成森林结构仍合法。", graph, { visited, output: visited, frontierLabel: "栈" });
  }

  bfs(graph, start) {
    const adjacency = graphAdjacency(graph);
    const queue = [start];
    const discovered = new Set([start]);
    const visited = [];
    this.add("准备", `起点 ${start} 入队`, "广度优先遍历先访问离起点边数更少的顶点，队列保存下一层前沿。", "不变量：顶点入队时立即标记，避免重复入队。", graph, { activeNode: start, frontier: queue, frontierLabel: "队列（左端为 HEAD）", output: visited });
    while (queue.length) {
      const current = queue.shift();
      visited.push(current);
      this.add("访问", `队首 ${current} 出队`, `${current} 加入访问序列，随后检查它的所有邻接点。`, "BFS 前沿采用 FIFO。", graph, { activeNode: current, visited, frontier: queue, frontierLabel: "队列（左端为 HEAD）", output: visited });
      const added = [];
      adjacency[current].forEach(({ node }) => {
        if (discovered.has(node)) return;
        discovered.add(node);
        queue.push(node);
        added.push(node);
      });
      this.add("扩展", `发现 ${current} 的下一层邻接点`, added.length ? `${added.join("、")} 首次被发现并进入队尾。` : "没有新的邻接点加入队列。", "无权图中，首次发现距离就是最短边数距离。", graph, { activeNode: current, visited, frontier: queue, frontierLabel: "队列（左端为 HEAD）", output: visited });
    }
    this.add("完成", "BFS 遍历完成", `访问序列：${visited.join(" → ")}。`, "BFS 生成按层扩展的搜索树。", graph, { visited, output: visited, frontierLabel: "队列" });
  }

  dijkstra(graph, start) {
    const adjacency = graphAdjacency(graph);
    const distances = Object.fromEntries(graph.nodes.map((node) => [node, Infinity]));
    const predecessors = {};
    const settled = new Set();
    distances[start] = 0;
    this.add("初始化", `源点 ${start} 的距离设为 0`, "其它顶点暂时不可达，距离记为无穷。", "Dijkstra 要求所有边权非负。", graph, { activeNode: start, frontier: graph.nodes, frontierLabel: "未确定顶点", table: distanceTable(graph.nodes, distances, predecessors, start) });
    while (settled.size < graph.nodes.length) {
      const current = graph.nodes.filter((node) => !settled.has(node)).sort((a, b) => distances[a] - distances[b])[0];
      if (!current || !Number.isFinite(distances[current])) break;
      settled.add(current);
      this.add("选点", `确定距离最小的顶点 ${current}`, `未确定顶点中 ${current} 的 dist=${distances[current]} 最小，因此它的最短距离不再改变。`, "贪心不变量：S 中顶点的最短距离已经确定。", graph, { activeNode: current, visited: [...settled], frontier: graph.nodes.filter((node) => !settled.has(node)), frontierLabel: "未确定顶点", output: [...settled], table: distanceTable(graph.nodes, distances, predecessors, current) });
      adjacency[current].forEach(({ node, weight, edge }) => {
        if (settled.has(node)) return;
        const candidate = distances[current] + weight;
        const old = distances[node];
        if (candidate < old) {
          distances[node] = candidate;
          predecessors[node] = current;
        }
        this.add("松弛", `检查边 ${current}-${node}`, candidate < old ? `经 ${current} 到 ${node} 的新距离 ${candidate} 小于原值 ${Number.isFinite(old) ? old : "∞"}，更新 dist 和前驱。` : `候选距离 ${candidate} 不优于当前值 ${old}，保持不变。`, "relax(u,v)：dist[v] = min(dist[v], dist[u] + w(u,v))。", graph, { activeNode: current, activeEdge: edge, visited: [...settled], frontier: graph.nodes.filter((item) => !settled.has(item)), frontierLabel: "未确定顶点", output: [...settled], table: distanceTable(graph.nodes, distances, predecessors, current, candidate < old ? node : null) });
      });
    }
    this.add("完成", "单源最短路径计算完成", `从 ${start} 出发的最短距离已经确定。`, "Dijkstra 不能直接处理负权边。", graph, { visited: [...settled], output: [...settled], table: distanceTable(graph.nodes, distances, predecessors) });
  }

  floyd(graph) {
    const n = graph.nodes.length;
    const matrix = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : Infinity));
    graph.edges.forEach((edge) => {
      const i = graph.nodes.indexOf(edge.from);
      const j = graph.nodes.indexOf(edge.to);
      matrix[i][j] = Math.min(matrix[i][j], edge.weight);
      matrix[j][i] = Math.min(matrix[j][i], edge.weight);
    });
    this.add("初始化", "建立初始距离矩阵 D⁽⁻¹⁾", "对角线为 0，直接相邻填边权，其它位置为无穷。", "D[i][j] 表示当前允许的中间点集合下最短距离。", graph, { frontierLabel: "允许中间点", table: floydTable(graph.nodes, matrix) });
    for (let k = 0; k < n; k += 1) {
      this.add("选中间点", `允许经过中间点 ${graph.nodes[k]}`, `本轮检查每一对 i、j，比较直接路径与经过 ${graph.nodes[k]} 的路径。`, "D[i][j] = min(D[i][j], D[i][k] + D[k][j])。", graph, { activeNode: graph.nodes[k], frontier: [graph.nodes[k]], frontierLabel: "本轮中间点", table: floydTable(graph.nodes, matrix, { k }) });
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const candidate = matrix[i][k] + matrix[k][j];
          if (candidate >= matrix[i][j]) continue;
          const old = matrix[i][j];
          matrix[i][j] = candidate;
          this.add("更新", `更新 ${graph.nodes[i]} → ${graph.nodes[j]}`, `经过 ${graph.nodes[k]} 的距离 ${candidate} 优于原值 ${Number.isFinite(old) ? old : "∞"}。`, "最短路被拆成 i→k 与 k→j 两段。", graph, { activeNode: graph.nodes[k], frontier: [graph.nodes[k]], frontierLabel: "本轮中间点", table: floydTable(graph.nodes, matrix, { k, i, j, changed: true }) });
        }
      }
    }
    this.add("完成", "所有顶点对最短距离完成", "矩阵中的每个单元格都已允许所有顶点作为中间点。", "Floyd 时间 O(n³)，空间 O(n²)，可处理负权但不能有负环。", graph, { output: graph.nodes, table: floydTable(graph.nodes, matrix) });
  }

  prim(graph, start) {
    const selected = new Set([start]);
    const treeEdges = [];
    let total = 0;
    this.add("初始化", `从顶点 ${start} 开始`, "已选顶点集合 U 初始只含起点，候选边必须一端在 U、一端在 V-U。", "Prim 维护跨越割 (U, V-U) 的最小边。", graph, { activeNode: start, visited: [...selected], frontier: graph.nodes.filter((node) => !selected.has(node)), frontierLabel: "V - U", treeEdges, output: [...selected], note: "当前总权值 0" });
    while (selected.size < graph.nodes.length) {
      const candidates = graph.edges.filter((edge) => selected.has(edge.from) !== selected.has(edge.to)).sort((a, b) => a.weight - b.weight);
      const edge = candidates[0];
      if (!edge) {
        this.add("中止", "图不连通", "当前割上没有候选边，无法生成覆盖全部顶点的生成树。", "非连通图只能得到最小生成森林。", graph, { visited: [...selected], treeEdges, output: [...selected] });
        return;
      }
      const next = selected.has(edge.from) ? edge.to : edge.from;
      this.add("选边", `选择跨割最小边 ${edge.from}-${edge.to}`, `候选边中权值 ${edge.weight} 最小，并且把新顶点 ${next} 接入生成树。`, "安全边：跨越当前割的最轻边。", graph, { activeNode: next, activeEdge: edge, visited: [...selected], frontier: graph.nodes.filter((node) => !selected.has(node)), frontierLabel: "V - U", treeEdges, output: [...selected], note: `候选最小权值 ${edge.weight}` });
      selected.add(next);
      treeEdges.push(edge);
      total += edge.weight;
      this.add("加入", `${next} 加入 U`, `边 ${edge.from}-${edge.to} 固定进入最小生成树，当前总权值为 ${total}。`, "每轮恰好增加一个顶点和一条树边。", graph, { activeNode: next, visited: [...selected], frontier: graph.nodes.filter((node) => !selected.has(node)), frontierLabel: "V - U", treeEdges, output: [...selected], note: `当前总权值 ${total}` });
    }
    this.add("完成", "Prim 最小生成树完成", `共选择 ${treeEdges.length} 条边，总权值 ${total}。`, "连通图的生成树恰有 |V|-1 条边。", graph, { visited: [...selected], treeEdges, output: [...selected], note: `MST 总权值 ${total}` });
  }

  kruskal(graph) {
    const parent = Object.fromEntries(graph.nodes.map((node) => [node, node]));
    const find = (node) => parent[node] === node ? node : (parent[node] = find(parent[node]));
    const union = (a, b) => { parent[find(a)] = find(b); };
    const sortedEdges = [...graph.edges].sort((a, b) => a.weight - b.weight || graphEdgeKey(a.from, a.to).localeCompare(graphEdgeKey(b.from, b.to)));
    const treeEdges = [];
    const rejectedEdges = [];
    let total = 0;
    this.add("排序", "所有边按权值升序排列", sortedEdges.map((edge) => `${edge.from}-${edge.to}(${edge.weight})`).join("，"), "Kruskal 从全局最轻边开始，使用并查集判断是否成环。", graph, { frontier: sortedEdges.map((edge) => `${edge.from}-${edge.to}:${edge.weight}`), frontierLabel: "有序边表", treeEdges, output: [] });
    for (const edge of sortedEdges) {
      const formsCycle = find(edge.from) === find(edge.to);
      if (formsCycle) {
        rejectedEdges.push(edge);
        this.add("拒绝", `跳过 ${edge.from}-${edge.to}`, "两个端点已经属于同一连通分量，加入该边会形成环。", "并查集 find(u) == find(v) ⇒ 成环。", graph, { activeEdge: edge, treeEdges, rejectedEdges, frontier: sortedEdges.slice(sortedEdges.indexOf(edge) + 1).map((item) => `${item.from}-${item.to}:${item.weight}`), frontierLabel: "剩余边", output: treeEdges.map((item) => `${item.from}-${item.to}`), note: `当前总权值 ${total}` });
        continue;
      }
      union(edge.from, edge.to);
      treeEdges.push(edge);
      total += edge.weight;
      this.add("接受", `加入 ${edge.from}-${edge.to}`, `两个端点属于不同分量，合并分量并保留该边，当前总权值 ${total}。`, "每接受一条边，连通分量数量减一。", graph, { activeEdge: edge, treeEdges, rejectedEdges, frontier: sortedEdges.slice(sortedEdges.indexOf(edge) + 1).map((item) => `${item.from}-${item.to}:${item.weight}`), frontierLabel: "剩余边", output: treeEdges.map((item) => `${item.from}-${item.to}`), note: `当前总权值 ${total}` });
      if (treeEdges.length === graph.nodes.length - 1) break;
    }
    this.add("完成", "Kruskal 最小生成树完成", `共选择 ${treeEdges.length} 条边，总权值 ${total}。`, "Kruskal 更适合边较少的稀疏图。", graph, { treeEdges, rejectedEdges, visited: graph.nodes, output: treeEdges.map((edge) => `${edge.from}-${edge.to}`), note: `MST 总权值 ${total}` });
  }
}

const CO_CPU_CYCLE = Object.freeze({
  instructionAddress: 20,
  nextInstructionAddress: 21,
  operandAddress: 100,
  operandValue: 7,
  registerValue: 5,
  resultValue: 12,
  interruptVector: 80,
  instruction: "ADD (R0), R1",
});

const CO_CPU_CYCLE_PHASES = Object.freeze([
  { id: "fetch", label: "取指周期", beats: "T0-T2", note: "取指并译码" },
  { id: "operand", label: "间址 / 取数", beats: "T3-T5", note: "按 R0 找到操作数" },
  { id: "execute", label: "执行周期", beats: "T6-T7", note: "相加并写回" },
  { id: "interrupt", label: "中断周期", beats: "T8-T10", note: "保存断点并转入服务程序" },
]);

const CO_CPU_PART_LABELS = Object.freeze({
  pc: "PC",
  mar: "MAR",
  mdr: "MDR",
  ir: "IR",
  r0: "R0",
  r1: "R1",
  y: "Y",
  alu: "ALU",
  z: "Z",
  epc: "EPC",
  cu: "控制器",
  vector: "中断向量",
  memory: "主存",
});

// 每个节拍只记录本拍完成后的寄存器变化，run() 再依次生成可回退的完整快照。
const CO_CPU_CYCLE_BEATS = Object.freeze([
  {
    beat: "T0",
    phaseIndex: 0,
    title: "T0：PC 把指令地址送入 MAR",
    plain: "PC 中的 20 是下一条指令地址。它经单总线送入 MAR，主存因此知道要读 20 号单元。",
    micro: "(PC) -> MAR",
    invariant: "本拍只有 PCout 一个内部总线输出；MARin 负责接收。",
    controls: ["PCout", "MARin"],
    source: "pc",
    targets: ["mar"],
    activeParts: ["pc", "mar"],
    activeRoute: "bus",
    busValue: "20",
    changes: { mar: "20" },
  },
  {
    beat: "T1",
    phaseIndex: 0,
    title: "T1：主存读出指令，同时 PC 加 1",
    plain: "MAR=20，主存把 20 号单元中的指令送入 MDR；与此同时，专用的 PC+1 通路把 PC 改为 21。",
    micro: "M[MAR] -> MDR；PC+1 -> PC",
    invariant: "主存到 MDR 走外部数据通路；PC+1 不占用内部单总线，两件事可以同拍完成。",
    controls: ["MemR", "MARout", "MDRinE", "PCin"],
    source: "memory",
    targets: ["mdr", "pc"],
    activeParts: ["memory", "mar", "mdr", "pc"],
    activeRoute: "memory",
    busValue: null,
    memoryAddress: 20,
    changes: { mdr: CO_CPU_CYCLE.instruction, pc: "21" },
  },
  {
    beat: "T2",
    phaseIndex: 0,
    title: "T2：MDR 把指令送入 IR 并完成译码",
    plain: "MDR 经单总线把完整指令交给 IR。控制器读出 ADD 和寄存器字段，确定下一周期要按 R0 中的地址取数。",
    micro: "(MDR) -> IR；OP(IR) -> CU",
    invariant: "译码发生在取指周期末尾，不单独算第五个指令周期。",
    controls: ["MDRout", "IRin", "Decode"],
    source: "mdr",
    targets: ["ir", "cu"],
    activeParts: ["mdr", "ir", "cu"],
    activeRoute: "bus",
    busValue: CO_CPU_CYCLE.instruction,
    changes: { ir: CO_CPU_CYCLE.instruction },
  },
  {
    beat: "T3",
    phaseIndex: 1,
    title: "T3：R0 把操作数地址送入 MAR",
    plain: "R0 里装的不是加数 100，而是加数所在的主存地址 100。CPU 先把这个地址送入 MAR。",
    micro: "(R0) -> MAR",
    invariant: "括号表示取内容：(R0)=100；再访问 M[100] 才得到真正的操作数。",
    controls: ["R0out", "MARin"],
    source: "r0",
    targets: ["mar"],
    activeParts: ["r0", "mar"],
    activeRoute: "bus",
    busValue: "100",
    changes: { mar: "100" },
  },
  {
    beat: "T4",
    phaseIndex: 1,
    title: "T4：主存从 100 号单元读出加数 7",
    plain: "MAR=100，主存读出 M[100]=7，并把 7 放进 MDR。此时才真正拿到第一个加数。",
    micro: "M[MAR] -> MDR",
    invariant: "MemR 表示读主存；MDRinE 表示 MDR 从 CPU 外部的数据通路接收。",
    controls: ["MemR", "MARout", "MDRinE"],
    source: "memory",
    targets: ["mdr"],
    activeParts: ["memory", "mar", "mdr"],
    activeRoute: "memory",
    busValue: null,
    memoryAddress: 100,
    changes: { mdr: "7" },
  },
  {
    beat: "T5",
    phaseIndex: 1,
    title: "T5：MDR 把加数 7 暂存到 Y",
    plain: "单总线一次只能送一个数。先把主存操作数 7 放进 Y，下一拍才能让 R1 的 5 上总线。",
    micro: "(MDR) -> Y",
    invariant: "Y 是 ALU 的一个暂存输入，解决单总线不能同时送两个操作数的问题。",
    controls: ["MDRout", "Yin"],
    source: "mdr",
    targets: ["y"],
    activeParts: ["mdr", "y"],
    activeRoute: "bus",
    busValue: "7",
    changes: { y: "7" },
  },
  {
    beat: "T6",
    phaseIndex: 2,
    title: "T6：ALU 计算 7 + 5，并把 12 放入 Z",
    plain: "Y 已保存 7；R1 把 5 送上总线，ALU 同时读取 Y 和总线，完成加法后把结果 12 锁存到 Z。",
    micro: "(Y) + (R1) -> Z",
    invariant: "本拍只有 R1out 驱动总线；Y 通过 ALU 专用输入参与运算。",
    controls: ["R1out", "ALUin", "ADD", "Zin"],
    source: "r1",
    targets: ["alu", "z"],
    activeParts: ["r1", "y", "alu", "z"],
    activeRoute: "alu",
    busValue: "5",
    changes: { z: "12" },
  },
  {
    beat: "T7",
    phaseIndex: 2,
    title: "T7：Z 把结果 12 写回 R0",
    plain: "Z 经单总线把运算结果送回 R0。至此 ADD 指令执行完成，R0 从地址 100 变成结果 12。",
    micro: "(Z) -> R0",
    invariant: "结果先锁存在 Z，再在下一拍写回，是单总线数据通路的典型节拍安排。",
    controls: ["Zout", "R0in"],
    source: "z",
    targets: ["r0"],
    activeParts: ["z", "r0"],
    activeRoute: "bus",
    busValue: "12",
    changes: { r0: "12" },
  },
  {
    beat: "T8",
    phaseIndex: 3,
    title: "T8：指令结束后检查到中断请求",
    plain: "CPU 在完整指令的边界检查 INTR。本例固定有中断请求，因此不马上取地址 21 的下一条指令。",
    micro: "INTR = 1，进入中断周期",
    invariant: "中断响应发生在一条指令执行完之后，不会把当前 ADD 指令截断在中间。",
    controls: ["INTR", "INTA"],
    source: "cu",
    targets: ["cu"],
    activeParts: ["cu"],
    activeRoute: "interrupt",
    busValue: null,
    changes: {},
  },
  {
    beat: "T9",
    phaseIndex: 3,
    title: "T9：把断点 PC=21 保存到 EPC",
    plain: "PC 中的 21 是被中断程序下一条应执行的地址。CPU 先把它保存到 EPC，便于服务结束后返回。",
    micro: "(PC) -> EPC",
    invariant: "保存的是断点 21，而不是刚执行完的指令地址 20。",
    controls: ["PCout", "EPCin"],
    source: "pc",
    targets: ["epc"],
    activeParts: ["pc", "epc"],
    activeRoute: "bus",
    busValue: "21",
    changes: { epc: "21" },
  },
  {
    beat: "T10",
    phaseIndex: 3,
    title: "T10：中断向量把服务程序入口送入 PC",
    plain: "本例中断向量给出入口地址 80。80 经单总线写入 PC，CPU 下一次取指将从中断服务程序开始。",
    micro: "中断向量 80 -> PC",
    invariant: "简化模型只展示保存断点和转入服务程序，不展开堆栈与完整现场保护。",
    controls: ["Vectorout", "PCin"],
    source: "vector",
    targets: ["pc"],
    activeParts: ["vector", "pc", "cu"],
    activeRoute: "bus",
    busValue: "80",
    memoryAddress: 80,
    changes: { pc: "80" },
  },
]);

function coCpuCyclePartClass(snapshot, key) {
  return [
    "co-cpu-node",
    snapshot.source === key ? "is-source" : "",
    snapshot.targets.includes(key) ? "is-target" : "",
    snapshot.activeParts.includes(key) ? "is-active" : "",
  ].filter(Boolean).join(" ");
}

function coCpuCycleNode(snapshot, key, x, y, width, height, label, note = "") {
  const value = snapshot.registers[key] ?? "--";
  const compact = height <= 50;
  const labelY = compact ? 13 : 18;
  const valueY = compact ? 28 : 36;
  return `<g class="${coCpuCyclePartClass(snapshot, key)}" transform="translate(${x} ${y})">
    <rect width="${width}" height="${height}"></rect>
    <text class="co-cpu-node-label" x="${width / 2}" y="${labelY}">${escapeHtml(label)}</text>
    <text class="co-cpu-node-value" x="${width / 2}" y="${valueY}">${escapeHtml(value)}</text>
    ${note ? `<text class="co-cpu-node-note" x="${width / 2}" y="${height - 5}">${escapeHtml(note)}</text>` : ""}
  </g>`;
}

function coCpuCycleConnection(snapshot, key, x, y) {
  const bypassesBus = (snapshot.activeRoute === "memory" && key === "pc")
    || (snapshot.activeRoute === "alu" && key === "z");
  const active = !bypassesBus && (snapshot.source === key || snapshot.targets.includes(key));
  return `<path class="co-cpu-wire ${active ? "is-active" : ""}" d="M ${x} ${y} H 780"></path>`;
}

function coCpuCycleDiagram(snapshot) {
  const internalBusActive = snapshot.busValue !== null;
  const memoryRouteActive = snapshot.activeRoute === "memory";
  const aluRouteActive = snapshot.activeRoute === "alu";
  const yBusActive = snapshot.source === "mdr" && snapshot.targets.includes("y");
  const vectorBusActive = snapshot.source === "vector";
  const pcIncrementActive = snapshot.controls.includes("PCin") && snapshot.activeRoute === "memory";
  const decodeActive = snapshot.controls.includes("Decode");
  const interruptActive = snapshot.activeRoute === "interrupt";
  return `<div class="co-cpu-diagram-scroll" tabindex="0" aria-label="单总线 CPU 硬件图，可横向滚动查看">
    <svg class="co-cpu-diagram" viewBox="0 0 920 480" role="img" aria-label="当前节拍的竖直单总线数据通路">
      <rect class="co-cpu-frame" x="8" y="8" width="904" height="464"></rect>
      <text class="co-cpu-zone-title" x="20" y="28">主存与专用通路</text>
      <text class="co-cpu-zone-title" x="430" y="28">寄存器（按节拍顺序纵向排列）</text>
      <text class="co-cpu-zone-title" x="752" y="28">单总线</text>
      <path class="co-cpu-bus ${internalBusActive ? "is-active" : ""}" d="M 780 34 V 462"></path>
      ${coCpuCycleConnection(snapshot, "ir", 650, 61)}
      ${coCpuCycleConnection(snapshot, "pc", 650, 115)}
      ${coCpuCycleConnection(snapshot, "mar", 650, 169)}
      ${coCpuCycleConnection(snapshot, "mdr", 650, 223)}
      ${coCpuCycleConnection(snapshot, "r0", 650, 277)}
      ${coCpuCycleConnection(snapshot, "r1", 650, 331)}
      ${coCpuCycleConnection(snapshot, "epc", 650, 385)}
      ${coCpuCycleConnection(snapshot, "z", 650, 439)}
      <path class="co-cpu-wire ${vectorBusActive ? "is-active" : ""}" d="M 240 145 H 780"></path>
      <path class="co-cpu-wire ${memoryRouteActive ? "is-active" : ""}" d="M 430 169 H 280 V 220 H 240"></path>
      <path class="co-cpu-wire ${memoryRouteActive ? "is-active" : ""}" d="M 240 282 H 405 V 223 H 430"></path>
      <path class="co-cpu-wire ${yBusActive ? "is-active" : ""}" d="M 390 354 H 780"></path>
      <path class="co-cpu-wire ${aluRouteActive ? "is-active" : ""}" d="M 780 331 V 394 H 390"></path>
      <path class="co-cpu-wire ${aluRouteActive ? "is-active" : ""}" d="M 315 380 V 397"></path>
      <path class="co-cpu-wire ${aluRouteActive ? "is-active" : ""}" d="M 390 428 H 410 V 439 H 430"></path>
      <path class="co-cpu-wire ${decodeActive ? "is-active" : ""}" d="M 430 61 H 280 V 72 H 240"></path>
      <path class="co-cpu-wire ${pcIncrementActive ? "is-active" : ""}" d="M 400 115 H 430"></path>
      <path class="co-cpu-wire ${interruptActive ? "is-active" : ""}" d="M 8 72 H 20"></path>
      <text class="co-cpu-wire-label" x="286" y="160">地址</text>
      <text class="co-cpu-wire-label" x="286" y="274">外部数据</text>
      <text class="co-cpu-wire-label" x="660" y="386">ALU 第二输入</text>
      <text class="co-cpu-wire-label ${pcIncrementActive ? "is-active" : ""}" x="397" y="106">PC+1</text>
      <text class="co-cpu-wire-label ${decodeActive ? "is-active" : ""}" x="285" y="52">操作码译码</text>
      <text class="co-cpu-wire-label ${interruptActive ? "is-active" : ""}" x="10" y="62">INTR</text>
      ${coCpuCycleNode(snapshot, "cu", 20, 40, 220, 64, "指令译码 / 控制器", snapshot.phaseIndex === 3 ? "检查 INTR，发出中断控制" : "按节拍发出控制信号")}
      ${coCpuCycleNode(snapshot, "vector", 20, 118, 220, 54, "中断向量", "固定入口地址")}
      ${coCpuCycleNode(snapshot, "memory", 20, 188, 220, 128, "主存", snapshot.memoryAddress === 100 ? "M[100] = 7" : snapshot.memoryAddress === 80 ? "80：中断服务程序入口" : "M[20] = ADD 指令")}
      ${coCpuCycleNode(snapshot, "y", 240, 328, 150, 52, "Y", "ALU 暂存输入")}
      ${coCpuCycleNode(snapshot, "alu", 240, 397, 150, 62, "ALU", snapshot.activeRoute === "alu" ? "7 + 5 = 12" : "本例执行加法")}
      ${coCpuCycleNode(snapshot, "ir", 430, 38, 220, 46, "IR", "当前指令")}
      ${coCpuCycleNode(snapshot, "pc", 430, 92, 220, 46, "PC", "下一条指令地址")}
      ${coCpuCycleNode(snapshot, "mar", 430, 146, 220, 46, "MAR", "主存地址")}
      ${coCpuCycleNode(snapshot, "mdr", 430, 200, 220, 46, "MDR", "主存数据 / 指令")}
      ${coCpuCycleNode(snapshot, "r0", 430, 254, 220, 46, "R0", "先存地址，后存结果")}
      ${coCpuCycleNode(snapshot, "r1", 430, 308, 220, 46, "R1", "第二个加数")}
      ${coCpuCycleNode(snapshot, "epc", 430, 362, 220, 46, "EPC", "中断返回地址")}
      ${coCpuCycleNode(snapshot, "z", 430, 416, 220, 46, "Z", "ALU 结果暂存")}
      <g class="co-cpu-bus-value ${internalBusActive ? "is-active" : ""}" transform="translate(790 205)">
        <rect width="112" height="58"></rect><text x="56" y="21">总线上的值</text><text class="value" x="56" y="44">${escapeHtml(snapshot.busValue ?? "空闲")}</text>
      </g>
    </svg>
  </div>`;
}

function coCpuCyclePhaseStrip(snapshot) {
  return `<ol class="co-cpu-phase-strip" aria-label="四个指令周期">${CO_CPU_CYCLE_PHASES.map((phase, index) => {
    const status = index === snapshot.phaseIndex ? "is-current" : index < snapshot.phaseIndex ? "is-done" : "";
    return `<li class="${status}"><span>${index + 1}</span><div><strong>${escapeHtml(phase.label)}</strong><small>${escapeHtml(phase.beats)} · ${escapeHtml(phase.note)}</small></div><em>${index === snapshot.phaseIndex ? "当前" : index < snapshot.phaseIndex ? "完成" : "等待"}</em></li>`;
  }).join("")}</ol>`;
}

function coCpuCycleMemoryTable(snapshot) {
  const rows = [
    { address: 20, value: CO_CPU_CYCLE.instruction, meaning: "待执行的机器指令" },
    { address: 100, value: "7", meaning: "R0 间接找到的操作数" },
    { address: 80, value: "ISR 第一条指令", meaning: "中断服务程序入口" },
  ];
  return `<section class="co-cpu-memory-table"><header><span>主存观察窗</span><strong>十进制地址</strong></header><table><thead><tr><th>地址</th><th>内容</th></tr></thead><tbody>${rows.map((row) => `<tr class="${snapshot.memoryAddress === row.address ? "is-active" : ""}"><td>${row.address}</td><td><strong>${escapeHtml(row.value)}</strong><small>${escapeHtml(row.meaning)}</small></td></tr>`).join("")}</tbody></table></section>`;
}

function coCpuCycleTimeline(snapshot) {
  const currentBeat = snapshot.beatIndex >= 0 ? snapshot.beat : "尚未开始";
  return `<details class="co-cpu-timeline">
    <summary><span>完整 11 拍时序</span><strong>当前 ${escapeHtml(currentBeat)} · 展开查看全流程</strong></summary>
    <div class="co-cpu-timeline-scroll" tabindex="0" aria-label="微操作时间线，可横向滚动查看">${CO_CPU_CYCLE_BEATS.map((beat, index) => `<div class="${index === snapshot.beatIndex ? "is-current" : index < snapshot.beatIndex ? "is-done" : ""}"><span>${escapeHtml(beat.beat)}</span><strong>${escapeHtml(beat.micro)}</strong><small>${index === snapshot.beatIndex ? "正在发生" : index < snapshot.beatIndex ? "已完成" : CO_CPU_CYCLE_PHASES[beat.phaseIndex].label}</small></div>`).join("")}</div>
  </details>`;
}

function coCpuCycleDirection(snapshot) {
  const changedKeys = Object.keys(snapshot.changes || {}).filter((key) => CO_CPU_PART_LABELS[key]);
  const source = CO_CPU_PART_LABELS[snapshot.source] || "等待开始";
  const target = snapshot.targets.length
    ? snapshot.targets.map((key) => CO_CPU_PART_LABELS[key] || key).join("、")
    : "尚未接收";
  let routeValue = snapshot.busValue === null ? "总线空闲" : `内部总线 = ${snapshot.busValue}`;
  if (snapshot.activeRoute === "memory") {
    routeValue = snapshot.changes.mdr ? `外部数据线 = ${snapshot.changes.mdr}` : "外部存储通路";
  } else if (snapshot.activeRoute === "interrupt") {
    routeValue = "控制信号 INTR = 1";
  }
  const changed = changedKeys.length
    ? changedKeys.map((key) => `${CO_CPU_PART_LABELS[key]} = ${snapshot.registers[key]}`).join("；")
    : "无寄存器写入";
  const items = [
    ["谁输出", source],
    ["线上是什么", routeValue],
    ["谁接收", target],
    ["本拍变化", changed],
  ];
  return `<ol class="co-cpu-direction" aria-label="当前节拍数据流">${items.map(([label, value], index) => `<li><span>${index + 1}</span><small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong></li>`).join("")}</ol>`;
}

function coCpuCycleVisual(snapshot) {
  const signals = snapshot.controls.length
    ? snapshot.controls.map((signal) => `<span>${escapeHtml(signal)}</span>`).join("")
    : `<span class="is-idle">尚未发出</span>`;
  return `<article class="co-cpu-cycle-visual">
    ${coCpuCyclePhaseStrip(snapshot)}
    <section class="co-cpu-current-beat">
      <div><span>${escapeHtml(snapshot.beat)}</span><strong>${escapeHtml(snapshot.title)}</strong><small>${escapeHtml(snapshot.plain)}</small></div>
      <div class="co-cpu-signals" aria-label="当前微操作与有效控制信号"><em>${escapeHtml(snapshot.micro)}</em>${signals}<p>${escapeHtml(snapshot.invariant)}</p></div>
    </section>
    ${coCpuCycleDirection(snapshot)}
    <div class="co-cpu-workbench"><section class="co-cpu-hardware"><header><span>当前硬件通路</span><strong>${escapeHtml(snapshot.beat === "读图" ? "先看懂数从哪里来" : `${snapshot.beat} · ${snapshot.micro}`)}</strong></header>${coCpuCycleDiagram(snapshot)}</section>${coCpuCycleMemoryTable(snapshot)}</div>
    ${coCpuCycleTimeline(snapshot)}
  </article>`;
}

function coCpuCycleSnapshot(overrides = {}) {
  return {
    beat: "读图",
    beatIndex: -1,
    phaseIndex: 0,
    title: "先读懂固定指令和初始条件",
    micro: "M[R0] + R1 -> R0",
    plain: "R0 中的 100 是主存地址。先取出 M[100]=7，再与 R1 中的 5 相加，最终把 12 写回 R0。",
    invariant: "左侧始终显示初始条件；主图中的寄存器值才是当前节拍执行后的状态。",
    controls: [],
    source: "",
    targets: [],
    activeParts: [],
    activeRoute: "",
    busValue: null,
    memoryAddress: null,
    changes: {},
    registers: {
      cu: "等待取指",
      vector: String(CO_CPU_CYCLE.interruptVector),
      memory: "指令 + 数据",
      ir: "--",
      pc: String(CO_CPU_CYCLE.instructionAddress),
      mar: "--",
      mdr: "--",
      r0: String(CO_CPU_CYCLE.operandAddress),
      r1: String(CO_CPU_CYCLE.registerValue),
      y: "--",
      alu: "加法",
      z: "--",
      epc: "--",
    },
    ...overrides,
  };
}

class CoCpuCycleLab extends CoBaseLab {
  constructor() {
    super("固定 ADD · 四周期 / 11 拍");
  }

  run() {
    const steps = [];
    const registers = { ...coCpuCycleSnapshot().registers };
    const introSnapshot = coCpuCycleSnapshot({ registers: { ...registers } });
    const introStep = demoStep(
      "读懂指令",
      `先读懂 ${CO_CPU_CYCLE.instruction}`,
      "R0 中的 100 是主存地址：先取出 M[100]=7，再与 R1 中的 5 相加，最后把 12 写回 R0。",
      "通俗写法：主存[ R0 中的地址 ] + R1 -> R0",
      coCpuCycleVisual(introSnapshot),
    );
    introStep.summary = "初始 · PC=20 · R0=100 · R1=5";
    steps.push(introStep);
    CO_CPU_CYCLE_BEATS.forEach((beat, beatIndex) => {
      Object.assign(registers, beat.changes);
      const snapshot = coCpuCycleSnapshot({
        ...beat,
        beatIndex,
        registers: {
          ...registers,
          cu: beat.controls.join(" · ") || "等待",
          alu: beat.activeRoute === "alu" ? "7 + 5 = 12" : "加法",
        },
      });
      const step = demoStep(
        CO_CPU_CYCLE_PHASES[beat.phaseIndex].label,
        beat.title,
        beat.plain,
        `${beat.micro}。${beat.invariant}`,
        coCpuCycleVisual(snapshot),
      );
      step.summary = beatIndex === CO_CPU_CYCLE_BEATS.length - 1
        ? "完成 · R0=12 · EPC=21 · PC=80"
        : `${beat.beat} · PC=${registers.pc} · R0=${registers.r0}`;
      steps.push(step);
    });
    this.lastSummary = "R0=12 · EPC=21 · PC=80";
    return steps;
  }
}

const CO_CONTROLLER_MICROPROGRAM = Object.freeze([
  Object.freeze({ address: 30, beat: "T5", controls: ["MDRout", "Yin"], judge: "顺序", next: "31", action: "MDR 中的 7 送入 Y" }),
  Object.freeze({ address: 31, beat: "T6", controls: ["R1out", "ALUin", "ADD", "Zin"], judge: "顺序", next: "32", action: "Y 中的 7 与 R1 中的 5 相加，结果 12 写入 Z" }),
  Object.freeze({ address: 32, beat: "T7", controls: ["Zout", "R0in"], judge: "顺序", next: "33", action: "Z 中的 12 写回 R0" }),
  Object.freeze({ address: 33, beat: "结束判断", controls: ["CheckINTR"], judge: "检查 INTR", next: "0 / 40", action: "INTR=1，因此转到中断微程序入口 40" }),
  Object.freeze({ address: 40, beat: "T8", controls: ["PCout", "EPCin"], judge: "顺序", next: "41", action: "下一拍将把断点 21 保存到 EPC" }),
]);

const CO_CONTROLLER_SIGNAL_MEANINGS = Object.freeze({
  MDRout: "MDR 输出到内部总线",
  Yin: "Y 接收总线数据",
  R1out: "R1 输出到内部总线",
  ALUin: "ALU 接收总线输入",
  ADD: "ALU 选择加法",
  Zin: "Z 接收 ALU 结果",
  Zout: "Z 输出到内部总线",
  R0in: "R0 接收总线数据",
  CheckINTR: "检查中断请求",
  PCout: "PC 输出到内部总线",
  EPCin: "EPC 接收断点",
});

function coControllerMicroRow(address) {
  return CO_CONTROLLER_MICROPROGRAM.find((row) => row.address === address) || null;
}

function coControllerFlowNode(key, label, value, snapshot) {
  const state = snapshot.activeFlow === key
    ? "is-active"
    : snapshot.completedFlow.includes(key)
      ? "is-done"
      : "";
  return `<div class="co-controller-flow-node ${state}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function coControllerCommandPath(snapshot) {
  const row = coControllerMicroRow(snapshot.currentAddress);
  const nodes = [
    coControllerFlowNode("opcode", "机器指令操作码", "ADD", snapshot),
    coControllerFlowNode("entry", "入口映射", "ADD → 地址 30", snapshot),
    coControllerFlowNode("cmar", "CMAR", snapshot.cmarAddress === null ? "等待" : `地址 ${snapshot.cmarAddress}`, snapshot),
    coControllerFlowNode("store", "控制存储器", row ? `读第 ${row.address} 行` : "保存整段微程序", snapshot),
    coControllerFlowNode("cmdr", "CMDR", row ? `${row.controls.join(" + ")}` : "等待微指令", snapshot),
  ];
  return `<div class="co-controller-command-path" aria-label="微指令读取主线">${nodes.map((node, index) => `${node}${index < nodes.length - 1 ? '<i aria-hidden="true">→</i>' : ""}`).join("")}</div>`;
}

function coControllerStore(snapshot) {
  const rows = CO_CONTROLLER_MICROPROGRAM.map((row) => {
    const rowClass = row.address === snapshot.currentAddress
      ? "is-current"
      : snapshot.completedAddresses.includes(row.address)
        ? "is-done"
        : row.address === snapshot.nextAddress
          ? "is-next"
          : "";
    const stateLabel = row.address === snapshot.currentAddress
      ? "正在读取"
      : snapshot.completedAddresses.includes(row.address)
        ? "已经执行"
        : row.address === snapshot.nextAddress
          ? "下一地址"
          : "等待";
    return `<tr class="${rowClass}"><td><strong>地址 ${row.address}</strong><small>${escapeHtml(row.beat)}</small></td><td><code>${escapeHtml(row.controls.join(" · "))}</code></td><td>${escapeHtml(row.judge)}</td><td><code>${escapeHtml(row.next)}</code></td><td><span>${stateLabel}</span></td></tr>`;
  }).join("");
  return `<section class="co-controller-store"><header><div><span>控制存储器</span><strong>ADD 的微程序片段</strong></div><small>地址 30 是课堂设定的微地址，不是主存地址</small></header><div class="co-controller-table-wrap"><table><thead><tr><th>微地址</th><th>控制字段</th><th>判断字段</th><th>下地址</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

function coControllerField(label, value, note, active = false) {
  return `<div class="co-controller-field ${active ? "is-active" : ""}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`;
}

function coControllerAction(snapshot) {
  const isDriving = snapshot.actionAddress !== null;
  const address = snapshot.actionAddress;
  let nodes = [
    ["CMDR 控制位", "等待置 1", "微命令来源"],
    ["硬件控制线", "全部为 0", "尚未发出"],
    ["数据通路", "保持原值", "没有数据搬运"],
  ];
  if (address === 30) {
    nodes = [["MDR", "7", "源"], ["内部总线", "7", "传送"], ["Y", "7", "接收"]];
  } else if (address === 31) {
    nodes = [["Y", "7", "ALU 左输入"], ["R1", "5", "总线输入"], ["ALU", "7 + 5", "执行 ADD"], ["Z", "12", "锁存结果"]];
  } else if (address === 32) {
    nodes = [["Z", "12", "源"], ["内部总线", "12", "传送"], ["R0", "12", "写回"]];
  } else if (address === 33) {
    nodes = [["INTR", "1", "有中断"], ["下地址逻辑", "选择 40", "条件转移"], ["CMAR", "40", "中断入口"]];
  }
  return `<section class="co-controller-action ${isDriving ? "is-driving" : ""}"><header><span>控制信号实际驱动了什么</span><strong>${isDriving ? escapeHtml(coControllerMicroRow(address)?.action || "") : "先读出微指令，再打开对应硬件控制门"}</strong></header><div class="co-controller-action-flow">${nodes.map(([label, value, note], index) => `<div class="co-controller-action-node"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${note ? `<small>${escapeHtml(note)}</small>` : ""}</div>${index < nodes.length - 1 ? '<i aria-hidden="true">→</i>' : ""}`).join("")}</div></section>`;
}

function coControllerInstruction(snapshot) {
  const row = coControllerMicroRow(snapshot.currentAddress);
  const controls = row ? row.controls.join(" · ") : "尚未读出";
  const judge = row ? row.judge : "尚未读出";
  const next = row ? row.next : "尚未读出";
  const fieldsActive = snapshot.fieldsActive;
  return `<section class="co-controller-current"><header><div><span>CMDR 当前微指令</span><strong>${row ? `地址 ${row.address} · ${row.beat}` : "等待入口映射"}</strong></div><small>水平型：一条微指令可同时发出多个微命令</small></header><div class="co-controller-fields">${coControllerField("控制字段", controls, "1 拍内同时发出的微命令", fieldsActive === "all" || fieldsActive === "control")}${coControllerField("判断字段", judge, "决定是否检查条件", fieldsActive === "all" || fieldsActive === "judge")}${coControllerField("下地址字段", next, "决定下一条微指令在哪里", fieldsActive === "all" || fieldsActive === "next")}</div><div class="co-controller-signal-meanings">${row ? row.controls.map((signal) => `<span><code>${escapeHtml(signal)}</code>${escapeHtml(CO_CONTROLLER_SIGNAL_MEANINGS[signal])}</span>`).join("") : "<span>微命令会在这里翻译成直白的硬件动作。</span>"}</div>${coControllerAction(snapshot)}</section>`;
}

function coControllerCompare(snapshot) {
  const state = snapshot.compareActive ? "is-active" : snapshot.compareDone ? "is-done" : "";
  const signals = "R1out · ALUin · ADD · Zin";
  return `<section class="co-controller-compare ${state}"><header><span>同一拍 T6 对照</span><strong>来源不同，最终控制信号完全相同</strong></header><div class="co-controller-compare-paths"><div><b>硬布线</b><span>ADD 译码</span><i>+</i><span>节拍 T6</span><i>→</i><strong>组合逻辑阵列</strong><i>→</i><code>${signals}</code></div><div><b>微程序</b><span>CMAR=31</span><i>→</i><span>读控制存储器</span><i>→</i><strong>控制字段</strong><i>→</i><code>${signals}</code></div></div><p>两者都让 R1 的 5 进入 ALU，与 Y 中的 7 相加，再把 12 写入 Z；区别只在“信号从哪里产生”。</p></section>`;
}

function coControllerVisual(snapshot) {
  return `<article class="co-controller-visual" data-stage="${snapshot.stageIndex}">${coControllerCommandPath(snapshot)}<div class="co-controller-main">${coControllerStore(snapshot)}${coControllerInstruction(snapshot)}</div>${coControllerCompare(snapshot)}</article>`;
}

function coControllerSnapshot(overrides = {}) {
  return {
    stageIndex: 0,
    currentAddress: null,
    cmarAddress: null,
    nextAddress: null,
    actionAddress: null,
    activeFlow: "entry",
    completedFlow: ["opcode"],
    completedAddresses: [],
    fieldsActive: "",
    compareActive: false,
    compareDone: false,
    ...overrides,
  };
}

class CoControllerLab extends CoBaseLab {
  constructor() {
    super("等待从 ADD 操作码进入微程序");
  }

  run() {
    const definitions = [
      {
        tag: "入口映射",
        title: "第 1 步：ADD 操作码定位微程序入口",
        text: "IR 中保存的是机器指令 ADD (R0), R1。入口映射只查看操作码 ADD，把这条机器指令对应的第一条微指令定位到地址 30。",
        formula: "一条机器指令 ADD → 一段微程序；这里从微地址 30 开始。",
        snapshot: { stageIndex: 0, activeFlow: "entry", completedFlow: ["opcode"] },
        summary: "ADD → 微程序入口地址 30",
      },
      {
        tag: "读取微指令",
        title: "第 2 步：CMAR 读取地址 30 的微指令",
        text: "CMAR 相当于微程序自己的“下一条地址寄存器”。它把 30 送给控制存储器，读出的整条微指令进入 CMDR。CMAR 不是 PC，CMDR 也不是主存的 MDR。",
        formula: "CMAR=30 → 读控制存储器第 30 行 → CMDR。",
        snapshot: { stageIndex: 1, currentAddress: 30, cmarAddress: 30, activeFlow: "store", completedFlow: ["opcode", "entry", "cmar"], fieldsActive: "" },
        summary: "CMAR=30 · CMDR 已取得微指令",
      },
      {
        tag: "微指令格式",
        title: "第 3 步：把微指令拆成三个字段",
        text: "控制字段回答“本拍打开哪些控制门”，判断字段回答“要不要检查条件”，下地址字段回答“下一条微指令在哪里”。地址 30 同时置 1 的是 MDRout 和 Yin。",
        formula: "微指令 = 控制字段 + 判断字段 + 下地址字段。",
        snapshot: { stageIndex: 2, currentAddress: 30, cmarAddress: 30, activeFlow: "cmdr", completedFlow: ["opcode", "entry", "cmar", "store"], fieldsActive: "all" },
        summary: "地址 30 · 三个字段已经展开",
      },
      {
        tag: "发出微命令",
        title: "第 4 步：地址 30 发出 MDRout、Yin",
        text: "一条微指令中的两个控制位同时有效：MDR 打开输出门，Y 打开输入门。于是 MDR 中的操作数 7 经内部总线进入 Y。每一个控制位对应一个微命令。",
        formula: "MDRout + Yin：MDR(7) → 内部总线 → Y(7)。",
        snapshot: { stageIndex: 3, currentAddress: 30, cmarAddress: 30, actionAddress: 30, activeFlow: "cmdr", completedFlow: ["opcode", "entry", "cmar", "store"], fieldsActive: "control" },
        summary: "T5 · Y=7",
      },
      {
        tag: "形成下地址",
        title: "第 5 步：下地址字段把 CMAR 改为 31",
        text: "本条微指令的判断字段是“顺序”，因此不检查外部条件，直接把下地址 31 装入 CMAR。下一微周期将读取地址 31。",
        formula: "顺序执行：CMAR ← 31。",
        snapshot: { stageIndex: 4, currentAddress: 30, cmarAddress: 31, nextAddress: 31, activeFlow: "cmar", completedFlow: ["opcode", "entry", "store", "cmdr"], completedAddresses: [30], fieldsActive: "next" },
        summary: "地址 30 已完成 · CMAR=31",
      },
      {
        tag: "并行微命令",
        title: "第 6 步：地址 31 并行发出四个微命令",
        text: "水平型微指令的关键是“同一拍并行”：R1out 把 5 送入 ALU，ALUin 允许接收，ADD 选择加法，Zin 把结果 12 锁存到 Z。",
        formula: "R1out + ALUin + ADD + Zin：7 + 5 → Z(12)。",
        snapshot: { stageIndex: 5, currentAddress: 31, cmarAddress: 31, actionAddress: 31, activeFlow: "cmdr", completedFlow: ["opcode", "entry", "cmar", "store"], completedAddresses: [30], fieldsActive: "control", compareActive: true },
        summary: "T6 · Z=12 · 四个微命令并行",
      },
      {
        tag: "结果写回",
        title: "第 7 步：地址 32 把结果写回 R0",
        text: "顺序进入地址 32 后，Zout 与 R0in 同时有效。Z 中的 12 经内部总线写回 R0，ADD 的执行结果正式生效。",
        formula: "Zout + R0in：Z(12) → 内部总线 → R0(12)。",
        snapshot: { stageIndex: 6, currentAddress: 32, cmarAddress: 32, actionAddress: 32, activeFlow: "cmdr", completedFlow: ["opcode", "entry", "cmar", "store"], completedAddresses: [30, 31], fieldsActive: "control", compareDone: true },
        summary: "T7 · R0=12 · ADD 执行完成",
      },
      {
        tag: "条件转移",
        title: "第 8 步：地址 33 按 INTR 选择下一个微地址",
        text: "结束微指令检查中断请求。本例 INTR=1，所以下地址逻辑不回到公共取指入口 0，而是选择中断微程序入口 40。地址 40 下一拍将发出 PCout、EPCin。",
        formula: "INTR=0 → 地址 0；INTR=1 → 地址 40。本例 CMAR ← 40。",
        snapshot: { stageIndex: 7, currentAddress: 33, cmarAddress: 40, nextAddress: 40, actionAddress: 33, activeFlow: "cmar", completedFlow: ["opcode", "entry", "store", "cmdr"], completedAddresses: [30, 31, 32], fieldsActive: "judge", compareDone: true },
        summary: "ADD 微程序结束 · INTR=1 → 地址 40",
      },
    ];
    const steps = definitions.map((definition) => {
      const snapshot = coControllerSnapshot(definition.snapshot);
      const step = demoStep(definition.tag, definition.title, definition.text, definition.formula, coControllerVisual(snapshot));
      step.summary = definition.summary;
      return step;
    });
    this.lastSummary = "ADD 微程序：地址 30 → 31 → 32 → 33 → 40";
    return steps;
  }
}

const CO_PIPELINE_STAGES = Object.freeze([
  Object.freeze({ id: "IF", label: "取指", note: "读取机器指令" }),
  Object.freeze({ id: "ID", label: "译码", note: "读寄存器" }),
  Object.freeze({ id: "EX", label: "执行", note: "ALU / 分支判断" }),
  Object.freeze({ id: "MEM", label: "访存", note: "读写数据存储器" }),
  Object.freeze({ id: "WB", label: "写回", note: "更新目的寄存器" }),
]);

const CO_PIPELINE_SCENARIOS = Object.freeze({
  ideal: Object.freeze({
    id: "ideal",
    title: "理想流水",
    short: "三条无关指令连续进入流水线",
    model: "分离的指令 / 数据存储器，无数据相关",
    instructions: Object.freeze([
      Object.freeze({ id: "I1", code: "ADD R1,R2,R3", schedule: ["IF", "ID", "EX", "MEM", "WB", "", ""] }),
      Object.freeze({ id: "I2", code: "SUB R4,R5,R6", schedule: ["", "IF", "ID", "EX", "MEM", "WB", ""] }),
      Object.freeze({ id: "I3", code: "AND R7,R8,R9", schedule: ["", "", "IF", "ID", "EX", "MEM", "WB"] }),
    ]),
    events: Object.freeze({}),
    stalls: Object.freeze([]),
    flushes: Object.freeze([]),
  }),
  forwarding: Object.freeze({
    id: "forwarding",
    title: "ALU 数据转发",
    short: "RAW 相关通过旁路解决，不暂停",
    model: "带 EX/MEM → EX 转发通路",
    instructions: Object.freeze([
      Object.freeze({ id: "I1", code: "ADD R1,R2,R3", schedule: ["IF", "ID", "EX", "MEM", "WB", "", ""] }),
      Object.freeze({ id: "I2", code: "SUB R4,R1,R5", schedule: ["", "IF", "ID", "EX", "MEM", "WB", ""] }),
      Object.freeze({ id: "I3", code: "AND R6,R7,R8", schedule: ["", "", "IF", "ID", "EX", "MEM", "WB"] }),
    ]),
    events: Object.freeze({
      4: Object.freeze({ kind: "forward", headline: "发现 RAW 相关，立即转发", detect: "SUB.EX 需要 ADD 产生的 R1", reason: "ADD 尚未进入 WB，寄存器堆里的 R1 还是旧值", handle: "把 EX/MEM 中的 ADD 结果直接送到 SUB 的 EX 输入", result: "不暂停，节省等待写回的周期", focusCells: ["0-4", "1-4"], focusStages: ["EX", "MEM"] }),
    }),
    stalls: Object.freeze([]),
    flushes: Object.freeze([]),
  }),
  loadUse: Object.freeze({
    id: "loadUse",
    title: "Load-use 停顿",
    short: "即使有转发，紧邻使用仍要停一拍",
    model: "带转发与冒险检测单元",
    instructions: Object.freeze([
      Object.freeze({ id: "I1", code: "LW R1,0(R2)", schedule: ["IF", "ID", "EX", "MEM", "WB", "", ""] }),
      Object.freeze({ id: "I2", code: "ADD R3,R1,R4", schedule: ["", "IF", "ID", "ID·停顿", "EX", "MEM", "WB"] }),
    ]),
    events: Object.freeze({
      4: Object.freeze({ kind: "stall", headline: "数据还没读出，必须停一拍", detect: "ADD 下一拍进入 EX 就要使用 R1", reason: "LW 的数据到本拍 MEM 结束时才产生，来不及供同拍 EX 使用", handle: "冻结 PC 和 IF/ID，并向 EX 插入一个气泡", result: "暂停 1 拍", focusCells: ["0-4", "1-4"], focusStages: ["ID", "EX", "MEM"], bubbleStage: "EX" }),
      5: Object.freeze({ kind: "forward", headline: "停顿后数据已经可以转发", detect: "LW 的数据已位于 MEM/WB", reason: "ADD 现在才进入 EX", handle: "从 MEM/WB 把 R1 转发给 ADD", result: "继续执行，不再额外暂停", focusCells: ["0-5", "1-5"], focusStages: ["EX", "WB"] }),
    }),
    stalls: Object.freeze([{ cycle: 4, count: 1 }]),
    flushes: Object.freeze([]),
  }),
  branch: Object.freeze({
    id: "branch",
    title: "分支冲刷",
    short: "BEQ 在 EX 判定跳转，作废两条错误指令",
    model: "默认顺序取指，分支在 EX 阶段确定",
    instructions: Object.freeze([
      Object.freeze({ id: "I1", code: "BEQ R1,R2,L", schedule: ["IF", "ID", "EX", "MEM", "WB", "", "", ""] }),
      Object.freeze({ id: "I2", code: "ADD R3,R4,R5", role: "错误路径", discarded: true, schedule: ["", "IF", "ID", "冲刷", "", "", "", ""] }),
      Object.freeze({ id: "I3", code: "SUB R6,R7,R8", role: "错误路径", discarded: true, schedule: ["", "", "IF", "冲刷", "", "", "", ""] }),
      Object.freeze({ id: "L", code: "OR R9,R10,R11", role: "跳转目标", schedule: ["", "", "", "IF", "ID", "EX", "MEM", "WB"] }),
    ]),
    events: Object.freeze({
      3: Object.freeze({ kind: "flush", headline: "BEQ 在 EX 判断为跳转成功", detect: "BEQ 得到 R1=R2，目标地址为 L", reason: "ADD 已在 ID、SUB 已在 IF，但它们属于顺序地址的错误路径", handle: "作废 IF/ID 中两条指令，把 PC 改为 L", result: "冲刷 2 条指令", focusCells: ["0-3", "1-3", "2-3"], focusStages: ["IF", "ID", "EX"] }),
      4: Object.freeze({ kind: "flush", headline: "清空错误路径并从 L 重新取指", detect: "ADD、SUB 标记为冲刷", reason: "它们尚未产生体系结构可见结果", handle: "目标指令 OR 从 IF 进入流水线", result: "分支代价为 2 拍", focusCells: ["1-4", "2-4", "3-4"], focusStages: ["IF"] }),
    }),
    stalls: Object.freeze([]),
    flushes: Object.freeze([{ cycle: 3, count: 2 }]),
  }),
  structural: Object.freeze({
    id: "structural",
    title: "结构冲突",
    short: "单端口存储器无法同时取指和访存",
    model: "本小节切换为指令、数据共用单端口存储器",
    instructions: Object.freeze([
      Object.freeze({ id: "I1", code: "LW R1,0(R2)", schedule: ["IF", "ID", "EX", "MEM", "WB", "", "", "", ""] }),
      Object.freeze({ id: "I2", code: "ADD R3,R4,R5", schedule: ["", "IF", "ID", "EX", "MEM", "WB", "", "", ""] }),
      Object.freeze({ id: "I3", code: "SUB R6,R7,R8", schedule: ["", "", "IF", "ID", "EX", "MEM", "WB", "", ""] }),
      Object.freeze({ id: "I4", code: "AND R9,R10,R11", schedule: ["", "", "", "IF·等待", "IF", "ID", "EX", "MEM", "WB"] }),
    ]),
    events: Object.freeze({
      4: Object.freeze({ kind: "structural", headline: "两项工作争用同一个存储器端口", detect: "LW.MEM 与下一条指令 IF 同时申请存储器", reason: "统一存储器只有一个端口，一拍只能服务一次访问", handle: "让 IF 等待一拍；也可通过分离指令 / 数据存储器消除冲突", result: "取指暂停 1 拍", focusCells: ["0-4", "3-4"], focusStages: ["IF", "MEM"] }),
    }),
    stalls: Object.freeze([{ cycle: 4, count: 1 }]),
    flushes: Object.freeze([]),
  }),
});

function coPipelineStageFromCell(cell) {
  return CO_PIPELINE_STAGES.find((stage) => String(cell || "").startsWith(stage.id))?.id || "";
}

function coPipelineDefaultEvent(scenario, cycle) {
  const occupied = scenario.instructions
    .map((instruction) => ({ instruction, cell: instruction.schedule[cycle - 1] }))
    .filter((item) => item.cell && !String(item.cell).includes("冲刷"));
  const summary = occupied.length
    ? occupied.map((item) => `${item.instruction.id}.${item.cell}`).join("、")
    : "当前没有有效指令占用流水段";
  return {
    kind: "clear",
    headline: cycle === 1 ? "第一条指令进入 IF" : "本拍没有检测到冲突",
    detect: summary,
    reason: "本拍使用的硬件资源互不冲突，操作数也已经就绪",
    handle: "时钟到来后，各条指令同时向下一段推进",
    result: "无需暂停、转发或冲刷",
    focusCells: [],
    focusStages: [],
  };
}

function coPipelineEvent(scenario, cycle) {
  return scenario.events[cycle] || coPipelineDefaultEvent(scenario, cycle);
}

function coPipelineStageStrip(scenario, cycle, event) {
  const stages = CO_PIPELINE_STAGES.map((stage) => {
    const occupant = scenario.instructions.find((instruction) => coPipelineStageFromCell(instruction.schedule[cycle - 1]) === stage.id);
    const bubble = event.bubbleStage === stage.id;
    const focused = event.focusStages.includes(stage.id);
    const state = bubble ? "is-bubble" : focused ? `is-hazard is-${event.kind}` : occupant ? "is-active" : "";
    const value = bubble ? "气泡" : occupant ? `${occupant.id} · ${instructionCellLabel(occupant.schedule[cycle - 1])}` : "空闲";
    return `<div class="co-pipeline-stage ${state}"><span>${stage.id}</span><strong>${escapeHtml(stage.label)}</strong><small>${escapeHtml(stage.note)}</small><em>${escapeHtml(value)}</em></div>`;
  }).join("");
  return `<section class="co-pipeline-stage-strip"><header><span>当前时钟</span><strong>C${cycle}</strong><small>${escapeHtml(scenario.model)}</small></header>${stages}</section>`;
}

function instructionCellLabel(cell) {
  if (!cell) return "空闲";
  if (cell === "ID·停顿") return "ID 停顿";
  if (cell === "IF·等待") return "IF 等待";
  return cell;
}

function coPipelineCellClass(cell, rowIndex, cycle, currentCycle, event) {
  const classes = ["co-pipeline-cell"];
  if (cycle === currentCycle) classes.push("is-column-current");
  if (!cell || cycle > currentCycle) return classes.join(" ");
  if (String(cell).includes("冲刷")) classes.push("is-flush");
  else if (String(cell).includes("停顿") || String(cell).includes("等待")) classes.push("is-stall");
  else if (cycle === currentCycle) classes.push("is-current");
  else classes.push("is-done");
  if (event.focusCells.includes(`${rowIndex}-${cycle}`)) classes.push("is-focus");
  return classes.join(" ");
}

function coPipelineGrid(scenario, cycle, event) {
  const maxCycles = Math.max(...scenario.instructions.map((instruction) => instruction.schedule.length));
  const headers = Array.from({ length: maxCycles }, (_, index) => `<div class="co-pipeline-cycle-head ${index + 1 === cycle ? "is-current" : ""}">C${index + 1}</div>`).join("");
  const rows = scenario.instructions.map((instruction, rowIndex) => {
    const label = `<div class="co-pipeline-instruction ${instruction.discarded && cycle >= 3 ? "is-discarded" : ""}"><span>${escapeHtml(instruction.id)}</span><strong>${escapeHtml(instruction.code)}</strong>${instruction.role ? `<small>${escapeHtml(instruction.role)}</small>` : ""}</div>`;
    const cells = Array.from({ length: maxCycles }, (_, index) => {
      const cellCycle = index + 1;
      const raw = instruction.schedule[index] || "";
      const visible = cellCycle <= cycle;
      const display = visible && raw ? instructionCellLabel(raw) : "";
      return `<div class="${coPipelineCellClass(raw, rowIndex, cellCycle, cycle, event)}"><strong>${display ? escapeHtml(display) : "·"}</strong><small>${display ? (cellCycle === cycle ? "本拍" : "完成") : ""}</small></div>`;
    }).join("");
    return `${label}${cells}`;
  }).join("");
  return `<section class="co-pipeline-grid-section"><header><div><span>指令 × 时钟周期</span><strong>${escapeHtml(scenario.title)}</strong></div><small>未来周期保持空白；每点一次“下一步”只推进一个时钟</small></header><div class="co-pipeline-grid" style="--pipeline-cycles:${maxCycles}"><div class="co-pipeline-grid-corner">指令</div>${headers}${rows}</div></section>`;
}

function coPipelineEventBand(event) {
  const items = [
    ["检测到什么", event.detect],
    ["为什么会这样", event.reason],
    ["本拍如何处理", event.handle],
    ["造成什么结果", event.result],
  ];
  return `<section class="co-pipeline-event is-${event.kind}"><header><span>本拍判定</span><strong>${escapeHtml(event.headline)}</strong></header><div>${items.map(([label, value], index) => `<article class="${index === 2 ? "is-decision" : ""}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("")}</div></section>`;
}

function coPipelineMetrics(scenario, cycle) {
  const usefulInstructions = scenario.instructions.filter((instruction) => !instruction.discarded);
  const committed = usefulInstructions.filter((instruction) => {
    const finishCycle = instruction.schedule.findIndex((cell) => cell === "WB") + 1;
    return finishCycle > 0 && finishCycle <= cycle;
  }).length;
  const stalls = scenario.stalls.filter((item) => item.cycle <= cycle).reduce((sum, item) => sum + item.count, 0);
  const flushes = scenario.flushes.filter((item) => item.cycle <= cycle).reduce((sum, item) => sum + item.count, 0);
  const maxCycles = Math.max(...scenario.instructions.map((instruction) => instruction.schedule.length));
  const final = cycle === maxCycles;
  const lastMetric = final ? `本例 CPI=${(maxCycles / usefulInstructions.length).toFixed(2)}` : `已完成 ${committed} 条`;
  return `<footer class="co-pipeline-metrics"><span><strong>C${cycle}</strong>当前周期</span><span><strong>${stalls}</strong>累计暂停</span><span><strong>${flushes}</strong>累计冲刷</span><span><strong>${escapeHtml(lastMetric)}</strong>${final ? "含装入 / 排空" : "尚未结束"}</span><p>短序列 CPI 会受装入和排空影响；指令足够多且无冲突时，稳定 CPI 才趋近 1。</p></footer>`;
}

function coPipelineVisual(scenario, cycle) {
  const event = coPipelineEvent(scenario, cycle);
  return `<article class="co-pipeline-visual">${coPipelineStageStrip(scenario, cycle, event)}${coPipelineGrid(scenario, cycle, event)}${coPipelineEventBand(event)}${coPipelineMetrics(scenario, cycle)}</article>`;
}

class CoPipelineLab extends CoBaseLab {
  constructor() {
    super("理想流水 · 等待第一条指令进入 IF");
  }

  run(scenarioId = "ideal") {
    const scenario = CO_PIPELINE_SCENARIOS[scenarioId] || CO_PIPELINE_SCENARIOS.ideal;
    const maxCycles = Math.max(...scenario.instructions.map((instruction) => instruction.schedule.length));
    const steps = Array.from({ length: maxCycles }, (_, index) => {
      const cycle = index + 1;
      const event = coPipelineEvent(scenario, cycle);
      const step = demoStep(
        scenario.title,
        `时钟 C${cycle}：${event.headline}`,
        `${event.detect}。${event.handle}。`,
        `${event.reason}；${event.result}。`,
        coPipelineVisual(scenario, cycle),
      );
      step.summary = `${scenario.title} · C${cycle}/${maxCycles} · ${event.result}`;
      return step;
    });
    this.lastSummary = `${scenario.title} · 共 ${maxCycles} 个时钟周期`;
    return steps;
  }
}

const CO_INSTRUCTION_MODULE_IDS = Object.freeze([
  "co-instruction-encoding",
  "co-instruction-pc",
  "co-data-addressing",
  "co-assembly-reading",
  "co-control-flow",
  "co-function-call",
  "co-cisc-risc",
]);

function coInstructionProcess(items, activeIndex) {
  return `<ol class="co-instruction-process">${items.map((item, index) => {
    const state = index < activeIndex ? "is-done" : index === activeIndex ? "is-active" : "";
    return `<li class="${state}" aria-current="${index === activeIndex ? "step" : "false"}"><span>${String(index + 1).padStart(2, "0")}</span><strong>${escapeHtml(item)}</strong></li>`;
  }).join("")}</ol>`;
}

function coInstructionVisual({ kicker, title, subtitle, process, activeIndex, body, facts = [] }) {
  return `<article class="co-instruction-visual">
    <header class="co-instruction-visual-head">
      <div><span>${escapeHtml(kicker)}</span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(subtitle)}</small></div>
      ${coInstructionProcess(process, activeIndex)}
    </header>
    <div class="co-instruction-visual-body">${body}</div>
    <footer class="co-instruction-facts">${facts.map((fact) => `<span><small>${escapeHtml(fact[0])}</small><strong>${escapeHtml(fact[1])}</strong></span>`).join("")}</footer>
  </article>`;
}

function coInstructionCode(lines, activeLines = []) {
  const active = new Set(activeLines);
  return `<pre class="co-instruction-code">${lines.map((line, index) => `<span class="${active.has(index) ? "is-active" : index < Math.min(...activeLines, Infinity) ? "is-done" : ""}"><i>${String(index + 1).padStart(2, "0")}</i><code>${escapeHtml(line)}</code></span>`).join("")}</pre>`;
}

function coInstructionRegisters(registers, active = []) {
  const activeSet = new Set(active);
  return `<dl class="co-instruction-registers">${Object.entries(registers).map(([name, value]) => `<div class="${activeSet.has(name) ? "is-active" : ""}"><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>`;
}

function coInstructionMemory(rows, active = [], noteLabel = "说明") {
  const activeSet = new Set(active.map(String));
  return `<div class="co-instruction-memory"><header><span>地址</span><span>内容</span><span>${escapeHtml(noteLabel)}</span></header>${rows.map(([address, value, note = ""]) => `<div class="${activeSet.has(String(address)) ? "is-active" : ""}"><code>${escapeHtml(address)}</code><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`).join("")}</div>`;
}

function coInstructionArrow(label, active = true) {
  return `<div class="co-instruction-arrow ${active ? "is-active" : ""}"><span>${escapeHtml(label)}</span><i aria-hidden="true">→</i></div>`;
}

class CoInstructionScenarioLab extends CoBaseLab {
  constructor(summary, scenarios, defaultScenario, renderer) {
    super(summary);
    this.scenarios = scenarios;
    this.activeScenario = defaultScenario;
    this.renderer = renderer;
  }

  run(scenarioId = this.activeScenario) {
    const scenario = this.scenarios[scenarioId] || this.scenarios[this.activeScenario];
    this.activeScenario = scenario.id;
    const steps = scenario.frames.map((frame, index) => {
      const step = demoStep(
        scenario.label,
        frame.title,
        frame.text,
        frame.invariant,
        this.renderer(scenario, frame, index),
      );
      step.summary = `${scenario.label} · ${index + 1}/${scenario.frames.length} · ${frame.summary || frame.title}`;
      return step;
    });
    this.lastSummary = `${scenario.label} · 共 ${steps.length} 步`;
    return steps;
  }
}

const CO_ENCODING_ADDRESS_ROWS = Object.freeze([
  { addresses: 4, format: "OP | A1 | A2 | A3 | A4", memory: "4 次", note: "取指 + 读 A1 + 读 A2 + 写 A3；A4 只改 PC" },
  { addresses: 3, format: "OP | A1 | A2 | A3", memory: "4 次", note: "取指 + 读 A1 + 读 A2 + 写 A3" },
  { addresses: 2, format: "OP | A1 | A2", memory: "4 次", note: "取指 + 读 A1 + 读 A2 + 写 A1" },
  { addresses: 1, format: "OP | A1", memory: "2 次", note: "取指 + 读 A1；结果留在 ACC" },
  { addresses: 0, format: "OP", memory: "1 / 4 次", note: "无操作数：仅取指 1 次；内存栈运算：取指 + 读二写一" },
]);

const CO_ENCODING_MODEL = Object.freeze({
  wordBits: 16,
  fieldBits: 4,
  branchCount: 16,
  labels: Object.freeze(["三地址", "二地址", "一地址", "零地址"]),
  operandFields: Object.freeze(["0101", "0110", "0111"]),
});

function coEncodingBits(value) {
  return value.toString(2).padStart(CO_ENCODING_MODEL.fieldBits, "0");
}

function coEncodingGrouped(code) {
  return code.match(/.{1,4}/g)?.join(" ") || "无前缀";
}

// 每层只展开上一层未分配的前缀，槽位、账本与译码共用同一份编码数据。
function coEncodingBuildScenario(id, label, short, allocation, examples) {
  const model = CO_ENCODING_MODEL;
  let parents = [""];
  const levels = allocation.map((used, index) => {
    const codes = parents.flatMap((prefix) =>
      Array.from({ length: model.branchCount }, (_, suffix) => prefix + coEncodingBits(suffix)));
    if (used > codes.length) throw new Error("扩展操作码分配超出本层容量");
    const assigned = codes.slice(0, used);
    const reserved = codes.slice(used);
    const level = Object.freeze({
      index, label: model.labels[index], opcodeBits: (index + 1) * model.fieldBits,
      addressCount: allocation.length - index - 1,
      parents: Object.freeze([...parents]), codes: Object.freeze(codes),
      assigned: Object.freeze(assigned), reserved: Object.freeze(reserved),
      capacity: codes.length, used, nextCapacity: reserved.length * model.branchCount,
    });
    parents = reserved;
    return level;
  });
  const opcodes = levels.flatMap((level) => level.assigned);
  const unique = new Set(opcodes).size === opcodes.length;
  const prefixFree = opcodes.every((code) => !opcodes.some((other) => other !== code && other.startsWith(code)));
  const coveredWords = levels.reduce((sum, level) => sum + level.used * (2 ** (model.wordBits - level.opcodeBits)), 0);
  if (!unique || !prefixFree || coveredWords !== 2 ** model.wordBits) {
    throw new Error("扩展操作码存在重复、前缀冲突或容量缺口");
  }
  const samples = examples.map((opcode, index) => {
    const level = levels[index];
    if (!level.assigned.includes(opcode)) throw new Error("译码示例不属于对应操作码层");
    return Object.freeze({
      opcode, word: opcode + model.operandFields.slice(0, level.addressCount).join(""),
      stopIndex: index, label: level.label,
    });
  });
  const frames = levels.map((level) => {
    const prefixCount = level.parents.length;
    const remaining = level.reserved.length;
    return Object.freeze({
      kind: "allocate", levelIndex: level.index,
      title: `${level.label}：用 ${level.used} 种，留 ${remaining} 个前缀`,
      text: level.index === 0
        ? "一条指令固定 16 位。三个地址各占 4 位，操作码只能先用最左侧的 4 位。"
        : `上一层留下 ${prefixCount} 个前缀；每个前缀再接 4 位，就各有 16 种新组合。`,
      invariant: remaining
        ? `这 ${remaining} 个保留前缀还不是完整操作码；只有它们可以继续向后扩展。`
        : "本层全部分配，16 位都属于操作码，不再含地址字段，也不再向后扩展。",
    });
  });
  frames.push(Object.freeze({
    kind: "decode", title: "CPU 译码：遇到保留前缀才继续检查",
    text: "16 位指令已经取入 IR；这里分组检查操作码，不是分次访问主存。已分配就停止，保留才继续。",
    invariant: "停止位置唯一，剩下的位才是地址字段；短操作码不会同时成为长操作码的开头。",
  }));
  return Object.freeze({
    id, label, short, levels: Object.freeze(levels), samples: Object.freeze(samples),
    frames: Object.freeze(frames),
    audit: Object.freeze({ unique, prefixFree, coveredWords, opcodeCount: opcodes.length }),
  });
}

const CO_ENCODING_SCENARIOS = Object.freeze({
  address: {
    id: "address",
    label: "零至四地址",
    short: "地址字段与访存",
    frames: CO_ENCODING_ADDRESS_ROWS.map((row) => ({
      title: `${row.addresses} 地址指令：${row.format}`,
      text: `${row.note}。表中采用 PPT 口径，统计完成整条指令的总访存，包含 1 次取指。`,
      invariant: row.addresses === 0
        ? "零地址指令没有统一访存次数：无操作数指令仅取指；内存栈运算通常还要读两个操作数并写回结果。"
        : `地址字段越少，隐含约定越多；本例总访存 ${row.memory}（含取指）。`,
      focus: row.addresses,
      summary: `${row.addresses} 地址 · ${row.memory}`,
    })),
  },
  lengths: {
    id: "lengths",
    label: "三种字长",
    short: "指令字 / 机器字 / 存储字",
    frames: [
      { title: "指令字长：一条指令占多少位", text: "本例指令为 16 位，字段尺完整表示一条机器指令。", invariant: "指令字长由操作码、寻址方式和地址码共同决定。", focus: "instruction" },
      { title: "机器字长：CPU 一次处理多少位", text: "本例 CPU 机器字长为 32 位，寄存器和 ALU 的基本数据宽度均为 32 位。", invariant: "机器字长不等于指令字长，一条 16 位指令仍可在 32 位机器上执行。", focus: "machine" },
      { title: "存储字长：一个存储单元保存多少位", text: "本例按字节编址，一个存储单元为 8 位，因此 16 位指令占连续两个单元。", invariant: "存储字长决定每个地址对应的数据宽度。", focus: "storage" },
    ],
  },
  classic: coEncodingBuildScenario("classic", "经典 15/15/15/16", "每层留 1 个前缀，逐层扩展", [15, 15, 15, 16],
    ["0010", "11110011", "111111110010", "1111111111110110"]),
  comprehensive: coEncodingBuildScenario("comprehensive", "综合 15/12/62/32", "保留 1 → 4 → 2 个前缀", [15, 12, 62, 32],
    ["0010", "11110011", "111111010010", "1111111111100110"]),
});

function coEncodingLiveRuler(level, sample) {
  const model = CO_ENCODING_MODEL;
  const groups = sample.word.match(/.{4}/g);
  const opcodeGroups = groups.slice(0, level.index + 1);
  const addresses = groups.slice(level.index + 1);
  return `<div class="co-encoding-live-ruler">
    <div class="co-encoding-ruler-caption"><strong>${level.label}指令示例 · 对应下方蓝框编码</strong><span>${level.opcodeBits} 位 OP + ${level.addressCount} × 4 位地址 = 16 位</span></div>
    <div class="co-encoding-bit-numbers">${Array.from({ length: model.wordBits }, (_, index) => `<span>${model.wordBits - index - 1}</span>`).join("")}</div>
    <div class="co-encoding-word">
      <span style="--bits:${level.opcodeBits}"><strong class="co-encoding-op-groups">${opcodeGroups.map((bits, index) => `<i class="${index === level.index ? "is-new" : ""}">${bits}</i>`).join("")}</strong><small>OP · ${level.opcodeBits} 位${level.index ? "（亮色为本次扩展的 4 位）" : ""}</small></span>
      ${addresses.map((bits, index) => `<span style="--bits:${model.fieldBits}"><strong>${bits}</strong><small>A${index + 1} · 4 位地址</small></span>`).join("")}
    </div>
  </div>`;
}

function coEncodingSlots(level, exampleOpcode) {
  const assigned = new Set(level.assigned);
  return `<div class="co-encoding-slots" data-groups="${level.parents.length}" tabindex="0" role="group" aria-label="编码槽，窄屏可横向滚动">${level.parents.map((prefix) => {
    const codes = Array.from({ length: CO_ENCODING_MODEL.branchCount }, (_, suffix) => prefix + coEncodingBits(suffix));
    const used = codes.filter((code) => assigned.has(code)).length;
    return `<div class="co-encoding-slot-group">
      <header><code>${prefix ? `固定前缀 ${coEncodingGrouped(prefix)}` : "最左侧 4 位 · 无需前缀"}</code><strong>已用 ${used} / 保留 ${codes.length - used}</strong></header>
      <div class="co-encoding-slot-row">${codes.map((code, suffix) => {
        const isUsed = assigned.has(code);
        const state = isUsed ? "已用" : "保留";
        const isExample = code === exampleOpcode;
        return `<span class="co-encoding-slot ${isUsed ? "is-used" : "is-reserved"} ${isExample ? "is-example" : ""}" aria-label="${coEncodingGrouped(code)}，${state}${isExample ? "，指令示例" : ""}"><code>${coEncodingBits(suffix)}</code><small>${isExample ? "示例" : state}</small></span>`;
      }).join("")}</div>
    </div>`;
  }).join("")}</div>`;
}

function coEncodingAllocation(scenario, frame) {
  const level = scenario.levels[frame.levelIndex];
  const reservedCount = level.reserved.length;
  const formation = level.index ? `${level.parents.length} × 16 = ${level.capacity}` : "2⁴ = 16";
  return `${coEncodingLiveRuler(level, scenario.samples[frame.levelIndex])}
    <div class="co-encoding-allocation-layout">
      <section class="co-encoding-space" aria-label="本层操作码分配">
        <header><h4>${level.label}操作码的分配</h4><p>固定前缀 + 格内 4 位 = 本层编码；一格一种组合。</p></header>
        <div class="co-encoding-parent-strip">${level.index
          ? `${level.parents.map((prefix) => `<code>${coEncodingGrouped(prefix)}</code>`).join("")}<span>↓ 每个保留前缀接上 0000～1111</span>`
          : "<span>从最左侧开始：4 位共有 16 种组合，先分配三地址操作码。</span>"}</div>
        ${coEncodingSlots(level, scenario.samples[frame.levelIndex].opcode)}
        ${level.parents.length <= 2 ? `<div class="co-encoding-boundary"><h4>${reservedCount ? "边界对照：什么时候停止识别？" : "全部分配：读满 16 位即可停止"}</h4>
          <div class="is-used"><code>${coEncodingGrouped(level.assigned.at(-1))}</code><strong>已用 · 停止</strong><p>识别为${level.label}操作码${level.addressCount ? `，后面 ${level.addressCount * CO_ENCODING_MODEL.fieldBits} 位是地址字段。` : "，后面没有地址字段。"}</p></div>
          ${reservedCount ? `<div class="is-reserved"><code>${coEncodingGrouped(level.reserved[0])}</code><strong>保留 · 继续</strong><p>不能作为${level.label}操作码，需检查下一组 4 位。</p></div>` : ""}
        </div>` : ""}
        <footer class="co-encoding-legend">${level.parents.length > 2
          ? `<span class="is-used"><code>${coEncodingGrouped(level.assigned.at(-1))}</code> 已用 · 停止</span><span class="is-reserved"><code>${coEncodingGrouped(level.reserved[0])}</code> 保留 · 继续</span>`
          : '<span class="is-used">已用：到这里就是操作码</span><span class="is-reserved">保留：把下一组 4 位纳入判断</span>'}</footer>
      </section>
      <aside class="co-encoding-math" aria-label="当前分配算式">
        <h4>本拍算式</h4>
        <dl><div><dt>本层可用</dt><dd>${formation}</dd></div><div><dt>分配给${level.label}</dt><dd>${level.used} 种</dd></div><div><dt>保留前缀</dt><dd>${level.capacity} − ${level.used} = ${reservedCount}</dd></div></dl>
        <div class="co-encoding-next"><h4>${reservedCount ? `下一层 · ${scenario.levels[level.index + 1].label}` : "没有下一层"}</h4><strong>${reservedCount ? `${reservedCount} × 16 = ${level.nextCapacity}` : "0 个保留前缀"}</strong><p>${reservedCount ? "每个保留前缀多接 4 位，各展开 16 种组合。" : "操作码已经占满 16 位，剩余编码空间为 0。"}</p></div>
        <p class="co-encoding-rule">${level.index ? "指令总长没有变；地址字段少一个，操作码就多 4 位。" : "保留不等于浪费：它是更长操作码的入口。"}</p>
      </aside>
    </div>`;
}

function coEncodingDecode(scenario) {
  const rows = scenario.samples.map((sample) => {
    const chunks = sample.word.match(/.{4}/g);
    // 使用已分配集合实际译码，而不是根据示例名称硬编码停止位置。
    const stopIndex = scenario.levels.findIndex((level) => level.assigned.includes(sample.word.slice(0, level.opcodeBits)));
    return `<div class="co-encoding-decode-row">
      <div class="co-encoding-sample"><code>${chunks.map((chunk, index) => `<span class="${index > stopIndex ? "is-data" : "is-op"}">${chunk}</span>`).join("")}</code><small>蓝色 OP · 灰色地址字段</small></div>
      <div class="co-encoding-decode-path">${scenario.levels.map((level, index) => {
        const state = index < stopIndex ? "is-pass" : index === stopIndex ? "is-stop" : "is-data";
        const meaning = index < stopIndex ? "保留 → 继续" : index === stopIndex ? "已分配 · 停止" : `地址字段 A${index - stopIndex}`;
        return `<span class="${state}"><code>${index <= stopIndex ? coEncodingGrouped(sample.word.slice(0, level.opcodeBits)) : chunks[index]}</code><small>${meaning}</small></span>`;
      }).join("")}</div>
      <strong>${sample.label}<small>OP ${scenario.levels[stopIndex].opcodeBits} 位</small></strong>
    </div>`;
  }).join("");
  return `<section class="co-encoding-decoder" tabindex="0" aria-label="四条指令的译码路径">
    <header><strong>IR 中的指令（二进制）</strong><div><span>检查前 4 位</span><span>检查前 8 位</span><span>检查前 12 位</span><span>检查前 16 位</span></div><strong>识别结果</strong></header>
    ${rows}
  </section><div class="co-encoding-proof"><strong>已分配的短码，不再成为更长操作码的前缀</strong><p>${scenario.audit.opcodeCount} 种操作码覆盖全部 ${scenario.audit.coveredWords.toLocaleString("en-US")} 种 16 位机器字组合（含地址位）。这是 PPT 的一种可行分配，并非唯一方案。</p></div>`;
}

function coEncodingExpansionVisual(scenario, frame, frameIndex) {
  const stages = [...CO_ENCODING_MODEL.labels, "译码验证"];
  const allocated = scenario.levels.filter((level) => level.index <= frameIndex);
  const count = allocated.reduce((sum, level) => sum + level.used, 0);
  return `<article class="co-encoding-demo">
    <header class="co-encoding-heading"><div><h2>${escapeHtml(scenario.label)}</h2><p>16 位指令 · 每个地址字段 4 位</p></div>
      <ol class="co-encoding-stages">${stages.map((label, index) => `<li class="${index === frameIndex ? "is-active" : index < frameIndex ? "is-done" : ""}" aria-current="${index === frameIndex ? "step" : "false"}"><span>${index + 1}</span><strong>${label}</strong></li>`).join("")}</ol>
    </header>
    <section class="co-encoding-workspace ${frame.kind === "decode" ? "is-decoding" : ""}">
      <div class="co-encoding-explanation"><h3>${escapeHtml(frame.title)}</h3><p>${escapeHtml(frame.text)}</p></div>
      ${frame.kind === "decode" ? coEncodingDecode(scenario) : coEncodingAllocation(scenario, frame)}
    </section>
    <footer class="co-encoding-summary"><strong>${escapeHtml(frame.invariant)}</strong><p>已分配操作码 ${count} 种 · ${scenario.levels.map((level) => level.index <= frameIndex ? level.used : "待分配").join(" / ")}</p></footer>
  </article>`;
}

function coEncodingVisual(scenario, frame, frameIndex) {
  if (scenario.levels) return coEncodingExpansionVisual(scenario, frame, frameIndex);
  let body = "";
  let facts = [];
  if (scenario.id === "address") {
    body = `<div class="co-encoding-concept-format"><strong>${frame.focus} 地址指令</strong><code>${escapeHtml(frame.title.split("：")[1])}</code><span>只比较字段的数量与职责，不限定指令字长</span></div><section class="co-encoding-address-table"><header><span>地址数</span><span>典型格式</span><span>总访存（含取指）</span><span>访存构成 / 隐含信息</span></header>${CO_ENCODING_ADDRESS_ROWS.map((row) => `<div class="${row.addresses === frame.focus ? "is-active" : ""}"><strong>${row.addresses} 地址</strong><code>${escapeHtml(row.format)}</code><b>${row.memory}</b><small>${escapeHtml(row.note)}</small></div>`).join("")}</section>`;
    facts = [["当前格式", frame.title.split("：")[1]], ["统计口径", "完成整条指令，包含取指"], ["关键变化", "地址少 → 隐含约定多"]];
  } else if (scenario.id === "lengths") {
    const items = [
      ["instruction", "指令字长", "16 bit", "一条指令", "OP + 地址码"],
      ["machine", "机器字长", "32 bit", "CPU 一次处理", "寄存器 / ALU"],
      ["storage", "存储字长", "8 bit", "一个编址单元", "按字节编址"],
    ];
    body = `<section class="co-word-lengths">${items.map(([id, label, value, unit, note]) => `<article class="${frame.focus === id ? "is-active" : ""}"><span>${label}</span><strong>${value}</strong><small>${unit}</small><em>${note}</em></article>`).join("")}</section><div class="co-word-length-relation"><strong>一条 16 位指令</strong><span>占</span><strong>2 个 8 位存储单元</strong><span>由</span><strong>32 位 CPU 执行</strong></div>`;
    facts = [["不要混同", "三种字长描述三个问题"], ["本例", "16 / 32 / 8 bit"], ["编址", "地址每次跨 1 字节"]];
  }
  return coInstructionVisual({ kicker: scenario.id === "address" ? "地址数量概念模型" : "三种字长教学模型", title: scenario.label, subtitle: scenario.short, process: scenario.frames.map((item) => item.title), activeIndex: frameIndex, body, facts });
}

class CoInstructionEncodingLab extends CoInstructionScenarioLab {
  constructor() { super("扩展操作码 · 从三地址开始", CO_ENCODING_SCENARIOS, "classic", coEncodingVisual); }
}

const CO_PC_PROGRAM = Object.freeze([
  [0, "LDA 1000"], [1, "ADD 1001"], [2, "DEC 1200"], [3, "JMP 7"],
  [4, "LDA 2000"], [5, "SUB 2001"], [6, "INC"], [7, "LDA 1100"],
]);

const CO_PC_SCENARIOS = Object.freeze({
  word: {
    id: "word", label: "按字编址", short: "固定 16 位 · PC+1",
    frames: [
      { title: "PC=0，指出第 0 个指令字", text: "地址 0 对应一个完整的 16 位指令字，取出 LDA 1000。", invariant: "按字编址：每个地址就是一个完整指令字。", pc: 0, next: 1, length: "1 个指令字", current: 0 },
      { title: "取指后 PC=1", text: "PC 加 1，指向第 1 个指令字 ADD 1001。", invariant: "顺序下一地址 = 当前 PC + 1。", pc: 1, next: 2, length: "1 个指令字", current: 1 },
      { title: "继续顺序执行到 DEC", text: "ADD 取出后 PC 再加 1，下一条位于地址 2。", invariant: "这里的 +1 不是加 1 字节，而是跨过 1 个指令字。", pc: 2, next: 3, length: "1 个指令字", current: 2 },
    ],
  },
  byte: {
    id: "byte", label: "按字节编址", short: "固定 16 位 · PC+2",
    frames: [
      { title: "PC=0，读取地址 0 和 1 两个字节", text: "一条 16 位指令由两个连续的 8 位存储单元组成。", invariant: "按字节编址：16 bit = 2 byte。", pc: 0, next: 2, length: "2 字节", current: 0 },
      { title: "取指后 PC=2", text: "PC 跨过两个字节，指向下一条 16 位指令。", invariant: "固定 16 位指令的顺序下一地址 = PC + 2。", pc: 2, next: 4, length: "2 字节", current: 1 },
      { title: "下一条仍跨 2 字节", text: "每条指令长度固定，因此加法器每次都给 PC 加 2。", invariant: "固定长度使下一地址计算简单。", pc: 4, next: 6, length: "2 字节", current: 2 },
    ],
  },
  variable: {
    id: "variable", label: "变长指令", short: "译码后 PC+n",
    frames: [
      { title: "先读首字节判断长度", text: "译码器从首字节得知 LDA 需要 2 字节。", invariant: "变长指令必须先确定当前指令长度 n。", pc: 0, next: 2, length: "n=2 字节", current: 0 },
      { title: "ADD 带较长地址字段，共 4 字节", text: "CPU 继续取完整条指令，然后把 PC 从 2 更新为 6。", invariant: "顺序下一地址 = 当前地址 + 当前指令长度 n。", pc: 2, next: 6, length: "n=4 字节", current: 2 },
      { title: "短指令 INC 只有 1 字节", text: "长度不是全局常量；每次译码后得到新的 n。", invariant: "PC+n 中的 n 由当前指令决定。", pc: 6, next: 7, length: "n=1 字节", current: 6 },
    ],
  },
  jump: {
    id: "jump", label: "显式转移", short: "JMP 7 覆盖顺序地址",
    frames: [
      { title: "PC=3，取出 JMP 7", text: "取指阶段仍按顺序先计算下一地址 4。", invariant: "取指和执行是两个时刻；取指时先形成顺序地址。", pc: 3, next: 4, sequentialFormula: "3 + 1 = 4", length: "1 个指令字", current: 3, source: "顺序 +1" },
      { title: "译码得到转移目标 7", text: "控制器识别 JMP，并把指令地址码 7 送到下一地址选择器。", invariant: "目标 7 是第 7 个指令字，不是数据 7。", pc: 4, next: 7, sequentialFormula: "已形成候选 4", length: "目标地址 7", current: 3, source: "JMP 目标" },
      { title: "执行 JMP：PC←7", text: "选择器放弃顺序地址 4，PC 改写为 7。", invariant: "显式转移覆盖已经计算出的顺序地址。", pc: 7, next: 7, sequentialFormula: "候选 4（已放弃）", length: "跳转完成", current: 7, source: "JMP 目标" },
    ],
  },
});

function coPcVisual(scenario, frame, frameIndex) {
  const program = scenario.id === "variable"
    ? [[0, "LDA 1000"], [2, "ADD 1001"], [6, "INC"], [7, "JMP 12"]].map(([address, instruction]) => [`${address}（第 ${address} 字节）`, instruction, address === frame.current ? "当前" : ""])
    : scenario.id === "byte"
      ? CO_PC_PROGRAM.map(([address, instruction], index) => [`${index * 2}（第 ${index * 2} 字节）`, instruction, index === frame.current ? "当前" : ""])
      : CO_PC_PROGRAM.map(([address, instruction]) => [`${address}（第 ${address} 个指令字）`, instruction, address === frame.current ? "当前" : ""]);
  const body = `<section class="co-pc-layout">
    <div class="co-pc-register"><span>程序计数器</span><strong>PC = ${frame.pc}</strong><small>${scenario.id === "word" || scenario.id === "jump" ? `第 ${frame.pc} 个指令字` : `第 ${frame.pc} 个字节`}</small></div>
    ${coInstructionArrow("地址总线")}
    ${coInstructionMemory(program.map(([address, value, note]) => [address, value, note]), program.filter((row) => row[2]).map((row) => row[0]))}
    <div class="co-pc-next"><span>下一地址选择器</span><div><code>顺序地址</code><strong>${frame.sequentialFormula || `${frame.pc} + ${scenario.id === "word" ? 1 : frame.next - frame.pc} = ${frame.next}`}</strong></div><div class="${scenario.id === "jump" && frameIndex > 0 ? "is-active" : ""}"><code>转移目标</code><strong>${scenario.id === "jump" ? "7" : "无"}</strong></div><b>输出 → ${frame.next}</b></div>
  </section>`;
  return coInstructionVisual({ kicker: "指令寻址", title: scenario.label, subtitle: scenario.short, process: scenario.frames.map((item) => item.title), activeIndex: frameIndex, body, facts: [["当前 PC", String(frame.pc)], ["当前长度", frame.length], ["下一地址", String(frame.next)], ["选择来源", frame.source || "顺序地址"]] });
}

class CoInstructionPcLab extends CoInstructionScenarioLab {
  constructor() { super("按字编址 · 等待取指", CO_PC_SCENARIOS, "word", coPcVisual); }
}

const CO_ADDRESSING_SHARED_MEMORY = Object.freeze([
  [7, "3", "直接寻址的操作数"],
  [8, "9", "间接寻址保存的地址"],
  [9, "3", "间接寻址的操作数"],
]);

const CO_ADDRESSING_ARRAY = Object.freeze([2, 3, 1, 4, 2, 5, 1, 3, 2, 4]);

const CO_ADDRESSING_SCENARIOS = Object.freeze({
  direct: {
    id: "direct", group: "原理教学 · 基础", label: "直接寻址", short: "A=7 → M[7]=3",
    frames: [
      { title: "识别指令 LOAD 7", text: "地址字段 A=7，寻址特征说明采用直接寻址。", invariant: "形式地址来自指令，但它还不是操作数。", mode: "直接", instruction: "LOAD 7", a: 7, ea: "待定", operand: "待定", visits: 0, active: "instruction", activeMemory: [] },
      { title: "形成有效地址 EA=A=7", text: "直接寻址不再查指针，形式地址本身就是有效地址。", invariant: "EA=A=7。", mode: "直接", instruction: "LOAD 7", a: 7, ea: 7, operand: "待取", visits: 0, active: "ea", activeMemory: [] },
      { title: "访问 M[7]，得到操作数 3", text: "沿地址 7 访问主存一次，把内容 3 送入 ACC。", invariant: "直接寻址执行阶段访存 1 次。", mode: "直接", instruction: "LOAD 7", a: 7, ea: 7, operand: 3, visits: 1, active: "memory", activeMemory: [7] },
    ],
  },
  indirect: {
    id: "indirect", group: "原理教学 · 基础", label: "间接寻址", short: "A=8 → M[8]=9 → M[9]=3",
    frames: [
      { title: "识别指令 LOAD @8", text: "符号 @ 表示地址 8 中存放的仍是一个地址。", invariant: "间接寻址要沿主存多找一层。", mode: "间接", instruction: "LOAD @8", a: 8, ea: "待定", operand: "待定", visits: 0, active: "instruction", activeMemory: [] },
      { title: "第一次访存：M[8]=9", text: "读出数字 9，并把 9 解释为真正的有效地址 EA。", invariant: "第一次访存只得到 EA，没有得到最终操作数。", mode: "间接", instruction: "LOAD @8", a: 8, ea: 9, operand: "待取", visits: 1, active: "pointer", activeMemory: [8] },
      { title: "第二次访存：M[9]=3", text: "沿 EA=9 再访问主存，最终得到操作数 3。", invariant: "一次间接寻址执行阶段共访存 2 次。", mode: "间接", instruction: "LOAD @8", a: 8, ea: 9, operand: 3, visits: 2, active: "memory", activeMemory: [9] },
    ],
  },
  immediate: {
    id: "immediate", group: "原理教学 · 基础", label: "立即寻址", short: "LOAD #3 · 数字就在指令中",
    frames: [
      { title: "识别指令 LOAD #3", text: "# 表示立即数，数字 3 是指令的一部分。", invariant: "3 是数据，不是主存地址。", mode: "立即", instruction: "LOAD #3", literal: 3, acc: "待写入", a: "#3", ea: "无", operand: 3, visits: 0, active: "instruction" },
      { title: "译码器取出立即数 3", text: "CPU 从指令寄存器的数据字段直接取得 3。", invariant: "立即寻址不形成 EA。", mode: "立即", instruction: "LOAD #3", literal: 3, acc: "待写入", a: "#3", ea: "无", operand: 3, visits: 0, active: "literal" },
      { title: "立即数写入 ACC", text: "内部数据通路把 3 写入 ACC，全程不读取数据主存。", invariant: "立即寻址执行阶段访存 0 次。", mode: "立即", instruction: "LOAD #3", literal: 3, acc: 3, a: "#3", ea: "无", operand: 3, visits: 0, active: "acc" },
    ],
  },
  register: {
    id: "register", group: "原理教学 · 基础", label: "寄存器寻址", short: "LOAD R1 · 操作数在 CPU 内",
    frames: [
      { title: "识别指令 LOAD R1", text: "地址字段不表示主存地址，而是寄存器编号 R1。", invariant: "地址码负责选择寄存器组中的一个寄存器。", mode: "寄存器", instruction: "LOAD R1", selected: "待选择", acc: "待写入", a: "R1", ea: "无需主存地址", operand: "待取", visits: 0, active: "instruction" },
      { title: "寄存器译码器选中 R1", text: "四个寄存器中只有 R1 的读门打开，读出 R1=3。", invariant: "教材常写 EA=R1，含义是选中 R1，不是访问主存地址 1。", mode: "寄存器", instruction: "LOAD R1", selected: "R1", acc: "待写入", a: "R1", ea: "无需主存地址", operand: 3, visits: 0, active: "register" },
      { title: "R1 的内容写入 ACC", text: "操作数 3 沿 CPU 内部总线进入 ACC。", invariant: "寄存器寻址执行阶段访存 0 次。", mode: "寄存器", instruction: "LOAD R1", selected: "R1", acc: 3, a: "R1", ea: "无需主存地址", operand: 3, visits: 0, active: "acc" },
    ],
  },
  registerIndirect: {
    id: "registerIndirect", group: "原理教学 · 基础", label: "寄存器间接", short: "LOAD (R1) · R1=9 → M[9]=3",
    frames: [
      { title: "识别指令 LOAD (R1)", text: "括号表示 R1 保存的是主存地址，而不是最终操作数。", invariant: "先读寄存器，再访问主存。", mode: "寄存器间接", instruction: "LOAD (R1)", a: "R1", ea: "待定", operand: "待取", visits: 0, active: "instruction", activeMemory: [] },
      { title: "读取 R1=9，形成 EA=9", text: "寄存器内容 9 被送入地址总线。", invariant: "读取 R1 不计主存访问。", mode: "寄存器间接", instruction: "LOAD (R1)", a: "R1", ea: 9, operand: "待取", visits: 0, active: "register", activeMemory: [] },
      { title: "访问 M[9]=3", text: "沿地址 9 读取主存，得到最终操作数 3。", invariant: "寄存器间接执行阶段访存 1 次。", mode: "寄存器间接", instruction: "LOAD (R1)", a: "R1", ea: 9, operand: 3, visits: 1, active: "memory", activeMemory: [9] },
    ],
  },
  base: {
    id: "base", group: "原理教学 · 偏移", label: "基址寻址", short: "程序从 0 搬到 100，地址码仍为 5",
    frames: [
      { title: "程序原本从地址 0 开始", text: "变量 a 位于程序内部偏移 5，指令保存形式地址 A=5。", invariant: "A 描述程序内部相对位置。", mode: "基址", instruction: "LOAD 5(BR)", br: 0, a: 5, ea: 5, acc: "待取", relocated: false, visits: 0, active: "origin" },
      { title: "操作系统把程序装入地址 100", text: "整段程序搬到 100～108，但指令中的 A=5 不需要修改。", invariant: "程序整体浮动，内部偏移保持不变。", mode: "基址", instruction: "LOAD 5(BR)", br: 0, a: 5, ea: "待定", acc: "待取", relocated: true, visits: 0, active: "relocate" },
      { title: "操作系统设置 BR=100", text: "基址寄存器保存程序起始地址，由操作系统或管理程序确定。", invariant: "执行期间 BR 保持不变，A 随指令变化。", mode: "基址", instruction: "LOAD 5(BR)", br: 100, a: 5, ea: "待定", acc: "待取", relocated: true, visits: 0, active: "br" },
      { title: "计算 EA=100+5=105", text: "地址生成单元把 BR 与形式地址 A 相加。", invariant: "EA=(BR)+A=105。", mode: "基址", instruction: "LOAD 5(BR)", br: 100, a: 5, ea: 105, acc: "待取", relocated: true, visits: 0, active: "ea" },
      { title: "访问 M[105]，读出变量 a=2", text: "指令地址码仍是 5，却能访问搬迁后的变量。", invariant: "基址寻址便于程序重定位，执行阶段访存 1 次。", mode: "基址", instruction: "LOAD 5(BR)", br: 100, a: 5, ea: 105, acc: 2, relocated: true, visits: 1, active: "memory" },
    ],
  },
  index: {
    id: "index", group: "原理教学 · 偏移", label: "变址寻址", short: "数组首址 A=7，IX 沿 a[0]～a[9] 移动",
    frames: [
      { title: "固定数组首址 A=7", text: "形式地址始终保存数组开头，初始化 IX=0、ACC=0。", invariant: "变址寻址中 A 作为不变的基地址。", mode: "变址", instruction: "ADD 7(IX)", a: 7, ix: 0, ea: 7, acc: 0, visited: -1, visits: 0, active: "init", line: 0 },
      { title: "IX=0，访问 a[0]", text: "EA=7+0=7，读出 a[0]=2，ACC 更新为 2。", invariant: "EA=A+(IX)。", mode: "变址", instruction: "ADD 7(IX)", a: 7, ix: 0, ea: 7, acc: 2, visited: 0, visits: 1, active: "array", line: 2 },
      { title: "下一轮 IX=1，访问 a[1]", text: "IX=1 时再次执行同一条 ADD，EA=8，读出 a[1]=3，ACC=5。", invariant: "只改变 IX，就能让同一条指令选中下一个数组元素。", mode: "变址", instruction: "ADD 7(IX)", a: 7, ix: 1, ea: 8, acc: 5, visited: 1, visits: 1, active: "array", line: 2 },
      { title: "折叠第 3～9 次数组访问", text: "IX 依次取 2～8，每轮都执行 ADD ACC,7(IX)；七轮结束后 ACC=23。", invariant: "本步折叠了七轮，每轮数据访存 1 次，A 始终为 7。", mode: "变址", instruction: "ADD 7(IX)", a: 7, ix: 8, ea: 15, acc: 23, visited: 8, visits: 7, active: "fold", line: 2 },
      { title: "IX=9，访问最后一个元素", text: "EA=7+9=16，读出 a[9]=4，最终 ACC=27。", invariant: "同一条变址指令遍历了十个数组元素。", mode: "变址", instruction: "ADD 7(IX)", a: 7, ix: 9, ea: 16, acc: 27, visited: 9, visits: 1, active: "array", line: 2 },
      { title: "IX=10，循环退出", text: "IX 已越过最后一个下标 9；十个元素全部处理完，保存最终和 27。", invariant: "IX=10 不再选择数组单元，变址寻址特别适合数组循环。", mode: "变址", instruction: "ADD 7(IX)", a: 7, ix: 10, ea: "—", acc: 27, visited: 10, visits: 0, active: "exit", line: 4 },
    ],
  },
  relative: {
    id: "relative", group: "原理教学 · 偏移", label: "相对寻址", short: "JLT LOOP：取指后 PC=104，位移 -4",
    frames: [
      { title: "取出地址 103 的条件转移", text: "指令 JLT -4 位于循环末尾；取指完成后 PC 已指向 104。", invariant: "相对寻址使用取指后的 PC。", mode: "相对", instruction: "JLT -4", blockStart: 100, branch: 103, pc: 104, a: -4, ea: "待定", relocated: false, visits: 0, active: "fetch" },
      { title: "符号扩展位移 A=-4", text: "-4 使用补码保存在指令中，可以表示向前回跳。", invariant: "相对位移可正可负。", mode: "相对", instruction: "JLT -4", blockStart: 100, branch: 103, pc: 104, a: -4, ea: "待定", relocated: false, visits: 0, active: "offset" },
      { title: "计算目标 EA=104-4=100", text: "IX<10 时 JLT 条件成立，PC 被目标地址 100 覆盖。", invariant: "EA=(PC)+A=100。", mode: "相对", instruction: "JLT -4", blockStart: 100, branch: 103, pc: 100, a: -4, ea: 100, relocated: false, visits: 0, active: "branch" },
      { title: "循环整体搬到地址 300", text: "同一条 JLT -4 现在位于 303；取指后 PC=304，仍回跳到 300。", invariant: "304-4=300，代码浮动后位移不变。", mode: "相对", instruction: "JLT -4", blockStart: 300, branch: 303, pc: 304, a: -4, ea: 300, relocated: true, visits: 0, active: "relocate" },
    ],
  },
  stack: {
    id: "stack", group: "原理教学 · 隐含", label: "堆栈寻址", short: "0001、1001 → POP → ADD → PUSH 1010",
    frames: [
      { title: "SP=102，栈顶保存 0001", text: "地址 102 保存 0001，地址 103 保存较早压入的 1001。", invariant: "栈向低地址增长，SP 始终指向当前栈顶。", mode: "内存堆栈", visits: 0, cumulativeVisits: 0, sp: 102, stack: ["1001", "0001"], slots: { 103: ["1001", "valid"], 102: ["0001", "valid"] }, acc: "—", x: "—" },
      { title: "POP：M[102] 的 0001 → ACC", text: "先读取 SP 指向的 0001，再执行 SP←SP+1=103。", invariant: "POP 后原单元内容可能仍在，但已不属于逻辑栈。", mode: "内存堆栈", visits: 1, cumulativeVisits: 1, sp: 103, stack: ["1001"], slots: { 103: ["1001", "valid"], 102: ["0001", "stale"] }, acc: "0001", x: "—" },
      { title: "POP：M[103] 的 1001 → X", text: "再次读取栈顶，然后 SP←104，逻辑栈变为空。", invariant: "地址槽没有搬动；变化的是 SP 和单元是否仍有效。", mode: "内存堆栈", visits: 1, cumulativeVisits: 2, sp: 104, stack: [], slots: { 103: ["1001", "stale"], 102: ["0001", "stale"] }, acc: "0001", x: "1001" },
      { title: "ADD：ACC+X=1010", text: "按 4 位无符号数解释，二进制 1+9 得到 10，即 1010。", invariant: "运算在 CPU 内部完成，本步不访问主存。", mode: "内存堆栈", visits: 0, cumulativeVisits: 2, sp: 104, stack: [], slots: { 103: ["1001", "stale"], 102: ["0001", "stale"] }, acc: "1010", x: "1001" },
      { title: "PUSH：SP←103，再写入 1010", text: "先把 SP 减 1，再把结果写到 M[103]，它重新成为栈顶。", invariant: "PUSH 只写新栈顶；完整序列累计 3 次数据访存。", mode: "内存堆栈", visits: 1, cumulativeVisits: 3, sp: 103, stack: ["1010"], slots: { 103: ["1010", "valid"], 102: ["0001", "stale"] }, acc: "1010", x: "1001" },
    ],
  },
  x86: {
    id: "x86", group: "真实架构 · 综合", label: "x86 寄存器协同", short: "EIP 取指，EBX/ECX 生成地址，EAX 接收数据",
    frames: [
      { title: "EIP 指向当前机器指令", text: "在 32 位 x86 中，EIP 就是程序计数器，当前指向 0x00401000。", invariant: "EIP 管指令地址，不直接保存数据地址。", mode: "x86", active: "eip", eip: "0x00401000（当前指令）", ir: "待取指", decoded: false, ea: "待计算", eax: "?", visits: 0 },
      { title: "取出 4 字节机器码", text: "指令 Cache 返回 8B 44 8B 08；取指后 EIP 前进 4 字节。", invariant: "下一条指令地址为 0x00401004。", mode: "x86", active: "fetch", eip: "0x00401004（下一条）", ir: "8B 44 8B 08", decoded: false, ea: "待计算", eax: "?", visits: 0 },
      { title: "译码 MOV 与各地址成分", text: "目的为 EAX；数据地址由 EBX、ECX、比例 4 和位移 8 共同形成。", invariant: "EAX 是目的寄存器，不参与本次地址计算。", mode: "x86", active: "decode", eip: "0x00401004（下一条）", ir: "8B 44 8B 08", decoded: true, ea: "待计算", eax: "?", visits: 0 },
      { title: "寄存器组读出 EBX 与 ECX", text: "两个读端口同时给出 EBX=1000₁₀、ECX=3。", invariant: "EBX 提供基址，ECX 提供数组下标；这里的 1000 明确是十进制。", mode: "x86", active: "registers", eip: "0x00401004（下一条）", ir: "8B 44 8B 08", decoded: true, ea: "待计算", eax: "?", visits: 0 },
      { title: "AGU 计算 EA=1000+3×4+8", text: "地址生成单元完成比例乘法和加法，得到数据地址 1020。", invariant: "EA=1020，即十六进制 0x000003FC。", mode: "x86", active: "agu", eip: "0x00401004（下一条）", ir: "8B 44 8B 08", decoded: true, ea: "1020（0x000003FC）", eax: "?", visits: 0 },
      { title: "数据 Cache 读取连续 4 字节", text: "EA 送入数据 Cache；本例命中，从 0x3FC～0x3FF 读取 2A 00 00 00。", invariant: "这是 1 次架构级数据读请求；是否访问 DRAM 取决于 Cache 是否命中。", mode: "x86", active: "memory", eip: "0x00401004（下一条）", ir: "8B 44 8B 08", decoded: true, ea: "1020（0x000003FC）", eax: "?", visits: 1 },
      { title: "写回目的寄存器 EAX=42", text: "返回数据经写回端口进入 EAX，源主存内容保持不变。", invariant: "MOV 完成后 EIP 已经指向下一条指令。", mode: "x86", active: "eax", eip: "0x00401004（下一条）", ir: "8B 44 8B 08", decoded: true, ea: "1020（0x000003FC）", eax: 42, visits: 1 },
    ],
  },
});

function coAddressActive(frame, ...states) {
  return states.includes(frame.active) ? "is-active" : "";
}

function coAddressUnit(label, value, note, active = false, extraClass = "") {
  return `<div class="co-address-unit ${active ? "is-active" : ""} ${extraClass}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`;
}

function coAddressLessonHeader(model, purpose, typical) {
  return `<header class="co-address-purpose"><div><span>${escapeHtml(model)}</span><strong>${escapeHtml(purpose)}</strong></div><p><b>典型用途</b>${escapeHtml(typical)}</p></header>`;
}

function coAddressInstructionCard(instruction, addressLabel, addressValue, activeField) {
  return `<div class="co-address-instruction-card ${activeField === "instruction" ? "is-active" : ""}"><span>指令寄存器 IR</span><div><strong>操作码</strong><code>${escapeHtml(instruction.split(" ")[0])}</code></div><div class="${activeField === "address" ? "is-active" : ""}"><strong>${escapeHtml(addressLabel)}</strong><code>${escapeHtml(addressValue)}</code></div><small>${escapeHtml(instruction)}</small></div>`;
}

function coAddressMemorySnapshot(activeMemory = []) {
  return `<section class="co-address-memory-snapshot"><header><strong>固定主存快照</strong><small>同一地址始终只有一个内容</small></header>${coInstructionMemory(CO_ADDRESSING_SHARED_MEMORY, activeMemory, "本例用途")}</section>`;
}

function coAddressBasicVisual(scenario, frame) {
  const isIndirect = scenario.id === "indirect";
  const instruction = coAddressInstructionCard(frame.instruction, "形式地址 A", frame.a, frame.active === "instruction" ? "instruction" : "address");
  const path = isIndirect
    ? `${instruction}${coInstructionArrow("A=8", frame.active !== "instruction")}${coAddressUnit("第一次查主存", "M[8] = 9", "9 被解释为地址", frame.active === "pointer")}${coInstructionArrow("EA=9", frame.active === "memory")}${coAddressUnit("第二次查主存", frame.operand === 3 ? "M[9] = 3" : "M[9] = ?", "3 才是最终操作数", frame.active === "memory")}`
    : `${instruction}${coInstructionArrow("EA=A", frame.active !== "instruction")}${coAddressUnit("有效地址 EA", frame.ea, "直接使用 A，不再查指针", frame.active === "ea")}${coInstructionArrow("读主存", frame.active === "memory")}${coAddressUnit("最终操作数", frame.operand === 3 ? "M[7] = 3" : "待读取", "地址 7 与数据 3 是两回事", frame.active === "memory")}`;
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · 按字编址", isIndirect ? "先取地址，再沿新地址取操作数" : "指令地址码直接给出操作数地址", isIndirect ? "指针、表项和返回地址" : "位置固定的全局数据")}
    <div class="co-address-basic-layout"><div class="co-address-path">${path}</div>${coAddressMemorySnapshot(frame.activeMemory)}</div>
  </section>`;
}

function coAddressImmediateVisual(frame) {
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · CPU 内部", "数字 3 就在指令中，不把 3 当地址", "常量、循环初值、掩码")}
    <div class="co-address-immediate-layout">
      ${coAddressInstructionCard(frame.instruction, "立即数字段", "#3", frame.active === "instruction" ? "instruction" : "address")}
      ${coInstructionArrow("译码取数", frame.active !== "instruction")}
      ${coAddressUnit("指令中的数据", "3", "通常按补码解释", frame.active === "literal", "is-literal")}
      ${coInstructionArrow("CPU 内部总线", frame.active === "acc")}
      ${coAddressUnit("累加器 ACC", frame.acc, "直接接收立即数", frame.active === "acc")}
      <aside class="co-address-no-memory-seal"><strong>0 次数据访存</strong><span>不形成主存 EA，也不会读取 M[3]</span></aside>
    </div>
  </section>`;
}

function coAddressRegisterVisual(frame) {
  const registers = [["R0", 8], ["R1", 3], ["R2", 5], ["R3", 1]];
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · CPU 内部", "地址字段选择寄存器，不选择主存单元", "临时变量和高频运算")}
    <div class="co-address-register-layout">
      ${coAddressInstructionCard(frame.instruction, "寄存器编号", "R1", frame.active === "instruction" ? "instruction" : "address")}
      ${coInstructionArrow("寄存器译码", frame.active === "register")}
      <section class="co-address-register-bank"><header><strong>通用寄存器组</strong><small>四选一</small></header>${registers.map(([name, value]) => `<div class="${name === "R1" && frame.active !== "instruction" ? "is-active" : ""}"><span>${name}</span><strong>${value}</strong>${name === "R1" ? "<small>← 被选中</small>" : ""}</div>`).join("")}</section>
      ${coInstructionArrow("CPU 内部总线", frame.active === "acc")}
      ${coAddressUnit("累加器 ACC", frame.acc, "无主存 EA", frame.active === "acc")}
      <aside class="co-address-no-memory-seal"><strong>0 次数据访存</strong><span>R1=3 表示寄存器内容，不是 M[1] 或 M[3]</span></aside>
    </div>
  </section>`;
}

function coAddressRegisterIndirectVisual(frame) {
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · 寄存器保存指针", "先读 R1 得到地址 9，再访问 M[9]", "指针遍历与地址暂存")}
    <div class="co-address-register-indirect-layout">
      ${coAddressInstructionCard(frame.instruction, "寄存器编号", "R1", frame.active === "instruction" ? "instruction" : "address")}
      ${coInstructionArrow("读寄存器", frame.active !== "instruction")}
      ${coAddressUnit("R1 的内容", "9", "9 是有效地址 EA", frame.active === "register")}
      ${coInstructionArrow("地址总线 EA=9", frame.active === "memory")}
      <div class="co-address-memory-one ${frame.active === "memory" ? "is-active" : ""}"><span>主存地址 9</span><strong>内容 3</strong><small>最终操作数</small></div>
      ${coInstructionArrow("数据总线", frame.active === "memory")}
      ${coAddressUnit("ACC", frame.operand === 3 ? 3 : "待取", "只访问一次数据主存", frame.active === "memory")}
    </div>
  </section>`;
}

const CO_ADDRESSING_RELOCATION_PROGRAM = Object.freeze([
  "LOAD 5(BR)", "MUL 6(BR)", "ADD 7(BR)", "STORE 8(BR)", "HALT", "a = 2", "b = 3", "c = 1", "y = 0",
]);

function coAddressProgramMap(start, activeAddress, title, active) {
  return `<section class="co-address-program-map ${active ? "is-active" : ""}"><header><strong>${escapeHtml(title)}</strong><small>起始地址 ${start}</small></header>${CO_ADDRESSING_RELOCATION_PROGRAM.map((item, index) => {
    const address = start + index;
    return `<div class="${active && address === activeAddress ? "is-target" : ""}"><code>${address}</code><span>${escapeHtml(item)}</span><small>${index === 5 ? "偏移 A=5" : ""}</small></div>`;
  }).join("")}</section>`;
}

function coAddressBaseVisual(frame) {
  const originActive = frame.active === "origin";
  const relocatedActive = !originActive;
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · 程序重定位", "程序整体搬家，指令里的内部偏移 A=5 不改", "多道程序装入与重定位")}
    <div class="co-address-base-layout">
      <div class="co-address-program-maps">${coAddressProgramMap(0, 5, "装入前 · 地址 0～8", originActive)}<div class="co-address-relocate-arrow"><span>整段搬移 +100</span><b>→</b><small>指令地址码仍为 5</small></div>${coAddressProgramMap(100, 105, "装入后 · 地址 100～108", relocatedActive)}</div>
      <aside class="co-address-base-equation">
        ${coAddressUnit("基址寄存器 BR", frame.br, "由操作系统设置，执行期间不变", frame.active === "br")}
        <b>+</b>
        ${coAddressUnit("指令形式地址 A", frame.a, "程序内部偏移", frame.active === "origin" || frame.active === "relocate")}
        <b>=</b>
        ${coAddressUnit("有效地址 EA", frame.ea, "BR + A", frame.active === "ea")}
        ${coAddressUnit("目标数据", frame.acc === 2 ? "M[105] = 2" : "等待读取", "变量 a", frame.active === "memory", "is-result")}
        <p><strong>真实架构对应</strong><code>mov eax, [ebx+5]</code><small>这里只说“EBX 承担基址角色”，不等同于教学机的 OS 专用 BR。</small></p>
      </aside>
    </div>
  </section>`;
}

function coAddressIndexVisual(frame) {
  const code = ["LOAD IX, #0", "LOAD ACC, #0", "LOOP: ADD ACC, 7(IX)", "INC IX", "CMP IX, #10", "JLT LOOP", "STORE ACC, 17"];
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · 按字编址", "A=7 固定为数组首址，IX 改变来选择元素", "数组遍历和循环程序")}
    <div class="co-address-index-layout">
      <div class="co-address-index-code">${coInstructionCode(code, [frame.line])}<p><strong>教学机语句</strong><code>ADD ACC, 7(IX)</code><span>每个数组元素占 1 个字，所以 IX 每次加 1。</span></p></div>
      <div class="co-address-array-panel"><header><span>数组 a[0..9]</span><strong>A=7 始终不变</strong><small>IX 是移动游标</small></header><div class="co-address-array">${CO_ADDRESSING_ARRAY.map((value, index) => `<div class="${index < frame.visited ? "is-done" : index === frame.visited ? "is-active" : ""}"><small>a[${index}]</small><code>地址 ${7 + index}</code><strong>${value}</strong>${index < frame.visited ? `<em aria-label="已处理">✓</em>` : index === frame.visited ? `<i>IX=${frame.ix}</i>` : ""}</div>`).join("")}</div>
        <div class="co-address-index-equation"><span><small>固定首址 A</small><strong>7</strong></span><b>+</b><span class="${coAddressActive(frame, "array", "fold")}"><small>变址寄存器 IX</small><strong>${frame.ix}</strong></span><b>=</b><span><small>EA</small><strong>${frame.ea}</strong></span><b>→</b><span><small>ACC</small><strong>${frame.acc}</strong></span></div>
        <p class="co-address-real-note"><strong>真实 x86 数组</strong><code>add eax, [array+esi*4]</code><span>x86 按字节编址，32 位元素要用比例 4。</span></p>
      </div>
    </div>
  </section>`;
}

function coAddressRelativeVisual(frame) {
  const afterFetchPc = frame.branch + 1;
  const rows = ["LOOP: BODY", "INC IX", "CMP IX, #10", "JLT -4", "NEXT: ..."];
  const target = frame.ea === "待定" ? "待计算" : frame.ea;
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · 条件转移", "用取指后的 PC 加有符号位移，得到转移目标", "循环回跳与位置无关代码")}
    <div class="co-address-relative-layout">
      <section class="co-address-relative-code"><header><strong>循环代码</strong><small>${frame.relocated ? "整体搬到 300，位移仍为 -4" : "原位置 100～104"}</small></header><div class="co-address-relative-body"><div class="co-address-loop-edge" aria-label="条件成立时，从 JLT 行回跳到 LOOP 行"><strong>↑</strong><span>条件成立<br>JLT 回跳</span></div><div class="co-address-relative-rows">${rows.map((line, index) => {
        const address = frame.blockStart + index;
        const state = index === 3 ? "is-branch" : index === 0 && frame.ea !== "待定" ? "is-target" : "";
        return `<div class="${state}"><code>${address}</code><strong>${escapeHtml(line)}</strong><small>${index === 3 ? "当前分支指令" : index === 0 ? "LOOP 目标" : ""}</small></div>`;
      }).join("")}</div></div></section>
      <aside class="co-address-relative-equation">
        ${coAddressUnit("取指后 PC", afterFetchPc, "已经指向下一条指令", frame.active === "fetch")}
        <b>+</b>
        ${coAddressUnit("有符号位移 A", frame.a, "汇编器由 JLT LOOP 算出", frame.active === "offset")}
        <b>=</b>
        ${coAddressUnit("转移目标 EA", target, "条件成立时写回 PC", frame.active === "branch" || frame.active === "relocate")}
        <p><strong>典型汇编语句</strong><code>JLT LOOP</code><span>CMP 得到 IX&lt;10 时回跳；汇编器把标号换成位移 -4。</span></p>
        <div class="co-address-visit-callout"><strong>本例 0 次数据访存</strong><span>JLT 只改 PC。若相对寻址用于读取数据，形成 EA 后还需访存 1 次；教材表按这一一般情况统计。</span></div>
      </aside>
    </div>
  </section>`;
}

function coAddressStackVisual(frame, frameIndex) {
  const stackAddresses = [103, 102, 101, 100];
  const stackActions = ["SP 指向栈顶", "POP", "POP", "ALU 加法", "PUSH"];
  return `<section class="co-address-lesson">${coAddressLessonHeader("教学机 · 4 位无符号数", "SP 隐含给出操作数地址，零地址指令不用写 A", "表达式求值与临时结果保存")}
    <div class="co-address-stack-layout"><div class="co-address-stack"><header><span>固定主存地址</span><strong>SP=${frame.sp}${frame.sp === 104 ? "（空栈）" : ""}</strong></header><span>高地址</span>${stackAddresses.map((address) => { const [value = "空闲", status = "empty"] = frame.slots[address] || []; return `<div class="${status === "valid" ? "is-used" : status === "stale" ? "is-stale" : ""} ${frame.sp === address ? "is-sp" : ""}"><small>M[${address}]</small><code>${value}</code><strong>${frame.sp === address ? "← SP（栈顶）" : status === "stale" ? "已弹出" : ""}</strong></div>`; }).join("")}<span>低地址 · PUSH 时 SP-1</span></div>${coInstructionArrow(stackActions[frameIndex])}${coInstructionRegisters({ ACC: frame.acc, X: frame.x }, [frameIndex === 1 || frameIndex >= 3 ? "ACC" : frameIndex === 2 ? "X" : ""])}<aside class="co-address-stack-sequence"><span class="${frameIndex >= 1 ? "is-done" : "is-active"}">POP 0001</span><span class="${frameIndex >= 2 ? "is-done" : frameIndex === 1 ? "is-active" : ""}">POP 1001</span><span class="${frameIndex >= 3 ? "is-done" : frameIndex === 2 ? "is-active" : ""}">ADD → 1010</span><span class="${frameIndex >= 4 ? "is-done" : frameIndex === 3 ? "is-active" : ""}">PUSH 1010</span></aside></div>
  </section>`;
}

function coAddressX86Visual(frame) {
  const order = ["eip", "fetch", "decode", "registers", "agu", "memory", "eax"];
  const stage = order.indexOf(frame.active);
  const reached = (name) => stage >= order.indexOf(name);
  const bytes = [["OP", "8B"], ["ModR/M", "44"], ["SIB", "8B"], ["disp8", "08"]];
  const dataBytes = [["0x3FC", "2A"], ["0x3FD", "00"], ["0x3FE", "00"], ["0x3FF", "00"]];
  return `<section class="co-address-lesson co-address-x86">${coAddressLessonHeader("真实架构 · 32 位 x86 · 按字节编址", "EIP 管取指；EBX/ECX 生成数据地址；EAX 接收结果", "真实指令中多个寄存器与 Cache 的协同")}
    <div class="co-address-x86-layout">
      <div class="co-x86-instruction-strip"><code>mov eax, dword ptr [ebx+ecx*4+8]</code><span><b>EIP</b> 找到这条指令；方括号中的 <b>EBX、ECX、×4、+8</b> 才负责生成数据地址。</span></div>
      <section class="co-x86-lane is-fetch"><header><span>① 指令通路</span><strong>EIP → 指令 Cache → 译码器</strong></header><div class="co-x86-flow">
        ${coAddressUnit("EIP / PC", frame.eip, "只负责指令地址", frame.active === "eip")}${coInstructionArrow("取 4 字节", reached("fetch"))}
        <div class="co-x86-byte-unit ${frame.active === "fetch" ? "is-active" : ""}"><span>指令 Cache</span><div>${bytes.map(([label, byte]) => `<code class="${reached("fetch") ? "is-visible" : ""}"><small>${label}</small>${reached("fetch") ? byte : "??"}</code>`).join("")}</div><small>地址 0x00401000～0x00401003，共 4 字节</small></div>
        ${coInstructionArrow("译码", reached("decode"))}
        <div class="co-x86-decode ${frame.active === "decode" ? "is-active" : ""}"><span>译码结果</span>${[["操作", "MOV"], ["目的", "EAX"], ["基址", "EBX"], ["下标", "ECX"], ["比例", "×4"], ["位移", "+8"]].map(([key, value]) => `<div><small>${key}</small><strong>${reached("decode") ? value : "—"}</strong></div>`).join("")}</div>
      </div></section>
      <div class="co-x86-control-bridge ${reached("decode") ? "is-active" : ""}"><span>译码结果</span><strong>↓ 选择 EBX、ECX，并指定目的 EAX</strong></div>
      <section class="co-x86-lane is-data"><header><span>② 数据通路</span><strong>寄存器组 → AGU → 数据 Cache → EAX</strong></header><div class="co-x86-flow co-x86-data-flow">
        <div class="co-x86-register-pair ${frame.active === "registers" ? "is-active" : ""}"><span>寄存器组 · 两个读端口</span><div><small>EBX 基址</small><strong>${reached("registers") ? "1000₁₀" : "—"}</strong><code>${reached("registers") ? "0x000003E8" : ""}</code></div><div><small>ECX 下标值</small><strong>${reached("registers") ? "3" : "—"}</strong><code>${reached("registers") ? "零基下标 3" : ""}</code></div></div>
        ${coInstructionArrow("地址操作数", reached("agu"))}
        ${coAddressUnit("地址生成单元 AGU", reached("agu") ? "1000 + 3×4 + 8" : "等待地址操作数", reached("agu") ? "EA=1020₁₀=0x000003FC" : "不使用 EIP", frame.active === "agu", "co-x86-agu")}
        ${coInstructionArrow("EA", reached("memory"))}
        <div class="co-x86-data-cache ${frame.active === "memory" ? "is-active" : ""}"><span>数据 Cache · dword ptr</span><div>${dataBytes.map(([address, value]) => `<code><small>${address}</small><strong>${reached("memory") ? value : "??"}</strong></code>`).join("")}</div><small>${reached("memory") ? "小端序：2A 00 00 00 = 42₁₀" : "连续读取 4 个字节"}</small></div>
        ${coInstructionArrow("写回 32 bit", reached("eax"))}
        ${coAddressUnit("目的寄存器 EAX", reached("eax") ? "42₁₀" : "?", reached("eax") ? "0x0000002A" : "等待数据", frame.active === "eax")}
      </div></section>
      <footer class="co-x86-boundary"><span><strong>EIP 不参加 EA 计算</strong>它已经在取指后前进到 0x00401004。</span><span><strong>1 次架构级数据读请求</strong>Cache 命中时不需要访问 DRAM。</span></footer>
    </div>
  </section>`;
}

function coAddressingFacts(scenario, frame) {
  const visits = frame.visits ?? 0;
  if (scenario.id === "stack") return [["模型", "教学机 · 内存栈"], ["当前栈顶", String(frame.stack.at(-1) ?? "空栈")], ["ACC / X", `${frame.acc} / ${frame.x}`], ["本步数据访存", `${visits} 次`], ["累计数据访存", `${frame.cumulativeVisits} 次（不含取指）`]];
  if (scenario.id === "x86") return [["当前 EIP", frame.eip], ["机器指令", frame.ir], ["数据 EA", frame.ea], ["EAX", String(frame.eax)], ["数据读请求", `${visits} 次（不等于 DRAM 次数）`]];
  if (scenario.id === "base") return [["固定偏移 A", "5"], ["基址 BR", String(frame.br)], ["有效地址 EA", String(frame.ea)], ["读取结果", String(frame.acc)], ["本步数据访存", `${visits} 次`]];
  if (scenario.id === "index") return [["数组首址 A", "7（固定）"], ["下标 IX", String(frame.ix)], ["有效地址 EA", String(frame.ea)], ["累加器 ACC", String(frame.acc)], ["本步数据访存", frame.active === "fold" ? `${visits} 次（折叠七轮）` : `${visits} 次`]];
  if (scenario.id === "relative") return [["分支地址", String(frame.branch)], ["取指后 PC", String(frame.branch + 1)], ["位移 A", "-4"], ["目标 EA", String(frame.ea)], ["本例数据访存", "0 次（JLT 只改 PC）"]];
  if (scenario.id === "immediate") return [["指令字段", "#3 是数据"], ["主存 EA", "无"], ["最终操作数", "3"], ["执行数据访存", "0 次"]];
  if (scenario.id === "register") return [["指令字段", "R1 是寄存器编号"], ["主存地址", "无需形成"], ["教材常记", "EA=R1（选择寄存器）"], ["最终操作数", String(frame.operand)], ["执行数据访存", "0 次"]];
  return [["寻址方式", frame.mode], ["形式地址 A", String(frame.a)], ["有效地址 EA", String(frame.ea)], ["最终操作数", String(frame.operand)], ["执行数据访存", `${visits} 次（不含取指）`]];
}

function coAddressingVisual(scenario, frame, frameIndex) {
  const renderers = {
    direct: () => coAddressBasicVisual(scenario, frame),
    indirect: () => coAddressBasicVisual(scenario, frame),
    immediate: () => coAddressImmediateVisual(frame),
    register: () => coAddressRegisterVisual(frame),
    registerIndirect: () => coAddressRegisterIndirectVisual(frame),
    base: () => coAddressBaseVisual(frame),
    index: () => coAddressIndexVisual(frame),
    relative: () => coAddressRelativeVisual(frame),
    stack: () => coAddressStackVisual(frame, frameIndex),
    x86: () => coAddressX86Visual(frame),
  };
  return coInstructionVisual({
    kicker: scenario.id === "x86" ? "真实架构综合" : "原理教学",
    title: scenario.label,
    subtitle: scenario.short,
    process: scenario.frames.map((item) => item.title),
    activeIndex: frameIndex,
    body: renderers[scenario.id](),
    facts: coAddressingFacts(scenario, frame),
  });
}

class CoDataAddressingLab extends CoInstructionScenarioLab {
  constructor() { super("直接寻址 · 等待形成 EA", CO_ADDRESSING_SCENARIOS, "direct", coAddressingVisual); }
}

const CO_X86_MODEL = Object.freeze({ BYTE_BITS: 8, WORD_BITS: 16, DWORD_BITS: 32, BYTE_MASK: 0xff, DWORD_BASE: 0x100000000, SIGN_BIT: 0x80000000 });
const CO_X86_INITIAL_FLAGS = Object.freeze({ OF: 0, SF: 0, ZF: 0, CF: 1 });
const CO_X86_UNDEFINED_FLAGS = Object.freeze({ OF: "未定义", SF: "未定义", ZF: "未定义", CF: "未定义" });
const CO_X86_GROUPS = Object.freeze([
  { id: "registers", label: "寄存器与部分写入", short: "EAX / AX / AH / AL", cases: ["alias-al", "alias-ah", "alias-ax"] },
  { id: "mov", label: "MOV 数据传送", short: "源不变，目的被替换", cases: ["mov-register", "mov-immediate", "mov-load", "mov-store"] },
  { id: "width", label: "数据宽度与小端", short: "1 / 2 / 4 个字节", cases: ["width-byte", "width-word", "width-dword"] },
  { id: "arithmetic", label: "基本算术", short: "ADD / SUB / INC / DEC / NEG", cases: ["add", "sub", "inc", "dec", "neg"] },
  { id: "multiply", label: "乘除与隐含寄存器", short: "EDX:EAX / 商与余数", cases: ["mul", "imul", "div", "idiv"] },
  { id: "logic", label: "按位逻辑与移位", short: "逐位运算，不是逻辑判断", cases: ["and", "or", "xor", "not", "shl", "shr"] },
  { id: "compare", label: "比较与标志位", short: "CMP / TEST 不写回操作数", cases: ["cmp", "test"] },
  { id: "syntax", label: "Intel / AT&T", short: "同一操作，两种写法", cases: ["syntax-register", "syntax-immediate", "syntax-memory"] },
]);

function coX86ModelHex(value, digits = CO_X86_MODEL.DWORD_BITS / 4) {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(digits, "0")}`;
}

function coX86ModelState(regs = {}, memory = [], flags = CO_X86_INITIAL_FLAGS) {
  return Object.freeze({
    regs: Object.freeze(Object.fromEntries(Object.entries(regs).map(([name, value]) => [name, value >>> 0]))),
    memory: Object.freeze(memory.map((cell) => Object.freeze({ ...cell }))),
    flags: Object.freeze({ ...flags }),
  });
}

function coX86ModelBytes(address, values) {
  return values.map((value, index) => ({ address: address + index, value }));
}

function coX86ModelWrite(memory, address, value, width) {
  const byteCount = width / CO_X86_MODEL.BYTE_BITS;
  return memory.map((cell) => {
    const offset = cell.address - address;
    return offset >= 0 && offset < byteCount
      ? { ...cell, value: Math.floor((value >>> 0) / (2 ** (offset * CO_X86_MODEL.BYTE_BITS))) & CO_X86_MODEL.BYTE_MASK }
      : { ...cell };
  });
}

function coX86ModelFlags(operation, left, right, width = CO_X86_MODEL.DWORD_BITS) {
  const modulus = 2 ** width;
  const signBit = modulus / 2;
  const subtract = operation === "sub";
  const result = ((subtract ? left - right : left + right) % modulus + modulus) % modulus;
  const leftSign = left >= signBit;
  const rightSign = right >= signBit;
  const resultSign = result >= signBit;
  return { OF: Number(subtract ? leftSign !== rightSign && resultSign !== leftSign : leftSign === rightSign && resultSign !== leftSign), SF: Number(resultSign), ZF: Number(result === 0), CF: Number(subtract ? left < right : left + right >= modulus) };
}

// 每条指令有自己的固定初态；切换案例不是继续执行上一条指令。
const CO_X86_CASES = (() => {
  const cases = {};
  const registerBefore = () => coX86ModelState({ EAX: 6, EBX: 3 });
  const addCase = (spec) => {
    cases[spec.id] = Object.freeze({ width: CO_X86_MODEL.DWORD_BITS, writeRegs: [], writeAddresses: [], flagNote: "MOV 不改变标志位。", ...spec });
  };
  const aliasInitial = 0x12345678;
  [
    { id: "alias-al", name: "AL", width: CO_X86_MODEL.BYTE_BITS, shift: 0, value: 0xaa, range: "7..0" },
    { id: "alias-ah", name: "AH", width: CO_X86_MODEL.BYTE_BITS, shift: CO_X86_MODEL.BYTE_BITS, value: 0xbb, range: "15..8" },
    { id: "alias-ax", name: "AX", width: CO_X86_MODEL.WORD_BITS, shift: 0, value: 0xcdef, range: "15..0" },
  ].forEach((item) => {
    const mask = ((2 ** item.width - 1) << item.shift) >>> 0;
    const result = ((aliasInitial & ~mask) | (item.value << item.shift)) >>> 0;
    const immediate = coX86ModelHex(item.value, item.width / 4);
    addCase({ id: item.id, group: "registers", label: `写 ${item.name}`, code: `mov ${item.name.toLowerCase()}, ${immediate}`, family: "alias", width: item.width,
      destination: item.name, source: "立即数", sourceValue: immediate, destValue: coX86ModelHex((aliasInitial >>> item.shift) & (2 ** item.width - 1), item.width / 4),
      before: coX86ModelState({ EAX: aliasInitial }), after: coX86ModelState({ EAX: result }), writeRegs: ["EAX"],
      expression: `${item.name} ← ${immediate}`, calculation: `只替换 EAX 的 ${item.range} 位；完整 EAX = ${coX86ModelHex(result)}`,
      resultLabel: "完整 EAX", result: coX86ModelHex(result),
      readNote: `${item.name} 不是独立于 EAX 的新寄存器，而是 EAX 中 ${item.width} 位的别名。`,
      writeNote: `${item.name} 对应位被覆盖，EAX 其他位保持原值。`, rule: "AX 是 EAX 的低 16 位；AH 与 AL 分别是 AX 的高、低 8 位。", alias: { name: item.name, value: item.value },
    });
  });

  [
    { id: "mov-register", label: "寄存器 → 寄存器", code: "mov eax, ebx", source: "EBX", value: 3, readNote: "读出 EBX 中的数，而不是 EBX 所指地址处的数据。", rule: "Intel 语法：目的在左，源在右；复制数据不清空源。" },
    { id: "mov-immediate", label: "立即数 → 寄存器", code: "mov eax, 7", source: "立即数 7", value: 7, readNote: "7 就是指令中给出的常数，不是地址，不会访问第 7 个字节。", rule: "立即数可以作为源，不能作为写入目的。" },
  ].forEach((item) => addCase({ id: item.id, group: "mov", label: item.label, code: item.code, family: "transfer", destination: "EAX", source: item.source,
    before: registerBefore(), after: coX86ModelState({ EAX: item.value, EBX: 3 }), writeRegs: ["EAX"], sourceValue: String(item.value), destValue: "6",
    expression: `EAX ← ${item.source}`, calculation: `复制数值 ${item.value}，等待覆盖 EAX`, resultLabel: "EAX", result: String(item.value),
    readNote: item.readNote, writeNote: `EAX 的旧值 6 被覆盖为 ${item.value}；源保持不变。`, rule: item.rule,
  }));

  const loadedBytes = coX86ModelBytes(108, [7, 0, 0, 0]);
  addCase({ id: "mov-load", group: "mov", label: "主存 → 寄存器", code: "mov eax, dword ptr [ebx+8]", family: "memory", destination: "EAX", source: "[EBX+8]",
    before: coX86ModelState({ EAX: 6, EBX: 100 }, loadedBytes), after: coX86ModelState({ EAX: 7, EBX: 100 }, loadedBytes), writeRegs: ["EAX"],
    sourceValue: "7（连续 4 字节）", destValue: "6", addressNote: "EBX + 8 = 100 + 8 = 108，访问第 108～111 个字节。",
    expression: "EAX ← M32[EBX + 8]", calculation: "字节 7 / 0 / 0 / 0 按小端拼成 32 位数 7", resultLabel: "EAX", result: "7",
    readNote: "先形成地址 108，再读取从此处开始的 4 个字节。地址 108 不是取出的数据。", writeNote: "EAX 改为 7；4 个主存字节和 EBX 都不改变。",
    rule: "dword ptr 是 32 位数据宽度，不代表主存地址本身的宽度。",
  });
  const storeBefore = coX86ModelBytes(108, [11, 22, 33, 44]);
  addCase({ id: "mov-store", group: "mov", label: "寄存器 → 主存", code: "mov dword ptr [ebx+8], eax", family: "memory", destination: "[EBX+8]", source: "EAX",
    before: coX86ModelState({ EAX: 7, EBX: 100 }, storeBefore), after: coX86ModelState({ EAX: 7, EBX: 100 }, coX86ModelWrite(storeBefore, 108, 7, CO_X86_MODEL.DWORD_BITS)), writeAddresses: [108, 109, 110, 111],
    sourceValue: "7", destValue: "字节 11 / 22 / 33 / 44", addressNote: "100 + 8 = 108；写地址 108～111，共 4 字节。",
    expression: "M32[EBX + 8] ← EAX", calculation: "32 位数 7 拆成小端字节 7 / 0 / 0 / 0", resultLabel: "写入字节", result: "7 / 0 / 0 / 0",
    readNote: "读出 EAX 的数据；EBX 只参与地址计算，不是要写入的数据。", writeNote: "仅覆盖主存地址 108～111；源 EAX 仍为 7。",
    rule: "普通 MOV 不支持两个操作数同时是主存；内存到内存需要借助寄存器。",
  });

  const widthBefore = coX86ModelBytes(100, [11, 22, 33, 44]);
  [
    { id: "width-byte", keyword: "byte", width: CO_X86_MODEL.BYTE_BITS },
    { id: "width-word", keyword: "word", width: CO_X86_MODEL.WORD_BITS },
    { id: "width-dword", keyword: "dword", width: CO_X86_MODEL.DWORD_BITS },
  ].forEach((item) => {
    const byteCount = item.width / CO_X86_MODEL.BYTE_BITS;
    const written = coX86ModelWrite(widthBefore, 100, 7, item.width);
    addCase({ id: item.id, group: "width", label: `${item.keyword} · ${byteCount} 字节`, code: `mov ${item.keyword} ptr [100], 7`, family: "memory", width: item.width,
      destination: "[100]", source: "立即数 7", before: coX86ModelState({}, widthBefore), after: coX86ModelState({}, written),
      writeAddresses: Array.from({ length: byteCount }, (_, index) => 100 + index), sourceValue: "7", destValue: "字节 11 / 22 / 33 / 44",
      expression: `从地址 100 起写入 ${byteCount} 字节`, calculation: `7 编码为 ${item.width} 位；待写字节 ${written.slice(0, byteCount).map((cell) => cell.value).join(" / ")}`,
      resultLabel: "地址 100～103", result: written.map((cell) => cell.value).join(" / "), addressNote: `地址编号以十进制标出，每格是 1 个字节；本条指令覆盖 ${byteCount} 格。`,
      readNote: `${item.keyword} ptr 指定 ${item.width} 位。三个宽度案例都从相同的四个初始字节独立开始。`,
      writeNote: `只改写 ${byteCount} 个字节；${byteCount === 4 ? "这 4 格均在写入范围内。" : "其余字节保持原值，不能一起清零。"}`,
      rule: "x86 使用小端：低有效字节放在低地址。写入 7 时，高位补零，但仅覆盖指定宽度。",
    });
  });

  [
    { id: "add", label: "ADD 加法", code: "add eax, ebx", left: 6, right: 3, operation: "add", value: 9, expression: "EAX + EBX", calculation: "6 + 3 = 9", source: "EBX", rule: "ADD 的目的 EAX 也要先作为加数读取；源 EBX 不变。" },
    { id: "sub", label: "SUB 减法", code: "sub eax, ebx", left: 6, right: 3, operation: "sub", value: 3, expression: "EAX - EBX", calculation: "6 - 3 = 3", source: "EBX", rule: "SUB 是目的减源，不是源减目的；结果覆盖目的。" },
    { id: "inc", label: "INC 自增", code: "inc eax", left: 6, right: 1, operation: "add", value: 7, expression: "EAX + 1", calculation: "6 + 1 = 7", source: "隐含常数 1", rule: "INC 更新 OF / SF / ZF，但保留原 CF，不等同于所有标志行为都与 ADD 一致。" },
    { id: "dec", label: "DEC 自减", code: "dec eax", left: 6, right: 1, operation: "sub", value: 5, expression: "EAX - 1", calculation: "6 - 1 = 5", source: "隐含常数 1", rule: "DEC 更新 OF / SF / ZF，但保留原 CF。" },
    { id: "neg", label: "NEG 取负", code: "neg eax", left: 0, right: 6, operation: "sub", value: (-6) >>> 0, expression: "0 - EAX", calculation: "0 - 6 = -6；32 位补码为 0xFFFFFFFA", source: "隐含常数 0", rule: "NEG 是算术取负，不是按位取反；CF 取决于原操作数是否为零。" },
  ].forEach((item) => {
    const flags = coX86ModelFlags(item.operation, item.left, item.right);
    const preservesCarry = item.id === "inc" || item.id === "dec";
    if (preservesCarry) flags.CF = CO_X86_INITIAL_FLAGS.CF;
    addCase({ id: item.id, group: "arithmetic", label: item.label, code: item.code, family: "alu", destination: "EAX", source: item.source,
      before: registerBefore(), after: coX86ModelState({ EAX: item.value, EBX: 3 }, [], flags), writeRegs: ["EAX"],
      sourceValue: item.id === "neg" ? "0" : String(item.right), destValue: "6", expression: item.expression, calculation: item.calculation,
      resultLabel: "EAX", result: item.id === "neg" ? "-6（0xFFFFFFFA）" : String(item.value),
      readNote: "先保留 EAX 的执行前值 6，再把操作数送入运算；当前没有改写寄存器。",
      writeNote: `将运算结果写入 EAX；EBX 仍为 3。${preservesCarry ? "CF 保持执行前的 1。" : "同时更新本页显示的四个标志位。"}`,
      rule: item.rule, flagNote: preservesCarry ? "INC / DEC 保留 CF，其余显示的标志随结果更新。" : "OF 看有符号溢出，CF 看无符号进位/借位；SF 看最高位，ZF 看结果是否为零。",
    });
  });

  [
    { id: "mul", label: "MUL 无符号乘法", code: "mul ebx", left: 65536, right: 65536, signed: false },
    { id: "imul", label: "IMUL 有符号乘法", code: "imul ebx", left: -7, right: 3, signed: true },
  ].forEach((item) => {
    // 一操作数乘法使用完整 64 位积；不能用 JS 的 32 位位运算截掉高半部。
    const product = BigInt(item.left) * BigInt(item.right);
    const encoded = BigInt.asUintN(CO_X86_MODEL.DWORD_BITS * 2, product);
    const low = Number(encoded & BigInt(CO_X86_MODEL.DWORD_BASE - 1));
    const high = Number(encoded >> BigInt(CO_X86_MODEL.DWORD_BITS));
    const overflow = item.signed ? product !== BigInt.asIntN(CO_X86_MODEL.DWORD_BITS, product) : high !== 0;
    const flags = { ...CO_X86_UNDEFINED_FLAGS, CF: Number(overflow), OF: Number(overflow) };
    addCase({ id: item.id, group: "multiply", label: item.label, code: item.code, family: "wide", destination: "EDX:EAX", source: "EAX 与 EBX",
      before: coX86ModelState({ EDX: 0, EAX: item.left, EBX: item.right }), after: coX86ModelState({ EDX: high, EAX: low, EBX: item.right }, [], flags), writeRegs: ["EDX", "EAX"],
      sourceValue: `${item.left} 与 ${item.right}`, destValue: "EDX 与 EAX 的旧值", expression: "EDX:EAX ← EAX × EBX", calculation: `${item.left} × ${item.right} = ${product}`,
      resultLabel: "64 位乘积", result: String(product),
      readNote: `${item.code} 只显式写一个源，但另一个因数隐含在 EAX 中；${item.signed ? "按有符号数解释 EAX 与 EBX。" : "按无符号数解释 EAX 与 EBX。"}`,
      writeNote: "高 32 位写 EDX，低 32 位写 EAX；冒号表示拼接成一个 64 位数，不是两个乘积。",
      rule: "本例使用一操作数形式；IMUL 另有二/三操作数形式，不能把它与一操作数 MUL 混写。",
      flagNote: "MUL / 一操作数 IMUL 仅 CF、OF 有定义；SF、ZF 未定义，不可用来判断乘积。",
      wide: { kind: "multiply", signed: item.signed, left: String(item.left), right: String(item.right), highBefore: coX86ModelHex(0), lowBefore: coX86ModelHex(item.left), highAfter: coX86ModelHex(high), lowAfter: coX86ModelHex(low) },
    });
  });
  [
    { id: "div", label: "DIV 无符号除法", code: "div ebx", dividend: 20, divisor: 3, signed: false, high: 0 },
    { id: "idiv", label: "IDIV 有符号除法", code: "idiv ebx", dividend: -20, divisor: 3, signed: true, high: CO_X86_MODEL.DWORD_BASE - 1 },
  ].forEach((item) => {
    const quotient = Math.trunc(item.dividend / item.divisor);
    const remainder = item.dividend - quotient * item.divisor;
    addCase({ id: item.id, group: "multiply", label: item.label, code: item.code, family: "wide", destination: "EAX（商） / EDX（余数）", source: "EDX:EAX 与 EBX",
      before: coX86ModelState({ EDX: item.high, EAX: item.dividend, EBX: item.divisor }), after: coX86ModelState({ EDX: remainder, EAX: quotient, EBX: item.divisor }, [], CO_X86_UNDEFINED_FLAGS), writeRegs: ["EAX", "EDX"],
      sourceValue: `${item.dividend} ÷ ${item.divisor}`, destValue: "64 位被除数 EDX:EAX", expression: "EDX:EAX ÷ EBX", calculation: `${item.dividend} ÷ ${item.divisor}：商 ${quotient}，余数 ${remainder}`,
      resultLabel: "商 / 余数", result: `${quotient} / ${remainder}`,
      readNote: item.signed ? "初态已将 -20 符号扩展到 EDX:EAX（可由 CDQ 完成）；不能只把 EAX 当作完整被除数。" : "本例 EDX=0，EAX=20，拼成 64 位无符号被除数 20；除数在 EBX。",
      writeNote: `商 ${quotient} 写入 EAX，余数 ${remainder} 写入 EDX；EBX 保持不变。`,
      rule: item.signed ? "IDIV 的商向零截断，余数与被除数同号（或为零）；除数非零且商必须装得下。" : "DIV 的被除数是 EDX:EAX，商与余数各为 32 位；除零或商越界会触发异常。",
      flagNote: "DIV / IDIV 后这四个标志位均未定义，不能据此做条件判断。",
      wide: { kind: "divide", signed: item.signed, left: String(item.dividend), right: String(item.divisor), highBefore: coX86ModelHex(item.high), lowBefore: coX86ModelHex(item.dividend), highAfter: coX86ModelHex(remainder), lowAfter: coX86ModelHex(quotient) },
    });
  });

  [
    { id: "and", label: "AND 按位与", code: "and al, bl", left: 6, right: 3, operator: "AND", value: 6 & 3, rule: "对应两位都为 1 才输出 1；常用于保留指定位置。" },
    { id: "or", label: "OR 按位或", code: "or al, bl", left: 6, right: 3, operator: "OR", value: 6 | 3, rule: "对应两位有一个为 1 就输出 1；常用于置位。" },
    { id: "xor", label: "XOR 按位异或", code: "xor al, bl", left: 6, right: 3, operator: "XOR", value: 6 ^ 3, rule: "对应两位不同才输出 1；同一个数与自己异或可清零。" },
    { id: "not", label: "NOT 按位取反", code: "not al", left: 6, operator: "NOT", value: (~6) & CO_X86_MODEL.BYTE_MASK, rule: "逐位 0/1 互换；NOT 不等于 NEG 算术取负，也不改变标志位。" },
    { id: "shl", label: "SHL 逻辑左移", code: "shl al, 1", left: 0x83, right: 1, operator: "SHL 1", value: (0x83 << 1) & CO_X86_MODEL.BYTE_MASK, rule: "左侧移出的位进入 CF；右侧补 0。本例只移 1 位，OF 有定义。" },
    { id: "shr", label: "SHR 逻辑右移", code: "shr al, 1", left: 0x83, right: 1, operator: "SHR 1", value: 0x83 >>> 1, rule: "右侧移出的位进入 CF；左侧补 0。SHR 不做有符号数的符号扩展。" },
  ].forEach((item) => {
    const eaxBefore = (0x12340000 | item.left) >>> 0;
    const ebxBefore = 0x56780003;
    const flags = { OF: 0, SF: Number(item.value >= 2 ** (CO_X86_MODEL.BYTE_BITS - 1)), ZF: Number(item.value === 0), CF: 0 };
    if (item.id === "not") Object.assign(flags, CO_X86_INITIAL_FLAGS);
    if (item.id === "shl") {
      flags.CF = item.left >>> (CO_X86_MODEL.BYTE_BITS - 1);
      flags.OF = flags.SF ^ flags.CF;
    }
    if (item.id === "shr") { flags.CF = item.left & 1; flags.OF = item.left >>> (CO_X86_MODEL.BYTE_BITS - 1); }
    const binary = (value) => value.toString(2).padStart(CO_X86_MODEL.BYTE_BITS, "0");
    const source = item.id === "not" ? "AL（单操作数）" : item.id === "shl" || item.id === "shr" ? "移位计数 1" : "BL";
    addCase({ id: item.id, group: "logic", label: item.label, code: item.code, family: "bits", width: CO_X86_MODEL.BYTE_BITS, destination: "AL", source,
      before: coX86ModelState({ EAX: eaxBefore, EBX: ebxBefore }), after: coX86ModelState({ EAX: (eaxBefore & ~CO_X86_MODEL.BYTE_MASK) | item.value, EBX: ebxBefore }, [], flags), writeRegs: ["EAX"],
      sourceValue: item.right === undefined ? binary(item.left) : item.right === 1 ? "1 位" : binary(item.right), destValue: binary(item.left),
      expression: `${item.operator}：只操作 AL 的 8 位`, calculation: `${binary(item.left)} ${item.operator}${item.right === undefined ? "" : ` ${item.right === 1 ? "" : binary(item.right)}`} = ${binary(item.value)}（${item.value}）`,
      resultLabel: "AL", result: `${binary(item.value)}（${item.value}）`,
      readNote: "这里明确使用 8 位 AL，而不是把 32 位 EAX 假画成 8 位；EAX 的其余 24 位不参加本次运算。", writeNote: "仅把 8 位结果写回 AL；EAX 的高 24 位与 EBX 保持不变。",
      rule: item.rule, flagNote: item.id === "not" ? "NOT 不更新任何标志位，四个标志保留原值。" : item.id === "shl" || item.id === "shr" ? "本例计数为 1：CF 是移出位，SF/ZF 来自结果，OF 按单步移位规则更新。" : "AND / OR / XOR 清除 CF、OF，并按结果更新 SF、ZF。",
      bits: { left: item.left, right: item.right, operator: item.operator, result: item.value },
    });
  });

  [
    { id: "cmp", label: "CMP 比较", code: "cmp eax, ebx", eax: 6, ebx: 9, result: -3, expression: "临时计算 EAX - EBX", calculation: "6 - 9 = -3，只取标志，不写回 -3", flags: coX86ModelFlags("sub", 6, 9), rule: "CMP 具有 SUB 的标志行为，但丢弃数值结果；后续 Jcc 可根据标志选择路径。" },
    { id: "test", label: "TEST 位测试", code: "test eax, ebx", eax: 6, ebx: 1, result: 0, expression: "临时计算 EAX AND EBX", calculation: "0110 AND 0001 = 0000，只取标志，不写回 0", flags: { OF: 0, SF: 0, ZF: 1, CF: 0 }, rule: "TEST 具有 AND 的标志行为，但不写回；本例用掩码 1 检查最低位。" },
  ].forEach((item) => addCase({ id: item.id, group: "compare", label: item.label, code: item.code, family: "flags", destination: "标志寄存器", source: "EAX 与 EBX",
    before: coX86ModelState({ EAX: item.eax, EBX: item.ebx }), after: coX86ModelState({ EAX: item.eax, EBX: item.ebx }, [], item.flags),
    sourceValue: `EAX=${item.eax}，EBX=${item.ebx}`, destValue: "只改变标志", expression: item.expression, calculation: item.calculation, resultLabel: "临时结果（不写回）", result: String(item.result),
    readNote: "读取两个操作数；指令虽然写在两个寄存器旁边，却没有数值写回目的。", writeNote: "EAX、EBX 均保持执行前值，只更新 OF / SF / ZF / CF。",
    rule: item.rule, flagNote: "SF 是临时结果符号，ZF 是临时结果为零；判断有符号大小还需结合 OF，不能只看 CF。",
  }));

  [
    { base: "mov-register", id: "syntax-register", label: "源 / 目的次序", att: "movl %ebx, %eax", notes: [["操作数次序", "Intel：目的,源；AT&T：源,目的"], ["寄存器前缀", "AT&T 在寄存器名前加 %"], ["宽度后缀", "movl 的 l 表示 32 位"]] },
    { base: "mov-immediate", id: "syntax-immediate", label: "立即数与后缀", att: "movl $7, %eax", notes: [["立即数", "AT&T 用 $7 表示常数 7"], ["不要混淆", "AT&T 裸写 7 表示地址操作数，不是立即数"], ["宽度后缀", "b / w / l 分别对应 8 / 16 / 32 位"]] },
  ].forEach((item) => addCase({ ...cases[item.base], id: item.id, group: "syntax", family: "syntax", label: item.label, att: item.att, syntaxNotes: item.notes,
    readNote: "上下两种写法是同一个操作，不是先后执行两条指令。注意源、目的次序反转。", rule: "语法不同不改变运算含义；本实验处于 32 位 x86 模型。",
  }));
  const syntaxBytes = coX86ModelBytes(112, [7, 0, 0, 0]);
  addCase({ id: "syntax-memory", group: "syntax", label: "内存地址表达式", code: "mov eax, dword ptr [ebx+ecx*4+4]", att: "movl 4(%ebx,%ecx,4), %eax", family: "syntax", destination: "EAX", source: "[EBX+ECX*4+4]",
    before: coX86ModelState({ EAX: 6, EBX: 100, ECX: 2 }, syntaxBytes), after: coX86ModelState({ EAX: 7, EBX: 100, ECX: 2 }, syntaxBytes), writeRegs: ["EAX"],
    sourceValue: "7", destValue: "6", expression: "EA = EBX + ECX × 4 + 4", calculation: "EA = 100 + 2 × 4 + 4 = 112；连续 4 字节组成数据 7", resultLabel: "EAX", result: "7",
    readNote: "地址由基址、变址×比例和位移组成。先形成有效地址，再按 32 位宽度读取数据。", writeNote: "两种语法都把地址 112 起的 4 字节读入 EAX；EBX、ECX 和主存不变。",
    addressNote: "112 是十进制字节地址；不是把 112 直接写入 EAX。", rule: "真实 x86 的比例因子只能是 1 / 2 / 4 / 8；这里使用可编码的 ×4。",
    syntaxNotes: [["Intel 地址", "[基址 + 变址 × 比例 + 位移]"], ["AT&T 地址", "位移(基址,变址,比例)"], ["同一地址", "100 + 2 × 4 + 4 = 112"]],
  });
  return Object.freeze(cases);
})();

function coX86Frames(spec) {
  // 教学帧不是 CPU 时钟周期。计算帧只显示临时结果，最后一帧才更改可见体系结构状态。
  return [
    { title: "执行前", text: "先看旧值：指令尚未执行，寄存器、字节内存和标志位都保持初态。", invariant: "每个案例独立开始，不继承上一案例的运算结果。", phase: 0, state: spec.before },
    { title: "识别操作数", text: spec.readNote, invariant: spec.rule, phase: 1, state: spec.before },
    { title: "运算 / 传送", text: spec.calculation, invariant: "当前是临时运算或待写入数据；寄存器、内存和标志仍未写回。", phase: 2, state: spec.before },
    { title: "写回与对照", text: spec.writeNote, invariant: spec.flagNote, phase: 3, state: spec.after },
  ];
}

const CO_X86_VIEW = Object.freeze({ byteBits: 8, registerBytes: 4, hexDigits: 8, byteMask: 255, computePhase: 2, commitPhase: 3 });

function coX86RegisterValue(value, signed = false) {
  return `<strong>${escapeHtml(String(signed ? value | 0 : value))}</strong><small>${signed ? "有符号 · " : ""}0x${(value >>> 0).toString(16).toUpperCase().padStart(CO_X86_VIEW.hexDigits, "0")}</small>`;
}

function coX86StateVisual(spec, frame) {
  const committed = frame.phase === CO_X86_VIEW.commitPhase;
  const registers = Object.entries(frame.state.regs).map(([name, value]) => {
    const changed = committed && spec.writeRegs.includes(name) && value !== spec.before.regs[name];
    const signed = spec.id === "neg" || Boolean(spec.wide?.signed);
    return `<tr data-x86-register="${name}"><th scope="row">${name}</th><td>${coX86RegisterValue(spec.before.regs[name], signed)}</td><td class="current ${changed ? "is-changed" : ""}">${coX86RegisterValue(value, signed)}${changed ? '<em>已写回</em>' : ""}</td></tr>`;
  }).join("");
  const flagNames = { OF: "有符号溢出", SF: "结果符号", ZF: "结果为零", CF: "进位 / 借位" };
  const flags = Object.entries(frame.state.flags).map(([name, value]) => `<div class="co-x86-flag ${committed && value !== spec.before.flags[name] ? "is-changed" : ""}" data-x86-flag="${name}"><span>${name} · ${flagNames[name]}</span><strong>${escapeHtml(String(value))}</strong><small>原值 ${escapeHtml(String(spec.before.flags[name]))}</small></div>`).join("");
  const memory = frame.state.memory.length ? `<div class="co-x86-memory"><h4>字节内存 <small>每格 1 字节 · 地址 / 数据均为十进制</small></h4><div class="co-x86-bytes">${frame.state.memory.map((byte, index) => {
    const target = frame.phase > 0 && spec.writeAddresses.includes(byte.address);
    const changed = committed && byte.value !== spec.before.memory[index].value;
    return `<div class="co-x86-byte ${target ? "is-target" : ""} ${changed ? "is-changed" : ""}" data-x86-address="${byte.address}"><label>地址 ${byte.address}</label><strong>${byte.value}</strong><small>${committed ? `${changed ? "原值" : "保持"} ${spec.before.memory[index].value}` : target ? "待写入" : "当前数据"}</small></div>`;
  }).join("")}</div></div>` : "";
  const preservesFlags = ["registers", "mov", "width", "syntax"].includes(spec.group);
  return `<section class="co-x86-state ${frame.state.memory.length ? "has-memory" : ""}"><h3>机器状态 <small>${committed ? "执行前后对照" : "指令尚未写回"}</small></h3>${registers ? `<table class="co-x86-registers"><thead><tr><th>寄存器</th><th>执行前</th><th>当前值</th></tr></thead><tbody>${registers}</tbody></table>` : ""}${memory}${preservesFlags ? '<p class="co-x86-state-note">MOV 不改变标志位，本例只观察数据的复制和覆盖。</p>' : `<div class="co-x86-flags">${flags}</div><p class="co-x86-state-note">${escapeHtml(committed ? spec.flagNote : "标志位仍是执行前的值，本步尚未更新。")}</p>`}</section>`;
}

function coX86Operands(spec) {
  return `<div class="co-x86-operands"><section><span>目的 / 执行前</span><code>${escapeHtml(spec.destination)}</code><strong>${escapeHtml(spec.destValue)}</strong></section><section><span>源 / 输入</span><code>${escapeHtml(spec.source)}</code><strong>${escapeHtml(spec.sourceValue)}</strong></section></div>`;
}

function coX86BitsVisual(spec, phase) {
  const bits = spec.bits;
  const row = (label, value, result = false) => `<div class="co-x86-bit-row"><span>${label}</span><div>${Array.from({ length: spec.width }, (_, index) => `<span class="co-x86-bit ${result && phase >= CO_X86_VIEW.computePhase ? "is-changed" : ""}">${value === null ? "·" : (value >>> (spec.width - index - 1)) & 1}</span>`).join("")}</div><strong>${value === null ? "待计算" : value}</strong></div>`;
  const shifting = /SH[LR]/i.test(bits.operator);
  const shiftLeft = spec.id === "shl";
  const wiring = shifting ? `<svg class="co-x86-shift" viewBox="0 0 400 45" preserveAspectRatio="none" role="img" aria-label="${shiftLeft ? "各位左移一位，最低位补零，最高位移入 CF" : "各位右移一位，最高位补零，最低位移入 CF"}">${Array.from({ length: spec.width - 1 }, (_, index) => {
    const from = shiftLeft ? index + 1 : index;
    const to = shiftLeft ? index : index + 1;
    return `<path d="M ${from * 50 + 25} 2 L ${to * 50 + 25} 35"/>`;
  }).join("")}<text x="${shiftLeft ? 375 : 25}" y="38" text-anchor="middle">补 0</text></svg>` : "";
  return `<div class="co-x86-bits">${row("原 AL", bits.left)}${bits.right === undefined || shifting ? "" : row("源 BL", bits.right)}${wiring}${row(phase === CO_X86_VIEW.commitPhase ? "新 AL" : "暂存", phase >= CO_X86_VIEW.computePhase ? bits.result : null, true)}</div><p class="co-x86-rule">${shifting ? "移位计数为 1。" : ""}${escapeHtml(spec.rule)}</p>`;
}

function coX86AliasVisual(spec, frame) {
  const committed = frame.phase === CO_X86_VIEW.commitPhase;
  const firstTarget = spec.alias.name === "AH" ? 2 : spec.alias.name === "AX" ? 2 : 3;
  const lastTarget = spec.alias.name === "AH" ? 2 : 3;
  return `<div class="co-x86-alias" aria-label="EAX 的四个字节及部分寄存器位置">${Array.from({ length: CO_X86_VIEW.registerBytes }, (_, index) => {
    const shift = (CO_X86_VIEW.registerBytes - index - 1) * CO_X86_VIEW.byteBits;
    const target = index >= firstTarget && index <= lastTarget;
    const value = (frame.state.regs.EAX >>> shift) & CO_X86_VIEW.byteMask;
    return `<div class="co-x86-byte ${target ? "is-target" : ""} ${target && committed ? "is-changed" : ""}"><label>位 ${shift + CO_X86_VIEW.byteBits - 1}–${shift}</label><strong>0x${value.toString(16).toUpperCase().padStart(2, "0")}</strong><small>${index === 2 ? "AH" : index === 3 ? "AL" : "不属于 AX"}</small></div>`;
  }).join("")}</div><div class="co-x86-alias-bracket"><span>EAX：完整 32 位</span><strong>AX：低 16 位，含 AH 和 AL</strong></div>`;
}

function coX86WideVisual(spec, phase) {
  const wide = spec.wide;
  const computed = phase >= CO_X86_VIEW.computePhase;
  const dividing = wide.kind === "divide";
  return `<div class="co-x86-wide"><section><span>${dividing ? "输入：EDX:EAX 拼成一个 64 位被除数" : "输入：EAX 与源相乘（源不变）"}</span><strong>${escapeHtml(wide.left)} ${dividing ? "÷" : "×"} ${escapeHtml(wide.right)}</strong></section><div class="co-x86-wide-pair"><section><span>${dividing ? "EDX：余数" : "EDX：积的高 32 位"}</span><strong>${computed ? escapeHtml(wide.highAfter) : "待计算"}</strong></section><section><span>${dividing ? "EAX：商" : "EAX：积的低 32 位"}</span><strong>${computed ? escapeHtml(wide.lowAfter) : "待计算"}</strong></section></div><small>${phase === CO_X86_VIEW.computePhase ? "这里是运算结果，左侧 EDX / EAX 还未写回。" : phase === CO_X86_VIEW.commitPhase ? "已同时写回 EDX 和 EAX；源寄存器保持不变。" : "EDX:EAX 表示高低位拼接成的一个 64 位数。"}</small></div><p class="co-x86-rule">${escapeHtml(spec.rule)}</p>`;
}

function coX86OperationVisual(spec, frame) {
  const phase = frame.phase;
  const computed = phase >= CO_X86_VIEW.computePhase;
  const committed = phase === CO_X86_VIEW.commitPhase;
  let graphic;
  if (spec.family === "bits") graphic = coX86BitsVisual(spec, phase);
  else if (spec.family === "alias") graphic = coX86AliasVisual(spec, frame);
  else if (spec.family === "wide") graphic = coX86WideVisual(spec, phase);
  else if (spec.family === "syntax") graphic = `<table class="co-x86-syntax"><tbody>${spec.syntaxNotes.map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}</tbody></table>`;
  else if (spec.group === "width") graphic = `<div class="co-x86-memory"><h4>把立即数 7 拆成 ${spec.width / CO_X86_VIEW.byteBits} 个字节</h4><div class="co-x86-bytes">${spec.before.memory.map((byte, index) => `<div class="co-x86-byte ${spec.writeAddresses.includes(byte.address) ? "is-target" : ""}"><label>地址 ${byte.address}</label><strong>${spec.writeAddresses.includes(byte.address) ? computed ? spec.after.memory[index].value : "待写" : "不写"}</strong><small>${index === 0 ? "低位字节" : spec.writeAddresses.includes(byte.address) ? "高位字节" : "保留原数据"}</small></div>`).join("")}</div></div><p class="co-x86-rule">小端序：低位字节放在低地址。写入宽度以外的字节不受影响。</p>`;
  else if (spec.family === "memory") graphic = `<div class="co-x86-calc"><span>${spec.writeAddresses.length ? "寄存器写入内存" : "内存读入寄存器"}</span><strong>${escapeHtml(spec.addressNote)}</strong><p>${escapeHtml(computed ? spec.calculation : "先形成有效地址，再按 dword 指定的 4 字节宽度访问。")}</p></div>`;
  else graphic = `<div class="co-x86-calc"><span>${spec.family === "transfer" ? "数据传送" : spec.family === "flags" ? "只比较 / 测试，不保存结果" : "ALU 演算"}</span><strong>${escapeHtml(computed ? spec.calculation : spec.expression)}</strong><p>${escapeHtml(phase === 0 ? "先看左侧的原始数据，再点“下一步”。" : phase === 1 ? spec.addressNote || "输入已经确定，目的位置仍保持原值。" : phase === CO_X86_VIEW.computePhase ? "结果已算出，尚未写回；左侧仍保留原始状态。" : spec.writeNote)}</p></div>`;
  const title = { alias: "同一个寄存器，不同的写入范围", transfer: "源 → 目的：复制，不是搬空", memory: spec.group === "width" ? "写入范围决定覆盖几个字节" : spec.writeAddresses.length ? "EAX → 字节内存" : "字节内存 → EAX", alu: "先取数，再运算，最后写回", wide: "隐含寄存器必须一起看", bits: "逐位观察：每格是真实的 1 bit", flags: "寄存器不变，只更新标志", syntax: "两种写法，只执行同一条指令" }[spec.family];
  return `<section class="co-x86-operation"><h3>${title}</h3>${["bits", "wide"].includes(spec.family) ? "" : coX86Operands(spec)}${graphic}<div class="co-x86-result ${committed ? "is-committed" : computed ? "is-computed" : ""}" data-x86-result><span>${committed ? spec.family === "flags" ? "临时数值已丢弃 · 只更新标志" : "执行后" : computed ? "暂存结果 · 尚未写回" : "结果区"}</span><strong>${escapeHtml(computed ? spec.result : "尚未执行")}</strong></div></section>`;
}

function coAssemblyVisual(spec, frame) {
  const group = CO_X86_GROUPS.find((item) => item.id === spec.group);
  const stages = ["观察初态", "识别操作数", "演算 / 传送", "写回与对照"];
  return `<article class="co-x86-lesson" data-x86-case-id="${spec.id}" data-x86-phase="${frame.phase}">
    <header class="co-x86-heading"><div><h2>${escapeHtml(group.label)}</h2><p>32 位 x86 · 固定独立案例 · 4 个教学步骤，非时钟周期</p></div><ol class="co-x86-progress">${stages.map((label, index) => `<li class="${index === frame.phase ? "is-current" : index < frame.phase ? "is-done" : ""}" aria-current="${index === frame.phase ? "step" : "false"}"><span>0${index + 1}</span><strong>${label}</strong></li>`).join("")}</ol></header>
    <nav class="co-x86-casebar" aria-label="${escapeHtml(group.label)}固定案例">${group.cases.map((id) => `<button type="button" data-x86-case="${id}" aria-pressed="${id === spec.id}" class="${id === spec.id ? "is-active" : ""}">${escapeHtml(CO_X86_CASES[id].label)}</button>`).join("")}</nav>
    <div class="co-x86-command"><div><span>当前指令 · Intel</span><code>${escapeHtml(spec.code)}</code></div>${spec.att ? `<div class="co-x86-syntax-alt"><span>同一条 · AT&amp;T</span><code>${escapeHtml(spec.att)}</code></div>` : `<small>${escapeHtml(spec.width + " 位操作")}<br>案例切换后，初态独立恢复</small>`}</div>
    <div class="co-x86-workbench">${coX86StateVisual(spec, frame)}${coX86OperationVisual(spec, frame)}</div>
    <footer class="co-x86-caption"><strong>${escapeHtml(frame.title)}</strong><p>${escapeHtml(frame.text)}</p><small>${escapeHtml(frame.invariant)}</small></footer>
  </article>`;
}

class CoAssemblyReadingLab extends CoBaseLab {
  constructor() {
    super("ADD · 先观察 EAX 和 EBX 的原值");
    this.activeScenario = "add";
    this.handleCaseClick = (event) => {
      const button = event.target.closest("[data-x86-case]");
      if (!button || !CO_X86_CASES[button.dataset.x86Case]) return;
      const id = button.dataset.x86Case;
      useLabSteps(this.run(id));
      els.visualStage.querySelector(`[data-x86-case="${id}"]`)?.focus({ preventScroll: true });
    };
  }

  run(caseId = this.activeScenario) {
    const spec = CO_X86_CASES[caseId] || CO_X86_CASES.add;
    this.activeScenario = spec.id;
    // 每个案例的四帧均由固定快照产生，回退和重置不依赖执行副作用。
    const steps = coX86Frames(spec).map((frame, index) => {
      const step = demoStep(spec.label, frame.title, frame.text, frame.invariant, coAssemblyVisual(spec, frame));
      step.summary = `${spec.code} · ${index + 1}/4 · ${frame.title}`;
      return step;
    });
    this.lastSummary = `${spec.code} · 独立四步演示`;
    return steps;
  }
}

const CO_CONTROL_SCENARIOS = Object.freeze({
  ifTrue: {
    id: "ifTrue", label: "if：条件成立", short: "a=7，b=6，选择 a",
    source: ["if (a > b)", "    c = a;", "else", "    c = b;"],
    code: ["mov eax,7", "mov ebx,6", "cmp eax,ebx", "jg NEXT", "mov ecx,ebx", "jmp END", "NEXT: mov ecx,eax", "END:"],
    frames: [
      { title: "装入 a=7、b=6", text: "EAX 保存 a，EBX 保存 b。", invariant: "MOV 只准备数据，不决定分支。", line: 1, regs: { EAX: 7, EBX: 6, ECX: "?" }, flags: "OF=0 SF=0 ZF=0 CF=0", edge: "准备" },
      { title: "CMP 计算 7-6，但不保存结果", text: "减法结果为正，标志位记录比较关系。", invariant: "CMP 只改标志位，不改 EAX 和 EBX。", line: 2, regs: { EAX: 7, EBX: 6, ECX: "?" }, flags: "OF=0 SF=0 ZF=0 CF=0", edge: "比较" },
      { title: "JG 条件成立，跳到 NEXT", text: "有符号大于条件为 ZF=0 且 SF=OF。", invariant: "本拍只高亮被采用的真分支。", line: 3, regs: { EAX: 7, EBX: 6, ECX: "?" }, flags: "ZF=0，SF=OF", edge: "真分支" },
      { title: "执行 c=a，ECX=7", text: "假分支的两条指令被跳过。", invariant: "最终 c=7。", line: 6, regs: { EAX: 7, EBX: 6, ECX: 7 }, flags: "保持", edge: "结束" },
    ],
  },
  ifFalse: {
    id: "ifFalse", label: "if：条件不成立", short: "a=5，b=6，选择 b",
    source: ["if (a > b)", "    c = a;", "else", "    c = b;"],
    code: ["mov eax,5", "mov ebx,6", "cmp eax,ebx", "jg NEXT", "mov ecx,ebx", "jmp END", "NEXT: mov ecx,eax", "END:"],
    frames: [
      { title: "装入 a=5、b=6", text: "寄存器准备完成。", invariant: "比较前还没有决定走哪条路径。", line: 1, regs: { EAX: 5, EBX: 6, ECX: "?" }, flags: "未更新", edge: "准备" },
      { title: "CMP 计算 5-6，结果为负", text: "SF=1、OF=0，因此 SF≠OF。", invariant: "有符号比较必须联合看 SF 与 OF。", line: 2, regs: { EAX: 5, EBX: 6, ECX: "?" }, flags: "OF=0 SF=1 ZF=0 CF=1", edge: "比较" },
      { title: "JG 不成立，顺序进入 else", text: "CPU 不跳到 NEXT，而是执行下一条 mov ecx,ebx。", invariant: "条件不成立时继续顺序取指。", line: 3, regs: { EAX: 5, EBX: 6, ECX: "?" }, flags: "ZF=0，SF≠OF", edge: "假分支" },
      { title: "执行 c=b，ECX=6", text: "随后 JMP END 跳过真分支。", invariant: "最终 c=6。", line: 4, regs: { EAX: 5, EBX: 6, ECX: 6 }, flags: "保持", edge: "结束" },
    ],
  },
  forLoop: {
    id: "forLoop", label: "for 累加", short: "1+2+...+100=5050",
    source: ["int result = 0;", "for (int i=1; i<=100; i++)", "    result += i;"],
    code: ["mov eax,0", "mov edx,1", "cmp edx,100", "jg L2", "L1: add eax,edx", "inc edx", "cmp edx,100", "jle L1", "L2:"],
    frames: [
      { title: "初始化 result=0，i=1", text: "EAX 保存累加和，EDX 保存循环变量。", invariant: "进入循环前先建立初值。", line: 1, regs: { EAX: 0, EDX: 1 }, flags: "未判断", edge: "初始化" },
      { title: "循环前判断 1≤100", text: "CMP 后 JG 不成立，进入循环主体。", invariant: "先判断再执行，因此循环可能一次也不运行。", line: 2, regs: { EAX: 0, EDX: 1 }, flags: "1≤100", edge: "进入主体" },
      { title: "第 1 次：EAX=0+1=1", text: "完成累加后，INC 把 i 更新为 2。", invariant: "循环不变量：EAX 保存 1 到 i-1 的和。", line: 4, regs: { EAX: 1, EDX: 2 }, flags: "继续", edge: "主体" },
      { title: "折叠中间 98 次迭代", text: "页面不逐条铺开相同过程；到 i=100 前，EAX 已为 4950。", invariant: "1+...+99=4950。", line: 7, regs: { EAX: 4950, EDX: 100 }, flags: "100≤100", edge: "继续循环" },
      { title: "最后一次加入 100", text: "EAX=4950+100=5050，随后 EDX 变为 101。", invariant: "最终有效累加结果为 5050。", line: 4, regs: { EAX: 5050, EDX: 101 }, flags: "待退出", edge: "最后一次" },
      { title: "101≤100 不成立，退出", text: "JLE 不跳转，顺序到达 L2。", invariant: "循环结束时 EAX=5050。", line: 8, regs: { EAX: 5050, EDX: 101 }, flags: "101>100", edge: "退出" },
    ],
  },
  loop: {
    id: "loop", label: "LOOP 指令", short: "ECX=3 与展开写法",
    source: ["重复执行 BODY 三次"],
    code: ["mov ecx,3", "BODY: ...", "loop BODY", "等价：dec ecx", "      cmp ecx,0", "      jne BODY"],
    frames: [
      { title: "ECX=3，执行第 1 次 BODY", text: "LOOP 隐含使用 ECX 作为计数器。", invariant: "LOOP 会先把 ECX 减 1，再判断是否为 0。", line: 1, regs: { ECX: 3, 次数: 1 }, flags: "隐含计数", edge: "BODY" },
      { title: "LOOP 后 ECX=2，继续跳转", text: "2 不为 0，因此回到 BODY。", invariant: "效果等价于 dec ecx 后条件跳转。", line: 2, regs: { ECX: 2, 次数: 1 }, flags: "ECX≠0", edge: "回跳" },
      { title: "再次执行后 ECX=1", text: "仍不为 0，第三次进入 BODY。", invariant: "循环体共执行 3 次。", line: 2, regs: { ECX: 1, 次数: 2 }, flags: "ECX≠0", edge: "回跳" },
      { title: "最后 LOOP 令 ECX=0，退出", text: "计数归零，不再跳转。", invariant: "LOOP 是 dec + 判断 + 跳转的紧凑表达。", line: 2, regs: { ECX: 0, 次数: 3 }, flags: "ECX=0", edge: "退出" },
    ],
  },
});

function coControlVisual(scenario, frame, frameIndex) {
  const flowNodes = scenario.id.startsWith("if")
    ? ["装入 a、b", "CMP a-b", "条件成立？", "c=b", "c=a", "END"]
    : scenario.id === "forLoop" ? ["初始化", "i≤100？", "result+=i", "i++", "退出"] : ["BODY", "ECX--", "ECX≠0？", "退出"];
  const activeFlow = Math.min(frameIndex, flowNodes.length - 1);
  const body = `<section class="co-control-layout"><div class="co-control-source"><span>高级语言</span>${coInstructionCode(scenario.source, scenario.id.startsWith("if") ? [frame.edge === "真分支" || frame.edge === "结束" ? 1 : frame.edge === "假分支" ? 3 : 0] : [Math.min(frameIndex, scenario.source.length - 1)])}</div><div class="co-control-assembly"><span>机器级执行</span>${coInstructionCode(scenario.code, [frame.line])}</div><div class="co-control-flow"><span>控制流图</span>${flowNodes.map((node, index) => `<div class="${index < activeFlow ? "is-done" : index === activeFlow ? "is-active" : ""}"><i>${index + 1}</i><strong>${escapeHtml(node)}</strong></div>`).join("")}</div><div class="co-control-state">${coInstructionRegisters(frame.regs, Object.keys(frame.regs))}<p><span>标志位</span><strong>${escapeHtml(frame.flags)}</strong></p><p><span>本拍路径</span><strong>${escapeHtml(frame.edge)}</strong></p></div></section>`;
  const programResult = scenario.id.startsWith("if")
    ? `c=${frame.regs.ECX === "?" ? "待定" : frame.regs.ECX}`
    : scenario.id === "forLoop"
      ? `result=${frame.regs.EAX}`
      : `已执行 ${frame.regs.次数} 次`;
  return coInstructionVisual({ kicker: "C 语句 → x86 控制流", title: scenario.label, subtitle: scenario.short, process: scenario.frames.map((item) => item.title), activeIndex: frameIndex, body, facts: [["当前汇编", scenario.code[frame.line] || "结束"], ["实际路径", frame.edge], ["程序结果", programResult], ["寄存器结果", Object.entries(frame.regs).map(([key, value]) => `${key}=${value}`).join("，")]] });
}

class CoControlFlowLab extends CoInstructionScenarioLab {
  constructor() { super("if 条件成立 · 等待比较", CO_CONTROL_SCENARIOS, "ifTrue", coControlVisual); }
}

const CO_FUNCTION_MODEL = Object.freeze({
  wordBytes: 4,
  initialEsp: 1024,
  callerEbp: 1088,
  callerParentEbp: 1152,
  callerReturnTarget: "parent-resume",
  callerLocalBytes: 64,
  addedStackWords: 5, // 两个参数、返回地址、保存的 EBP、局部变量 t。
  x: 125,
  y: 80,
  xOffset: 8,
  yOffset: 12,
  localOffset: -4,
  localBytes: 4,
  parameterBytes: 8,
  returnTarget: "caller-cleanup",
});

const CO_FUNCTION_CODE = Object.freeze([
  { id: "push-y", group: "caller", text: "push 80" },
  { id: "push-x", group: "caller", text: "push 125" },
  { id: "call", group: "caller", text: "call add_func" },
  { id: "caller-cleanup", group: "caller", text: "add esp,8" },
  { id: "save-result", group: "caller", text: "mov [ebp-64],eax" },
  { id: "save-ebp", group: "callee", text: "push ebp" },
  { id: "set-ebp", group: "callee", text: "mov ebp,esp" },
  { id: "alloc-local", group: "callee", text: "sub esp,4" },
  { id: "load-x", group: "callee", text: "mov eax,[ebp+8]" },
  { id: "add-y", group: "callee", text: "add eax,[ebp+12]" },
  { id: "save-local", group: "callee", text: "mov [ebp-4],eax" },
  { id: "load-local", group: "callee", text: "mov eax,[ebp-4]" },
  { id: "leave", group: "callee", text: "leave" },
  { id: "ret", group: "callee", text: "ret" },
].map(Object.freeze));

const CO_FUNCTION_PHASES = Object.freeze([
  { label: "准备参数", brief: "从右向左，逐个压栈", step: 0 },
  { label: "进入函数", brief: "保存返回点，建立栈帧", step: 3 },
  { label: "读取并计算", brief: "算出结果，经局部变量返回", step: 7 },
  { label: "返回调用者", brief: "先释放局部空间，再恢复基址", step: 11 },
].map(Object.freeze));

const CO_FUNCTION_STACK_ROWS = Object.freeze(Array.from({ length: CO_FUNCTION_MODEL.addedStackWords }, (_, index) => CO_FUNCTION_MODEL.initialEsp - (index + 1) * CO_FUNCTION_MODEL.wordBytes));

function coFunctionNextText(id) {
  const line = CO_FUNCTION_CODE.find((item) => item.id === id);
  return line ? `${line.group === "caller" ? "调用者" : "add_func"} · ${line.text}` : "调用完成";
}

function coFunctionFreezeState(state) {
  return Object.freeze({
    ...state,
    executed: Object.freeze([...state.executed]),
    slots: Object.freeze(Object.fromEntries(Object.entries(state.slots).map(([address, slot]) => [address, Object.freeze({ ...slot })]))),
  });
}

function coFunctionBuildFrames() {
  const model = CO_FUNCTION_MODEL;
  const frames = [];
  // caller 的栈帧在本次演示前已建立；这些原有栈槽不会随 add 返回而释放。
  const callerSlots = {
    [model.callerEbp + model.wordBytes]: { value: model.callerReturnTarget, role: "caller 返回上级的位置", status: "used", owner: "caller" },
    [model.callerEbp]: { value: model.callerParentEbp, role: "保存的上层 EBP", status: "used", owner: "caller" },
    [model.initialEsp]: { value: null, role: "sum · caller 局部变量", status: "used", owner: "caller" },
  };
  let state = coFunctionFreezeState({ esp: model.initialEsp, ebp: model.callerEbp, eax: null, sum: null, next: "push-y", frameOpen: false, executed: [], slots: callerSlots });
  const valueText = (value) => value === null ? "未写入" : String(value);

  // 未优化课堂代码保留局部变量 t 的存取，突出 ESP 移动与 EBP 固定。
  // LEAVE 拆为两个观察快照，但只有后半步提交，不能当作两条指令。
  const record = (lesson, operation) => {
    const before = state;
    const next = { ...before, executed: [...before.executed], slots: Object.fromEntries(Object.entries(before.slots).map(([address, slot]) => [address, { ...slot }])) };
    const instructionNumber = before.executed.length + (lesson.line ? 1 : 0);
    const commitInstruction = Boolean(lesson.line) && lesson.commitInstruction !== false;
    if (operation) operation(next);
    if (commitInstruction && !next.executed.includes(lesson.line)) next.executed.push(lesson.line);
    state = coFunctionFreezeState(next);
    const changes = ["esp", "ebp", "eax", "sum"].filter((key) => before[key] !== state[key]).map((key) => Object.freeze({
      label: key === "sum" ? "sum" : key.toUpperCase(), before: valueText(before[key]), after: valueText(state[key]),
    }));
    if (lesson.line === "save-local") changes.push(Object.freeze({ label: `t · M[${state.ebp + model.localOffset}]`, before: valueText(before.slots[state.ebp + model.localOffset].value), after: valueText(state.slots[state.ebp + model.localOffset].value) }));
    if (lesson.line === "call" || lesson.line === "ret") changes.push(Object.freeze({ label: "EIP", before: lesson.line === "call" ? "调用者" : "add_func", after: lesson.line === "call" ? "add_func 入口" : "调用者继续处" }));
    frames.push(Object.freeze({
      ...lesson,
      before,
      state,
      instructionNumber,
      instructionPart: lesson.instructionPart || null,
      commitInstruction,
      espMotion: Object.freeze({ from: before.esp, to: state.esp, delta: state.esp - before.esp }),
      ebpMotion: Object.freeze({ from: before.ebp, to: state.ebp, delta: state.ebp - before.ebp }),
      writeAddresses: Object.freeze(lesson.writeAddresses || []),
      changes: Object.freeze(changes),
      active: Object.freeze(lesson.active || []),
      eip: coFunctionNextText(state.next),
    }));
  };
  const push = (target, value, role) => {
    target.esp -= model.wordBytes;
    target.slots[target.esp] = { value, role, status: "used" };
  };
  // 弹栈仅释放空间，物理内存中的旧字节并不会被自动清零。
  const pop = (target) => {
    const slot = target.slots[target.esp];
    slot.status = "released";
    target.esp += model.wordBytes;
    return slot.value;
  };
  const yAddress = model.initialEsp - model.wordBytes;
  const xAddress = yAddress - model.wordBytes;
  const returnAddress = xAddress - model.wordBytes;
  const savedEbpAddress = returnAddress - model.wordBytes;
  const localAddress = savedEbpAddress + model.localOffset;

  record({ phase: 0, line: null, title: "先认清 caller 原有的栈帧", operation: "EBP = 1088；ESP = 1024", text: "我们已在 caller 内部：它已预留 64B 局部空间，sum 在 1024，尚未赋值。接下来才开始调用 add。", invariant: "上面的 caller 栈帧一直保留，新的压栈发生在它下方。", active: [model.callerEbp, model.initialEsp] });
  record({ phase: 0, line: "push-y", title: "先压第二个参数 y", operation: "ESP：1024 → 1020；M[1020] ← 80", text: "cdecl 约定参数从右向左入栈。ESP 先减 4，再把 y=80 写到新的栈顶。", invariant: "这里只压入了 y，x 还没进栈；EBP 保持 1088。", active: [yAddress], writeAddresses: [yAddress] }, (s) => { push(s, model.y, "参数 y"); s.next = "push-x"; });
  record({ phase: 0, line: "push-x", title: "再压第一个参数 x", operation: "ESP：1020 → 1016；M[1016] ← 125", text: "再向低地址移动一格，把 x=125 写入。两个参数共占 8 字节，但函数尚未开始。", invariant: "压入的是参数值，不是参数的地址；EBP 仍不移动。", active: [xAddress], writeAddresses: [xAddress] }, (s) => { push(s, model.x, "参数 x"); s.next = "call"; });
  record({ phase: 1, line: "call", title: "CALL 留下“回来接着做哪条”", operation: "ESP：1016 → 1012；保存返回地址", text: "先保存 CALL 后面的继续位置，再进入函数。这里回来后应执行 add esp,8，而不是重新 CALL。", invariant: "返回地址指向代码，不是参数，也不是返回值。", active: [returnAddress], writeAddresses: [returnAddress] }, (s) => { push(s, model.returnTarget, "返回地址"); s.next = "save-ebp"; });
  record({ phase: 1, line: "save-ebp", title: "保存指回 caller 的基址", operation: "ESP：1012 → 1008；M[1008] ← 1088", text: "把 EBP 寄存器中的 1088 压入新栈顶，留下回到 caller 栈帧的线索。压入的不是 1088 那格里的 1152。", invariant: "EBP 仍指着 caller；这里只保存了寄存器值的副本。", active: [savedEbpAddress], writeAddresses: [savedEbpAddress] }, (s) => { push(s, s.ebp, "保存的旧 EBP"); s.next = "set-ebp"; });
  record({ phase: 1, line: "set-ebp", title: "把这里定为当前栈帧的基准", operation: "EBP：1088 → 1008；ESP 不变", text: "EBP 改为 ESP 的值，两个指针暂时重合。向上越过旧 EBP 和返回地址，就是 x；再上一格是 y。", invariant: "x 在 [EBP+8]，y 在 [EBP+12]；接下来 ESP 会离开 EBP。", active: [savedEbpAddress] }, (s) => { s.ebp = s.esp; s.frameOpen = true; s.next = "alloc-local"; });
  record({ phase: 1, line: "alloc-local", title: "给局部变量 t 留一格", operation: "ESP：1008 → 1004；EBP 保持 1008", text: "sub esp,4 只预留 4B 空间，不向内存写数据。新格位于 [EBP-4]，属于 t，此时尚未赋值。", invariant: "分配不等于赋值：不预设为 0，也不提前填入计算结果。", active: [localAddress, savedEbpAddress] }, (s) => { s.esp -= model.localBytes; s.slots[s.esp] = { value: null, role: "t · add 局部变量", status: "used", owner: "callee" }; s.next = "load-x"; });
  record({ phase: 2, line: "load-x", title: "先把 x 读入 EAX", operation: "1008 + 8 = 1016；EAX ← 125", text: "方括号表示读取该地址的内容。1016 是地址，里面的 125 才是第一个加数。", invariant: "读栈不弹栈：ESP、EBP 和参数都不变。", active: [xAddress] }, (s) => { s.eax = s.slots[s.ebp + model.xOffset].value; s.next = "add-y"; });
  record({ phase: 2, line: "add-y", title: "再取 y，与 EAX 相加", operation: "EAX：125 → 125 + 80 = 205", text: "[EBP+12] 定位到 1020，读出 y=80。相加只改 EAX；ESP 仍为 1004，EBP 仍为 1008。", invariant: "结果现在只在 EAX 中，t 和 caller 的 sum 均尚未赋值。", active: [yAddress] }, (s) => { s.eax += s.slots[s.ebp + model.yOffset].value; s.next = "save-local"; });
  record({ phase: 2, line: "save-local", title: "把计算结果写入局部变量 t", operation: "M[EBP−4] = M[1004] ← 205", text: "现在才真正给 t 赋值：把 EAX 的 205 写进已分配的那一格。两个指针都不移动，EAX 也保持 205。", invariant: "未优化课堂代码保留 t，让“分配”和“写入”分开可见。", active: [localAddress], writeAddresses: [localAddress] }, (s) => { s.slots[s.ebp + model.localOffset].value = s.eax; s.next = "load-local"; });
  record({ phase: 2, line: "load-local", title: "从 t 读出函数的返回值", operation: "EAX ← M[1004] = 205（数值不变）", text: "return t 从 [EBP-4] 读取 t 到 EAX。此前 EAX 已是 205，因此这次读取不会让数值发生变化。", invariant: "有读取动作不代表有数值变化；ESP、EBP、t 也都不变。", active: [localAddress] }, (s) => { s.eax = s.slots[s.ebp + model.localOffset].value; s.next = "leave"; });
  record({ phase: 3, line: "leave", instructionPart: "1/2 · mov esp,ebp", commitInstruction: false, title: "LEAVE 先收回局部变量空间", operation: "ESP：1004 → 1008；EBP 不变", text: "先执行等价动作 mov esp,ebp：ESP 回到基准位置，t 那格被释放。旧数据 205 仍在内存，不再属于当前有效栈空间。", invariant: "LEAVE 还没完成；当前 EBP 仍是 add 的 1008。", active: [localAddress, savedEbpAddress] }, (s) => { s.slots[localAddress].status = "released"; s.esp = s.ebp; s.next = "leave"; });
  record({ phase: 3, line: "leave", instructionPart: "2/2 · pop ebp", title: "LEAVE 再恢复 caller 的基址", operation: "EBP：1008 → 1088；ESP：1008 → 1012", text: "再执行等价动作 pop ebp：把栈顶保存的 1088 取回 EBP，ESP 增加 4。两个观察步骤合在一起才是一条 LEAVE。", invariant: "add 的局部空间和旧 EBP 槽已释放；caller 原有栈帧一直保留。", active: [savedEbpAddress, returnAddress, model.callerEbp] }, (s) => { s.ebp = pop(s); s.frameOpen = false; s.next = "ret"; });
  record({ phase: 3, line: "ret", title: "RET 回到 CALL 后面", operation: "弹出返回地址 → EIP", text: "从栈顶取出之前保存的代码位置，回到调用者的 add esp,8。RET 没有替调用者清理参数。", invariant: "返回值走 EAX；返回位置走 EIP，两者不是一回事。", active: [returnAddress, xAddress] }, (s) => { s.next = pop(s); });
  record({ phase: 3, line: "caller-cleanup", title: "调用者收回参数占用的空间", operation: "ESP ← 1016 + 8 = 1024", text: "两个参数各占 4 字节，调用者把 ESP 加 8，恢复到调用前的位置。旧数据仍在，但这些格已可复用。", invariant: "cdecl：参数由调用者清理，不是 RET 自动清理。", active: [xAddress, yAddress, model.initialEsp] }, (s) => { s.slots[xAddress].status = "released"; s.slots[yAddress].status = "released"; s.esp += model.parameterBytes; s.next = "save-result"; });
  record({ phase: 3, line: "save-result", title: "把结果写回 caller 的局部变量", operation: "1088 − 64 = 1024；sum ← 205", text: "EBP 已恢复为 caller 的 1088，所以 [EBP-64] 正好找到它原有的 sum。把 EAX 中的返回值写入这一格，两个指针都不变。", invariant: "sum=205；ESP=1024、EBP=1088。caller 的栈帧继续使用。", active: [model.initialEsp], writeAddresses: [model.initialEsp] }, (s) => { s.sum = s.eax; s.slots[s.ebp - model.callerLocalBytes].value = s.eax; s.next = null; });
  return Object.freeze(frames);
}

const CO_FUNCTION_SCENARIOS = Object.freeze({
  call: Object.freeze({ id: "call", label: "函数调用与栈帧", short: "看懂 add(125,80) 怎样传参、计算和返回", frames: coFunctionBuildFrames() }),
});

const CO_FUNCTION_MOTION = Object.freeze({ maxDurationMs: 640, playbackIntervalRatio: 0.75 });

function coFunctionLayoutMotion(stage, frame, animate = false) {
  const map = stage.querySelector(".co-call-stack-map");
  if (!map || !frame) return;
  // 从同一张固定内存图测量起止点，折叠区和屏幕尺寸不会改变地址含义。
  const mapRect = map.getBoundingClientRect();
  const rowCenter = (address) => {
    const row = map.querySelector(`[data-address="${address}"]`);
    if (!row) return null;
    const rect = row.getBoundingClientRect();
    return rect.top - mapRect.top + rect.height / 2;
  };
  map.classList.remove("is-motion");
  // 快速播放时也要留出看清写入结果的时间，不能让动画跨到下一帧。
  const playbackInterval = CONFIG.speedDelay[els.speed.value] || CONFIG.speedDelay[3];
  const duration = Math.min(CO_FUNCTION_MOTION.maxDurationMs, playbackInterval * CO_FUNCTION_MOTION.playbackIntervalRatio);
  map.style.setProperty("--call-pointer-duration", `${duration}ms`);
  for (const register of ["esp", "ebp"]) {
    const track = map.querySelector(`[data-call-register="${register}"]`);
    if (!track) continue;
    const from = rowCenter(frame.before[register]);
    const to = rowCenter(frame.state[register]);
    if (from === null || to === null) continue;
    track.style.setProperty("--call-from-y", `${from}px`);
    track.style.setProperty("--call-to-y", `${to}px`);
    track.style.setProperty("--call-path-top", `${Math.min(from, to)}px`);
    track.style.setProperty("--call-path-size", `${Math.abs(to - from)}px`);
    track.style.setProperty("--call-path-middle", `${(from + to) / 2}px`);
  }
  if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) map.classList.add("is-motion");
}

function coFunctionVisual(scenario, frame, frameIndex) {
  const state = frame.state;
  const phases = CO_FUNCTION_PHASES.map((phase, index) => `<button type="button" class="${index === frame.phase ? "is-active" : index < frame.phase ? "is-done" : ""}" data-call-step="${phase.step}"${index === frame.phase ? ' aria-current="step"' : ""}><span>0${index + 1}</span><strong>${phase.label}</strong><small>${phase.brief}</small></button>`).join("");
  const programGroup = (group, title) => `<div class="co-call-code-group"><header>${title}</header><ol class="co-call-code">${CO_FUNCTION_CODE.filter((line) => line.group === group).map((line) => {
    const current = line.id === frame.line;
    const next = line.id === state.next;
    const done = state.executed.includes(line.id);
    return `<li class="${current ? "is-current" : next ? "is-next" : done ? "is-done" : ""}" data-call-line="${line.id}"><code>${escapeHtml(line.text)}</code><small>${current ? frame.instructionPart ? `观察 ${frame.instructionPart.split(" · ")[0]}` : "本步执行" : next ? "下一条" : done ? "已执行" : ""}</small></li>`;
  }).join("")}</ol></div>`;
  const slotValue = (slot) => !slot ? "未分配" : slot.value === CO_FUNCTION_MODEL.callerReturnTarget ? "返回上级" : slot.role === "返回地址" ? "返回 caller" : slot.value === null ? "尚未赋值" : String(slot.value);
  const renderSlot = (address, caller = false) => {
    const slot = state.slots[address];
    const active = frame.active.includes(address);
    const released = slot && slot.status === "released";
    const offset = !caller && state.frameOpen && slot ? address - state.ebp : null;
    const offsetText = offset === null ? "" : offset === 0 ? "[EBP] · " : `[EBP${offset > 0 ? "+" : ""}${offset}] · `;
    const value = slotValue(slot);
    const role = slot ? `${released ? "已释放 · " : offsetText}${slot.role === "返回地址" ? "继续到 add esp,8" : slot.value === CO_FUNCTION_MODEL.callerReturnTarget ? "caller 返回地址" : caller && address === CO_FUNCTION_MODEL.initialEsp ? "caller 的 sum" : slot.role}` : "本次调用尚未占用";
    const delayedWrite = frame.writeAddresses.includes(address) && frame.espMotion.delta !== 0;
    const valueHtml = delayedWrite ? `<span class="co-call-value"><strong class="co-call-value-before" aria-hidden="true">${escapeHtml(slotValue(frame.before.slots[address]))}</strong><strong class="co-call-value-after">${escapeHtml(value)}</strong></span>` : `<strong>${escapeHtml(value)}</strong>`;
    return `<div class="co-call-slot ${active ? "is-active" : ""} ${slot ? released ? "is-released" : "is-used" : ""} ${caller ? "is-caller-slot" : ""}" data-address="${address}" data-state="${slot ? slot.status : "unused"}"${delayedWrite ? ' data-call-write="true"' : ""}><code class="co-call-address">${address}</code><div class="co-call-cell">${valueHtml}<small>${escapeHtml(role)}</small></div><div class="co-call-pointer-space" aria-hidden="true"></div></div>`;
  };
  const model = CO_FUNCTION_MODEL;
  const foldedBytes = model.callerLocalBytes - model.wordBytes;
  const callerSlots = `${renderSlot(model.callerEbp + model.wordBytes, true)}${renderSlot(model.callerEbp, true)}<div class="co-call-folded" aria-label="caller 其余局部空间：${model.callerEbp - model.wordBytes} 至 ${model.initialEsp + model.wordBytes}，${foldedBytes / model.wordBytes} 格，共 ${foldedBytes} 字节，折叠显示"><code>${model.callerEbp - model.wordBytes}…${model.initialEsp + model.wordBytes}</code><span>${foldedBytes / model.wordBytes} 格 / ${foldedBytes}B 已折叠</span></div>${renderSlot(model.initialEsp, true)}`;
  const stackGroups = [
    { label: "参数", addresses: CO_FUNCTION_STACK_ROWS.slice(0, model.parameterBytes / model.wordBytes) },
    { label: "调用记录", addresses: CO_FUNCTION_STACK_ROWS.slice(model.parameterBytes / model.wordBytes, -1) },
    { label: "局部", addresses: CO_FUNCTION_STACK_ROWS.slice(-1) },
  ];
  const slots = stackGroups.map((group) => `<div class="co-call-stack-group"><span class="co-call-stack-bracket">${group.label}</span>${group.addresses.map((address) => renderSlot(address)).join("")}</div>`).join("");
  const addedStatus = state.frameOpen ? "EBP 固定在本帧" : frameIndex === 0 ? "未占用" : state.esp === model.initialEsp ? "已释放" : frame.phase === 3 ? "返回中" : "压栈中";
  const tracks = ["esp", "ebp"].map((name) => {
    const from = frame.before[name], to = state[name], delta = to - from;
    return `<div class="co-call-pointer-track is-${name}${delta ? " has-move" : ""}" data-call-register="${name}" data-from="${from}" data-to="${to}" role="img" aria-label="${name.toUpperCase()}${delta ? ` 从 ${from} 移到 ${to}，${delta > 0 ? "增加" : "减少"} ${Math.abs(delta)} 字节` : ` 保持 ${to} 不变`}"><span class="co-call-track-title">${name.toUpperCase()}</span>${delta ? `<span class="co-call-pointer-ghost" aria-hidden="true">原位置</span><span class="co-call-pointer-path is-${delta > 0 ? "up" : "down"}" aria-hidden="true"></span><span class="co-call-pointer-delta" aria-hidden="true">${delta > 0 ? "+" : ""}${delta}B</span>` : ""}<span class="co-call-pointer-current" aria-hidden="true">← ${name.toUpperCase()}</span></div>`;
  }).join("");
  const changes = frame.changes.map((change) => `<div><span>${change.label}</span><code>${escapeHtml(change.before)} → ${escapeHtml(change.after)}</code></div>`).join("");
  const registers = [["ESP", "当前栈顶", state.esp], ["EBP", "栈帧基址", state.ebp], ["EAX", "返回值", state.eax]].map(([name, label, value]) => `<div class="${frame.changes.some((change) => change.label === name) ? "is-changed" : ""}" data-register="${name}"><span>${name} · ${label}</span><strong>${value === null ? "未写入" : value}</strong></div>`).join("");
  return `<article class="co-call-lesson" data-call-frame="${frameIndex}">
    <header class="co-call-heading"><div><h2>${scenario.label}</h2><p>32 位 x86 · cdecl · 保留局部变量的未优化课堂代码</p></div><div class="co-call-source"><code>sum = add(125, 80);</code><small>int add(int x, int y) { int t = x + y; return t; }</small></div></header>
    <nav class="co-call-phases" aria-label="函数调用的四个阶段">${phases}</nav>
    <div class="co-call-main">
      <section class="co-call-program"><h3>执行代码</h3>${programGroup("caller", "caller · 调用者")}${programGroup("callee", "add_func · add 函数")}<div class="co-call-eip" title="EIP 用代码位置表示；LEAVE 前半步只是指令内部观察"><span>${frame.line && !frame.commitInstruction ? "指令内" : "EIP →"}</span><code>${frame.line && !frame.commitInstruction ? "LEAVE 尚未完成" : escapeHtml(frame.eip)}</code></div></section>
      <section class="co-call-stack"><h3>调用栈 <small>左列：十进制地址 · 普通格 4B</small></h3><div class="co-call-stack-map"><section class="co-call-frame is-caller" aria-label="caller 已有栈帧"><header class="co-call-frame-head"><strong>caller 已有栈帧</strong><span>始终保留</span></header>${callerSlots}</section><section class="co-call-frame is-added" aria-label="本次调用新增空间"><header class="co-call-frame-head"><strong>本次调用新增 ↓</strong><span>${addedStatus}</span></header><div class="co-call-stack-rows">${slots}</div></section><div class="co-call-pointer-layer">${tracks}</div></div></section>
      <aside class="co-call-detail" aria-live="polite" aria-atomic="true"><div class="co-call-step-label">${frame.instructionNumber === 0 ? "调用前 · 尚未执行" : `第 ${frame.instructionNumber} / ${CO_FUNCTION_CODE.length} 条${frame.instructionPart ? ` · ${frame.instructionPart}` : " · 执行后状态"}`}</div><h3>${frame.title}</h3><code class="co-call-operation">${escapeHtml(frame.operation)}</code><p class="co-call-reason">${frame.text}</p><div class="co-call-changes">${changes || `<div><span>ESP / EBP</span><code>${state.esp} / ${state.ebp}（不变）</code></div>`}</div><div class="co-call-registers">${registers}</div><p class="co-call-takeaway">${frame.invariant}</p></aside>
    </div>
  </article>`;
}

class CoFunctionCallLab extends CoInstructionScenarioLab {
  constructor() { super("函数调用与栈帧 · 尚未执行", CO_FUNCTION_SCENARIOS, "call", coFunctionVisual); }

  run() {
    const scenario = { ...CO_FUNCTION_SCENARIOS.call, frames: coFunctionBuildFrames() };
    this.activeScenario = scenario.id;
    this.frames = scenario.frames;
    const steps = scenario.frames.map((frame, index) => {
      const step = demoStep(scenario.label, frame.title, frame.text, frame.invariant, coFunctionVisual(scenario, frame, index));
      step.summary = `${scenario.label} · ${index + 1}/${scenario.frames.length} · ${frame.title}`;
      return step;
    });
    this.lastSummary = `${scenario.label} · 初态 + ${CO_FUNCTION_CODE.length} 条指令`;
    return steps;
  }
}

const CO_CISC_CODE = Object.freeze(["LOAD ACC,[a]", "MUL ACC,[b]", "ADD ACC,[c]", "STORE [y],ACC"]);
const CO_RISC_CODE = Object.freeze(["LOAD R1,[a]", "LOAD R2,[b]", "MUL R3,R1,R2", "LOAD R4,[c]", "ADD R5,R3,R4", "STORE [y],R5"]);
const CO_CISC_RISC_SCENARIOS = Object.freeze({
  compare: {
    id: "compare", label: "同步执行对照", short: "y=a*b+c，a=2，b=3，c=1",
    frames: [
      { title: "两边先从主存读取 a=2", text: "CISC 装入累加器；RISC 用 LOAD 写通用寄存器 R1。", invariant: "两条轨道的输入完全相同。", cisc: 0, risc: 0, cvalue: "ACC=2", rvalue: "R1=2", result: "待定" },
      { title: "准备并执行乘法", text: "CISC 的 MUL 可直接读主存 b；RISC 必须先 LOAD b，再做寄存器乘法。", invariant: "RISC 算术指令只访问寄存器。", cisc: 1, risc: 2, cvalue: "ACC=2×3=6", rvalue: "R3=R1×R2=6", result: "6" },
      { title: "加上 c=1", text: "CISC ADD 直接读 [c]；RISC 先 LOAD R4,[c]，再 ADD。", invariant: "两边都得到 7，但指令组织方式不同。", cisc: 2, risc: 4, cvalue: "ACC=6+1=7", rvalue: "R5=R3+R4=7", result: "7" },
      { title: "把结果写回 y", text: "两边最后都显式 STORE 到主存 y。", invariant: "最终 M[y]=7。", cisc: 3, risc: 5, cvalue: "M[y]=7", rvalue: "M[y]=7", result: "7" },
      { title: "只比较结构，不武断比较速度", text: "本课堂模型中 CISC 4 条、RISC 6 条；真实速度还取决于时钟、实现和流水线。", invariant: "单个例子的指令条数不能推出哪种架构一定更快。", cisc: 3, risc: 5, cvalue: "M[y]=7 · 共 4 条", rvalue: "M[y]=7 · 共 6 条", result: "7" },
    ],
  },
});

function coCiscRiscVisual(scenario, frame, frameIndex) {
  const lane = (kind, title, code, active, value) => `<section class="co-isa-lane is-${kind}"><header><span>${title}</span><strong>${kind === "cisc" ? "复杂指令轨道" : "Load / Store 轨道"}</strong></header>${coInstructionCode(code, [active])}<footer><span>本拍结果</span><strong>${escapeHtml(value)}</strong></footer></section>`;
  const body = `<section class="co-isa-body"><section class="co-isa-expression"><span>高级语言表达式</span><strong>y = a × b + c</strong><code>a=2 · b=3 · c=1</code></section><section class="co-isa-lanes">${lane("cisc", "CISC 课堂模型", CO_CISC_CODE, frame.cisc, frame.cvalue)}${lane("risc", "RISC 课堂模型", CO_RISC_CODE, frame.risc, frame.rvalue)}</section><section class="co-isa-comparison"><div><span>算术指令访存</span><strong>CISC：允许</strong><strong>RISC：不允许</strong></div><div><span>通用寄存器</span><strong>CISC：较少 / 专用</strong><strong>RISC：较多 / 统一</strong></div><div><span>控制实现</span><strong>CISC：常见微程序</strong><strong>RISC：常见硬布线</strong></div><div><span>流水线</span><strong>CISC：长度差异较大</strong><strong>RISC：格式规整友好</strong></div></section></section>`;
  return coInstructionVisual({ kicker: "课堂伪 ISA · 不代表具体处理器", title: scenario.label, subtitle: scenario.short, process: scenario.frames.map((item) => item.title), activeIndex: frameIndex, body, facts: [["CISC 指令数", "4 条（本模型）"], ["RISC 指令数", "6 条（本模型）"], ["当前结果", frame.result], ["结论边界", "不能仅凭条数判断速度"]] });
}

class CoCiscRiscLab extends CoInstructionScenarioLab {
  constructor() { super("CISC / RISC · 等待同步执行", CO_CISC_RISC_SCENARIOS, "compare", coCiscRiscVisual); }
}

const labs = {
  avl: new AvlLab(),
  rb: new RedBlackLab(),
  btree: new BTreeLab(),
  threaded: new ThreadedTreeLab(),
  search: new SearchLab(),
  hash: new HashLab(),
  sort: new SortLab(),
  traversal: new TraversalLab(),
  huffman: new HuffmanLab(),
  graph: new GraphLab(),
  coBuildPipeline: new CoBuildPipelineLab(),
  coHardwareFlow: new CoHardwareFlowLab(),
  coCpuCycle: new CoCpuCycleLab(),
  coController: new CoControllerLab(),
  coPipeline: new CoPipelineLab(),
  coInstructionEncoding: new CoInstructionEncodingLab(),
  coInstructionPc: new CoInstructionPcLab(),
  coDataAddressing: new CoDataAddressingLab(),
  coAssemblyReading: new CoAssemblyReadingLab(),
  coControlFlow: new CoControlFlowLab(),
  coFunctionCall: new CoFunctionCallLab(),
  coCiscRisc: new CoCiscRiscLab(),
  coPerformance: new CoPerformanceLab(),
  coRadix: new CoRadixLab(),
  coComplement: new CoArithmeticLab(),
  coAdder: new CoAdderLab(),
  coMultiplier: new CoMultiplierLab(),
  coFloat: new CoFloatLab(),
  coFloatAdd: new CoFloatAddLab(),
  ssd: new SsdLab(),
  cacheMapping: new CoCacheMappingLab(),
};

const SORT_EXPERIMENTS = [
  {
    id: "sort-insertion",
    method: "insertion",
    category: "排序 · 插入类",
    title: "直接插入排序",
    short: "有序区、元素后移、稳定性",
    intro: "逐个取出待插入元素，在左侧有序区中寻找位置，并把更大的元素依次后移。",
    knowledgeText: "重点观察左侧有序区如何扩大，以及为什么只后移严格大于 key 的元素就能保持稳定。",
    knowledgePoints: ["每趟开始前，a[0..i-1] 已经有序。", "序列越接近有序，比较和移动越少。"],
    notes: ["稳定排序，空间复杂度 O(1)。", "最好情况 O(n)，平均和最坏情况 O(n²)。", "链表可以减少移动，但仍要顺序寻找插入位置。"],
    defaultValues: [9, 4, 6, 2, 8],
    profile: [["稳定性", "稳定"], ["时间", "最好 O(n)"], ["最坏", "O(n²)"], ["空间", "O(1)"]],
    cases: [{ title: "基本插入", desc: "9,4,6,2,8", values: [9, 4, 6, 2, 8] }, { title: "接近有序", desc: "1,2,4,3,5", values: [1, 2, 4, 3, 5] }],
  },
  {
    id: "sort-binary-insertion",
    method: "binaryInsertion",
    category: "排序 · 插入类",
    title: "折半插入排序",
    short: "折半定位、整体后移、稳定性",
    intro: "在左侧有序区内用折半查找确定插入位置，再整体后移元素为 key 腾出空间。",
    knowledgeText: "折半查找减少的是关键字比较次数，不会减少顺序表中元素的移动次数。",
    knowledgePoints: ["插入点放在相等元素之后，排序保持稳定。", "比较约 O(nlogn)，总体时间仍是 O(n²)。"],
    notes: ["稳定排序，空间复杂度 O(1)。", "折半只适用于可以随机访问的顺序表。", "考试常问：比较次数减少，但移动次数不变。"],
    defaultValues: [9, 4, 6, 2, 8],
    profile: [["稳定性", "稳定"], ["比较", "O(nlogn)"], ["总时间", "O(n²)"], ["空间", "O(1)"]],
    cases: [{ title: "折半定位", desc: "9,4,6,2,8", values: [9, 4, 6, 2, 8] }, { title: "含重复值", desc: "5,3,5,2,5", values: [5, 3, 5, 2, 5] }],
  },
  {
    id: "sort-shell",
    method: "shell",
    category: "排序 · 插入类",
    title: "希尔排序",
    short: "增量分组、跨距移动、gap 收缩",
    intro: "按 gap 把序列分组，在每组内做插入排序，让元素先大步移动，最后用 gap=1 收尾。",
    knowledgeText: "核心不是把数组切成连续小段，而是把下标相差 gap 的元素视为同一组。",
    knowledgePoints: ["增量序列会影响时间复杂度。", "跨组移动可能改变相等元素次序，因此不稳定。"],
    notes: ["不稳定，空间复杂度 O(1)。", "最后一趟 gap=1，本质上是直接插入排序。", "适合中等规模内部排序，复杂度依赖增量序列。"],
    defaultValues: [49, 38, 65, 97, 76, 13, 27, 49],
    profile: [["稳定性", "不稳定"], ["关键量", "gap"], ["时间", "依赖增量"], ["空间", "O(1)"]],
    cases: [{ title: "标准增量", desc: "gap 依次折半", values: [49, 38, 65, 97, 76, 13, 27, 49] }, { title: "逆序序列", desc: "观察跨距移动", values: [9, 8, 7, 6, 5, 4, 3, 2] }],
  },
  {
    id: "sort-bubble",
    method: "bubble",
    category: "排序 · 交换类",
    title: "冒泡排序",
    short: "相邻交换、有序区、提前结束",
    intro: "反复比较相邻元素，每一趟把无序区最大值推到右端，并用交换标志判断能否提前结束。",
    knowledgeText: "每一趟结束后，右侧至少有一个最终位置确定；若整趟没有交换，序列已经有序。",
    knowledgePoints: ["只交换相邻逆序对，所以冒泡排序稳定。", "初始有序时启用标志可达到 O(n)。"],
    notes: ["稳定排序，空间复杂度 O(1)。", "最好情况 O(n)，最坏情况 O(n²)。", "有序区从右向左扩展。"],
    defaultValues: [5, 1, 4, 2, 8],
    profile: [["稳定性", "稳定"], ["最好", "O(n)"], ["最坏", "O(n²)"], ["空间", "O(1)"]],
    cases: [{ title: "普通序列", desc: "5,1,4,2,8", values: [5, 1, 4, 2, 8] }, { title: "提前结束", desc: "1,2,3,5,4", values: [1, 2, 3, 5, 4] }],
  },
  {
    id: "sort-quick",
    method: "quick",
    category: "排序 · 交换类",
    title: "快速排序",
    short: "pivot、左右指针、递归分区",
    intro: "围绕 pivot 完成一趟分区，使它左边不大于 pivot、右边不小于 pivot，再递归处理两个子区间。",
    knowledgeText: "快速排序最重要的是看懂分区不变量，而不是死记交换顺序。当前演示使用末元素作为 pivot。",
    knowledgePoints: ["分区完成后，pivot 的最终位置确定。", "划分极不均衡时会退化到 O(n²)。"],
    notes: ["不稳定，平均时间 O(nlogn)。", "最坏时间 O(n²)，平均递归栈 O(logn)。", "初始序列和 pivot 选择共同决定划分质量。"],
    defaultValues: [12, 5, 18, 7, 2, 16],
    profile: [["稳定性", "不稳定"], ["平均", "O(nlogn)"], ["最坏", "O(n²)"], ["空间", "递归栈"]],
    cases: [{ title: "标准分区", desc: "末元素作 pivot", values: [12, 5, 18, 7, 2, 16] }, { title: "退化风险", desc: "已经升序", values: [1, 2, 3, 4, 5, 6] }],
  },
  {
    id: "sort-selection",
    method: "selection",
    category: "排序 · 选择类",
    title: "简单选择排序",
    short: "扫描最小值、每趟一次交换",
    intro: "每一趟扫描整个无序区，找到最小元素并与无序区首元素交换。",
    knowledgeText: "无论初始序列是否有序，比较次数基本固定；跨位置交换可能越过相等元素。",
    knowledgePoints: ["每趟只确定一个最终位置。", "比较次数约为 n(n-1)/2。"],
    notes: ["通常不稳定，空间复杂度 O(1)。", "最好、平均、最坏时间都是 O(n²)。", "交换次数少，但比较次数不会因初态变好。"],
    defaultValues: [64, 25, 12, 22, 11],
    profile: [["稳定性", "不稳定"], ["时间", "O(n²)"], ["交换", "最多 n-1"], ["空间", "O(1)"]],
    cases: [{ title: "选择最小值", desc: "64,25,12,22,11", values: [64, 25, 12, 22, 11] }, { title: "含重复值", desc: "5,5,2,3,4", values: [5, 5, 2, 3, 4] }],
  },
  {
    id: "sort-heap",
    method: "heap",
    category: "排序 · 选择类",
    title: "堆排序",
    short: "大根堆、下坠调整、堆顶交换",
    intro: "先把数组按完全二叉树解释并建立大根堆，再不断把堆顶最大值交换到无序区末尾。",
    knowledgeText: "需要同时观察数组下标和树结构：孩子下标是 2i+1、2i+2，调整只沿一条路径向下。",
    knowledgePoints: ["建堆从最后一个非叶子结点开始。", "每取出一个堆顶，有效堆长度减一。"],
    notes: ["不稳定，时间复杂度 O(nlogn)。", "辅助空间 O(1)，适合最坏复杂度要求严格的场景。", "建堆是 O(n)，不是 O(nlogn)。"],
    defaultValues: [4, 10, 3, 5, 1, 8],
    profile: [["稳定性", "不稳定"], ["建堆", "O(n)"], ["排序", "O(nlogn)"], ["空间", "O(1)"]],
    cases: [{ title: "建立大根堆", desc: "4,10,3,5,1,8", values: [4, 10, 3, 5, 1, 8] }, { title: "多层下坠", desc: "2,9,7,6,5,8,4", values: [2, 9, 7, 6, 5, 8, 4] }],
  },
  {
    id: "sort-merge",
    method: "merge",
    category: "排序 · 归并类",
    title: "二路归并排序",
    short: "递归分解、双指针、辅助数组",
    intro: "先递归把区间分解到单元素，再用双指针把相邻有序子表合并成更长的有序区间。",
    knowledgeText: "归并阶段始终比较两个有序子表的表头，相等时先取左表元素即可保持稳定。",
    knowledgePoints: ["每一层归并的总工作量都是 O(n)。", "代价是需要 O(n) 辅助空间。"],
    notes: ["稳定排序，时间复杂度始终 O(nlogn)。", "内部排序需要 O(n) 辅助空间。", "顺序访问特性使它适合链表和外部排序。"],
    defaultValues: [38, 27, 43, 3, 9, 82, 10],
    profile: [["稳定性", "稳定"], ["时间", "O(nlogn)"], ["归并", "双指针"], ["空间", "O(n)"]],
    cases: [{ title: "奇数长度", desc: "38,27,43,3,9,82,10", values: [38, 27, 43, 3, 9, 82, 10] }, { title: "含重复值", desc: "5,2,5,1,3,5", values: [5, 2, 5, 1, 3, 5] }],
  },
  {
    id: "sort-radix",
    method: "radix",
    category: "排序 · 分配类",
    title: "基数排序",
    short: "按位分配、稳定收集、LSD",
    intro: "按个位、十位、百位依次把记录分配到 0 至 9 号桶，再按桶号稳定收集。",
    knowledgeText: "基数排序不比较两个关键字的大小，而是逐位分配；低位优先要求每一趟都保持稳定。",
    knowledgePoints: ["桶号 = floor(key / exp) mod 10。", "当前实验只接受非负十进制整数。"],
    notes: ["稳定排序，适用于可拆分的定长关键字。", "时间约 O(d(n+r))，r 为基数。", "需要桶和输出序列，空间约 O(n+r)。"],
    defaultValues: [170, 45, 75, 90, 802, 24, 2, 66],
    profile: [["稳定性", "稳定"], ["方式", "LSD"], ["时间", "O(d(n+r))"], ["桶数", "10"]],
    cases: [{ title: "三位整数", desc: "个位到百位", values: [170, 45, 75, 90, 802, 24, 2, 66] }, { title: "含前导零", desc: "按缺失高位为 0", values: [9, 80, 7, 106, 25, 3] }],
  },
  {
    id: "sort-external",
    method: "external",
    category: "排序 · 外部排序",
    title: "外部排序三阶段",
    short: "置换选择、最佳归并树、败者树",
    intro: "三种演示分别讲清：置换选择生成更长的初始归并段，最佳归并树安排四路归并顺序，败者树选择每次输出的最小段头。",
    knowledgeText: "三种方法分工明确：置换选择减少初始段数量，最佳归并树降低磁盘 I/O，败者树降低多路归并时的段头比较次数。",
    knowledgePoints: ["补入值小于刚输出值时冻结到下一段；相等时仍留在当前段。", "四路最佳归并树用 0 权虚段补齐树形，WPL 决定归并读写量。", "败者树用 +∞ 表示空路或已耗尽段，调整只沿胜者路径进行。"],
    notes: ["0 权虚段只用于规划；+∞ 是败者树执行时的空路哨兵。", "金色表示冻结记录或败者，绿色表示当前最小项，蓝色表示正在处理。", "关键字相等时按原文件位置先后输出，保证稳定性。"],
    defaultValues: CONFIG.sortExternalExample,
    defaultMode: EXTERNAL_MODES.replacement,
    profile: [["置换工作区", "M = 3"], ["归并路数", "k = 4"], ["规划指标", "WPL"], ["段头调整", "O(log k)"]],
    cases: [
      { title: "置换选择：观察冻结", desc: "工作区仅 3 条，却生成两个长归并段", values: CONFIG.sortExternalExample, mode: EXTERNAL_MODES.replacement },
      { title: "最佳树：补两个虚段", desc: "降序输入生成 5 段，WPL 从 26 降到 19", values: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], mode: EXTERNAL_MODES.optimal },
      { title: "败者树：完整四路", desc: "4 个初始段按最佳计划执行路径重赛", values: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], mode: EXTERNAL_MODES.loser },
    ],
  },
];

function createSortModule(config) {
  return {
    id: config.id,
    sortMethod: config.method,
    category: config.category,
    title: config.title,
    short: config.short,
    intro: config.intro,
    knowledgeTitle: `${config.title}的课堂观察点`,
    knowledgeText: config.knowledgeText,
    knowledgePoints: config.knowledgePoints,
    lab: labs.sort,
    controls: () => renderSortModuleControls(config),
    initialSteps: () => labs.sort.run(config.defaultValues, config.method, { externalMode: config.defaultMode }),
    notes: config.notes,
    legendItems: [
      { className: "active", label: "当前比较 / 访问" },
      { className: "path", label: "当前范围 / 分组" },
      { className: "good", label: "已确定区域" },
      { className: "rotate", label: "移动 / 写回" },
    ],
    cases: config.cases.map((item) => ({
      title: item.title,
      desc: item.desc,
      run: () => {
        if (config.method === "external") {
          const input = document.querySelector("#sortArray");
          const modeSelect = document.querySelector("#externalMode");
          if (input) input.value = item.values.join(",");
          if (modeSelect) modeSelect.value = item.mode || config.defaultMode;
        }
        return labs.sort.run(item.values, config.method, { externalMode: item.mode || config.defaultMode });
      },
    })),
  };
}

const TRAVERSAL_EXPERIMENTS = [
  {
    id: "tree-preorder",
    method: "preorder",
    title: "二叉树前序遍历",
    short: "根左右、显式栈、访问时机",
    intro: "把递归调用显式展开为栈，观察为什么访问根后要先压右孩子、再压左孩子。",
    knowledgeText: "前序遍历在第一次到达节点时访问，顺序是根、左、右；显式栈中必须让左子树先弹出。",
    knowledgePoints: ["访问发生在展开左右子树之前。", "非递归写法先压右、再压左。"],
    notes: ["前序顺序：Root → Left → Right。", "时间 O(n)，显式栈最坏 O(h)。", "常用于复制树、输出目录结构和前缀表达式。"],
    phaseRules: [["准备", /根节点入栈/], ["访问", /^访问 /], ["展开孩子", /^展开 /], ["完成", /遍历完成/]],
  },
  {
    id: "tree-inorder",
    method: "inorder",
    title: "二叉树中序遍历",
    short: "左根右、沿左链入栈、弹栈访问",
    intro: "沿左链压栈到空，再弹出并访问根，随后进入右子树，完整展示递归返回位置。",
    knowledgeText: "栈保存左子树尚未完成的祖先。左边走不动时弹栈，才说明当前根可以访问。",
    knowledgePoints: ["访问发生在左子树返回之后。", "二叉搜索树中序结果按关键字递增。"],
    notes: ["中序顺序：Left → Root → Right。", "非递归核心是“沿左链入栈”。", "时间 O(n)，空间 O(h)。"],
    phaseRules: [["准备", /寻找最左路径/], ["沿左链", /入栈并继续向左/], ["访问", /弹栈并访问/], ["右子树", /进入 .*右子树/], ["完成", /遍历完成/]],
  },
  {
    id: "tree-postorder",
    method: "postorder",
    title: "二叉树后序遍历",
    short: "左右根、返回标志、离开时访问",
    intro: "用带 expanded 标志的栈帧区分首次进入与左右子树返回，观察节点为何最后访问。",
    knowledgeText: "后序遍历必须确认左右子树都已完成。显式栈中的返回帧对应递归调用返回点。",
    knowledgePoints: ["访问发生在离开节点时。", "适合删除树和自底向上计算子树属性。"],
    notes: ["后序顺序：Left → Right → Root。", "一个节点可用“进入/返回”两个栈帧表达。", "时间 O(n)，空间 O(h)。"],
    phaseRules: [["准备", /未展开状态入栈/], ["展开", /^展开 /], ["访问", /左右子树完成/], ["完成", /遍历完成/]],
  },
  {
    id: "tree-level-order",
    method: "level",
    title: "二叉树层序遍历",
    short: "队列、逐层扩展、树上 BFS",
    intro: "用队列从根节点开始逐层访问，观察孩子进入队尾和同层访问顺序。",
    knowledgeText: "层序遍历本质是二叉树上的 BFS。入队时标记，队首始终是下一次访问节点。",
    knowledgePoints: ["左孩子先入队，右孩子后入队。", "空间复杂度取决于树的最大宽度。"],
    notes: ["层序使用 FIFO 队列。", "时间 O(n)，空间 O(width)。", "常用于求层数、宽度和完全二叉树性质。"],
    phaseRules: [["准备", /根节点入队/], ["访问", /出队并访问/], ["孩子入队", /孩子加入队尾/], ["完成", /遍历完成/]],
  },
];

const DEFAULT_TREE_TOKENS = ["A", "B", "C", "D", "E", "F", "G"];

function createTraversalModule(config) {
  return {
    id: config.id,
    compactWorkbench: true,
    phaseRules: config.phaseRules,
    category: "树与二叉树 · 遍历",
    title: config.title,
    short: config.short,
    intro: config.intro,
    knowledgeTitle: `${config.title}的访问时机`,
    knowledgeText: config.knowledgeText,
    knowledgePoints: config.knowledgePoints,
    lab: labs.traversal,
    controls: () => renderTraversalControls(config),
    initialSteps: () => labs.traversal.run(DEFAULT_TREE_TOKENS, config.method),
    notes: config.notes,
    legendItems: [
      { className: "active", label: "当前节点" },
      { className: "path", label: "栈 / 队列前沿" },
      { className: "good", label: "已经访问" },
    ],
    cases: [
      { title: "完全二叉树", desc: "A,B,C,D,E,F,G", run: () => labs.traversal.run(DEFAULT_TREE_TOKENS, config.method) },
      { title: "非完全结构", desc: "A,B,C,#,D,E,#", run: () => labs.traversal.run(["A", "B", "C", "#", "D", "E", "#"], config.method) },
    ],
  };
}

const DEFAULT_UNWEIGHTED_GRAPH = "A-B,A-C,B-D,B-E,C-F,E-F";
const DEFAULT_WEIGHTED_GRAPH = "A-B:6,A-C:1,B-C:5,B-D:3,C-D:5,C-E:6,D-E:2,D-F:4,E-F:6";

const GRAPH_EXPERIMENTS = [
  {
    id: "graph-dfs",
    method: "dfs",
    title: "图的深度优先遍历",
    short: "栈、回退、连通分量",
    intro: "从指定起点沿一条路径尽量向深处访问，走不动时通过栈回退。",
    knowledgeText: "DFS 的核心是 LIFO 前沿。邻接点次序会影响访问序列，但不会改变“每个可达顶点只访问一次”。",
    knowledgePoints: ["首次发现时标记，避免重复入栈。", "非连通图需要从未访问顶点重新启动。"],
    notes: ["DFS 使用递归栈或显式栈。", "邻接表时间 O(V+E)。", "常用于连通性、拓扑思路、路径搜索。"],
    weighted: false,
    phaseRules: [["准备", /入栈/], ["访问", /弹栈并访问/], ["展开", /未访问邻接点/], ["完成", /遍历完成/]],
  },
  {
    id: "graph-bfs",
    method: "bfs",
    title: "图的广度优先遍历",
    short: "队列、分层、无权最短路",
    intro: "从指定起点逐层扩展邻接点，观察队首出队、首次发现和下一层前沿。",
    knowledgeText: "BFS 的核心是 FIFO 前沿。无权图中，一个顶点第一次被发现时的层数就是最短边数距离。",
    knowledgePoints: ["入队时立即标记，防止同层重复入队。", "队列中始终保存当前层与下一层前沿。"],
    notes: ["BFS 使用队列。", "邻接表时间 O(V+E)。", "适用于无权最短路径和层次遍历。"],
    weighted: false,
    phaseRules: [["准备", /入队/], ["访问", /出队/], ["扩展", /下一层邻接点/], ["完成", /遍历完成/]],
  },
  {
    id: "graph-dijkstra",
    method: "dijkstra",
    title: "Dijkstra 单源最短路径",
    short: "选点、松弛、dist 与 prev",
    intro: "每轮确定一个当前距离最小的未确定顶点，再用它松弛所有邻接边。",
    knowledgeText: "Dijkstra 的贪心成立依赖非负边权。已加入集合 S 的顶点最短距离不会再改变。",
    knowledgePoints: ["选最小 dist 顶点加入 S。", "用 dist[u]+w(u,v) 松弛邻接点。"],
    notes: ["只适用于非负权图。", "朴素实现 O(V²)，堆优化 O((V+E)logV)。", "prev 数组用于还原具体最短路径。"],
    weighted: true,
    phaseRules: [["初始化", /距离设为 0/], ["确定顶点", /确定距离最小/], ["松弛边", /检查边/], ["完成", /计算完成/]],
  },
  {
    id: "graph-floyd",
    method: "floyd",
    title: "Floyd 多源最短路径",
    short: "距离矩阵、中间点、动态规划",
    intro: "逐轮允许一个新中间点，观察距离矩阵中哪些单元格因为绕行而变短。",
    knowledgeText: "Floyd 把 i 到 j 的路径拆成 i 到 k 与 k 到 j。第 k 轮结束后，只允许前 k 个顶点作为中间点。",
    knowledgePoints: ["状态转移 D[i][j]=min(D[i][j],D[i][k]+D[k][j])。", "可处理负权边，但不能存在负环。"],
    notes: ["时间 O(V³)，空间 O(V²)。", "适合顶点较少、需要所有点对距离的图。", "对角线出现负数说明存在负环。"],
    weighted: true,
    noStart: true,
    phaseRules: [["初始化", /初始距离矩阵/], ["中间点", /允许经过中间点/], ["更新矩阵", /^更新 /], ["完成", /最短距离完成/]],
  },
  {
    id: "graph-prim",
    method: "prim",
    title: "Prim 最小生成树",
    short: "顶点集合、跨割候选边、安全边",
    intro: "从一个起点扩展已选顶点集合，每轮选择跨越当前割的最轻边。",
    knowledgeText: "Prim 关注“已选顶点到未选顶点”的候选边。选中的最轻跨割边一定是安全边。",
    knowledgePoints: ["每轮增加一个新顶点。", "连通图最终选择 V-1 条边。"],
    notes: ["Prim 适合稠密图。", "起点不同可能得到不同形状但同权的 MST。", "非连通图只能得到生成森林。"],
    weighted: true,
    phaseRules: [["初始化", /从顶点 .*开始/], ["选择边", /跨割最小边/], ["加入顶点", /加入 U/], ["完成", /最小生成树完成/]],
  },
  {
    id: "graph-kruskal",
    method: "kruskal",
    title: "Kruskal 最小生成树",
    short: "边排序、并查集、成环判定",
    intro: "把所有边按权值升序检查，使用并查集判断端点是否属于同一分量。",
    knowledgeText: "Kruskal 关注全局最轻边。若两个端点已经连通，加入该边会成环，必须跳过。",
    knowledgePoints: ["接受边时合并两个连通分量。", "接受 V-1 条边后结束。"],
    notes: ["Kruskal 适合稀疏图。", "边排序通常占 O(ElogE)。", "并查集负责快速判环。"],
    weighted: true,
    noStart: true,
    phaseRules: [["边排序", /按权值升序/], ["接受", /^加入 /], ["拒绝", /^跳过 /], ["完成", /最小生成树完成/]],
  },
];

function createGraphModule(config) {
  const defaultInput = config.weighted ? DEFAULT_WEIGHTED_GRAPH : DEFAULT_UNWEIGHTED_GRAPH;
  return {
    id: config.id,
    compactWorkbench: true,
    phaseRules: config.phaseRules,
    category: config.method === "dfs" || config.method === "bfs" ? "图 · 遍历" : config.method === "dijkstra" || config.method === "floyd" ? "图 · 最短路径" : "图 · 最小生成树",
    title: config.title,
    short: config.short,
    intro: config.intro,
    knowledgeTitle: `${config.title}的核心不变量`,
    knowledgeText: config.knowledgeText,
    knowledgePoints: config.knowledgePoints,
    lab: labs.graph,
    controls: () => renderGraphControls(config),
    initialSteps: () => labs.graph.run(parseGraphInput(defaultInput, config.weighted), config.method, "A"),
    notes: config.notes,
    legendItems: [
      { className: "active", label: "当前顶点 / 边" },
      { className: "path", label: "前沿 / 候选" },
      { className: "good", label: "已确定" },
      { className: "bad", label: "拒绝 / 不更新" },
    ],
    cases: [
      { title: "标准课堂图", desc: config.weighted ? "6 顶点 9 条带权边" : "6 顶点无权图", run: () => labs.graph.run(parseGraphInput(defaultInput, config.weighted), config.method, "A") },
      { title: "小型图", desc: config.weighted ? "A-B:2,A-C:4,B-C:1,B-D:5,C-D:3" : "A-B,A-C,B-D,C-D", run: () => labs.graph.run(parseGraphInput(config.weighted ? "A-B:2,A-C:4,B-C:1,B-D:5,C-D:3" : "A-B,A-C,B-D,C-D", config.weighted), config.method, "A") },
    ],
  };
}

const CO_MEMORY_EXPERIMENTS = [
  {
    id: "co-memory-hierarchy",
    title: "存储层次与性能",
    short: "命中路径、平均访问时间、存取周期与带宽",
    intro: "沿 CPU、Cache、主存、外存逐层观察命中与未命中路径，并用概率加权计算平均访问时间。",
    knowledgeText: "存储层次用少量高速存储器保存近期常用数据，以局部性换取接近上层速度、接近下层容量的效果。",
    knowledgePoints: ["串行查找未命中时先付出 Cache 时间，再访问主存。", "平均访问时间必须按命中与未命中概率加权。", "带宽用存取周期计算，不能拿存取时间代替。"],
    notes: ["H 是 Cache 命中率，不是主存命中率。", "并行查找会同时启动下层，本实验与串行公式分开计算。", "Ta 是完成一次访问所需时间，Tm 是允许再次启动访问前的完整周期，通常 Tm≥Ta。", "1 B/ns 等价于十进制 1 GB/s。"],
    defaults: { hitPercent: 95, cacheNs: 2, memoryNs: 80, memoryCycleNs: 100, transferBytes: 64, mode: "serial" },
    cases: [
      { title: "经典串行查找", desc: "H=95%，Ta=80ns，Tm=100ns", input: {} },
      { title: "并行查找", desc: "同时启动 Cache 与主存", input: { mode: "parallel" } },
      { title: "低命中率", desc: "H=75%，观察平均时间", input: { hitPercent: 75 } },
    ],
  },
  {
    id: "co-main-memory",
    title: "主存芯片读写与寻址",
    short: "MAR、地址译码、存储单元与 MDR",
    intro: "播放地址进入 MAR、译码器选中单元、数据经过 MDR 的完整主存读写过程，并计算地址线。",
    knowledgeText: "MAR 保存地址，MDR 保存交换的数据；按字节与按字寻址的地址空间大小不同。",
    knowledgePoints: ["地址线根数由可寻址单元数决定。", "按字寻址时字节首地址等于字地址乘每字字节数。", "读写数据都经过 MDR。"],
    notes: ["容量和字长均限制为便于观察的 2 的幂。", "教学内存内容由地址确定，重放时不会随机变化。", "写操作先经过 MDR，再更新被选中单元。", "ROM 也按地址读出数据，但断电不丢失且正常运行时不由 CPU 随意改写；具体类型只作概念对照。"],
    defaults: { capacityBytes: 256, wordBytes: 4, addressing: "word", operation: "read", address: 12, writeValue: 90 },
    cases: [
      { title: "按字读主存", desc: "256B，32 位字，读地址 12", input: {} },
      { title: "按字节寻址", desc: "地址 48 直接定位字节", input: { addressing: "byte", address: 48 } },
      { title: "写入 0x5A", desc: "经 MDR 更新存储单元", input: { operation: "write", writeValue: 90 } },
    ],
  },
  {
    id: "co-dram-refresh",
    title: "SRAM、DRAM 与刷新",
    short: "破坏性读出、再生、行列复用与三种刷新",
    intro: "观察 DRAM 整行读出后为何必须再生，并在时间轴上比较集中、分散、异步刷新。",
    knowledgeText: "DRAM 电容会漏电且读出具有破坏性，必须周期刷新；SRAM 触发器不需要刷新。",
    knowledgePoints: ["DRAM 先送行地址、再送列地址，复用引脚。", "读出后由感应放大器立即再生。", "每行必须在刷新窗口内至少刷新一次。"],
    notes: ["集中刷新有一段集中死区。", "分散刷新把刷新周期插入每个存取周期。", "异步刷新按均匀间隔逐行刷新，死区最短。"],
    defaults: { rows: 128, windowMs: 2, rowCycleUs: 0.5, mode: "async" },
    cases: [
      { title: "异步刷新", desc: "128 行 / 2ms / 0.5μs", input: {} },
      { title: "集中刷新", desc: "观察连续刷新死区", input: { mode: "concentrated" } },
      { title: "分散刷新", desc: "读写与刷新交替", input: { mode: "distributed" } },
    ],
  },
  {
    id: "co-memory-expansion",
    title: "主存扩展与片选",
    short: "位扩展、字扩展、芯片数量与地址连接",
    intro: "从单片规格出发，依次完成位扩展和字扩展，并在芯片阵列中观察公共地址线与高位片选。",
    knowledgeText: "先让并联芯片共同凑足字长，再复制字组凑足字数，最后用高位地址选择唯一字组。",
    knowledgePoints: ["位扩展芯片共用地址和片选，并行提供不同数据位。", "字扩展各组共用低位片内地址，高位只负责组选。", "总片数等于两个扩展倍数之积。"],
    notes: ["不要把“多少字”和“每字多少位”混在同一个除法中。", "片内地址线连接所有芯片。", "同一字组内所有位片同时有效。"],
    defaults: { sourceWords: 8192, sourceWidth: 8, targetWords: 32768, targetWidth: 16 },
    cases: [
      { title: "位字同时扩展", desc: "8K×8 → 32K×16", input: {} },
      { title: "只做位扩展", desc: "8K×8 → 8K×32", input: { targetWords: 8192, targetWidth: 32 } },
      { title: "只做字扩展", desc: "8K×8 → 64K×8", input: { targetWords: 65536, targetWidth: 8 } },
    ],
  },
  {
    id: "co-memory-interleave",
    title: "多模块交叉存储",
    short: "高低位交叉、地址分体、冲突与带宽",
    intro: "逐地址调度多个存储体，对比高位和低位交叉编址，并观察同体冲突如何打断流水。",
    knowledgeText: "低位交叉把相邻地址分散到不同存储体，使各体可以重叠工作；连续请求落入同一体时仍会冲突。",
    knowledgePoints: ["低位交叉 bank=address mod m。", "高位交叉连续一段地址位于同一存储体。", "同一 Bank 必须等上次存取周期结束后才能再次启动。"],
    notes: ["本实验固定每体 4 字，方便同时观察两种编址。", "总线启动间隔不等于存储体存取周期。", "有效带宽由整个序列的完成时间计算。", "双端口 RAM 只作拓展了解；408 核心是低位交叉的地址分体、流水与冲突。"],
    defaults: { bankCount: 4, cycleNs: 40, busNs: 10, mode: "low", sequence: [0,1,2,3,4,5,6,7] },
    cases: [
      { title: "连续地址流水", desc: "低位交叉访问 0–7", input: {} },
      { title: "同体冲突", desc: "0,4,8,12 重复落入 Bank 0", input: { sequence: [0,4,8,12,1,5,9,13] } },
      { title: "高位交叉", desc: "连续地址集中在同一体", input: { mode: "high" } },
    ],
  },
  {
    id: "co-external-storage",
    title: "磁盘与 SSD",
    short: "磁盘容量/访问时间与 SSD FTL/擦除",
    intro: "磁盘模式拆分寻道、旋转与传输；SSD 模式逐页展示 FTL、旧页失效、垃圾回收和块擦除。",
    knowledgeText: "机械磁盘的时间主要来自机械定位；SSD 没有寻道和旋转，但必须处理不能原地覆盖、按块擦除的问题。",
    knowledgePoints: ["磁盘平均旋转等待是一圈时间的一半。", "SSD 写入新页后旧物理页只标记失效。", "垃圾回收搬走有效页后才能整块擦除。"],
    notes: ["磁盘容量按柱面、盘面、扇区和字节数相乘。", "SSD 教学模型保留一个块作为回收空间。", "同等回收收益时优先擦除次数更少的块。", "RAID 只作拓展对照：RAID 0 偏吞吐，RAID 1 用镜像换可靠性。"],
    defaults: { mode: "disk", tracks: 16384, surfaces: 4, sectorsPerTrack: 128, sectorBytes: 512, requestedSectors: 8, seekMs: 5, rpm: 7200, transferMBps: 160, writes: [0,1,2,3,0,1,4,5,0,2] },
    cases: [
      { title: "磁盘访问时间", desc: "寻道 + 平均旋转 + 传输", input: {} },
      { title: "SSD 覆盖写", desc: "观察旧页失效与 FTL 更新", input: { mode: "ssd" } },
      { title: "SSD 热点页", desc: "反复改写 L0 触发回收", input: { mode: "ssd", writes: [0,1,2,3,0,0,4,0,5,0] } },
    ],
  },
  {
    id: "co-cache-locality",
    title: "Cache 局部性与性能",
    short: "按块调入、冷热未命中、命中率与平均时间",
    intro: "用地址序列观察时间局部性与空间局部性如何产生命中，并逐步累计命中率和平均访问时间。",
    knowledgeText: "Cache 按块调入而不是只调一个字节，相邻访问可利用空间局部性，重复访问可利用时间局部性。",
    knowledgePoints: ["地址先除以块长得到主存块号。", "首次访问一个块属于冷未命中。", "平均访问时间由当前累计命中率决定。"],
    notes: ["本实验用直接映射突出局部性，不混入替换算法。", "命中必须同时满足映射位置和块号。", "块越大并非总越好，过大会减少可容纳块数。"],
    defaults: { sequence: [0,1,2,3,0,1,4,5], blockBytes: 4, lineCount: 2, cacheNs: 2, memoryNs: 80 },
    cases: [
      { title: "时间与空间局部性", desc: "0,1,2,3,0,1,4,5", input: {} },
      { title: "连续扫描", desc: "观察同块相邻命中", input: { sequence: [0,1,2,3,4,5,6,7] } },
      { title: "映射冲突", desc: "0,8 交替覆盖同一行", input: { sequence: [0,8,0,8,1,9,1,9] } },
    ],
  },
  {
    id: "co-cache-mapping",
    title: "Cache 地址映射",
    short: "直接/组相联/全相联与地址字段拆分",
    intro: "动态拆分 Tag、Index、Offset，再定位目标组并并行比较各路标记。",
    knowledgeText: "块长决定 Offset，组数决定 Index，剩余高位全部是 Tag；映射方式本质上改变组数和每组路数。",
    knowledgePoints: ["Offset 位数=log₂块长。", "Index 位数=log₂组数。", "全相联只有一组，因此没有 Index。"],
    notes: ["Cache 行数=Cache 容量/块长。", "组数=行数/相联度。", "命中还需要有效位为 1，本实验默认候选行有效。"],
    defaults: { addressBits: 16, cacheBytes: 256, blockBytes: 16, ways: "2", address: 0x3a5c },
    cases: [
      { title: "2 路组相联", desc: "拆分 16 位地址 0x3A5C", input: {} },
      { title: "直接映射", desc: "每组只有 1 行", input: { ways: "1" } },
      { title: "全相联", desc: "没有 Index 字段", input: { ways: "full" } },
    ],
  },
  {
    id: "co-cache-replacement",
    title: "Cache 替换算法",
    short: "FIFO、LRU、LFU 与确定性 RAND",
    intro: "逐块访问并维护装入时刻、最近使用时刻和频次，在 Cache 满时准确指出替换依据。",
    knowledgeText: "替换只发生在未命中且目标组没有空行时；不同算法只改变牺牲块的选择规则。",
    knowledgePoints: ["FIFO 看最早装入，不因命中改变顺序。", "LRU 看最久未使用，命中会更新时间。", "LFU 看频次，平局按最早装入。"],
    notes: ["RAND 使用固定种子 408，重放结果完全一致。", "命中时不执行替换。", "本实验用帧模拟一个组内的多路 Cache。"],
    defaults: { sequence: [1,2,3,4,1,2,5,1,2,3,4,5], frameCount: 3, policy: "lru" },
    cases: [
      { title: "LRU 经典序列", desc: "3 帧，教材访问序列", input: {} },
      { title: "FIFO", desc: "只看最早装入", input: { policy: "fifo" } },
      { title: "LFU", desc: "频次平局按最早装入", input: { policy: "lfu" } },
      { title: "确定性 RAND", desc: "固定种子 408", input: { policy: "rand" } },
    ],
  },
  {
    id: "co-cache-write",
    title: "Cache 写策略",
    short: "写直达/写回与写分配/非写分配",
    intro: "组合两类写命中策略与两类写未命中策略，观察写缓冲、脏位和脏块换出。",
    knowledgeText: "写直达与写回回答命中时写到哪里；写分配与非写分配回答写未命中时是否调块。",
    knowledgePoints: ["写直达每次写命中都更新主存。", "写回只置脏位，脏块换出时才写主存。", "非写分配在写未命中时绕过 Cache。"],
    notes: ["读未命中始终需要从主存调块。", "写缓冲用于缓解写直达等待主存。", "脏位只对写回策略有意义。"],
    defaults: { operations: ["R0","W0","W2","R0","W4","R2","W1","W5"], lineCount: 2, writePolicy: "back", allocatePolicy: "allocate" },
    cases: [
      { title: "写回 + 写分配", desc: "观察脏位和脏块换出", input: {} },
      { title: "写直达 + 写分配", desc: "每次写同步主存", input: { writePolicy: "through" } },
      { title: "写直达 + 非写分配", desc: "写未命中绕过 Cache", input: { writePolicy: "through", allocatePolicy: "no-allocate" } },
    ],
  },
  {
    id: "co-virtual-memory",
    title: "虚拟存储器与 TLB",
    short: "VA、TLB、页表、PA、Cache 与缺页",
    intro: "采用固定课堂模型串联地址转换和数据访问，区分 TLB 未命中、Cache 未命中与真正的缺页。",
    knowledgeText: "虚拟地址先由 TLB/页表转换为物理地址，再用物理地址访问 Cache 和主存；页内偏移在转换前后保持不变。",
    knowledgePoints: ["TLB 未命中不等于缺页。", "Cache 未命中也不等于缺页。", "页表有效位为 0 才触发操作系统调页。"],
    notes: ["课堂模型固定为 16 位 VA、256B 页面和 16B Cache 块。", "缺页处理后页表和 TLB 都要更新。", "页面调入后会重新执行引发缺页的访存指令。", "段式和段页式只需掌握基本思想；本实验聚焦统考更常用的页式转换链。"],
    defaults: { address: 0x1234, scenario: "tlb-hit" },
    cases: [
      { title: "TLB 与 Cache 都命中", desc: "VA=0x1234", input: {} },
      { title: "TLB 命中、Cache 未命中", desc: "只回填 Cache", input: { scenario: "cache-miss", address: 0x12f4 } },
      { title: "TLB 未命中、页表命中", desc: "补入 TLB 后继续", input: { scenario: "page-hit", address: 0x3456 } },
      { title: "缺页调入", desc: "页表 V=0，访问外存", input: { scenario: "page-fault", address: 0x5678 } },
    ],
  },
];

function createCoMemoryModule(config) {
  return {
    id: config.id,
    domain: "co",
    compactWorkbench: false,
    category: "存储系统",
    title: config.title,
    short: config.short,
    intro: config.intro,
    knowledgeTitle: `${config.title}的核心观察点`,
    knowledgeText: config.knowledgeText,
    knowledgePoints: config.knowledgePoints,
    lab: labs.coMemory,
    controls: () => renderCoMemoryControls(config.id),
    initialSteps: () => [labs.coMemory.intro(config.id)],
    legendItems: [],
    notes: config.notes,
    cases: config.cases.map((item) => ({
      title: item.title,
      desc: item.desc,
      run: () => {
        const input = { ...config.defaults, ...item.input };
        coMemorySyncControlValues(config.id, input);
        return labs.coMemory.run(config.id, input);
      },
    })),
  };
}

function coMemorySyncControlValues(moduleId, input) {
  const fieldMaps = {
    "co-memory-hierarchy": { hitPercent: "memoryHit", cacheNs: "memoryCacheNs", memoryNs: "memoryMainNs", memoryCycleNs: "memoryMainCycleNs", transferBytes: "memoryTransfer", mode: "memoryHierarchyMode" },
    "co-main-memory": { capacityBytes: "memoryCapacity", wordBytes: "memoryWordBytes", addressing: "memoryAddressing", operation: "memoryOperation", address: "memoryAddress", writeValue: "memoryWriteValue" },
    "co-dram-refresh": { rows: "memoryRows", windowMs: "memoryWindow", rowCycleUs: "memoryRowCycle", mode: "memoryRefreshMode" },
    "co-memory-expansion": { sourceWords: "memorySourceWords", sourceWidth: "memorySourceWidth", targetWords: "memoryTargetWords", targetWidth: "memoryTargetWidth" },
    "co-memory-interleave": { bankCount: "memoryBanks", cycleNs: "memoryBankCycle", busNs: "memoryBusCycle", mode: "memoryInterleaveMode", sequence: "memorySequence" },
    "co-external-storage": { mode: "memoryStorageMode", tracks: "memoryTracks", surfaces: "memorySurfaces", sectorsPerTrack: "memorySectors", sectorBytes: "memorySectorBytes", requestedSectors: "memoryRequestedSectors", seekMs: "memorySeek", rpm: "memoryRpm", transferMBps: "memoryTransferRate", writes: "memorySsdWrites" },
    "co-cache-locality": { sequence: "memorySequence", blockBytes: "memoryBlockBytes", lineCount: "memoryLines", cacheNs: "memoryCacheNs", memoryNs: "memoryMainNs" },
    "co-cache-mapping": { addressBits: "memoryAddressBits", address: "memoryMapAddress", cacheBytes: "memoryCacheBytes", blockBytes: "memoryBlockBytes", ways: "memoryWays" },
    "co-cache-replacement": { sequence: "memorySequence", frameCount: "memoryFrames", policy: "memoryPolicy" },
    "co-cache-write": { operations: "memoryOperations", lineCount: "memoryLines", writePolicy: "memoryWritePolicy", allocatePolicy: "memoryAllocate" },
    "co-virtual-memory": { address: "memoryVirtualAddress", scenario: "memoryVmScenario" },
  };
  Object.entries(fieldMaps[moduleId] || {}).forEach(([key, id]) => {
    const control = document.querySelector(`#${id}`);
    if (!control || input[key] === undefined) return;
    let value = Array.isArray(input[key]) ? input[key].join(",") : String(input[key]);
    if (id === "memoryMapAddress") value = coMemoryHex(input[key], Math.ceil(input.addressBits / 4));
    if (id === "memoryVirtualAddress") value = coMemoryHex(input[key], CO_MEMORY.vmAddressBits / 4);
    control.value = value;
  });
  const error = document.querySelector("#coMemoryError");
  if (error) {
    error.hidden = true;
    error.textContent = "";
  }
  if (moduleId === "co-external-storage") {
    document.querySelectorAll("[data-memory-storage-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.memoryStoragePanel !== input.mode;
    });
  }
}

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
  ...TRAVERSAL_EXPERIMENTS.map(createTraversalModule),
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
    id: "huffman-tree",
    compactWorkbench: true,
    phaseRules: [["准备", /优先队列/], ["选择最小", /^选出 /], ["合并", /生成父节点/], ["编码", /生成前缀编码/]],
    category: "树与二叉树 · 哈夫曼编码",
    title: "哈夫曼树与编码",
    short: "最小权合并、前缀编码、WPL",
    intro: "输入字符及频率，每轮选择两棵最小权树合并，最后从根到叶生成前缀编码并计算带权路径长度。",
    knowledgeTitle: "为什么最小权值要放在最深处",
    knowledgeText: "哈夫曼算法每轮合并两个最小权值，使频率低的字符获得更长编码、频率高的字符获得更短编码，从而最小化 WPL。",
    knowledgePoints: ["每轮选择当前森林中权值最小的两棵树。", "左边记 0、右边记 1，得到无前缀编码。"],
    lab: labs.huffman,
    controls: renderHuffmanControls,
    initialSteps: () => labs.huffman.run([{ label: "A", weight: 5 }, { label: "B", weight: 9 }, { label: "C", weight: 12 }, { label: "D", weight: 13 }, { label: "E", weight: 16 }, { label: "F", weight: 45 }]),
    notes: ["WPL = Σ(叶子权值 × 根到叶路径长度)。", "哈夫曼树不唯一，但最小 WPL 相同。", "哈夫曼编码是前缀编码，译码时不会产生歧义。"],
    legendItems: [
      { className: "active", label: "本轮选中" },
      { className: "good", label: "已形成子树" },
      { className: "path", label: "编码路径" },
    ],
    cases: [
      { title: "经典六字符", desc: "5,9,12,13,16,45", run: () => labs.huffman.run([{ label: "A", weight: 5 }, { label: "B", weight: 9 }, { label: "C", weight: 12 }, { label: "D", weight: 13 }, { label: "E", weight: 16 }, { label: "F", weight: 45 }]) },
      { title: "四个权值", desc: "7,5,2,4", run: () => labs.huffman.run([{ label: "A", weight: 7 }, { label: "B", weight: 5 }, { label: "C", weight: 2 }, { label: "D", weight: 4 }]) },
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
    intro: "选择 B 树或 B+ 树后可手动插入、删除。演示用“最多 3 个关键字”简化节点容量，重点看 B 树中位数上升、B+ 树孩子最大值边界、借位、合并和叶链范围查询。",
    lab: labs.btree,
    controls: renderBTreeControls,
    notes: ["B 树分裂时中间关键字上升到父节点；删除内部关键字常用前驱/后继替换。", "B 树删除下降前要保证孩子关键字数够：能借位先借位，不能借再合并。", "B+ 树内部节点保存边界值：第 i 个关键字表示第 i 个孩子子树的最大关键字，记录仍只在叶子层。", "B+ 树每个叶子对应一个最大值边界区间，叶子链让范围查询从起点叶开始顺序扫描。"],
    cases: [
      { title: "B/B+ 树考点总览", desc: "m 阶约束、区别、口诀", run: () => labs.btree.overview() },
      { title: "B 树根分裂", desc: "10,20,5,6 触发根分裂", run: () => labs.btree.sequence("B 树根分裂", "btree", [10,20,5,6]) },
      { title: "B 树连续分裂", desc: "多层下降与子节点分裂", run: () => labs.btree.sequence("B 树连续分裂", "btree", [10,20,5,6,12,30,7,17,3,4,2]) },
      { title: "B 树删叶节点", desc: "删除叶子且不下溢", run: () => labs.btree.sequenceOps("B 树删除叶节点", "btree", [10,20,5,6,12,30,7,17].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 5 })) },
      { title: "B 树删内部节点", desc: "前驱/后继替换", run: () => labs.btree.sequenceOps("B 树删除内部节点", "btree", [10,20,5,6,12,30,7,17].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 10 })) },
      { title: "B 树借位", desc: "删 30：左兄弟 [12,17] 够借", run: () => labs.btree.sequenceOps("B 树删除借位", "btree", [10,20,5,6,12,30,7,17].map((value) => ({ type: "insert", value })).concat({ type: "delete", value: 30 })) },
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
    id: "hash-table",
    category: "查找大类",
    title: "Hash 散列表",
    short: "开放地址、拉链法、冲突处理、性能分析",
    intro: "围绕考研散列表重点：散列函数、冲突处理、开放地址四种探测序列、拉链法、装填因子和平均查找长度。",
    lab: labs.hash,
    controls: renderHashControls,
    notes: ["开放地址法在表内继续探测空槽：线性探测易堆积，平方探测减轻堆积，双散列用第二散列函数控制步长。", "拉链法把同义词挂到同一个桶后面，冲突变成链表查找，删除更方便。", "性能分析核心是装填因子 α=n/m、成功 ASL、失败 ASL、冲突次数和最长链。", "做题先写出 h(key)，再按冲突处理规则逐个列探测序列。"],
    cases: [
      { title: "Hash 考点总览", desc: "开放地址、拉链、ASL", run: () => labs.hash.run([18,29,40,51,8,19], 51, "overview", 11) },
      { title: "线性探测堆积", desc: "18,29,40,51...", run: () => labs.hash.run([18,29,40,51,8,19], 51, "linear", 11) },
      { title: "平方探测", desc: "+1²,-1²,+2²...", run: () => labs.hash.run([18,29,40,51,8,19], 51, "quadratic", 11) },
      { title: "双散列", desc: "H+iH2", run: () => labs.hash.run([18,29,40,51,8,19], 51, "double", 11) },
      { title: "伪随机探测", desc: "按伪随机增量试探", run: () => labs.hash.run([18,29,40,51,8,19], 51, "random", 11) },
      { title: "拉链法冲突", desc: "同义词挂链", run: () => labs.hash.run([18,29,40,51,8,19], 51, "chaining", 11) },
      { title: "性能分析对比", desc: "α、ASL、冲突次数", run: () => labs.hash.run([18,29,40,51,8,19], 51, "performance", 11) },
    ],
  },
  ...SORT_EXPERIMENTS.map(createSortModule),
  ...GRAPH_EXPERIMENTS.map(createGraphModule),
  {
    id: "co-build-pipeline",
    domain: "co",
    category: "计算机系统概述",
    title: "源程序到可执行文件",
    short: "四步生成可执行文件，再单独验证运行",
    intro: "沿教材主线观察四次转换：预处理、编译、汇编、链接。每一步只比较输入和输出，再单独看可执行文件如何被装载运行。",
    knowledgeTitle: "先记四步，再看运行",
    knowledgeText: "hello.c 经过四个工具才得到可执行文件 hello；运行是后续验证，不属于这四个生成步骤。",
    knowledgePoints: [
      "预处理和编译的产物仍是文本；汇编后才出现机器码。",
      "hello.o 仍缺少外部符号地址，必须经过链接才能形成可执行文件。",
      "可执行文件位于磁盘，经过装载和运行后才成为内存中的进程。",
    ],
    lab: labs.coBuildPipeline,
    controls: renderCoBuildPipelineControls,
    legendItems: [],
    manualOnly: true,
    phaseMarkers: ["1", "2", "3", "4", ""],
    phaseRules: [["预处理", /^第 1 步/], ["编译", /^第 2 步/], ["汇编", /^第 3 步/], ["链接", /^第 4 步/], ["运行", /^运行验证/]],
    initialSteps: () => labs.coBuildPipeline.run(),
    notes: [
      "实验采用 GCC/Linux 教学路径；在 macOS 上阶段相同，但最终二进制格式通常是 Mach-O 而不是 ELF。",
      "gcc -E 只展开预处理指令，gcc -S 生成汇编文本，gcc -c 生成目标文件。",
      "链接命令使用 gcc 驱动而不是直接调用 ld，因为还需要自动加入启动代码和 C 标准库。",
      "程序入口通常是 _start；运行库完成初始化后才调用 main。",
    ],
    cases: [],
  },
  {
    id: "co-hardware-flow",
    domain: "co",
    category: "计算机系统概述",
    title: "整机部件协同过程",
    short: "取指、译码、执行、访存、写回",
    intro: "用示例程序 y=a*b+c 展示主存指令表、CPU 部件、寄存器和数据通路。播放时逐步点亮本拍工作的部件和箭头。",
    knowledgeTitle: "一条指令如何让整机协同工作",
    knowledgeText: "这个实验只讲一个问题：程序放在主存里以后，CPU 如何按 PC 取出指令、让 CU 译码，再驱动寄存器、ALU、主存和 I/O 完成一次具体操作。学生要先建立整机工作顺序，再去理解更细的数据表示和控制信号。",
    knowledgePoints: [
      "PC 负责指出下一条指令地址，MAR/MDR 负责和主存交换地址与数据。",
      "IR 保存当前指令，CU 根据操作码决定本拍哪些部件工作。",
      "ACC、ALU 和主存之间的数据流动，构成取数、运算、写回的主路径。",
    ],
    lab: labs.coHardwareFlow,
    controls: renderCoHardwareFlowControls,
    notes: ["主存表上半部分是指令字，下半部分是数据字；PC 指向下一条要取的指令。", "指令字左侧 OP 是操作码，右侧 AD 是主存地址，不是数据值。", "取指阶段主要看 PC、MAR、MDR、IR；译码阶段看 IR 的操作码进入 CU。", "执行阶段根据指令不同，可能读操作数、驱动 ALU、写 ACC 或写回主存。"],
    cases: [],
  },
  {
    id: "co-instruction-encoding",
    domain: "co",
    category: "指令系统",
    title: "指令编码与扩展操作码",
    short: "动态字段尺、编码分配与 CPU 译码",
    intro: "使用四个固定小节，从地址字段和三种字长进入，再逐层完成 15/15/15/16 与 15/12/62/32 两次扩展操作码分配。",
    knowledgeTitle: "扩展操作码是在地址字段减少后借位",
    knowledgeText: "先给长地址指令分配短操作码，再把保留前缀向后扩展。核心不是背编码，而是确保已分配短码不成为任何长码的前缀。",
    knowledgePoints: ["地址字段越少，可用于扩展操作码的位越多。", "每一层都要记清使用多少、保留多少、展开后得到多少。", "最终编码必须无重复、无短码前缀冲突。"],
    lab: labs.coInstructionEncoding,
    controls: renderCoInstructionEncodingControls,
    initialSteps: () => labs.coInstructionEncoding.run(),
    legendItems: [],
    notes: ["零至四地址小节按 PPT 统计完成整条指令的总访存，包含 1 次取指。", "经典案例每层保留全 1 前缀，最终得到 15/15/15/16。", "综合案例的剩余账本为 1→16、4→64、2→32。"],
    cases: [],
  },
  {
    id: "co-instruction-pc",
    domain: "co",
    category: "指令系统",
    title: "PC 与指令寻址",
    short: "顺序地址、变长指令、显式转移",
    intro: "固定使用 LDA 1000、ADD 1001、DEC 1200、JMP 7 指令表，分别观察 PC+1、PC+2、PC+n 和 JMP 覆盖顺序地址。",
    knowledgeTitle: "PC 保存的是下一条要取的指令地址",
    knowledgeText: "顺序执行时，PC 增量由编址单位和当前指令长度共同决定；转移指令执行时再用目标地址覆盖顺序地址。",
    knowledgePoints: ["按字编址的 +1 是跨过一个指令字。", "按字节编址时，16 位固定长指令需要 +2。", "JMP 取指后先得到顺序地址，执行时再覆盖 PC。"],
    lab: labs.coInstructionPc,
    controls: renderCoInstructionPcControls,
    initialSteps: () => labs.coInstructionPc.run(),
    legendItems: [],
    notes: ["地址旁同时标出第几个指令字或第几个字节，避免把地址误当数据。", "变长指令必须译码后才能确定 n。", "本实验不重复讲数据寻址和相对寻址。"],
    cases: [],
  },
  {
    id: "co-data-addressing",
    domain: "co",
    category: "指令系统",
    title: "数据寻址与有效地址",
    short: "9 种教学寻址 + 1 个 x86 综合通路",
    intro: "九个原理小节分别使用最适合它的教学装置，再用一个真实 32 位 x86 案例串联 EIP、EBX、ECX、地址生成单元、数据 Cache 与 EAX。",
    knowledgeTitle: "不同寻址方式解决的是不同问题",
    knowledgeText: "基础寻址先区分数据究竟在指令、寄存器还是主存；基址、变址和相对寻址再分别解决程序重定位、数组遍历和分支跳转。最后切换到真实 x86，观察这些地址成分如何同时工作。",
    knowledgePoints: ["直接与间接寻址共用固定主存快照，同一地址不会在案例间变值。", "基址看程序搬家，变址看数组游标，相对寻址看取指后 PC 与回边。", "立即数和寄存器寻址不形成主存 EA。", "x86 综合案例把指令地址通路和数据地址通路严格分开。"],
    lab: labs.coDataAddressing,
    controls: renderCoDataAddressingControls,
    initialSteps: () => labs.coDataAddressing.run(),
    legendItems: [],
    notes: ["所有访存次数只统计执行阶段的数据访问，不包含取指；相对转移本身为 0 次数据访存。", "前九节是按字编址教学机；x86 综合节是按字节编址的真实架构模型。", "x86 的一次数据读请求不等于一次 DRAM 访问，是否访问主存取决于 Cache。"],
    cases: [],
  },
  {
    id: "co-assembly-reading",
    domain: "co",
    category: "指令系统",
    title: "x86 指令：从初态到写回",
    short: "8 组独立案例，保留执行前后状态",
    intro: "每条指令从固定初态开始，依次识别操作数、演算或传送、写回并比较。覆盖部分寄存器、MOV、宽度、算术、乘除、位操作、标志位和两种汇编语法。",
    knowledgeTitle: "先看原值，再看运算，最后看哪里变了",
    knowledgeText: "四步是讲解顺序，不是实际 CPU 的四个时钟周期。案例之间互相独立；计算结果出现时，目的寄存器还未写回。",
    knowledgePoints: ["MOV 不清空源；AL、AH、AX 的写入只覆盖 EAX 对应的部分。", "byte/word/dword 覆盖 1/2/4 个字节，小端序先放低位字节。", "MUL 和 DIV 等指令要同时观察隐含的 EAX、EDX。", "CMP/TEST 不写回操作数；有些指令的部分标志位未定义。"],
    lab: labs.coAssemblyReading,
    controls: renderCoAssemblyReadingControls,
    initialSteps: () => labs.coAssemblyReading.run(),
    legendItems: [],
    notes: ["默认模型为 32 位 x86；数值同时提供十进制与十六进制。", "页面展示 OF/SF/ZF/CF，未展开 PF/AF。", "实际 x86 地址比例因子只能是 1、2、4、8；示例使用合法的 ×4。", "选择与循环、调用与栈帧在对应独立实验中讲解。"],
    cases: [],
  },
  {
    id: "co-control-flow",
    domain: "co",
    category: "指令系统",
    title: "选择与循环的机器级表示",
    short: "CMP、标志位、条件跳转、循环回边",
    intro: "用 a=7、b=6 的 if、1 到 100 的累加和 ECX=3 的 loop，观察高级语言结构怎样变成比较与跳转。",
    knowledgeTitle: "CPU 没有 if 和 for，只有比较与改写 PC",
    knowledgeText: "CMP 产生标志位，条件跳转根据标志位选择下一条指令；循环只是让某条跳转边反复被采用。",
    knowledgePoints: ["CMP 修改标志位但不保存减法结果。", "有符号大小比较要联合 OF、SF 和 ZF。", "LOOP 隐含执行 ECX-- 并判断是否回跳。"],
    lab: labs.coControlFlow,
    controls: renderCoControlFlowControls,
    initialSteps: () => labs.coControlFlow.run(),
    legendItems: [],
    notes: ["页面只高亮本拍实际采用的路径。", "1 到 100 的中间迭代折叠展示，结果严格为 5050。", "条件成立与不成立使用两个独立固定案例。"],
    cases: [],
  },
  {
    id: "co-function-call",
    domain: "co",
    category: "指令系统",
    playbackDelayScale: 4,
    title: "函数调用与栈帧",
    short: "从调用前开始，逐条看懂传参、栈帧和返回",
    intro: "以 sum=add(125,80) 为例，每次只执行一条指令，同步观察代码位置、栈内容和寄存器的前后变化。",
    knowledgeTitle: "参数怎样传进去，结果怎样带回来",
    knowledgeText: "本例采用 32 位 x86 cdecl 调用约定与 EBP 栈帧。每个栈槽占 4 字节，建立栈帧后才用 EBP+8、EBP+12 访问参数。",
    knowledgePoints: ["CALL 保存返回位置，参数由调用者事先压入。", "EBP 固定当前栈帧，ESP 指向当前栈顶。", "RET 弹出返回地址；add esp,8 由调用者清理参数。"],
    lab: labs.coFunctionCall,
    controls: renderCoFunctionCallControls,
    initialSteps: () => labs.coFunctionCall.run(),
    legendItems: [],
    notes: ["地址用十进制字节地址表示，压入一个 32 位值时 ESP 减 4。", "EIP 用对应代码位置表示，不假设 x86 指令等长。", "释放栈空间不等于清零内存；返回值通过 EAX 交回调用者。"],
    cases: [],
  },
  {
    id: "co-cisc-risc",
    domain: "co",
    category: "指令系统",
    title: "CISC 与 RISC 对照",
    short: "同一表达式、两条指令轨道、结构化比较",
    intro: "固定执行 y=a*b+c，a=2、b=3、c=1；CISC 轨道允许算术指令访存，RISC 轨道坚持 Load/Store。",
    knowledgeTitle: "比较的是指令系统组织方式，不是单题速度",
    knowledgeText: "CISC 倾向把复杂工作封装进较强指令，RISC 倾向用规整的寄存器指令组合完成；两边最终计算结果完全相同。",
    knowledgePoints: ["RISC 只有 LOAD/STORE 访问主存。", "规整格式和统一寄存器有利于流水线。", "指令条数不能单独代表执行时间。"],
    lab: labs.coCiscRisc,
    controls: renderCoCiscRiscControls,
    initialSteps: () => labs.coCiscRisc.run(),
    legendItems: [],
    notes: ["所有指令与计数均为课堂伪 ISA。", "本例 CISC 4 条、RISC 6 条，不代表所有程序。", "真实性能还取决于 CPI、时钟频率、缓存和具体微架构。"],
    cases: [],
  },
  {
    id: "co-cpu-cycle",
    domain: "co",
    category: "中央处理器",
    title: "单总线 CPU 的指令周期与数据通路",
    short: "四个指令周期、11 个节拍、逐拍控制信号",
    intro: "固定执行 ADD (R0), R1：先从主存取出 R0 指向的操作数，再与 R1 相加写回 R0；指令结束后响应一次中断。",
    knowledgeTitle: "周期是大阶段，节拍是具体硬件动作",
    knowledgeText: "四个周期说明 CPU 正在完成哪类任务；T0 到 T10 则说明每一拍哪个部件输出、总线上是什么、哪个部件接收。",
    knowledgePoints: [
      "取指周期末尾完成译码，译码不是额外的第五个周期。",
      "单总线同一拍只能有一个内部部件执行 out；Y 和 Z 用来暂存 ALU 两侧的数据。",
      "本例按课件口径把寄存器间接取操作数单列为间址 / 取数周期。",
    ],
    lab: labs.coCpuCycle,
    controls: renderCoCpuCycleControls,
    phaseRules: [["取指", /先读懂|^T[0-2]：/], ["间址 / 取数", /^T[3-5]：/], ["执行", /^T[6-7]：/], ["中断", /^T(?:8|9|10)：/]],
    phaseMarkers: ["1", "2", "3", "4"],
    initialSteps: () => labs.coCpuCycle.run(),
    legendItems: [
      { className: "active", label: "当前输出部件" },
      { className: "thread", label: "本拍数据通路" },
      { className: "good", label: "本拍接收部件" },
    ],
    notes: [
      "固定初值：PC=20，R0=100，M[100]=7，R1=5；执行后 R0=12。",
      "T1 的主存读和 PC+1 使用不同通路，因此可以在同一拍完成。",
      "中断固定在 ADD 完成后到来：EPC 保存断点 21，PC 转到服务程序入口 80。",
      "不同教材对寄存器间接寻址的周期归类可能不同；本实验沿用课件的四周期口径。",
    ],
    cases: [],
  },
  {
    id: "co-controller",
    domain: "co",
    category: "中央处理器",
    title: "控制器实现：硬布线与微程序",
    short: "一条 ADD 微程序、水平型微指令、同拍控制信号对照",
    intro: "固定沿用 ADD (R0), R1 的 T5-T8：先看微程序如何逐条发出控制信号，再用 T6 对照硬布线控制器为什么能得到同一组信号。",
    knowledgeTitle: "微程序不是另一种数据通路",
    knowledgeText: "硬布线与微程序控制器都只负责产生控制信号，真正搬运和运算数据的仍是寄存器、总线与 ALU。区别在于前者由组合逻辑直接生成，后者从控制存储器读取微指令。",
    knowledgePoints: [
      "一条机器指令对应一段微程序，一段微程序由多条微指令组成。",
      "一条水平型微指令可同时发出多个微命令，每个微命令对应一个硬件控制信号。",
      "CMAR 保存微地址，CMDR 保存微指令；它们分别不同于 PC 和 MDR。",
    ],
    lab: labs.coController,
    controls: renderCoControllerControls,
    phaseRules: [["找入口", /^第 1 步/], ["读微指令", /^第 [2-3] 步/], ["发微命令", /^第 [4-7] 步/], ["选下地址", /^第 8 步/]],
    phaseMarkers: ["1", "2", "3", "4"],
    initialSteps: () => labs.coController.run(),
    legendItems: [],
    notes: [
      "微程序地址 30、31、32、33、40 是本实验的课堂模型，不是某款真实 CPU 的固定编码。",
      "水平型微指令字段较宽，但能在同一微周期并行发出多个微命令；垂直型编码更紧凑，通常还要再译码。",
      "硬布线通常更快，微程序通常更容易修改；两者最终必须驱动同一套数据通路。",
    ],
    cases: [],
  },
  {
    id: "co-pipeline",
    domain: "co",
    category: "中央处理器",
    title: "五段流水线与冲突处理",
    short: "理想重叠、转发、停顿、冲刷、结构冲突",
    intro: "使用五个固定小节逐拍观察经典 IF、ID、EX、MEM、WB 流水线；每个小节独立开始，不让上一种冲突残留到下一种场景。",
    knowledgeTitle: "冲突处理的目标不是停止流水线",
    knowledgeText: "流水线控制器只在必要位置暂停、转发或冲刷，让没有冲突的阶段继续并行工作。先定位冲突发生在哪一拍，再决定应冻结前级、插入气泡还是作废错误路径。",
    knowledgePoints: [
      "经典顺序五段流水线主要出现 RAW 数据相关；通常不会出现 WAR、WAW。",
      "ALU 结果可以旁路转发，紧邻的 Load-use 仍必须等待数据存储器读出结果。",
      "stall 冻结前级，bubble 占据一个空执行槽，flush 作废错误路径指令。",
    ],
    lab: labs.coPipeline,
    controls: renderCoPipelineControls,
    initialSteps: () => labs.coPipeline.run("ideal"),
    legendItems: [],
    notes: [
      "固定模型：五段 RISC、带转发、分支在 EX 判定，默认采用分离的指令 / 数据存储器。",
      "结构冲突小节会显式切换为单端口统一存储器，其余小节不使用这一硬件限制。",
      "表中的未来周期故意留空；只有推进时钟后才显示该拍实际进入的阶段。",
      "短指令序列的 CPI 包含流水线装入和排空，不能据此误判稳定状态下的吞吐量。",
    ],
    cases: [],
  },
  {
    id: "co-performance",
    domain: "co",
    category: "计算机系统概述",
    title: "计算机性能指标",
    short: "用一个程序和三个请求串联核心指标",
    intro: "不做跑分或动画。先用同一个程序推导 CPU 时间和 IPS，再用三个请求区分吞吐量、响应时间，最后单独说明 MIPS 与 FLOPS。",
    knowledgeTitle: "先从一个程序的 CPU 时间开始",
    knowledgeText: "性能指标并不是一堆孤立公式：指令条数、CPI 和主频先决定 CPU 时间，再自然得到 IPS 和 MIPS；系统请求则用吞吐量与响应时间描述。",
    knowledgePoints: [
      "CPU 时间 = IC × CPI / f：先算总周期，再除以主频。",
      "吞吐量看单位时间完成多少请求；响应时间看一个请求从到达到完成等了多久。",
      "IPS、MIPS、FLOPS 都需要结合具体任务解释，不能脱离场景直接比较。",
    ],
    lab: labs.coPerformance,
    controls: renderCoPerformanceControls,
    legendItems: [],
    manualOnly: true,
    initialSteps: () => labs.coPerformance.run(),
    notes: [
      "主频高表示每秒时钟周期更多，但程序快不快还取决于 CPI 和指令数。",
      "平均 CPI 是程序或机器的平均口径，不等于每条指令都恰好用同样的周期数。",
      "MIPS 不适合直接比较不同指令集机器；FLOPS 只描述浮点运算吞吐。",
    ],
    cases: [],
  },
  {
    id: "co-radix",
    domain: "co",
    category: "数据表示与运算",
    title: "二进制转换",
    short: "整数除 2 取余，小数乘 2 取整",
    intro: "输入十进制整数或小数，分别演示整数除 2 取余、小数乘 2 取整，再从二进制分组得到八进制和十六进制。",
    knowledgeTitle: "两种算法，一条主线",
    knowledgeText: "先算出二进制，再按位分组得到八进制和十六进制，不需要重新做十进制除法。",
    knowledgePoints: ["整数：余数倒序；小数：取整数位正序。", "八进制每 3 位、十六进制每 4 位，从二进制分组。"],
    lab: labs.coRadix,
    controls: renderCoRadixControls,
    legendItems: [],
    notes: ["考研进制转换重点是 2、8、16，核心仍然是二进制。", "整数部分：除 2 取余，余数倒序；小数部分：乘 2 取整，余下小数继续计算。", "八进制每 3 位二进制一组，十六进制每 4 位一组。"],
    cases: [
      { title: "小数 10.625", desc: "二进制小数有限", run: () => labs.coRadix.run(10.625) },
      { title: "小数 0.1", desc: "观察循环截断", run: () => labs.coRadix.run(0.1) },
      { title: "整数 42", desc: "除 2 取余", run: () => labs.coRadix.run(42) },
      { title: "整数 173", desc: "二进制分组", run: () => labs.coRadix.run(173) },
    ],
  },
  {
    id: "co-complement",
    domain: "co",
    category: "数据表示与运算",
    title: "定点数加减乘",
    short: "十进制等式、补码竖式、二进制部分积",
    intro: "选择加法、减法或乘法，用三步看懂十进制等式、二进制竖式和最终结果。这里先学会怎么算，硬件实现留到后面的专项实验。",
    knowledgeTitle: "先看懂算式，再理解硬件",
    knowledgeText: "加法直接相加补码；减法先变成 A+(-B)；乘法把乘数中为 1 的位对应的部分积左移后相加。",
    knowledgePoints: ["加法结果集中展示三种判别：一位符号位、符号位进位异或、双符号位。", "减法：A、B 异号且结果与 A 异号会溢出；乘法最终得到 8 位无符号积。"],
    lab: labs.coComplement,
    controls: renderCoComplementControls,
    legendItems: [],
    notes: ["加减输入范围是 -8 到 7，按 4 位补码解释。", "加法的三种溢出判别必须得到相同的 V：V=0 无溢出，V=1 有溢出。", "减法统一改写为 A-B=A+(-B)，[-B]补由 [B]补全部位取反再加 1 得到。", "乘法输入范围是 0 到 15，只展示部分积与 8 位积。"],
    cases: [
      { title: "普通加法", desc: "3 + 2 = 5", run: () => runCoArithmeticCase("add", 3, 2) },
      { title: "加法溢出", desc: "7 + 1 超出四位范围", run: () => runCoArithmeticCase("add", 7, 1) },
      { title: "补码减法", desc: "3 - 5 = -2", run: () => runCoArithmeticCase("sub", 3, 5) },
      { title: "二进制乘法", desc: "5 × 3 = 15", run: () => runCoArithmeticCase("mul", 5, 3) },
    ],
  },
  {
    id: "co-adder",
    domain: "co",
    category: "数据表示与运算",
    title: "加法器设计",
    short: "寄存器、ALU、全加器进位链、结果写回",
    intro: "观察 A、B 寄存器进入 ALU，ALU 内四个全加器完成 C0 到 C4 的组合传播，再把完整结果写回 C:S。",
    knowledgeTitle: "寄存器 → ALU → 结果寄存器",
    knowledgeText: "四位 ADD 是一次组合运算。逐位播放只是展开 ALU 内部的进位传播，不表示四个位分别占用四个时钟周期。",
    knowledgePoints: ["FA0 的 C0=0，此时结构等价于半加器；FA1 到 FA3 都接收低位 Cout。", "进位链稳定后，ALU 把 C4 与 S3..S0 一次写回结果寄存器。"],
    lab: labs.coAdder,
    controls: renderCoAdderControls,
    legendItems: [],
    notes: ["A、B 寄存器并行向 ALU 提供四位操作数。", "蓝色表示当前传播，绿色表示已经稳定；未计算的结果位用“·”占位。", "逐位动画描述组合进位传播，真正写回只在进位链稳定后发生。"],
    cases: [
      { title: "无进位", desc: "5 + 2", run: () => labs.coAdder.run(5, 2) },
      { title: "连续进位", desc: "7 + 9", run: () => labs.coAdder.run(7, 9) },
      { title: "最高位进位", desc: "15 + 1", run: () => labs.coAdder.run(15, 1) },
    ],
  },
  {
    id: "co-multiplier",
    domain: "co",
    category: "数据表示与运算",
    title: "乘法器设计",
    short: "X、ALU、C/ACC/MQ、联合右移",
    intro: "X 固定保存被乘数，MQ0 控制 ALU 把 X 或 0 加到 ACC；每轮加法后，C、ACC、MQ 联合右移一次。",
    knowledgeTitle: "同一个 ALU，重复加法与移位",
    knowledgeText: "每轮先看 MQ0 决定 ALU 加不加 X，再把 C:ACC:MQ 整体右移。四轮后 ACC:MQ 就是八位乘积。",
    knowledgePoints: ["MQ0=1 时 ALU 执行 ACC+X；MQ0=0 时第二输入选择 0。", "联合右移时旧 C→ACC3、旧 ACC0→MQ3、旧 MQ0 移出。"],
    lab: labs.coMultiplier,
    controls: renderCoMultiplierControls,
    legendItems: [],
    notes: ["X 寄存器固定不移位，ALU 的结果回写 C:ACC。", "每轮明确分为 ALU 累加和联合右移两个微操作。", "本实验借用经典 ACC/MQ 数据通路，但只演示四位无符号数，不处理原码符号位。"],
    cases: [
      { title: "基本过程", desc: "5 × 3", run: () => labs.coMultiplier.run(5, 3) },
      { title: "跳过累加", desc: "6 × 4", run: () => labs.coMultiplier.run(6, 4) },
      { title: "多次累加", desc: "7 × 13", run: () => labs.coMultiplier.run(7, 13) },
    ],
  },
  {
    id: "co-float",
    domain: "co",
    category: "数据表示与运算",
    title: "IEEE 754 单精度表示",
    short: "1 / 8 / 23 位、特殊值、分类公式",
    intro: "把十进制数编码为 IEEE 754 binary32，也可以直接查看 ±0、非规格化数、±∞ 和 NaN 的 32 位表示。",
    knowledgeTitle: "先拆 S / E / F，再判特殊值",
    knowledgeText: "binary32 固定为 1 位符号、8 位阶码、23 位尾数；阶码全 0 或全 1 时必须先分类。",
    knowledgePoints: ["E=0 时由 F 区分 ±0 与非规格化数。", "E=255 时由 F 区分 ±∞ 与 NaN。"],
    lab: labs.coFloat,
    controls: renderCoFloatControls,
    legendItems: [],
    notes: ["规格化数有隐藏位 1；非规格化数的隐藏位为 0。", "非规格化数的有效阶码固定按 -126 解释。", "NaN 的符号位不表示数值正负，F 携带状态/载荷且不参与实数计算。"],
    cases: [
      { title: "编码 3.1415926", desc: "十进制到单精度", run: () => labs.coFloat.runEncode(3.1415926) },
      { title: "解码 80000000", desc: "观察 -0", run: () => labs.coFloat.runDecode("80000000") },
      { title: "解码 7F800000", desc: "观察 +∞", run: () => labs.coFloat.runDecode("7F800000") },
      { title: "解码 7FC00000", desc: "观察 NaN", run: () => labs.coFloat.runDecode("7FC00000") },
    ],
  },
  {
    id: "co-float-add",
    domain: "co",
    category: "数据表示与运算",
    title: "浮点加减过程",
    short: "对阶、尾数加减、规格化、舍入、溢出",
    intro: "把两个输入先量化为 binary32，再逐步展示对阶、尾数加减、尾数规格化、RNE 舍入和溢出判断。",
    lab: labs.coFloatAdd,
    controls: renderCoFloatAddControls,
    legendItems: [],
    notes: ["对阶右移的低位进入 G、R、S，不能直接丢弃。", "RNE 表示就近舍入，恰好在中间时让最低保留位变成偶数。", "舍入后真实阶码超过 127 才判为上溢并写回无穷大。"],
    cases: [
      { title: "1.5 + 0.25", desc: "普通对阶", run: () => labs.coFloatAdd.run(1.5, 0.25, "add") },
      { title: "1.5 + 1.5", desc: "右移规格化", run: () => labs.coFloatAdd.run(1.5, 1.5, "add") },
      { title: "1.5 - 1.25", desc: "左移规格化", run: () => labs.coFloatAdd.run(1.5, 1.25, "sub") },
      { title: "1 + 2⁻²⁴", desc: "RNE 中间值取偶数", run: () => labs.coFloatAdd.run(1, 2 ** -24, "add") },
      { title: "最大有限数 + 自身", desc: "观察阶码上溢", run: () => labs.coFloatAdd.run(coFloatFromBits(0x7f7fffff), coFloatFromBits(0x7f7fffff), "add") },
    ],
  },
  {
    id: "co-ssd",
    domain: "co",
    category: "存储系统",
    title: "固态硬盘：分步认识 FTL、GC 与磨损均衡",
    short: "覆盖写、垃圾回收、动态与静态均衡四个独立小节",
    intro: "先完成一次覆盖写，确认旧页只会失效而不会立即整块擦除；再分别学习垃圾回收、动态磨损均衡与静态磨损均衡。",
    knowledgeTitle: "四种独立的 SSD 控制器动作",
    knowledgeText: "主机只提交逻辑页号，FTL 决定物理位置。覆盖写会产生失效页；空闲页紧张才触发垃圾回收；两类磨损均衡解决的是不同的磨损失衡问题。",
    knowledgePoints: [
      "Page 是读写单位，Block 是擦除单位；已编程页不能直接覆盖。",
      "FTL 保存逻辑页到“芯片 / 块 / 页”的最新映射，旧物理页失效后不再被读取。",
      "产生失效页不等于马上擦块：GC 需要空闲页紧张这一独立触发条件。",
      "动态均衡分散新写，静态均衡迁出冷数据，目标都是让擦除次数更接近。",
    ],
    lab: labs.ssd,
    controls: renderSsdControls,
    notes: [
      "Flash Memory 基于 EEPROM 闪存技术，掉电后仍能保存数据。",
      "覆盖写结束时只留下失效页；空间仍充足时，控制器不会立刻执行垃圾回收或整块擦除。",
      "动态磨损均衡只决定新写放到哪里；静态磨损均衡还会主动搬走长期不变的冷数据。",
      "SSD 不需要机械磁盘的寻道和旋转；但写入及垃圾回收会带来额外迁移，通常比读取更复杂。",
      "课堂模型用 4 颗 Flash Chip、每颗 2 个 Block、每块 4 个 Page 表达真实层级，不对应具体 SSD 容量。",
    ],
    legendItems: [],
    initialSteps: () => [labs.ssd.intro()],
    cases: [],
  },
  {
    id: "co-cache-mapping",
    domain: "co",
    category: "存储系统",
    title: "Cache 与主存地址映射",
    short: "直接映射、2 路组相联、全相联三个固定小节",
    compactWorkbench: false,
    intro: "让同一组地址依次经过三种映射方式，观察地址怎样拆分、主存块能放在哪里，以及冲突为何只出现在直接映射中。",
    knowledgeTitle: "先用索引缩小范围，再比较 Tag",
    knowledgeText: "地址先由块内偏移确定块内字节；直接映射和组相联再用索引定位候选行或组；最终都必须由 Valid 位与 Tag 一起判断命中。",
    knowledgePoints: [
      "主存与 Cache 按相同大小分块；本实验每次未命中都搬入完整 16B，而不是只搬当前字节。",
      "直接映射只有一个候选行，组相联只比较目标组内各路，全相联比较全部 Cache 行。",
      "0x0020 和 0x0024 同属主存块 2；两次访问的差别只在块内偏移。",
    ],
    lab: labs.cacheMapping,
    controls: renderCoCacheMappingControls,
    notes: [
      "固定模型：16 位字节地址、64KB 主存、64B Cache、16B 数据块，共 4 条 Cache 行。",
      "直接映射字段为 Tag 10 位 + 行号 2 位 + 偏移 4 位。",
      "2 路组相联字段为 Tag 11 位 + 组号 1 位 + 偏移 4 位；共 2 组，每组 2 路。",
      "全相联字段为 Tag 12 位 + 偏移 4 位，不包含行号或组号。",
      "组相联和全相联只使用空行，不在本实验引入 LRU、FIFO 等替换算法。",
    ],
    legendItems: [],
    initialSteps: () => labs.cacheMapping.run("direct"),
    cases: [],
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

function renderHashControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工构造散列表</h3>
      <p>建议表长取素数；平方探测案例常用 4k+3 型素数，例如 11。</p>
      <input id="hashKeys" class="wide-input" value="18,29,40,51,8,19">
      <div class="input-row"><input id="hashTarget" type="number" value="51"><input id="hashSize" type="number" value="11"></div>
      <div class="select-row"><select id="hashMethod">
        <option value="linear">开放地址：线性探测</option>
        <option value="quadratic">开放地址：平方探测</option>
        <option value="double">开放地址：双散列</option>
        <option value="random">开放地址：伪随机探测</option>
        <option value="chaining">拉链法</option>
        <option value="performance">性能分析对比</option>
        <option value="overview">考点总览</option>
      </select></div>
      <div class="button-row"><button id="hashRun" class="primary-btn">开始演示</button></div>
    </section>
    <section class="block">
      <h3>指标说明</h3>
      <p>α=n/m 表示装填因子。开放地址看平均探测次数；拉链法看成功 ASL 和最长链。</p>
    </section>`;
  document.querySelector("#hashRun").addEventListener("click", () => {
    try {
      const values = parseNumberList(document.querySelector("#hashKeys").value, 18);
      const target = Number(document.querySelector("#hashTarget").value);
      const size = Number(document.querySelector("#hashSize").value);
      if (!Number.isInteger(target)) throw new Error("目标值必须是整数。 ");
      if (!Number.isInteger(size) || size < 3) throw new Error("表长必须是不小于 3 的整数。 ");
      useLabSteps(labs.hash.run(values, target, document.querySelector("#hashMethod").value, size));
    } catch (error) { showToast(error.message); }
  });
}

function renderTraversalControls(config) {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>${escapeHtml(config.title)}</h3>
      <p>按层序输入节点，使用 # 表示空位置。节点标签请保持唯一。</p>
      <label class="sort-input-label" for="treeTraversalInput">层序节点</label>
      <input id="treeTraversalInput" class="wide-input" value="A,B,C,D,E,F,G" aria-describedby="treeTraversalHint">
      <small id="treeTraversalHint" class="sort-input-hint">示例：A,B,C,#,D,E,#</small>
      <div class="button-row"><button id="treeTraversalRun" class="primary-btn">重建树并演示</button></div>
    </section>`;
  document.querySelector("#treeTraversalRun").addEventListener("click", () => {
    try {
      const tokens = parseTokenList(document.querySelector("#treeTraversalInput").value, 31);
      useLabSteps(labs.traversal.run(tokens, config.method));
    } catch (error) { showToast(error.message); }
  });
}

function parseHuffmanItems(raw) {
  const parts = String(raw || "").split(/[\s,，;；]+/).filter(Boolean);
  if (parts.length < 2) throw new Error("至少输入两个字符及权值。 ");
  if (parts.length > 10) throw new Error("课堂演示建议不超过 10 个字符。 ");
  const items = parts.map((part) => {
    const match = part.match(/^([^:：]+)[:：](\d+(?:\.\d+)?)$/);
    if (!match) throw new Error(`无法识别“${part}”，请使用 A:5 的格式。`);
    const weight = Number(match[2]);
    if (!Number.isFinite(weight) || weight <= 0) throw new Error("权值必须是正数。 ");
    return { label: match[1], weight };
  });
  if (new Set(items.map((item) => item.label)).size !== items.length) throw new Error("字符标签不能重复。 ");
  return items;
}

function renderHuffmanControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>字符与权值</h3>
      <p>每项使用“字符:权值”，算法会自动维护最小优先队列。</p>
      <label class="sort-input-label" for="huffmanInput">频率表</label>
      <input id="huffmanInput" class="wide-input" value="A:5,B:9,C:12,D:13,E:16,F:45" aria-describedby="huffmanHint">
      <small id="huffmanHint" class="sort-input-hint">权值越大，最终编码通常越短。</small>
      <div class="button-row"><button id="huffmanRun" class="primary-btn">构造哈夫曼树</button></div>
    </section>`;
  document.querySelector("#huffmanRun").addEventListener("click", () => {
    try { useLabSteps(labs.huffman.run(parseHuffmanItems(document.querySelector("#huffmanInput").value))); } catch (error) { showToast(error.message); }
  });
}

function renderGraphControls(config) {
  const defaultInput = config.weighted ? DEFAULT_WEIGHTED_GRAPH : DEFAULT_UNWEIGHTED_GRAPH;
  const startControl = config.noStart ? "" : `
    <label class="sort-input-label" for="graphStart">起点</label>
    <input id="graphStart" class="wide-input graph-start-input" value="A" maxlength="8">`;
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>${escapeHtml(config.title)}</h3>
      <p>${config.weighted ? "每条边使用 A-B:4，权值必须为正数。" : "每条边使用 A-B，当前按无向图演示。"}</p>
      <label class="sort-input-label" for="graphEdges">${config.weighted ? "带权边集" : "无权边集"}</label>
      <textarea id="graphEdges" class="textarea-input graph-edge-input" rows="5" aria-describedby="graphEdgeHint">${escapeHtml(defaultInput)}</textarea>
      <small id="graphEdgeHint" class="sort-input-hint">逗号或换行分隔，最多 8 个顶点、24 条边。</small>
      ${startControl}
      <div class="button-row"><button id="graphRun" class="primary-btn">重建图并演示</button></div>
    </section>`;
  document.querySelector("#graphRun").addEventListener("click", () => {
    try {
      const graph = parseGraphInput(document.querySelector("#graphEdges").value, config.weighted);
      const start = config.noStart ? graph.nodes[0] : document.querySelector("#graphStart").value.trim();
      useLabSteps(labs.graph.run(graph, config.method, start));
    } catch (error) { showToast(error.message); }
  });
}

function renderSortModuleControls(config) {
  const profile = config.profile.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("");
  const externalModeControl = config.method === "external" ? `
      <label class="sort-input-label" for="externalMode">演示内容</label>
      <select id="externalMode" class="wide-input" aria-describedby="externalModeHint">
        <option value="${EXTERNAL_MODES.replacement}" ${config.defaultMode === EXTERNAL_MODES.replacement ? "selected" : ""}>置换选择：生成初始归并段</option>
        <option value="${EXTERNAL_MODES.optimal}" ${config.defaultMode === EXTERNAL_MODES.optimal ? "selected" : ""}>最佳归并树：规划归并顺序</option>
        <option value="${EXTERNAL_MODES.loser}" ${config.defaultMode === EXTERNAL_MODES.loser ? "selected" : ""}>败者树：执行最佳归并计划</option>
      </select>
      <small id="externalModeHint" class="sort-input-hint">三种演示共用输入；后两项会先自动生成初始归并段。</small>` : "";
  const inputHint = config.method === "radix"
    ? "请输入 2 至 14 个非负整数，使用逗号分隔。"
    : config.method === "external"
      ? "请输入 2 至 14 个整数；置换工作区固定为 3，归并路数固定为 4。"
      : "请输入 2 至 14 个整数，使用逗号分隔。";
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>${escapeHtml(config.title)}</h3>
      <p>${escapeHtml(config.intro)}</p>
      <dl class="sort-profile">${profile}</dl>
      ${externalModeControl}
      <label class="sort-input-label" for="sortArray">待排序序列</label>
      <input id="sortArray" class="wide-input" value="${escapeHtml(config.defaultValues.join(","))}" aria-describedby="sortInputHint">
      <small id="sortInputHint" class="sort-input-hint">${escapeHtml(inputHint)}</small>
      <div class="button-row"><button id="sortRun" class="primary-btn">应用序列并重建流程</button></div>
    </section>`;
  document.querySelector("#sortRun").addEventListener("click", () => {
    try {
      const values = parseNumberList(document.querySelector("#sortArray").value, 14);
      if (values.length < 2) throw new Error("请至少输入两个整数。 ");
      if (config.method === "radix" && values.some((value) => value < 0)) throw new Error("基数排序实验只支持非负整数。 ");
      const externalMode = config.method === "external" ? document.querySelector("#externalMode").value : undefined;
      useLabSteps(labs.sort.run(values, config.method, { externalMode }));
    } catch (error) { showToast(error.message); }
  });
}

function renderCoBuildPipelineControls() {
  els.controlArea.innerHTML = "";
}

function renderCoHardwareFlowControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>整机指令过程</h3>
      <p>默认按第一条“取数”指令逐拍拆解。学生先看懂一条指令，再看完整程序。</p>
      <div class="co-flow-actions" role="group" aria-label="整机指令过程演示方式">
        <button type="button" class="co-flow-action is-primary" data-mode="load-detail" aria-pressed="true"><strong>单条 LOAD 细讲</strong><span>完整拆解一条取数指令</span></button>
        <button type="button" class="co-flow-action" data-mode="program" aria-pressed="false"><strong>完整程序逐拍</strong><span>执行 y=a*b+c</span></button>
      </div>
    </section>`;
  document.querySelectorAll(".co-flow-action").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".co-flow-action").forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-primary", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      useLabSteps(labs.coHardwareFlow.run(button.dataset.mode));
    });
  });
}

function renderCoPerformanceControls() {
  els.controlArea.innerHTML = "";
}

function renderCoRadixControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>二进制转换</h3>
      <p>整数和小数分开计算：整数看余数，小数看每次乘 2 取出的整数位。</p>
      <div class="co-radix-method-strip"><span>整数</span><strong>÷ 2 取余</strong><i>→</i><span>小数</span><strong>× 2 取整</strong></div>
      <label class="co-radix-input-label" for="coRadixValue">十进制输入</label>
      <div class="input-row"><input id="coRadixValue" type="number" step="any" value="10.625" aria-describedby="coRadixHint"><button id="coRadixRun" class="primary-btn">开始转换</button></div>
      <small id="coRadixHint" class="co-radix-input-hint">推荐先试 10.625，再试 0.1 观察无限小数。</small>
    </section>`;
  document.querySelector("#coRadixRun").addEventListener("click", () => {
    try { useLabSteps(labs.coRadix.run(coParseDecimal("#coRadixValue", "十进制数"))); } catch (error) { showToast(error.message); }
  });
}

function coArithmeticControlRange(operation) {
  return CO_SIMPLE_OPERATIONS[operation]?.signed ? coSignedRange(CO_ARITHMETIC.width) : coUnsignedRange(CO_ARITHMETIC.width);
}

function coValidateArithmeticControls() {
  const root = document.querySelector("#coArithmeticControls");
  if (!root) return { valid: false, a: 0, b: 0 };
  const operation = root.dataset.operation || "add";
  const spec = CO_SIMPLE_OPERATIONS[operation];
  const inputA = document.querySelector("#coArithmeticA");
  const inputB = document.querySelector("#coArithmeticB");
  const error = document.querySelector("#coArithmeticError");
  const runButton = document.querySelector("#coArithmeticRun");
  const range = coArithmeticControlRange(operation);
  const rawA = inputA.value.trim();
  const rawB = inputB.value.trim();
  const a = Number(rawA);
  const b = Number(rawB);
  const aIsInteger = Boolean(rawA) && Number.isInteger(a);
  const bIsInteger = Boolean(rawB) && Number.isInteger(b);
  const aInRange = aIsInteger && a >= range.min && a <= range.max;
  const bInRange = bIsInteger && b >= range.min && b <= range.max;
  const aInvalid = !aInRange;
  const bInvalid = !bInRange;
  let message = "";
  if (!aIsInteger || !bIsInteger) {
    message = "两个操作数都需要填写整数。";
  } else if (!aInRange || !bInRange) {
    message = `${spec.label}的输入范围是 ${range.min} 到 ${range.max}。`;
  }
  inputA.setAttribute("aria-invalid", String(aInvalid));
  inputB.setAttribute("aria-invalid", String(bInvalid));
  error.hidden = !message;
  error.textContent = message;
  runButton.disabled = Boolean(message);
  return { valid: !message, a, b, operation };
}

function coApplyArithmeticControlOperation(operation, { values, resetStage = false } = {}) {
  const root = document.querySelector("#coArithmeticControls");
  if (!root || !CO_SIMPLE_OPERATIONS[operation]) return;
  const spec = CO_SIMPLE_OPERATIONS[operation];
  const range = coArithmeticControlRange(operation);
  const selectedValues = values || spec.defaults;
  root.dataset.operation = operation;
  root.querySelectorAll("[data-co-operation]").forEach((button) => {
    const selected = button.dataset.coOperation === operation;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const inputA = document.querySelector("#coArithmeticA");
  const inputB = document.querySelector("#coArithmeticB");
  inputA.min = range.min;
  inputA.max = range.max;
  inputB.min = range.min;
  inputB.max = range.max;
  inputA.value = selectedValues[0];
  inputB.value = selectedValues[1];
  document.querySelector("#coArithmeticLabelA").textContent = spec.inputA;
  document.querySelector("#coArithmeticLabelB").textContent = spec.inputB;
  document.querySelector("#coArithmeticFormat").textContent = spec.signed ? `4 位补码：${range.min} 到 ${range.max}` : `4 位无符号：${range.min} 到 ${range.max}`;
  document.querySelector("#coArithmeticRun").textContent = spec.action;
  coValidateArithmeticControls();
  if (resetStage) useLabSteps([labs.coComplement.intro(operation)]);
}

function runCoArithmeticCase(operation, a, b) {
  coApplyArithmeticControlOperation(operation, { values: [a, b] });
  return labs.coComplement.run(a, b, operation);
}

function renderCoComplementControls() {
  const operationButtons = Object.entries(CO_SIMPLE_OPERATIONS).map(([id, spec]) => `<button type="button" data-co-operation="${id}" aria-pressed="${id === "add" ? "true" : "false"}" class="${id === "add" ? "is-selected" : ""}"><span>${escapeHtml(spec.symbol)}</span><strong>${escapeHtml(spec.shortLabel)}</strong></button>`).join("");
  els.controlArea.innerHTML = `
    <section id="coArithmeticControls" class="block co-basic-controls" data-operation="add">
      <h3>加减乘算式</h3>
      <p>选一种运算，输入两个数，再按三步看算式。</p>
      <div class="co-operation-switch" role="group" aria-label="选择加法、减法或乘法">${operationButtons}</div>
      <div class="co-basic-input-grid">
        <label for="coArithmeticA"><span id="coArithmeticLabelA">被加数 A</span><input id="coArithmeticA" type="number" step="1" value="3" inputmode="numeric" aria-describedby="coArithmeticRangeText coArithmeticError"></label>
        <label for="coArithmeticB"><span id="coArithmeticLabelB">加数 B</span><input id="coArithmeticB" type="number" step="1" value="2" inputmode="numeric" aria-describedby="coArithmeticRangeText coArithmeticError"></label>
      </div>
      <p id="coArithmeticRangeText" class="co-basic-input-meta"><span id="coArithmeticFormat">4 位补码：-8 到 7</span></p>
      <p id="coArithmeticError" class="co-basic-inline-error" role="alert" hidden></p>
      <div class="button-row"><button id="coArithmeticRun" class="primary-btn">生成加法算式</button></div>
    </section>`;
  document.querySelectorAll("[data-co-operation]").forEach((button) => {
    button.addEventListener("click", () => coApplyArithmeticControlOperation(button.dataset.coOperation, { resetStage: true }));
  });
  ["#coArithmeticA", "#coArithmeticB"].forEach((selector) => document.querySelector(selector).addEventListener("input", coValidateArithmeticControls));
  document.querySelector("#coArithmeticRun").addEventListener("click", () => {
    try {
      const state = coValidateArithmeticControls();
      if (!state.valid) return;
      useLabSteps(labs.coComplement.run(state.a, state.b, state.operation));
    } catch (error) { showToast(error.message); }
  });
  coApplyArithmeticControlOperation("add");
}

function renderCoAdderControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>四位无符号加法器</h3>
      <p>只输入 0 到 ${CO_ARITHMETIC.max} 的整数，观察寄存器进入 ALU、内部进位传播和结果写回。</p>
      <div class="input-row"><input id="coAdderA" type="number" min="${CO_ARITHMETIC.min}" max="${CO_ARITHMETIC.max}" step="1" value="7" aria-label="操作数甲"><input id="coAdderB" type="number" min="${CO_ARITHMETIC.min}" max="${CO_ARITHMETIC.max}" step="1" value="9" aria-label="操作数乙"></div>
      <div class="button-row"><button id="coAdderRun" class="primary-btn">开始观察进位</button></div>
    </section>`;
  document.querySelector("#coAdderRun").addEventListener("click", () => {
    try { useLabSteps(labs.coAdder.run(coParseInteger("#coAdderA", "操作数甲"), coParseInteger("#coAdderB", "操作数乙"))); } catch (error) { showToast(error.message); }
  });
}

function renderCoMultiplierControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>四位无符号乘法器</h3>
      <p>只输入 0 到 ${CO_ARITHMETIC.max} 的整数。每轮先走一次 ALU，再观察 C:ACC:MQ 联合右移。</p>
      <div class="input-row"><input id="coMultiplierM" type="number" min="${CO_ARITHMETIC.min}" max="${CO_ARITHMETIC.max}" step="1" value="5" aria-label="被乘数"><input id="coMultiplierQ" type="number" min="${CO_ARITHMETIC.min}" max="${CO_ARITHMETIC.max}" step="1" value="3" aria-label="乘数"></div>
      <div class="button-row"><button id="coMultiplierRun" class="primary-btn">开始移位加法</button></div>
    </section>`;
  document.querySelector("#coMultiplierRun").addEventListener("click", () => {
    try { useLabSteps(labs.coMultiplier.run(coParseInteger("#coMultiplierM", "被乘数"), coParseInteger("#coMultiplierQ", "乘数"))); } catch (error) { showToast(error.message); }
  });
}

function coReadFiniteFloat(selector, label) {
  const input = document.querySelector(selector);
  const raw = String(input.value).trim();
  if (!raw) throw new Error(`请输入${label}。 `);
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`${label}必须是有限十进制数。 `);
  return value;
}

function renderCoFloatControls() {
  els.controlArea.innerHTML = `
    <form id="coFloatEncodeForm" class="block">
      <h3>十进制 → binary32</h3>
      <p>把输入值存入 32 位单精度格式，观察实际存储值、完整位串和分类。</p>
      <label class="co-float-input-label" for="coFloatValue">十进制数</label>
      <div class="input-row"><input id="coFloatValue" type="number" step="any" value="3.1415926"><button id="coFloatEncode" class="primary-btn">开始编码</button></div>
    </form>
    <form id="coFloatDecodeForm" class="block">
      <h3>特殊值一键查看</h3>
      <p>特殊值不能套普通公式。点击后直接观察 E、F 条件与 32 位表示。</p>
      <div class="co-float-special-grid" role="group" aria-label="IEEE 754 特殊值">
        <button type="button" data-float-special-hex="00000000"><strong>+0</strong><span>00000000</span></button>
        <button type="button" data-float-special-hex="80000000"><strong>−0</strong><span>80000000</span></button>
        <button type="button" data-float-special-hex="00000001"><strong>最小非规格化数</strong><span>00000001</span></button>
        <button type="button" data-float-special-hex="7F800000"><strong>+∞</strong><span>7F800000</span></button>
        <button type="button" data-float-special-hex="FF800000"><strong>−∞</strong><span>FF800000</span></button>
        <button type="button" data-float-special-hex="7FC00000"><strong>NaN</strong><span>7FC00000</span></button>
      </div>
      <label class="co-float-input-label" for="coFloatHex">自定义 8 位十六进制编码</label>
      <div class="input-row"><input id="coFloatHex" value="40490FDB" inputmode="text" maxlength="10" pattern="(0[xX])?[0-9A-Fa-f]{8}" spellcheck="false" autocomplete="off" aria-invalid="false"><button id="coFloatDecode" class="mini-btn">开始解码</button></div>
    </form>`;
  document.querySelector("#coFloatEncodeForm").addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const value = coReadFiniteFloat("#coFloatValue", "十进制数");
      useLabSteps(labs.coFloat.runEncode(value));
    } catch (error) { showToast(error.message); }
  });
  document.querySelector("#coFloatDecodeForm").addEventListener("submit", (event) => {
    event.preventDefault();
    try { useLabSteps(labs.coFloat.runDecode(document.querySelector("#coFloatHex").value)); } catch (error) { showToast(error.message); }
  });
  document.querySelector("#coFloatHex").addEventListener("input", (event) => {
    event.currentTarget.setAttribute("aria-invalid", String(!event.currentTarget.checkValidity()));
  });
  document.querySelectorAll("[data-float-special-hex]").forEach((button) => {
    button.addEventListener("click", () => {
      const hex = button.dataset.floatSpecialHex;
      const input = document.querySelector("#coFloatHex");
      input.value = hex;
      input.setAttribute("aria-invalid", "false");
      useLabSteps(labs.coFloat.runDecode(hex));
    });
  });
}

function renderCoFloatAddControls() {
  els.controlArea.innerHTML = `
    <form id="coFaddForm" class="block">
      <h3>单精度浮点加减</h3>
      <p>支持有限 binary32，包括 0 和非规格化数；运算固定采用 RNE 舍入。</p>
      <div class="co-float-operand-inputs">
        <label for="coFaddA"><span>操作数 A</span><input id="coFaddA" type="number" step="any" value="1.5"></label>
        <label for="coFaddB"><span>操作数 B</span><input id="coFaddB" type="number" step="any" value="0.25"></label>
      </div>
      <label class="co-float-select-label" for="coFaddOp"><span>运算</span><select id="coFaddOp"><option value="add">A + B</option><option value="sub">A − B</option></select></label>
      <div class="button-row"><button id="coFaddRun" class="primary-btn">开始浮点运算</button></div>
    </form>`;
  document.querySelector("#coFaddForm").addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const a = coReadFiniteFloat("#coFaddA", "操作数 A");
      const b = coReadFiniteFloat("#coFaddB", "操作数 B");
      useLabSteps(labs.coFloatAdd.run(a, b, document.querySelector("#coFaddOp").value));
    } catch (error) { showToast(error.message); }
  });
}

function renderSsdControls() {
  els.controlArea.innerHTML = `
    <section class="block co-ssd-controls">
      <h3>SSD 四个教学小节</h3>
      <p>四段流程各自从独立快照开始。先看覆盖写：旧页失效后，为什么还不会马上擦整块。</p>
      <div class="co-ssd-scenario-tabs" role="tablist" aria-label="SSD 教学小节">
        <button type="button" class="is-active" role="tab" aria-selected="true" data-ssd-scenario="overwrite">覆盖写</button>
        <button type="button" role="tab" aria-selected="false" data-ssd-scenario="gc">垃圾回收</button>
        <button type="button" role="tab" aria-selected="false" data-ssd-scenario="dynamic">动态均衡</button>
        <button type="button" role="tab" aria-selected="false" data-ssd-scenario="static">静态均衡</button>
      </div>
      <p id="ssdScenarioHint" class="co-ssd-scenario-hint">覆盖写：新页写入、FTL 切换、旧页失效；空闲页仍充足，不执行 ERASE。</p>
      <dl class="co-ssd-control-facts"><div><dt>主机写入</dt><dd>L2 · ${CO_SSD.pageBytes / 1024}KB</dd></div><div><dt>NAND 组织</dt><dd>${CO_SSD.chipCount} 颗芯片 / 每颗 ${CO_SSD.blocksPerChip} 块 / 每块 ${CO_SSD.pagesPerBlock} 页</dd></div></dl>
      <div class="button-row"><button id="ssdRun" class="primary-btn">开始本小节</button></div>
    </section>`;
  const descriptions = {
    overwrite: "覆盖写：新页写入、FTL 切换、旧页失效；空闲页仍充足，不执行 ERASE。",
    gc: "垃圾回收：先出现空闲页紧张，再迁移有效页并对整个块发送 ERASE。",
    dynamic: "动态均衡：只为本次新写选择擦除次数较低的可写块。",
    static: "静态均衡：主动迁走冷数据，释放长期低磨损的块给未来热写。",
  };
  let selectedScenario = "overwrite";
  const selectScenario = (scenario) => {
    selectedScenario = scenario;
    document.querySelectorAll("[data-ssd-scenario]").forEach((button) => {
      const active = button.dataset.ssdScenario === scenario;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    document.querySelector("#ssdScenarioHint").textContent = descriptions[scenario];
  };
  document.querySelectorAll("[data-ssd-scenario]").forEach((button) => button.addEventListener("click", () => selectScenario(button.dataset.ssdScenario)));
  document.querySelector("#ssdRun").addEventListener("click", () => useLabSteps(labs.ssd.run(selectedScenario)));
}

function renderCoCacheMappingControls() {
  els.controlArea.innerHTML = `
    <section class="block co-cache-map-controls">
      <h3>选择一种映射方式</h3>
      <p>三段都使用同一组地址。点击按钮会从该小节第一步重新开始。</p>
      <div class="co-cache-map-mode-tabs" role="tablist" aria-label="Cache 主存映射方式">
        <button type="button" class="is-active" role="tab" aria-selected="true" data-cache-map-mode="direct"><span>01</span><strong>直接映射</strong><small>1 个候选行</small></button>
        <button type="button" role="tab" aria-selected="false" data-cache-map-mode="set"><span>02</span><strong>2 路组相联</strong><small>组内比较 2 路</small></button>
        <button type="button" role="tab" aria-selected="false" data-cache-map-mode="full"><span>03</span><strong>全相联</strong><small>比较全部 4 行</small></button>
      </div>
      <section class="co-cache-map-fixed-case" aria-label="固定实验参数">
        <header><span>固定访问序列（先看十进制）</span><strong>${CO_CACHE_MAPPING.addresses.map((address) => `地址 ${address}`).join(" → ")}</strong><small>十六进制：${CO_CACHE_MAPPING.addresses.map((address) => coCacheMappingHex(address)).join(" → ")}</small></header>
        <dl><div><dt>主存</dt><dd>${CO_CACHE_MAPPING.mainMemoryBytes / 1024}KB</dd></div><div><dt>Cache</dt><dd>${CO_CACHE_MAPPING.cacheBytes}B</dd></div><div><dt>块长</dt><dd>${CO_CACHE_MAPPING.blockBytes}B</dd></div><div><dt>行数</dt><dd>${CO_CACHE_MAPPING.lineCount}</dd></div></dl>
      </section>
      <p id="cacheMapModeHint" class="co-cache-map-mode-hint">块号 mod 4 得到唯一 Cache 行；冲突时只能覆盖。</p>
    </section>`;
  const descriptions = {
    direct: "块号 mod 4 得到唯一 Cache 行；冲突时只能覆盖。",
    set: "块号 mod 2 得到组号；目标组内两路同时比较 Tag。",
    full: "地址中没有索引字段；全部 4 行同时比较 Tag。",
  };
  document.querySelectorAll("[data-cache-map-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.cacheMapMode;
      document.querySelectorAll("[data-cache-map-mode]").forEach((item) => {
        const active = item.dataset.cacheMapMode === mode;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      document.querySelector("#cacheMapModeHint").textContent = descriptions[mode];
      useLabSteps(labs.cacheMapping.run(mode));
    });
  });
}

function renderCoInstructionScenarioControls(lab, scenarios, guide, glossary) {
  const scenarioOrder = Object.keys(scenarios);
  const activeScenario = scenarios[lab.activeScenario] || scenarios[scenarioOrder[0]];
  let currentGroup = "";
  const scenarioTabs = scenarioOrder.map((scenarioId, index) => {
    const scenario = scenarios[scenarioId];
    const active = scenarioId === activeScenario.id;
    const group = scenario.group && scenario.group !== currentGroup
      ? `<p class="co-instruction-scenario-group" role="presentation">${escapeHtml(scenario.group)}</p>`
      : "";
    currentGroup = scenario.group || currentGroup;
    return `${group}<button id="instructionScenarioTab-${scenarioId}" type="button" class="${active ? "is-active" : ""}" role="tab" aria-controls="visualStage" aria-selected="${active}" tabindex="${active ? 0 : -1}" data-instruction-scenario="${scenarioId}"><span>${String(index + 1).padStart(2, "0")}</span><strong>${escapeHtml(scenario.label)}</strong><small>${escapeHtml(scenario.short)}</small></button>`;
  }).join("");
  els.controlArea.innerHTML = `
    <section class="block co-instruction-controls">
      <p class="eyebrow small">固定课堂案例 · 无需输入</p>
      <h3>选择讲解小节</h3>
      <div class="co-instruction-scenario-tabs" role="tablist" aria-label="固定课堂案例">
        ${scenarioTabs}
      </div>
      <p id="instructionScenarioHint" class="co-instruction-scenario-hint">${escapeHtml(activeScenario.short)}</p>
    </section>
    <section class="block co-instruction-guide">
      <h3>投屏时按这个顺序讲</h3>
      <ol>${guide.map((item, index) => `<li><span>${index + 1}</span><strong>${escapeHtml(item)}</strong></li>`).join("")}</ol>
    </section>
    <section class="block co-instruction-glossary">
      <h3>本实验只记这些量</h3>
      <dl>${glossary.map(([term, meaning]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(meaning)}</dd></div>`).join("")}</dl>
    </section>`;
  const scenarioButtons = [...document.querySelectorAll("[data-instruction-scenario]")];
  scenarioButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const scenarioId = button.dataset.instructionScenario;
      scenarioButtons.forEach((item) => {
        const active = item.dataset.instructionScenario === scenarioId;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
      });
      document.querySelector("#instructionScenarioHint").textContent = scenarios[scenarioId].short;
      els.visualStage.setAttribute("aria-labelledby", `instructionScenarioTab-${scenarioId}`);
      useLabSteps(lab.run(scenarioId));
    });
    button.addEventListener("keydown", (event) => {
      const currentIndex = scenarioButtons.indexOf(button);
      const lastIndex = scenarioButtons.length - 1;
      const targetIndex = event.key === "Home"
        ? 0
        : event.key === "End"
          ? lastIndex
          : event.key === "ArrowRight" || event.key === "ArrowDown"
            ? (currentIndex + 1) % scenarioButtons.length
            : event.key === "ArrowLeft" || event.key === "ArrowUp"
              ? (currentIndex - 1 + scenarioButtons.length) % scenarioButtons.length
              : -1;
      if (targetIndex < 0) return;
      event.preventDefault();
      scenarioButtons[targetIndex].focus();
      scenarioButtons[targetIndex].click();
    });
  });
  els.visualStage.setAttribute("role", "tabpanel");
  els.visualStage.setAttribute("aria-labelledby", `instructionScenarioTab-${activeScenario.id}`);
}

function renderCoInstructionEncodingControls() {
  renderCoInstructionScenarioControls(labs.coInstructionEncoding, CO_ENCODING_SCENARIOS,
    ["看地址字段怎样让位给 OP", "看已用与保留的编码格", "沿保留前缀展开，再验证译码"],
    [["OP", "决定执行哪种操作"], ["A1...", "指令中的地址字段"], ["保留", "不是完整操作码，需继续检查"]]);
}

function renderCoInstructionPcControls() {
  renderCoInstructionScenarioControls(labs.coInstructionPc, CO_PC_SCENARIOS,
    ["看当前 PC 指向哪里", "看当前指令占几个编址单元", "看选择器输出哪个下一地址"],
    [["PC", "下一条要取的指令地址"], ["n", "当前指令长度"], ["JMP", "用目标地址覆盖顺序地址"]]);
}

function renderCoDataAddressingControls() {
  renderCoInstructionScenarioControls(labs.coDataAddressing, CO_ADDRESSING_SCENARIOS,
    ["先看本小节解决什么实际问题", "沿专属装置追踪地址与数据", "最后只数执行阶段的数据访存"],
    [["A", "教学机指令中的形式地址"], ["EA", "真正使用的有效地址"], ["M[x]", "主存地址 x 中的内容"], ["EIP", "x86 的指令地址寄存器"]]);
}

function renderCoAssemblyReadingControls() {
  const lab = labs.coAssemblyReading;
  const activeGroup = CO_X86_CASES[lab.activeScenario].group;
  els.controlArea.innerHTML = `<section class="co-x86-controls"><h3>x86 指令实验</h3><p>8 组内容 · 每条独立演示</p><div class="co-x86-groups" role="tablist" aria-label="x86 教学小节" aria-orientation="vertical">${CO_X86_GROUPS.map((group, index) => `<button type="button" role="tab" id="x86-group-${group.id}" data-x86-group="${group.id}" aria-controls="visualStage" aria-selected="${group.id === activeGroup}" tabindex="${group.id === activeGroup ? 0 : -1}" class="${group.id === activeGroup ? "is-active" : ""}"><span>0${index + 1}</span><strong>${escapeHtml(group.label)}</strong><small>${escapeHtml(group.short)}</small></button>`).join("")}</div><div class="co-x86-guide"><strong>先看原值，再点下一步</strong><p>第 3 步只演算，第 4 步才写回。左侧始终保留执行前的值。</p><p>切换案例即恢复独立初态。</p><p>0x 开头是十六进制，旁边同时给出十进制值。</p></div></section>`;
  const buttons = [...els.controlArea.querySelectorAll("[data-x86-group]")];
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const group = CO_X86_GROUPS.find((item) => item.id === button.dataset.x86Group);
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
      });
      els.visualStage.setAttribute("aria-labelledby", button.id);
      useLabSteps(lab.run(group.cases[0]));
    });
    button.addEventListener("keydown", (event) => {
      const targetIndex = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : event.key === "ArrowDown" ? (index + 1) % buttons.length : event.key === "ArrowUp" ? (index + buttons.length - 1) % buttons.length : -1;
      if (targetIndex < 0) return;
      event.preventDefault();
      buttons[targetIndex].focus();
      buttons[targetIndex].click();
    });
  });
  // 委托到不被逐帧替换的舞台；重复进入实验时不累积监听器。
  els.visualStage.removeEventListener("click", lab.handleCaseClick);
  els.visualStage.addEventListener("click", lab.handleCaseClick);
  els.visualStage.setAttribute("role", "tabpanel");
  els.visualStage.setAttribute("aria-labelledby", `x86-group-${activeGroup}`);
}

function renderCoControlFlowControls() {
  renderCoInstructionScenarioControls(labs.coControlFlow, CO_CONTROL_SCENARIOS,
    ["先定位当前汇编行", "读取 CMP 产生的标志位", "只沿本拍真正采用的边继续"],
    [["CMP", "做减法只改标志位"], ["Jcc", "按标志位条件跳转"], ["回边", "让循环再次执行的跳转"]]);
}

function renderCoFunctionCallControls() {
  // 单一案例直接在舞台内分阶段讲解，不再保留只有一个选项的侧栏。
  els.controlArea.innerHTML = "";
}

function renderCoCiscRiscControls() {
  renderCoInstructionScenarioControls(labs.coCiscRisc, CO_CISC_RISC_SCENARIOS,
    ["两条轨道对齐看同一计算阶段", "观察算术指令是否直接访问主存", "最后只比较结构，不武断比较快慢"],
    [["CISC", "复杂操作可封装进单条指令"], ["RISC", "Load/Store 与寄存器运算分开"], ["课堂模型", "计数只用于本固定案例"]]);
}

function renderCoCpuCycleControls() {
  els.controlArea.innerHTML = `
    <section class="block co-cpu-fixed-case">
      <p class="eyebrow small">固定题面 · 播放时不改变</p>
      <h3>${escapeHtml(CO_CPU_CYCLE.instruction)}</h3>
      <p class="co-cpu-operation">主存[ R0 中的地址 ] + R1 <strong>-></strong> R0</p>
      <dl>
        <div><dt>PC</dt><dd>${CO_CPU_CYCLE.instructionAddress}<small>指向 ADD 指令</small></dd></div>
        <div><dt>R0</dt><dd>${CO_CPU_CYCLE.operandAddress}<small>先作为主存地址</small></dd></div>
        <div><dt>M[100]</dt><dd>${CO_CPU_CYCLE.operandValue}<small>第一个加数</small></dd></div>
        <div><dt>R1</dt><dd>${CO_CPU_CYCLE.registerValue}<small>第二个加数</small></dd></div>
      </dl>
      <p class="co-cpu-notation-line"><code>(R0)=100</code> 表示 R0 存地址；<code>M[100]=7</code> 才是真正取到的加数。</p>
    </section>
    <section class="block co-cpu-brief-notes">
      <h3>讲解时只看三件事</h3>
      <ol>
        <li><strong>单总线：</strong>同一拍只能有一个内部部件输出。</li>
        <li><strong>四周期：</strong>取指、间址取数、执行、中断。</li>
        <li><strong>中断：</strong>只在完整指令结束后响应。</li>
      </ol>
    </section>`;
}

function renderCoControllerControls() {
  els.controlArea.innerHTML = `
    <section class="block co-controller-case">
      <p class="eyebrow small">固定案例 · 沿用上一实验</p>
      <h3>${escapeHtml(CO_CPU_CYCLE.instruction)}</h3>
      <p class="co-controller-case-equation">M[100] 的 7 + R1 的 5 <strong>→ R0 的 12</strong></p>
      <dl>
        <div><dt>关注节拍</dt><dd>T5-T8</dd></div>
        <div><dt>微程序入口</dt><dd>地址 30</dd></div>
        <div><dt>微指令类型</dt><dd>水平型</dd></div>
        <div><dt>中断条件</dt><dd>INTR=1</dd></div>
      </dl>
    </section>
    <section class="block co-controller-glossary">
      <h3>先分清五个名词</h3>
      <dl>
        <div><dt>机器指令</dt><dd>CPU 要完成的完整任务，例如 ADD</dd></div>
        <div><dt>微程序</dt><dd>完成一条机器指令的一串微指令</dd></div>
        <div><dt>微指令</dt><dd>控制存储器中的一行</dd></div>
        <div><dt>微命令</dt><dd>这一行发出的一个控制动作</dd></div>
        <div><dt>微周期</dt><dd>读取并执行一条微指令所需的一拍</dd></div>
      </dl>
    </section>
    <section class="block co-controller-register-note">
      <h3>最容易混淆</h3>
      <p><code>PC</code> 管机器指令地址，<code>CMAR</code> 管微指令地址。</p>
      <p><code>MDR</code> 放主存数据，<code>CMDR</code> 放控制存储器读出的微指令。</p>
    </section>`;
}

function renderCoPipelineControls() {
  const scenarioOrder = ["ideal", "forwarding", "loadUse", "branch", "structural"];
  els.controlArea.innerHTML = `
    <section class="block co-pipeline-controls">
      <p class="eyebrow small">五个独立小节 · 无需输入</p>
      <h3>选择当前课堂案例</h3>
      <div class="co-pipeline-scenario-tabs" role="tablist" aria-label="流水线固定案例">
        ${scenarioOrder.map((scenarioId, index) => {
          const scenario = CO_PIPELINE_SCENARIOS[scenarioId];
          return `<button type="button" class="${index === 0 ? "is-active" : ""}" role="tab" aria-selected="${index === 0}" data-pipeline-scenario="${scenarioId}"><span>0${index + 1}</span><strong>${escapeHtml(scenario.title)}</strong><small>${escapeHtml(scenario.short)}</small></button>`;
        }).join("")}
      </div>
      <p id="pipelineScenarioHint" class="co-pipeline-scenario-hint">${escapeHtml(CO_PIPELINE_SCENARIOS.ideal.model)}</p>
    </section>
    <section class="block co-pipeline-model-note">
      <h3>固定五段</h3>
      <ol>
        ${CO_PIPELINE_STAGES.map((stage) => `<li><code>${stage.id}</code><strong>${escapeHtml(stage.label)}</strong><span>${escapeHtml(stage.note)}</span></li>`).join("")}
      </ol>
    </section>
    <section class="block co-pipeline-reading-note">
      <h3>读表只看两件事</h3>
      <p><strong>竖着看：</strong>同一时钟有哪些指令并行工作。</p>
      <p><strong>横着看：</strong>一条指令怎样依次走过五段。</p>
    </section>`;
  document.querySelectorAll("[data-pipeline-scenario]").forEach((button) => {
    button.addEventListener("click", () => {
      const scenarioId = button.dataset.pipelineScenario;
      document.querySelectorAll("[data-pipeline-scenario]").forEach((item) => {
        const active = item.dataset.pipelineScenario === scenarioId;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      document.querySelector("#pipelineScenarioHint").textContent = CO_PIPELINE_SCENARIOS[scenarioId].model;
      useLabSteps(labs.coPipeline.run(scenarioId));
    });
  });
}

function coMemoryControlShell(title, description, fields, action = "开始逐步演示") {
  return `<form id="coMemoryForm" class="block co-memory-controls" novalidate>
    <h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p>${fields}
    <p id="coMemoryError" class="co-memory-inline-error" role="alert" hidden></p>
    <div class="button-row"><button class="primary-btn" type="submit">${escapeHtml(action)}</button></div>
  </form>`;
}

function coMemoryReadNumber(id) {
  const raw = document.querySelector(`#${id}`).value.trim();
  return raw ? Number(raw) : Number.NaN;
}

function coMemoryReadSequence(id) {
  return parseNumberList(document.querySelector(`#${id}`).value, CO_MEMORY.maxSequenceItems);
}

function coMemoryReadOperations(id) {
  return String(document.querySelector(`#${id}`).value || "").split(/[\s,，、;；]+/).filter(Boolean).map((operation) => operation.toUpperCase());
}

function coMemoryBindControls(moduleId, reader) {
  const form = document.querySelector("#coMemoryForm");
  const error = document.querySelector("#coMemoryError");
  form.addEventListener("input", () => {
    error.hidden = true;
    error.textContent = "";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const steps = labs.coMemory.run(moduleId, reader());
      error.hidden = true;
      error.textContent = "";
      useLabSteps(steps);
    } catch (reason) {
      // 校验失败只更新控件区，不触碰播放器中的既有快照。
      error.textContent = reason.message;
      error.hidden = false;
    }
  });
}

function renderCoMemoryControls(moduleId) {
  const config = CO_MEMORY_EXPERIMENTS.find((item) => item.id === moduleId);
  const defaults = config?.defaults || {};
  let fields = "";
  let reader = () => ({});
  if (moduleId === "co-memory-hierarchy") {
    fields = `<div class="co-memory-control-grid">
      <label><span>命中率 H（%）</span><input id="memoryHit" type="number" min="0" max="100" step="0.1" value="${defaults.hitPercent}"></label>
      <label><span>Cache 时间（ns）</span><input id="memoryCacheNs" type="number" min="0.1" step="0.1" value="${defaults.cacheNs}"></label>
      <label><span>主存存取时间 Ta（ns）</span><input id="memoryMainNs" type="number" min="0.1" step="0.1" value="${defaults.memoryNs}"></label>
      <label><span>主存存取周期 Tm（ns）</span><input id="memoryMainCycleNs" type="number" min="0.1" step="0.1" value="${defaults.memoryCycleNs}"></label>
      <label><span>传送块（B）</span><select id="memoryTransfer"><option>16</option><option>32</option><option selected>64</option><option>128</option></select></label>
      <label><span>查找方式</span><select id="memoryHierarchyMode"><option value="serial">串行查找</option><option value="parallel">并行查找</option></select></label>
    </div>`;
    reader = () => ({ hitPercent: coMemoryReadNumber("memoryHit"), cacheNs: coMemoryReadNumber("memoryCacheNs"), memoryNs: coMemoryReadNumber("memoryMainNs"), memoryCycleNs: coMemoryReadNumber("memoryMainCycleNs"), transferBytes: coMemoryReadNumber("memoryTransfer"), mode: document.querySelector("#memoryHierarchyMode").value });
  } else if (moduleId === "co-main-memory") {
    fields = `<div class="co-memory-control-grid">
      <label><span>主存容量</span><select id="memoryCapacity"><option>16</option><option>32</option><option>64</option><option>128</option><option selected>256</option><option>512</option><option>1024</option><option>2048</option><option>4096</option></select></label>
      <label><span>每字字节数</span><select id="memoryWordBytes"><option>1</option><option>2</option><option selected>4</option></select></label>
      <label><span>寻址方式</span><select id="memoryAddressing"><option value="word">按字寻址</option><option value="byte">按字节寻址</option></select></label>
      <label><span>操作</span><select id="memoryOperation"><option value="read">读主存</option><option value="write">写主存</option></select></label>
      <label><span>地址</span><input id="memoryAddress" type="number" min="0" step="1" value="${defaults.address}"></label>
      <label><span>写入数据</span><input id="memoryWriteValue" type="number" min="0" step="1" value="${defaults.writeValue}"></label>
    </div>`;
    reader = () => ({ capacityBytes: coMemoryReadNumber("memoryCapacity"), wordBytes: coMemoryReadNumber("memoryWordBytes"), addressing: document.querySelector("#memoryAddressing").value, operation: document.querySelector("#memoryOperation").value, address: coMemoryReadNumber("memoryAddress"), writeValue: coMemoryReadNumber("memoryWriteValue") });
  } else if (moduleId === "co-dram-refresh") {
    fields = `<div class="co-memory-control-grid">
      <label><span>DRAM 行数</span><select id="memoryRows"><option>64</option><option selected>128</option><option>256</option><option>512</option></select></label>
      <label><span>刷新窗口（ms）</span><input id="memoryWindow" type="number" min="0.1" step="0.1" value="${defaults.windowMs}"></label>
      <label><span>单行刷新（μs）</span><input id="memoryRowCycle" type="number" min="0.01" step="0.01" value="${defaults.rowCycleUs}"></label>
      <label><span>刷新方式</span><select id="memoryRefreshMode"><option value="async">异步刷新</option><option value="concentrated">集中刷新</option><option value="distributed">分散刷新</option></select></label>
    </div>`;
    reader = () => ({ rows: coMemoryReadNumber("memoryRows"), windowMs: coMemoryReadNumber("memoryWindow"), rowCycleUs: coMemoryReadNumber("memoryRowCycle"), mode: document.querySelector("#memoryRefreshMode").value });
  } else if (moduleId === "co-memory-expansion") {
    fields = `<div class="co-memory-control-grid">
      <label><span>单片字数</span><select id="memorySourceWords"><option value="4096">4K</option><option value="8192" selected>8K</option><option value="16384">16K</option></select></label>
      <label><span>单片位数</span><select id="memorySourceWidth"><option>4</option><option selected>8</option><option>16</option></select></label>
      <label><span>目标字数</span><select id="memoryTargetWords"><option value="8192">8K</option><option value="32768" selected>32K</option><option value="65536">64K</option></select></label>
      <label><span>目标位数</span><select id="memoryTargetWidth"><option>8</option><option selected>16</option><option>32</option><option>64</option></select></label>
    </div>`;
    reader = () => ({ sourceWords: coMemoryReadNumber("memorySourceWords"), sourceWidth: coMemoryReadNumber("memorySourceWidth"), targetWords: coMemoryReadNumber("memoryTargetWords"), targetWidth: coMemoryReadNumber("memoryTargetWidth") });
  } else if (moduleId === "co-memory-interleave") {
    fields = `<div class="co-memory-control-grid">
      <label><span>存储体数量</span><select id="memoryBanks"><option>2</option><option selected>4</option><option>8</option></select></label>
      <label><span>存取周期（ns）</span><input id="memoryBankCycle" type="number" min="1" step="1" value="${defaults.cycleNs}"></label>
      <label><span>启动间隔（ns）</span><input id="memoryBusCycle" type="number" min="1" step="1" value="${defaults.busNs}"></label>
      <label><span>编址方式</span><select id="memoryInterleaveMode"><option value="low">低位交叉</option><option value="high">高位交叉</option></select></label>
    </div><label class="sort-input-label" for="memorySequence"><span>地址序列</span><input id="memorySequence" class="wide-input" value="${defaults.sequence.join(",")}"></label>`;
    reader = () => ({ bankCount: coMemoryReadNumber("memoryBanks"), cycleNs: coMemoryReadNumber("memoryBankCycle"), busNs: coMemoryReadNumber("memoryBusCycle"), mode: document.querySelector("#memoryInterleaveMode").value, sequence: coMemoryReadSequence("memorySequence") });
  } else if (moduleId === "co-external-storage") {
    fields = `<label><span>介质模式</span><select id="memoryStorageMode"><option value="disk">机械磁盘</option><option value="ssd">SSD / FTL</option></select></label>
      <div class="co-memory-control-grid" data-memory-storage-panel="disk">
        <label><span>柱面数</span><input id="memoryTracks" type="number" value="${defaults.tracks}"></label><label><span>盘面数</span><input id="memorySurfaces" type="number" value="${defaults.surfaces}"></label>
        <label><span>每道扇区</span><input id="memorySectors" type="number" value="${defaults.sectorsPerTrack}"></label><label><span>扇区字节</span><select id="memorySectorBytes"><option>256</option><option selected>512</option><option>1024</option></select></label>
        <label><span>连续传输扇区</span><input id="memoryRequestedSectors" type="number" value="${defaults.requestedSectors}"></label><label><span>平均寻道（ms）</span><input id="memorySeek" type="number" step="0.1" value="${defaults.seekMs}"></label>
        <label><span>转速 RPM</span><input id="memoryRpm" type="number" value="${defaults.rpm}"></label><label><span>传输率 MB/s</span><input id="memoryTransferRate" type="number" value="${defaults.transferMBps}"></label>
      </div>
      <div data-memory-storage-panel="ssd" hidden><label class="sort-input-label" for="memorySsdWrites"><span>逻辑页写入序列（L0～L5）</span><input id="memorySsdWrites" class="wide-input" value="${defaults.writes.join(",")}"></label><small class="sort-input-hint">固定 3 个物理块、每块 4 页，其中一块用于垃圾回收。</small></div>`;
    reader = () => ({ mode: document.querySelector("#memoryStorageMode").value, tracks: coMemoryReadNumber("memoryTracks"), surfaces: coMemoryReadNumber("memorySurfaces"), sectorsPerTrack: coMemoryReadNumber("memorySectors"), sectorBytes: coMemoryReadNumber("memorySectorBytes"), requestedSectors: coMemoryReadNumber("memoryRequestedSectors"), seekMs: coMemoryReadNumber("memorySeek"), rpm: coMemoryReadNumber("memoryRpm"), transferMBps: coMemoryReadNumber("memoryTransferRate"), writes: coMemoryReadSequence("memorySsdWrites") });
  } else if (moduleId === "co-cache-locality") {
    fields = `<label class="sort-input-label"><span>地址序列</span><input id="memorySequence" class="wide-input" value="${defaults.sequence.join(",")}"></label><div class="co-memory-control-grid">
      <label><span>块长（B）</span><select id="memoryBlockBytes"><option>1</option><option>2</option><option selected>4</option><option>8</option></select></label><label><span>Cache 行数</span><select id="memoryLines"><option selected>2</option><option>4</option><option>8</option></select></label>
      <label><span>Cache 时间（ns）</span><input id="memoryCacheNs" type="number" value="${defaults.cacheNs}"></label><label><span>主存时间（ns）</span><input id="memoryMainNs" type="number" value="${defaults.memoryNs}"></label>
    </div>`;
    reader = () => ({ sequence: coMemoryReadSequence("memorySequence"), blockBytes: coMemoryReadNumber("memoryBlockBytes"), lineCount: coMemoryReadNumber("memoryLines"), cacheNs: coMemoryReadNumber("memoryCacheNs"), memoryNs: coMemoryReadNumber("memoryMainNs") });
  } else if (moduleId === "co-cache-mapping") {
    fields = `<div class="co-memory-control-grid">
      <label><span>地址位数</span><input id="memoryAddressBits" type="number" min="8" max="32" value="${defaults.addressBits}"></label><label><span>地址（十进制或 0x）</span><input id="memoryMapAddress" value="0x3A5C"></label>
      <label><span>Cache 容量（B）</span><select id="memoryCacheBytes"><option>64</option><option selected>256</option><option>1024</option></select></label><label><span>块长（B）</span><select id="memoryBlockBytes"><option>4</option><option selected>16</option><option>64</option></select></label>
      <label><span>相联度</span><select id="memoryWays"><option value="1">直接映射</option><option value="2" selected>2 路</option><option value="4">4 路</option><option value="full">全相联</option></select></label>
    </div>`;
    reader = () => ({ addressBits: coMemoryReadNumber("memoryAddressBits"), address: coMemoryReadNumber("memoryMapAddress"), cacheBytes: coMemoryReadNumber("memoryCacheBytes"), blockBytes: coMemoryReadNumber("memoryBlockBytes"), ways: document.querySelector("#memoryWays").value });
  } else if (moduleId === "co-cache-replacement") {
    fields = `<label class="sort-input-label"><span>块访问序列</span><input id="memorySequence" class="wide-input" value="${defaults.sequence.join(",")}"></label><div class="co-memory-control-grid">
      <label><span>Cache 帧数</span><input id="memoryFrames" type="number" min="2" max="6" value="${defaults.frameCount}"></label><label><span>替换算法</span><select id="memoryPolicy"><option value="fifo">FIFO</option><option value="lru" selected>LRU</option><option value="lfu">LFU</option><option value="rand">RAND（种子 408）</option></select></label>
    </div>`;
    reader = () => ({ sequence: coMemoryReadSequence("memorySequence"), frameCount: coMemoryReadNumber("memoryFrames"), policy: document.querySelector("#memoryPolicy").value });
  } else if (moduleId === "co-cache-write") {
    fields = `<label class="sort-input-label"><span>读写序列</span><input id="memoryOperations" class="wide-input" value="${defaults.operations.join(",")}"></label><small class="sort-input-hint">R 表示读，W 表示写，例如 R0,W0,W2。</small><div class="co-memory-control-grid">
      <label><span>Cache 行数</span><select id="memoryLines"><option selected>2</option><option>4</option><option>8</option></select></label><label><span>写命中策略</span><select id="memoryWritePolicy"><option value="back">写回</option><option value="through">写直达</option></select></label>
      <label><span>写未命中策略</span><select id="memoryAllocate"><option value="allocate">写分配</option><option value="no-allocate">非写分配</option></select></label>
    </div>`;
    reader = () => ({ operations: coMemoryReadOperations("memoryOperations"), lineCount: coMemoryReadNumber("memoryLines"), writePolicy: document.querySelector("#memoryWritePolicy").value, allocatePolicy: document.querySelector("#memoryAllocate").value });
  } else if (moduleId === "co-virtual-memory") {
    fields = `<div class="co-memory-control-grid">
      <label><span>虚拟地址（十进制或 0x）</span><input id="memoryVirtualAddress" value="0x1234"></label>
      <label><span>课堂路径</span><select id="memoryVmScenario"><option value="tlb-hit">TLB 命中 + Cache 命中</option><option value="cache-miss">TLB 命中 + Cache 未命中</option><option value="page-hit">TLB 未命中 + 页表命中</option><option value="page-fault">缺页调入</option></select></label>
    </div><small class="sort-input-hint">固定 16 位虚拟地址、256B 页面、16B Cache 块。</small>`;
    reader = () => ({ address: coMemoryReadNumber("memoryVirtualAddress"), scenario: document.querySelector("#memoryVmScenario").value });
  }
  els.controlArea.innerHTML = coMemoryControlShell(config.title, config.short, fields);
  els.controlArea.scrollTop = 0;
  coMemoryBindControls(moduleId, reader);
  if (moduleId === "co-external-storage") {
    const mode = document.querySelector("#memoryStorageMode");
    const syncPanels = () => document.querySelectorAll("[data-memory-storage-panel]").forEach((panel) => { panel.hidden = panel.dataset.memoryStoragePanel !== mode.value; });
    mode.addEventListener("change", syncPanels);
    syncPanels();
  }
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
  if (!els.moduleTabs) return;
  els.moduleTabs.hidden = true;
  els.moduleTabs.innerHTML = "";
}

function renderCases(module) {
  if (els.quickBlock) {
    els.quickBlock.hidden = module.cases.length === 0;
    els.quickBlock.open = false;
  }
  els.caseList.innerHTML = module.cases.map((item, index) => `<button class="case-card" data-case="${index}"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.desc)}</span></button>`).join("");
  els.caseList.querySelectorAll(".case-card").forEach((button) => {
    button.addEventListener("click", () => {
      useLabSteps(module.cases[Number(button.dataset.case)].run());
      if (els.quickBlock) els.quickBlock.open = false;
    });
  });
}

function selectModule(moduleId) {
  stopPlayback();
  els.visualStage.removeAttribute("role");
  els.visualStage.removeAttribute("aria-labelledby");
  app.moduleId = moduleId;
  const module = getActiveModule();
  els.visualStage.setAttribute("aria-label", module.id === "co-function-call"
    ? "函数调用实验：左侧执行代码，中间调用栈，右侧本步变化"
    : "实验可视化区域，可用方向键或横向滚动查看");
  document.body.classList.toggle("co-build-mode", module.id === "co-build-pipeline");
  document.body.classList.toggle("co-hardware-mode", module.id === "co-hardware-flow");
  document.body.classList.toggle("co-performance-mode", module.id === "co-performance");
  document.body.classList.toggle("co-radix-mode", module.id === "co-radix");
  document.body.classList.toggle("co-float-mode", module.id === "co-float" || module.id === "co-float-add");
  document.body.classList.toggle("co-float-add-mode", module.id === "co-float-add");
  document.body.classList.toggle("co-basic-arithmetic-mode", module.id === "co-complement");
  document.body.classList.toggle("co-arithmetic-mode", module.id === "co-adder" || module.id === "co-multiplier");
  document.body.classList.toggle("co-ssd-mode", module.id === "co-ssd");
  document.body.classList.toggle("co-cache-mapping-mode", module.id === "co-cache-mapping");
  document.body.classList.toggle("co-cpu-cycle-mode", module.id === "co-cpu-cycle");
  document.body.classList.toggle("co-controller-mode", module.id === "co-controller");
  document.body.classList.toggle("co-pipeline-mode", module.id === "co-pipeline");
  document.body.classList.toggle("co-instruction-mode", CO_INSTRUCTION_MODULE_IDS.includes(module.id));
  document.body.classList.toggle("co-encoding-mode", module.id === "co-instruction-encoding");
  document.body.classList.toggle("co-x86-mode", module.id === "co-assembly-reading");
  document.body.classList.toggle("co-data-addressing-mode", module.id === "co-data-addressing");
  document.body.classList.toggle("co-function-call-mode", module.id === "co-function-call");
  document.body.classList.toggle("sort-external-mode", module.id === "sort-external");
  document.body.classList.toggle("co-memory-mode", false);
  const compactWorkbench = module.id !== "co-cpu-cycle" && (module.id.startsWith("sort-") || module.compactWorkbench);
  document.body.classList.toggle("sort-mode", compactWorkbench);
  els.playBtn.hidden = Boolean(module.manualOnly);
  els.speed.closest(".speed-label").hidden = Boolean(module.manualOnly);
  els.resetBtn.textContent = module.id === "co-build-pipeline" ? "返回第一步" : compactWorkbench ? "恢复默认" : "重置";
  renderShellMeta(module);
  renderTabs();
  els.moduleCategory.textContent = module.category;
  els.moduleTitle.textContent = module.title;
  els.moduleIntro.textContent = module.intro;
  els.moduleNotes.innerHTML = module.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
  module.controls();
  renderCases(module);
  const initialSteps = typeof module.initialSteps === "function"
    ? module.initialSteps()
    : module.id === "co-hardware-flow"
      ? module.lab.run("load-detail")
      : [module.lab.intro()];
  setSteps(initialSteps, { play: false });
}

function renderSpeed() {
  els.speedValue.textContent = CONFIG.speedLabels[els.speed.value] || CONFIG.speedLabels[3];
}

els.prevBtn.addEventListener("click", prevStep);
els.nextBtn.addEventListener("click", () => {
  stopPlayback();
  nextStep();
});
els.playBtn.addEventListener("click", () => app.timer ? stopPlayback() : startPlayback());
els.resetBtn.addEventListener("click", () => {
  selectModule(app.moduleId);
  focusBuildStageOnMobile();
});
els.speed.addEventListener("input", () => {
  renderSpeed();
  if (app.timer) startPlayback();
});

window.addEventListener("resize", () => {
  if (app.moduleId === "co-function-call") coFunctionLayoutMotion(els.visualStage, labs.coFunctionCall.frames[app.stepIndex]);
});

document.addEventListener("keydown", (event) => {
  if (["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(document.activeElement?.tagName) || document.activeElement === els.visualStage) return;
  if (event.key === "ArrowLeft") prevStep();
  if (event.key === "ArrowRight") {
    stopPlayback();
    nextStep();
  }
  if (event.key === " ") {
    event.preventDefault();
    app.timer ? stopPlayback() : startPlayback();
  }
});

// 允许章节树入口通过 ?module= 直达指定实验。
const MODULE_ALIASES = { sorting: "sort-quick" };

const requestedModuleId = new URLSearchParams(window.location.search).get("module");
const resolvedModuleId = MODULE_ALIASES[requestedModuleId] || requestedModuleId;
const hasModule = resolvedModuleId && MODULES.some((module) => module.id === resolvedModuleId);

if (hasModule) {
  app.moduleId = resolvedModuleId;
}

renderSpeed();
selectModule(app.moduleId);
