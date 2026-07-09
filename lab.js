const CONFIG = {
  speedDelay: { 1: 1400, 2: 1050, 3: 760, 4: 500, 5: 320 },
  toastMs: 2400,
  maxInputItems: 36,
  coFractionDigits: 12,
  sortExternalExample: [37, 12, 89, 5, 64, 28, 73, 41, 9, 56, 18, 92],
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

function externalVisual(segments, buffers = [], output = [], activeSegment = -1, stage = "") {
  const segmentHtml = segments.map((segment, index) => {
    const values = Array.isArray(segment) ? segment : segment.values;
    const label = Array.isArray(segment) ? `归并段 R${index + 1}` : segment.label;
    const records = values.map((value) => `<span>${escapeHtml(value)}</span>`).join("");
    return `<div class="run-segment ${index === activeSegment ? "active" : ""}"><strong>${escapeHtml(label)}</strong><div>${records}</div></div>`;
  }).join("");
  const bufferHtml = buffers.length ? buffers.map((buffer) => `<div class="merge-buffer ${buffer.done ? "done" : buffer.active ? "active" : ""}"><strong>${escapeHtml(buffer.label)}</strong><span>${buffer.done ? "空" : escapeHtml(buffer.value)}</span></div>`).join("") : `<div class="merge-buffer empty"><strong>输入缓冲区</strong><span>等待装入段头</span></div>`;
  const outputHtml = output.length ? output.map((value) => `<span>${escapeHtml(value)}</span>`).join("") : `<em>等待输出</em>`;
  return `<div class="external-visual"><div class="external-stage">${escapeHtml(stage || "外部排序模拟")}</div><section><h4>磁盘上的有序归并段</h4><div class="run-grid">${segmentHtml}</div></section><section><h4>内存输入缓冲区</h4><div class="merge-buffer-row">${bufferHtml}</div></section><section><h4>输出缓冲区 / 新归并段</h4><div class="external-output">${outputHtml}</div></section></div>`;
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

const CO_FLOAT32 = new Float32Array(1);
const CO_UINT32 = new Uint32Array(CO_FLOAT32.buffer);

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
  const signText = sign ? "负数" : "正数";
  let kind = "normal";
  let formula = `(-1)^${sign} × 1.尾数 × 2^${exponent - 127}`;
  let mantissaInt = (1 << 23) + fraction;
  if (exponent === 0 && fraction === 0) {
    kind = "zero";
    formula = `${sign ? "-" : "+"}0`;
    mantissaInt = 0;
  } else if (exponent === 0) {
    kind = "subnormal";
    formula = `(-1)^${sign} × 0.尾数 × 2^-126`;
    mantissaInt = fraction;
  } else if (exponent === 255 && fraction === 0) {
    kind = "infinity";
    formula = `${sign ? "负" : "正"}无穷大`;
    mantissaInt = 0;
  } else if (exponent === 255) {
    kind = "nan";
    formula = "不是一个有效数值";
    mantissaInt = 0;
  }
  return {
    bits: value,
    bitsText,
    sign,
    signText,
    exponent,
    exponentBits,
    unbiased: exponent - 127,
    fraction,
    fractionBits,
    kind,
    formula,
    mantissaInt,
    value: coFloatFromBits(value),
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

function coOperationLabel(op) {
  return {
    ADD: "加法",
    SUB: "减法",
    AND: "按位与",
    OR: "按位或",
    XOR: "按位异或",
  }[op] || op;
}

function coFloatVisual(info, metrics = []) {
  const signBits = info.bitsText.slice(0, 1);
  const exponentBits = info.bitsText.slice(1, 9);
  const fractionBits = info.bitsText.slice(9);
  return `<div class="co-visual co-float-visual"><div class="co-visual-title"><strong>${coHex32(info.bits)}</strong><span>${escapeHtml(coFloatKindLabel(info.kind))}</span></div>${coMetrics(metrics)}<div class="co-float-word"><section class="sign"><strong>符号位</strong>${coBitCells(signBits)}<em>${escapeHtml(info.signText)}</em></section><section class="exponent"><strong>阶码字段</strong>${coBitCells(exponentBits)}<em>存储阶码=${info.exponent}，真实阶码=${info.unbiased}</em></section><section class="fraction"><strong>尾数字段</strong>${coBitCells(fractionBits)}<em>${escapeHtml(info.fractionBits.slice(0, 10))}...</em></section></div><p class="co-note">${escapeHtml(info.formula)}</p></div>`;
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
  constructor() { super("等待输入机器数"); }
  intro() {
    return demoStep("进制", "二进制转换与机器数编码", "输入十进制数，重点观察二进制；整数部分除基取余，小数部分乘基取整。", "考研进制重点：二进制为主，八进制、十六进制由二进制分组得到。", emptyVisual("二进制转换实验", "输入整数或小数后开始。"));
  }
  run(value, width) {
    const isIntegerInput = Number.isInteger(value);
    const baseValue = (base) => coFormatRadixValue(value, base);
    this.lastSummary = `${value} → 二进制 ${baseValue(2)}`;
    const steps = [
      demoStep("进制", "十进制转二进制", `先做数学意义上的进制转换：${value} 的二进制写法是 ${baseValue(2)}。${isIntegerInput ? "整数部分用除以 2 取余。" : "小数点后的部分用乘以 2 取整。"}`, isIntegerInput ? "整数转二进制：反复除以 2 取余，再倒序排列。" : "小数转二进制：反复乘以 2，依次取整数部分。", conceptVisual([
        { title: "十进制", text: String(value), meta: "输入值", kind: "active" },
        { title: "二进制", text: baseValue(2), meta: "基数为 2", kind: "good" },
        { title: "八进制", text: baseValue(8), meta: "每 3 位二进制合并", kind: "path" },
        { title: "十六进制", text: baseValue(16), meta: "每 4 位二进制合并", kind: "thread" },
      ])),
      demoStep("分组", "从二进制快速得到八、十六进制", "考研换算时不要重新除法。把二进制从低位向高位分组：3 位一组得八进制，4 位一组得十六进制。", "八进制看 3 位，十六进制看 4 位。", conceptVisual([
        { title: "二进制主线", text: baseValue(2), meta: "先得到它", kind: "active" },
        { title: "八进制", text: baseValue(8), meta: "3 位一组", kind: "path" },
        { title: "十六进制", text: baseValue(16), meta: "4 位一组", kind: "thread" },
      ])),
    ];
    if (!isIntegerInput) {
      steps.push(demoStep("小数", "小数点后的乘基取整", "小数部分不能用除基取余，要反复乘以目标进制的基数；每次乘完取整数部分作为下一位。", coFractionTrace(value, 2), conceptVisual([
        { title: "二进制小数", text: baseValue(2), meta: "乘 2 取整", kind: "good" },
        { title: "可能无限", text: "末尾省略号表示截断", meta: `${CONFIG.coFractionDigits} 位上限`, kind: "bad" },
        { title: "整数存储", text: "几位存整数暂不展开", meta: "浮点实验继续讲", kind: "path" },
      ])));
      return steps;
    }
    const unsignedBits = coBitsOfUnsigned(coToUnsigned(value, width), width);
    const signMagnitude = coSignMagnitudeBits(value, width);
    const ones = coOnesComplementBits(value, width);
    const twos = coBitsOfUnsigned(coToUnsigned(value, width), width);
    const biased = coBiasedBits(value, width);
    const signedRange = coSignedRange(width);
    const unsignedRange = coUnsignedRange(width);
    steps.push(
      demoStep("存储", `用 ${width} 个二进制位存整数`, `进制转换解决“数怎么写”，机器数编码解决“机器里怎么存”。这里假设机器只用 ${width} 个二进制位保存这个整数。`, `无符号：0 到 2^${width}-1；补码：-2^${width - 1} 到 2^${width - 1}-1。`, conceptVisual([
        { title: "无符号", text: `${unsignedRange.min} ~ ${unsignedRange.max}`, meta: `${width} 位`, kind: value >= 0 && value <= unsignedRange.max ? "good" : "bad" },
        { title: "补码", text: `${signedRange.min} ~ ${signedRange.max}`, meta: `${width} 位`, kind: value >= signedRange.min && value <= signedRange.max ? "good" : "bad" },
        { title: "存储位数", text: `${width} 位`, meta: "只影响整数机器数", kind: "path" },
      ])),
      demoStep("编码", "原码与反码", "原码把最高位作为符号位；负数反码是在原码数值位上逐位取反。它们都有 +0 和 -0 的历史问题。", "原码/反码负数范围：-(2^(n-1)-1)..+(2^(n-1)-1)。", coWordVisual("原码与反码", [
        coBitRow("无符号编码", unsignedBits, `低 ${width} 位直接解释`),
        coBitRow("原码", signMagnitude, "最高位表示符号"),
        coBitRow("反码", ones, "负数数值位取反"),
      ], [{ label: "输入值", value }, { label: "位宽", value: `${width} 位` }], "超界行表示该编码无法表达这个数。")),
      demoStep("编码", "补码与移码", "补码等价于对 2^n 取模后的低 n 位，便于用同一个加法器做加法和减法。移码常用于阶码，让比较更方便。", "补码：对 2^n 取模；移码：真值加上 2^(n-1)。", coWordVisual("补码与移码", [
        coBitRow("补码", twos, `按补码解释为 ${coSignedFromUnsigned(coToUnsigned(value, width), width)}`),
        coBitRow("移码", biased, "整体平移后的编码"),
      ], [{ label: "输入值", value }, { label: "补码解释", value: coSignedFromUnsigned(coToUnsigned(value, width), width) }], "同一位串进入算术逻辑单元后不会携带“十进制正负”的标签，解释规则来自上下文。")),
    );
    return steps;
  }
}

class CoComplementLab extends CoBaseLab {
  constructor() { super("等待补码运算"); }
  intro() {
    return demoStep("补码", "补码加减与溢出判定", "输入两个操作数和位宽，选择加法或减法，逐列观察进位链、结果译码和四个标志位。", "溢出标志看有符号越界，进位标志看无符号进位或借位。", emptyVisual("补码运算实验", "输入两个整数后开始。"));
  }
  run(a, b, width, op) {
    const range = coSignedRange(width);
    if (a < range.min || a > range.max || b < range.min || b > range.max) throw new Error(`两个操作数需要在 ${range.min} 到 ${range.max} 之间。 `);
    const ua = coToUnsigned(a, width);
    const operandValue = op === "sub" ? -b : b;
    const ub = coToUnsigned(operandValue, width);
    const trace = coTraceAdd(ua, ub, width, 0);
    const resultUnsigned = Number(BigInt(`0b${trace.resultBits}`));
    const resultSigned = coSignedFromUnsigned(BigInt(resultUnsigned), width);
    const signA = coBitsOfUnsigned(ua, width)[0];
    const signB = coBitsOfUnsigned(ub, width)[0];
    const signR = trace.resultBits[0];
    const flags = { CF: trace.carryOut, OF: signA === signB && signA !== signR ? 1 : 0, ZF: resultUnsigned === 0 ? 1 : 0, SF: Number(signR) };
    const aBits = coBitsOfUnsigned(ua, width);
    const bBits = coBitsOfUnsigned(ub, width);
    const metrics = coFlagMetrics(resultSigned, resultUnsigned, width, flags);
    this.lastSummary = `${a} ${op === "sub" ? "-" : "+"} ${b} = ${resultSigned}`;
    const steps = [
      demoStep("编码", "把操作数写成补码", `操作数甲=${a}，操作数乙=${b}，先按 ${width} 位补码编码。${op === "sub" ? "减法会改写为甲加上乙的相反数。" : "加法直接进入加法器。"}`, "补码加减统一为加法器求和。", coWordVisual("操作数编码", [coBitRow("甲", aBits, `${a}`), coBitRow(op === "sub" ? "乙的相反数" : "乙", bBits, `${operandValue}`)], [{ label: "操作", value: op === "sub" ? "减法" : "加法" }, { label: "位宽", value: `${width} 位` }]))
    ];
    for (let bit = 0; bit < width; bit += 1) {
      steps.push(demoStep("进位", `处理第 ${bit} 位`, "从最低位向最高位传播进位：甲的当前位、乙的当前位与输入进位相加，生成结果位和输出进位。", "该位结果 = 甲位 + 乙位 + 输入进位。", coAdderVisual("逐位进位链", aBits, bBits, trace, metrics, bit)));
    }
    steps.push(demoStep("标志", "结果译码与标志位", `结果位串按补码解释为 ${resultSigned}。进位标志=${flags.CF} 表示最高位进位，溢出标志=${flags.OF} 表示有符号溢出。`, "同号相加得异号，则溢出标志为 1；结果全 0，则零标志为 1；最高位为 1，则符号标志为 1。", coAdderVisual("结果与标志位", aBits, bBits, trace, metrics)));
    return steps;
  }
}

class CoAluLab extends CoBaseLab {
  constructor() { super("等待算术逻辑单元控制"); }
  intro() {
    return demoStep("控制", "加法器与算术逻辑单元控制", "输入两个操作数、位宽和操作，观察控制字如何选择逻辑单元、是否让乙取反、是否给最低位进位。", "减法 = 甲 + 乙逐位取反 + 1。", emptyVisual("算术逻辑单元控制实验", "选择操作后开始。"));
  }
  run(a, b, width, op) {
    const ua = coToUnsigned(a, width);
    const ub = coToUnsigned(b, width);
    let operand = ub;
    let carryIn = 0;
    let resultUnsigned;
    let control = "逻辑路径";
    if (op === "ADD" || op === "SUB") {
      control = "加法器路径";
      if (op === "SUB") {
        operand = (~ub) & coMask(width);
        carryIn = 1;
      }
      const trace = coTraceAdd(ua, operand, width, carryIn);
      resultUnsigned = Number(BigInt(`0b${trace.resultBits}`));
    } else if (op === "AND") resultUnsigned = Number(ua & ub);
    else if (op === "OR") resultUnsigned = Number(ua | ub);
    else if (op === "XOR") resultUnsigned = Number(ua ^ ub);
    else throw new Error("未知算术逻辑单元操作。 ");
    const bits = coBitsOfUnsigned(BigInt(resultUnsigned), width);
    const resultSigned = coSignedFromUnsigned(BigInt(resultUnsigned), width);
    const trace = coTraceAdd(ua, operand, width, carryIn);
    const signA = coBitsOfUnsigned(ua, width)[0];
    const signB = coBitsOfUnsigned(operand, width)[0];
    const signR = bits[0];
    const flags = { CF: control === "加法器路径" ? trace.carryOut : 0, OF: control === "加法器路径" && signA === signB && signA !== signR ? 1 : 0, ZF: resultUnsigned === 0 ? 1 : 0, SF: Number(signR) };
    const metrics = coFlagMetrics(resultSigned, resultUnsigned, width, flags);
    const opLabel = coOperationLabel(op);
    this.lastSummary = `${opLabel} -> ${bits}`;
    return [
      demoStep("控制", `选择操作：${opLabel}`, "控制字决定走逻辑单元还是加法器。减法不需要单独减法器，而是让乙逐位取反并把最低位输入进位置 1。", "控制字 + 乙取反 + 最低位输入进位，共同决定硬件路径。", conceptVisual([
        { title: "控制字", text: opLabel, meta: control, kind: "active" },
        { title: "乙取反", text: op === "SUB" ? "是" : "否", meta: "乙输入端", kind: op === "SUB" ? "path" : "good" },
        { title: "最低位输入进位", text: String(carryIn), meta: "最低位", kind: carryIn ? "path" : "good" },
      ])),
      demoStep("输入", "寄存器进入算术逻辑单元", `甲和乙先以 ${width} 位进入运算部件，逻辑运算直接逐位计算，算术运算进入加法器。`, "位级硬件不关心十进制格式，只处理二进制位。", coWordVisual("运算输入", [coBitRow("甲", coBitsOfUnsigned(ua, width), `${a}`), coBitRow("乙", coBitsOfUnsigned(ub, width), `${b}`), coBitRow("乙实际输入", coBitsOfUnsigned(operand, width), op === "SUB" ? "乙逐位取反" : "乙原值")], [{ label: "操作", value: opLabel }, { label: "位宽", value: `${width} 位` }])) ,
      demoStep("执行", `${opLabel}产生结果`, control === "加法器路径" ? "加法器逐列传播进位，得到结果位和标志位。" : "逻辑单元逐位计算，不产生有符号溢出。", control === "加法器路径" ? "加法器结果与标志位。" : "每一位按逻辑函数独立计算。", control === "加法器路径" ? coAdderVisual("加法器路径", coBitsOfUnsigned(ua, width), coBitsOfUnsigned(operand, width), trace, metrics) : coWordVisual("逻辑路径", [coBitRow("甲", coBitsOfUnsigned(ua, width)), coBitRow("乙", coBitsOfUnsigned(ub, width)), coBitRow("结果", bits)], metrics)),
    ];
  }
}

class CoFloatLab extends CoBaseLab {
  constructor() { super("等待单精度编码"); }
  intro() {
    return demoStep("浮点", "单精度浮点编码器", "输入十进制数编码为 32 位单精度浮点，或输入 32 位十六进制反解符号位、阶码和尾数。", "数值 = 符号 × 有效尾数 × 2^真实阶码。", emptyVisual("单精度浮点实验", "输入十进制或十六进制位串后开始。"));
  }
  runEncode(value) {
    const bits = coFloatBitsFromNumber(value);
    const info = coDecodeFloat32(bits);
    this.lastSummary = `${value} -> ${coHex32(bits)}`;
    return [
      demoStep("舍入", "十进制进入单精度格式", `本实验按 32 位单精度重新存储一次，展示最终位模式。实际存储值为 ${info.value}。`, "单精度只有 23 位显式尾数字段，很多十进制小数会被舍入。", coFloatVisual(info, [{ label: "输入值", value }, { label: "存储值", value: info.value }])),
      demoStep("拆分", "拆成符号位、阶码和尾数", `最高 1 位是符号，接着 8 位阶码，最后 23 位尾数字段。当前分类是 ${coFloatKindLabel(info.kind)}。`, "偏置值 = 127；规格化数的有效尾数 = 1 + 尾数小数部分。", coFloatVisual(info, [{ label: "符号位", value: info.sign }, { label: "存储阶码", value: info.exponent }, { label: "真实阶码", value: info.unbiased }])),
    ];
  }
  runDecode(hex) {
    const clean = String(hex).trim().replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]{8}$/.test(clean)) throw new Error("请输入 8 位十六进制，例如 40490FDB。 ");
    const bits = Number.parseInt(clean, 16) >>> 0;
    const info = coDecodeFloat32(bits);
    this.lastSummary = `${coHex32(bits)} -> ${info.value}`;
    return [
      demoStep("解码", "读取 32 位位串", `把 ${coHex32(bits)} 展开为 1/8/23 三段字段，再根据阶码判断分类。`, "先分类，再套公式。", coFloatVisual(info, [{ label: "十六进制", value: coHex32(bits) }, { label: "分类", value: coFloatKindLabel(info.kind) }])),
      demoStep("数值", "按浮点标准公式解释", `当前位串解释为 ${info.value}。如果阶码全 0 或全 1，就不是普通规格化数。`, info.formula, coFloatVisual(info, [{ label: "数值", value: info.value }, { label: "分类", value: coFloatKindLabel(info.kind) }])),
    ];
  }
}

class CoFloatAddLab extends CoBaseLab {
  constructor() { super("等待浮点加减"); }
  intro() {
    return demoStep("浮点", "浮点加减过程", "输入两个有限规格化单精度数，观察对阶、尾数加减、规格化和最终舍入结果。", "第一版只演示规格化数主路径。", emptyVisual("浮点加减实验", "输入两个有限规格化数后开始。"));
  }
  run(a, b, op) {
    const av = Math.fround(a);
    const bv = Math.fround(op === "sub" ? -b : b);
    const aInfo = coDecodeFloat32(coFloatBitsFromNumber(av));
    const bInfo = coDecodeFloat32(coFloatBitsFromNumber(bv));
    if (aInfo.kind !== "normal" || bInfo.kind !== "normal") return this.unsupported("暂不演示非规格化输入", `当前甲=${coFloatKindLabel(aInfo.kind)}，乙=${coFloatKindLabel(bInfo.kind)}。第一版只处理有限规格化单精度数。`);
    const left = aInfo.unbiased > bInfo.unbiased || (aInfo.unbiased === bInfo.unbiased && aInfo.mantissaInt >= bInfo.mantissaInt) ? aInfo : bInfo;
    const right = left === aInfo ? bInfo : aInfo;
    const diff = left.unbiased - right.unbiased;
    const shifted = diff >= 31 ? 0 : right.mantissaInt >> diff;
    const sameSign = aInfo.sign === bInfo.sign;
    let rawMantissa = sameSign ? left.mantissaInt + shifted : left.mantissaInt - shifted;
    let rawExponent = left.unbiased;
    let rawSign = sameSign ? left.sign : left.sign;
    if (rawMantissa === 0) {
      const zeroInfo = coDecodeFloat32(coFloatBitsFromNumber(0));
      this.lastSummary = `${a} ${op === "sub" ? "-" : "+"} ${b} = 0`;
      return [demoStep("结果", "尾数抵消为 0", "两个数对阶后有效尾数完全抵消，结果为 +0。", "尾数 = 0。", coFloatVisual(zeroInfo, [{ label: "结果", value: 0 }]))];
    }
    while (rawMantissa >= (1 << 24)) {
      rawMantissa >>= 1;
      rawExponent += 1;
    }
    while (rawMantissa < (1 << 23)) {
      rawMantissa <<= 1;
      rawExponent -= 1;
    }
    const final = Math.fround(op === "sub" ? a - b : a + b);
    const finalInfo = coDecodeFloat32(coFloatBitsFromNumber(final));
    if (finalInfo.kind !== "normal" && finalInfo.kind !== "zero") return this.unsupported("结果进入边界分类", `结果分类为 ${coFloatKindLabel(finalInfo.kind)}，第一版不展开该边界路径。`);
    this.lastSummary = `${a} ${op === "sub" ? "-" : "+"} ${b} = ${final}`;
    return [
      demoStep("拆分", "拆分两个单精度操作数", `甲存储为 ${coHex32(aInfo.bits)}，乙${op === "sub" ? " 取相反数后" : ""} 存储为 ${coHex32(bInfo.bits)}。`, "浮点加减先比较阶码。", conceptVisual([
        { title: "甲", text: `${av}`, meta: `阶码=${aInfo.unbiased}，尾数=十六进制 ${aInfo.mantissaInt.toString(16)}`, kind: "active" },
        { title: op === "sub" ? "乙的相反数" : "乙", text: `${bv}`, meta: `阶码=${bInfo.unbiased}，尾数=十六进制 ${bInfo.mantissaInt.toString(16)}`, kind: "path" },
      ])),
      demoStep("对阶", "小阶向大阶对齐", `阶码差为 ${diff}，小阶尾数右移 ${diff} 位，才能和大阶尾数相加减。`, "对阶会丢失低位信息，舍入误差由此出现。", conceptVisual([
        { title: "大阶", text: `阶码=${left.unbiased}`, meta: `尾数=十六进制 ${left.mantissaInt.toString(16)}`, kind: "good" },
        { title: "小阶右移", text: `右移 ${diff} 位`, meta: `尾数=十六进制 ${shifted.toString(16)}`, kind: "path" },
      ])),
      demoStep("尾数", sameSign ? "尾数相加" : "尾数相减", sameSign ? "两个操作数符号相同，对齐后的尾数相加。" : "两个操作数符号不同，对齐后的尾数相减，结果符号取绝对值较大的一方。", "尾数运算后可能需要规格化。", conceptVisual([
        { title: "未规格化尾数", text: `十六进制 ${rawMantissa.toString(16)}`, meta: rawSign ? "负" : "正", kind: "active" },
        { title: "未规格化阶码", text: `${rawExponent}`, meta: "最终舍入前", kind: "path" },
      ])),
      demoStep("规格化", "规格化并舍入到单精度", `规格化后交给单精度格式舍入，最终结果为 ${final}，位模式为 ${coHex32(finalInfo.bits)}。`, "最终以硬件舍入模式写回 32 位浮点寄存器。", coFloatVisual(finalInfo, [{ label: "结果", value: final }, { label: "位模式", value: coHex32(finalInfo.bits) }])),
    ];
  }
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

function renderStep() {
  const current = app.steps[app.stepIndex];
  els.stageTitle.textContent = current.title;
  els.visualStage.innerHTML = current.visual;
  focusCurrentHashSlot();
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

function focusCurrentHashSlot() {
  const target = els.visualStage.querySelector(CONFIG.hashFocusSelector);
  if (!target || typeof target.scrollIntoView !== "function") return;
  target.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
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
  const items = module.id === "co-hardware-flow" ? HARDWARE_LEGEND_ITEMS : DEFAULT_LEGEND_ITEMS;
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

  external(values) {
    const memorySize = 3;
    const mergeWay = 2;
    const initialRunCount = Math.ceil(values.length / memorySize);
    const mergePassCount = Math.ceil(Math.log(Math.max(initialRunCount, 1)) / Math.log(mergeWay));
    const runs = [];
    this.steps.push(demoStep("外部排序", "内存放不下，先生成初始归并段", `本例有 ${values.length} 条记录，假设内存一次只能装 ${memorySize} 条，所以会先切成 ${initialRunCount} 个初始归并段。`, `外部排序核心：r=${initialRunCount} 个初始归并段，k=${mergeWay} 路归并，归并趟数 s≈ceil(log_${mergeWay} ${initialRunCount})=${mergePassCount}。`, externalVisual([{ label: "原始文件 F", values }], [], [], 0, `内存容量 M=${memorySize}，准备生成初始归并段`)));
    for (let start = 0; start < values.length; start += memorySize) {
      const chunk = values.slice(start, start + memorySize);
      const sorted = [...chunk].sort((a, b) => a - b);
      runs.push(sorted);
      this.steps.push(demoStep("外部排序", `生成归并段 R${runs.length}`, `读入 ${chunk.join(", ")}，在内存中排成 ${sorted.join(", ")}，再写回磁盘成为一个初始归并段。`, "每个初始归并段内部有序，但段与段之间还没有整体有序。", externalVisual(runs, [], [], runs.length - 1, "初始归并段生成")));
    }

    let pass = 1;
    let currentRuns = runs.map((run) => [...run]);
    while (currentRuns.length > 1) {
      const nextRuns = [];
      for (let start = 0; start < currentRuns.length; start += mergeWay) {
        const group = currentRuns.slice(start, start + mergeWay).map((run) => [...run]);
        const pointers = Array(group.length).fill(0);
        const output = [];
        this.steps.push(demoStep("外部排序", `第 ${pass} 趟：归并 ${group.length} 个段`, "每个输入缓冲区只装当前段的段头记录，每次从这些段头里选最小值写入输出缓冲区。", "二路归并示例：k=2；真实外排可用多路归并和败者树优化选择。", externalVisual(group, group.map((run, index) => ({ label: `R${start + index + 1} 段头`, value: run[0], active: false })), output, -1, `第 ${pass} 趟归并`)));
        while (pointers.some((pointer, index) => pointer < group[index].length)) {
          let winner = -1;
          for (let index = 0; index < group.length; index += 1) {
            if (pointers[index] >= group[index].length) continue;
            if (winner === -1 || group[index][pointers[index]] < group[winner][pointers[winner]]) winner = index;
          }
          output.push(group[winner][pointers[winner]]);
          pointers[winner] += 1;
          const buffers = group.map((run, index) => ({
            label: `R${start + index + 1} 段头`,
            value: run[pointers[index]],
            active: index === winner,
            done: pointers[index] >= run.length,
          }));
          this.steps.push(demoStep("外部排序", `输出最小值 ${output[output.length - 1]}`, `比较各输入缓冲区段头，选择最小值 ${output[output.length - 1]} 写入输出缓冲区，然后对应段指针后移。`, "普通 k 路归并每次找最小可 O(k)，败者树可降到 O(log k)。", externalVisual(group, buffers, output, winner, `第 ${pass} 趟：选择段头最小值`)));
        }
        nextRuns.push(output);
        this.steps.push(demoStep("外部排序", `形成新归并段 R${nextRuns.length}`, `本组归并完成，输出缓冲区写回磁盘，形成更长的有序归并段：${output.join(", ")}。`, "每完成一趟，归并段数量大约缩小为 ceil(r/k)。", externalVisual(nextRuns, [], output, nextRuns.length - 1, `第 ${pass} 趟完成一个新段`)));
      }
      currentRuns = nextRuns;
      pass += 1;
    }
    this.steps.push(demoStep("外部排序", "外部排序完成", `最终只剩一个全局有序归并段：${currentRuns[0].join(", ")}。`, `本例 r=${runs.length}，k=${mergeWay}，归并趟数 s≈ceil(log_${mergeWay} ${runs.length})=${mergePassCount}。数据越多，外部排序的段和缓冲区变化越明显。`, externalVisual(currentRuns, [], currentRuns[0], 0, "最终有序文件")));
  }
}

const labs = {
  avl: new AvlLab(),
  rb: new RedBlackLab(),
  btree: new BTreeLab(),
  threaded: new ThreadedTreeLab(),
  search: new SearchLab(),
  hash: new HashLab(),
  sort: new SortLab(),
  coHardwareFlow: new CoHardwareFlowLab(),
  coRadix: new CoRadixLab(),
  coComplement: new CoComplementLab(),
  coAlu: new CoAluLab(),
  coFloat: new CoFloatLab(),
  coFloatAdd: new CoFloatAddLab(),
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
      { title: "外部排序考点", desc: "12 条记录，多趟归并", run: () => labs.sort.run(CONFIG.sortExternalExample, "external") },
    ],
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
    cases: [
      { title: "单条 LOAD 细讲", desc: "PC -> MAR -> MDR -> IR -> ACC", run: () => labs.coHardwareFlow.run("load-detail") },
      { title: "完整程序逐拍", desc: "逐拍执行 y=a*b+c", run: () => labs.coHardwareFlow.run("program") },
    ],
  },
  {
    id: "co-radix",
    domain: "co",
    category: "数据表示与运算",
    title: "二进制转换与机器数编码",
    short: "二进制、八进制、十六进制",
    intro: "输入十进制整数或小数，先以二进制为主线，再转换为八进制和十六进制；整数输入继续比较机器数编码规则。",
    lab: labs.coRadix,
    controls: renderCoRadixControls,
    notes: ["考研进制转换重点是 2、8、16，核心仍然是二进制。", "整数部分除基取余，小数部分乘基取整。", "八进制和十六进制都可以由二进制分组快速得到。", "机器数编码是另一个问题：原码、反码和补码只在整数输入时展开。"],
    cases: [
      { title: "小数 10.625", desc: "二进制小数有限", run: () => labs.coRadix.run(10.625, 8) },
      { title: "小数 0.1", desc: "观察循环截断", run: () => labs.coRadix.run(0.1, 8) },
      { title: "8 位 -13", desc: "观察负数三种机器数", run: () => labs.coRadix.run(-13, 8) },
      { title: "4 位边界", desc: "-8 只能由补码表示", run: () => labs.coRadix.run(-8, 4) },
      { title: "16 位正数", desc: "同一位串的解释差异", run: () => labs.coRadix.run(1234, 16) },
    ],
  },
  {
    id: "co-complement",
    domain: "co",
    category: "数据表示与运算",
    title: "补码加减与溢出判定",
    short: "进位链、进位标志、溢出标志、零标志、符号标志",
    intro: "把有符号加减统一成补码加法器过程，逐位观察进位如何传播，并区分无符号进位和有符号溢出。",
    lab: labs.coComplement,
    controls: renderCoComplementControls,
    notes: ["减法可以改写为甲加上乙的相反数，硬件仍然走加法器。", "进位标志反映最高位进位，溢出标志反映补码有符号结果是否越界。", "同号相加得到异号，是判断有符号溢出的核心口诀。"],
    cases: [
      { title: "8 位溢出", desc: "100 + 40 触发溢出", run: () => labs.coComplement.run(100, 40, 8, "add") },
      { title: "8 位减法", desc: "12 - 25", run: () => labs.coComplement.run(12, 25, 8, "sub") },
      { title: "4 位进位", desc: "7 + 1", run: () => labs.coComplement.run(7, 1, 4, "add") },
    ],
  },
  {
    id: "co-alu",
    domain: "co",
    category: "数据表示与运算",
    title: "加法器与算术逻辑单元控制",
    short: "加法、减法、按位与、按位或、按位异或",
    intro: "输入两个操作数、位宽和运算方式，观察控制字如何选择逻辑路径或加法器路径，以及乙取反和最低位进位如何实现减法。",
    lab: labs.coAlu,
    controls: renderCoAluControls,
    notes: ["算术逻辑单元不需要给减法单独做一套硬件，减法可通过乙取反和最低位进位为 1 实现。", "逻辑运算逐位独立，算术运算需要进位链。", "标志位来自最终位串和加法器进位，而不是来自十进制表达式。"],
    cases: [
      { title: "减法控制", desc: "27 - 14", run: () => labs.coAlu.run(27, 14, 8, "SUB") },
      { title: "按位与掩码", desc: "十六进制 5A 与 0F", run: () => labs.coAlu.run(0x5A, 0x0F, 8, "AND") },
      { title: "按位异或翻转", desc: "十六进制 55 异或 0F", run: () => labs.coAlu.run(0x55, 0x0F, 8, "XOR") },
    ],
  },
  {
    id: "co-float",
    domain: "co",
    category: "数据表示与运算",
    title: "单精度浮点编码器",
    short: "符号位、阶码、尾数、偏置值",
    intro: "支持十进制编码为 32 位单精度浮点，也支持 8 位十六进制反解字段，帮助学生把浮点数拆成符号、阶码和尾数。",
    lab: labs.coFloat,
    controls: renderCoFloatControls,
    notes: ["单精度由 1 位符号位、8 位阶码、23 位尾数字段组成。", "规格化数的真实阶码等于存储阶码减去 127。", "阶码全 0 或全 1 是边界分类，需要先分类再套公式。"],
    cases: [
      { title: "编码 3.1415926", desc: "十进制到单精度", run: () => labs.coFloat.runEncode(3.1415926) },
      { title: "解码 40490FDB", desc: "接近 π", run: () => labs.coFloat.runDecode("40490FDB") },
      { title: "解码 C1200000", desc: "负数编码", run: () => labs.coFloat.runDecode("C1200000") },
    ],
  },
  {
    id: "co-float-add",
    domain: "co",
    category: "数据表示与运算",
    title: "浮点加减过程",
    short: "对阶、尾数运算、规格化、舍入",
    intro: "第一版演示有限规格化单精度数的主路径：先拆字段，再对阶，随后做尾数加减、规格化和最终舍入。",
    lab: labs.coFloatAdd,
    controls: renderCoFloatAddControls,
    notes: ["浮点加减先对阶，小阶尾数右移到大阶。", "对阶右移可能丢失低位，这是舍入误差的重要来源。", "尾数运算后必须规格化，最后再写回固定 32 位格式。"],
    cases: [
      { title: "1.5 + 0.25", desc: "同号加法主路径", run: () => labs.coFloatAdd.run(1.5, 0.25, "add") },
      { title: "9.75 - 2.5", desc: "减法与尾数相减", run: () => labs.coFloatAdd.run(9.75, 2.5, "sub") },
      { title: "1.0 + 0.1", desc: "观察单精度舍入", run: () => labs.coFloatAdd.run(1.0, 0.1, "add") },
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

function renderSortControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>人工排序</h3>
      <p>建议输入 5 到 12 个非负整数。外部排序建议多给一点数据，才能看出初始归并段和多趟归并。</p>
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
  document.querySelector("#sortMethod").addEventListener("change", (event) => {
    if (event.target.value === "external") {
      document.querySelector("#sortArray").value = CONFIG.sortExternalExample.join(",");
    }
  });
  document.querySelector("#sortRun").addEventListener("click", () => {
    try {
      const values = parseNumberList(document.querySelector("#sortArray").value, 14);
      if (values.some((value) => value < 0)) throw new Error("排序演示建议使用非负整数，基数排序必须为非负整数。 ");
      useLabSteps(labs.sort.run(values, document.querySelector("#sortMethod").value));
    } catch (error) { showToast(error.message); }
  });
}

function renderCoHardwareFlowControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>整机指令过程</h3>
      <p>默认按第一条“取数”指令逐拍拆解。学生先看懂一条指令，再看完整程序。</p>
      <div class="co-flow-actions" role="group" aria-label="整机指令过程演示方式">
        <button type="button" class="co-flow-action is-primary" data-mode="load-detail"><strong>单条 LOAD 细讲</strong><span>完整拆解一条取数指令</span></button>
        <button type="button" class="co-flow-action" data-mode="program"><strong>完整程序逐拍</strong><span>执行 y=a*b+c</span></button>
      </div>
    </section>`;
  document.querySelectorAll(".co-flow-action").forEach((button) => {
    button.addEventListener("click", () => {
      useLabSteps(labs.coHardwareFlow.run(button.dataset.mode));
    });
  });
}

function renderCoRadixControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>二进制转换与编码</h3>
      <p>先只看进制转换：二进制为主，八进制和十六进制都从二进制分组得到。</p>
      <div class="input-row"><input id="coRadixValue" type="number" step="any" value="10.625"><button id="coRadixRun" class="primary-btn">开始转换</button></div>
    </section>
    <section class="block">
      <h3>整数机器数补充</h3>
      <p id="coRadixWidthHint">只有输入整数时，才需要选择机器用几个二进制位保存它；小数会跳过原码、反码、补码。</p>
      <div class="select-row"><select id="coRadixWidth"><option value="4">4 位：只够演示小范围整数</option><option value="8" selected>8 位：课堂最常用</option><option value="16">16 位：看更大的整数</option></select></div>
    </section>`;
  const radixValueInput = document.querySelector("#coRadixValue");
  const radixWidthSelect = document.querySelector("#coRadixWidth");
  const radixWidthHint = document.querySelector("#coRadixWidthHint");
  const updateRadixWidthState = () => {
    const value = Number(radixValueInput.value);
    const isInteger = Number.isFinite(value) && Number.isInteger(value);
    radixWidthSelect.disabled = !isInteger;
    radixWidthHint.textContent = isInteger
      ? "当前输入是整数：下面的位数会用于演示无符号数、原码、反码、补码。"
      : "当前输入含小数：只讲进制转换，小数的机器存储放到浮点实验里讲。";
  };
  radixValueInput.addEventListener("input", updateRadixWidthState);
  updateRadixWidthState();
  document.querySelector("#coRadixRun").addEventListener("click", () => {
    try { useLabSteps(labs.coRadix.run(coParseDecimal("#coRadixValue", "十进制数"), coParseWidth("#coRadixWidth"))); } catch (error) { showToast(error.message); }
  });
}

function renderCoComplementControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>补码加减</h3>
      <p>甲和乙按补码解释。减法会转成“甲加上乙的相反数”后进入同一个加法器。</p>
      <div class="input-row"><input id="coCompA" type="number" value="100"><input id="coCompB" type="number" value="40"></div>
      <div class="select-row"><select id="coCompWidth"><option value="4">4 位字长</option><option value="8" selected>8 位字长</option><option value="16">16 位字长</option></select><select id="coCompOp"><option value="add">甲加乙</option><option value="sub">甲减乙</option></select></div>
      <div class="button-row"><button id="coCompRun" class="primary-btn">开始运算</button></div>
    </section>`;
  document.querySelector("#coCompRun").addEventListener("click", () => {
    try { useLabSteps(labs.coComplement.run(coParseInteger("#coCompA", "操作数甲"), coParseInteger("#coCompB", "操作数乙"), coParseWidth("#coCompWidth"), document.querySelector("#coCompOp").value)); } catch (error) { showToast(error.message); }
  });
}

function renderCoAluControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>算术逻辑单元控制字</h3>
      <p>加法和减法走加法器路径；按位与、按位或、按位异或走逻辑路径。减法会启用乙取反和最低位进位。</p>
      <div class="input-row"><input id="coAluA" type="number" value="27"><input id="coAluB" type="number" value="14"></div>
      <div class="select-row"><select id="coAluWidth"><option value="4">4 位字长</option><option value="8" selected>8 位字长</option><option value="16">16 位字长</option></select><select id="coAluOp"><option value="ADD">加法</option><option value="SUB" selected>减法</option><option value="AND">按位与</option><option value="OR">按位或</option><option value="XOR">按位异或</option></select></div>
      <div class="button-row"><button id="coAluRun" class="primary-btn">运行控制逻辑</button></div>
    </section>`;
  document.querySelector("#coAluRun").addEventListener("click", () => {
    try { useLabSteps(labs.coAlu.run(coParseInteger("#coAluA", "操作数甲"), coParseInteger("#coAluB", "操作数乙"), coParseWidth("#coAluWidth"), document.querySelector("#coAluOp").value)); } catch (error) { showToast(error.message); }
  });
}

function renderCoFloatControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>十进制编码</h3>
      <p>把十进制数存入 32 位单精度格式，观察最终位模式。</p>
      <div class="input-row"><input id="coFloatValue" type="number" step="any" value="3.1415926"><button id="coFloatEncode" class="primary-btn">编码</button></div>
    </section>
    <section class="block">
      <h3>十六进制解码</h3>
      <p>输入 8 位十六进制单精度编码，例如 40490FDB。</p>
      <div class="input-row"><input id="coFloatHex" value="40490FDB"><button id="coFloatDecode" class="mini-btn">解码</button></div>
    </section>`;
  document.querySelector("#coFloatEncode").addEventListener("click", () => {
    try {
      const value = Number(document.querySelector("#coFloatValue").value);
      if (!Number.isFinite(value)) throw new Error("请输入有限十进制数。 ");
      useLabSteps(labs.coFloat.runEncode(value));
    } catch (error) { showToast(error.message); }
  });
  document.querySelector("#coFloatDecode").addEventListener("click", () => {
    try { useLabSteps(labs.coFloat.runDecode(document.querySelector("#coFloatHex").value)); } catch (error) { showToast(error.message); }
  });
}

function renderCoFloatAddControls() {
  els.controlArea.innerHTML = `
    <section class="block">
      <h3>单精度浮点加减</h3>
      <p>第一版只演示有限规格化单精度数。若输入 0、非规格化数或无穷值，会给出边界提示。</p>
      <div class="input-row"><input id="coFaddA" type="number" step="any" value="1.5"><input id="coFaddB" type="number" step="any" value="0.25"></div>
      <div class="select-row"><select id="coFaddOp"><option value="add">甲加乙</option><option value="sub">甲减乙</option></select></div>
      <div class="button-row"><button id="coFaddRun" class="primary-btn">开始浮点运算</button></div>
    </section>`;
  document.querySelector("#coFaddRun").addEventListener("click", () => {
    try {
      const a = Number(document.querySelector("#coFaddA").value);
      const b = Number(document.querySelector("#coFaddB").value);
      if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error("请输入有限十进制数。 ");
      useLabSteps(labs.coFloatAdd.run(a, b, document.querySelector("#coFaddOp").value));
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
  if (!els.moduleTabs) return;
  els.moduleTabs.hidden = true;
  els.moduleTabs.innerHTML = "";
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
  document.body.classList.toggle("co-hardware-mode", module.id === "co-hardware-flow");
  renderShellMeta(module);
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

// 允许章节树入口通过 ?module= 直达指定实验。
const requestedModuleId = new URLSearchParams(window.location.search).get("module");
if (MODULES.some((module) => module.id === requestedModuleId)) {
  app.moduleId = requestedModuleId;
}

selectModule(app.moduleId);
