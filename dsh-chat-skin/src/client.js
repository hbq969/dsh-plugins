/**
 * dsh-chat-skin — browser half.
 *
 * Adds a floating toolbar at the top-right of the chat output area
 * (`[data-conversation-scroll]`) with:
 *   • A− / A+ font-size controls for the chat output text (clamped 12–20px),
 *   • a skin toggle that switches the whole surface between the default
 *     (current) palette and the Anthropic cream/coral palette from DESIGN.md.
 *
 * Pure vanilla DOM — no framework coupling — so it survives UI re-renders:
 * a MutationObserver re-applies the current font size to newly streamed
 * message content and re-ensures the toolbar is mounted.
 *
 * This file IS the shipped bundle format:
 *   window.__ModuleLoader__.load({ id, factory })  — registration only;
 *   factory(require) runs at materialization and must `return module.exports`.
 */

window.__ModuleLoader__.load({
  id: 'dsh-chat-skin',
  factory: (require) => {
    'use strict'

    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    // ── constants ────────────────────────────────────────────────────────────
    var MIN_SIZE = 12
    var MAX_SIZE = 20
    var DEFAULT_SIZE = 16
    var STORE_KEY = 'dsh.chatSkin.v1'
    var SKIN_CLASS = 'dsh-skin-cream'
    var STYLE_ID = 'dsh-chat-skin-css'
    var TOOLBAR_CLASS = 'dsh-chat-skin-toolbar'

    // ── persistence ──────────────────────────────────────────────────────────
    function readState() {
      var state = { size: DEFAULT_SIZE, skin: false }
      try {
        var raw = window.localStorage.getItem(STORE_KEY)
        if (raw) {
          var parsed = JSON.parse(raw)
          if (typeof parsed.size === 'number') state.size = clampSize(parsed.size)
          if (typeof parsed.skin === 'boolean') state.skin = parsed.skin
        }
      } catch (_err) {
        /* storage unavailable — run with defaults */
      }
      return state
    }

    function writeState(state) {
      try {
        window.localStorage.setItem(STORE_KEY, JSON.stringify(state))
      } catch (_err) {
        /* storage unavailable — in-memory only */
      }
    }

    function clampSize(size) {
      return Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(size)))
    }

    // ── injected style sheet (toolbar + DESIGN.md cream/coral skin) ──────────
    var STYLES = [
      // toolbar
      '.' + TOOLBAR_CLASS + '{',
      '  position: sticky;',
      '  top: 10px;',
      '  align-self: flex-end;',
      '  z-index: 50;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 2px;',
      '  padding: 3px 4px;',
      '  margin: 8px 0 0 auto;',
      '  border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.1));',
      '  border-radius: 9999px;',
      '  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 84%, transparent);',
      '  -webkit-backdrop-filter: blur(6px);',
      '  backdrop-filter: blur(6px);',
      '  box-shadow: 0 1px 3px rgba(20,20,19,.08);',
      '  font-family: var(--dsw-font-family, system-ui, sans-serif);',
      '}',
      '.' + TOOLBAR_CLASS + ' button{',
      '  min-width: 26px;',
      '  height: 26px;',
      '  padding: 0 7px;',
      '  border: none;',
      '  border-radius: 9999px;',
      '  background: transparent;',
      '  color: var(--dsw-alias-label-primary, #1a1a1a);',
      '  font: 500 13px/1 var(--dsw-font-family, system-ui, sans-serif);',
      '  cursor: pointer;',
      '}',
      '.' + TOOLBAR_CLASS + ' button:hover{',
      '  background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.06));',
      '}',
      '.' + TOOLBAR_CLASS + ' button:disabled{',
      '  opacity: .35;',
      '  cursor: default;',
      '}',
      '.' + TOOLBAR_CLASS + ' button[aria-pressed="true"]{',
      '  background: var(--dsw-alias-brand-primary, #cc785c);',
      '  color: #fff;',
      '}',
      '.' + TOOLBAR_CLASS + ' .dsh-chat-skin-label{',
      '  min-width: 34px;',
      '  text-align: center;',
      '  font: 500 11px/1 var(--dsw-font-family, system-ui, sans-serif);',
      '  color: var(--dsw-alias-label-tertiary, #666);',
      '}',
      '.' + TOOLBAR_CLASS + ' .dsh-chat-skin-divider{',
      '  width: 1px;',
      '  height: 16px;',
      '  margin: 0 3px;',
      '  background: var(--dsw-alias-border-l2, rgba(0,0,0,.1));',
      '}',
      // DESIGN.md cream/coral skin — remap the app's semantic alias tokens
      'html.dsh-skin-cream{color-scheme:light}',
      'html.dsh-skin-cream body{',
      '  --dsw-alias-bg-base:#faf9f5;',
      // 侧边栏 / 设置页等大面积背景采用相对浅色（贴近奶油画布），只保留
      // 极浅的分层（layer-2 略深一档），避免深色感。
      '  --dsw-alias-bg-layer-1:#faf9f5;',
      '  --dsw-alias-bg-layer-2:#faf9f5;',
      '  --dsw-alias-bg-layer-3:#faf9f5;',
      '  --dsw-alias-bg-module-platform:#faf9f5;',
      '  --dsw-alias-bg-multi-select:#faf9f5;',
      '  --dsw-alias-bg-overlay:#faf9f5;',
      '  --dsw-alias-bg-skeleton:rgba(20,20,19,.05);',
      '  --dsw-alias-border-l1:#ebe6df;',
      '  --dsw-alias-border-l2:#e6dfd8;',
      '  --dsw-alias-border-l2-darkmode-thin:#e6dfd8;',
      '  --dsw-alias-border-l3:#ddd4c6;',
      '  --dsw-alias-border-l4:#d3c8b8;',
      '  --dsw-alias-label-primary:#141413;',
      '  --dsw-alias-label-primary-bluish:#141413;',
      '  --dsw-alias-label-primary-dimmed:#8e8b82;',
      '  --dsw-alias-label-secondary:#3d3d3a;',
      '  --dsw-alias-label-tertiary:#6c6a64;',
      '  --dsw-alias-label-dimmed:#8e8b82;',
      '  --dsw-alias-label-caption:#8e8b82;',
      '  --dsw-alias-brand-primary:#cc785c;',
      '  --dsw-alias-brand-primary-new-colorprimary-new-color:#cc785c;',
      '  --dsw-alias-brand-text:#141413;',
      '  --dsw-alias-button-primary-fill:#cc785c;',
      '  --dsw-alias-button-primary-hover:#b96a4e;',
      '  --dsw-alias-button-primary-dimmed:#e6dfd8;',
      '  --dsw-alias-button-info-fill:#cc785c;',
      '  --dsw-alias-button-info-hover:#d98a70;',
      '  --dsw-alias-button-contrast-fill:#a9583e;',
      '  --dsw-alias-button-elevated-fill:#faf9f5;',
      '  --dsw-alias-button-floating-fill:#faf9f5;',
      '  --dsw-alias-button-ghost-active-fill:#f5f0e8;',
      '  --dsw-alias-button-ghost-active-hover:#efe9de;',
      '  --dsw-alias-interactive-bg-active:rgba(204,120,92,.14);',
      '  --dsw-alias-interactive-bg-hover:rgba(204,120,92,.08);',
      '  --dsw-alias-interactive-bg-hover-accent:rgba(204,120,92,.16);',
      '  --dsw-alias-interactive-bg-hover-solid:#efe9de;',
      '  --dsw-alias-markdown-citation:#e8e0d2;',
      // Design.md 皮肤下，工具调用输出 / Context 注入 / 备忘摘要等“隐藏面板”
      // 使用 DESIGN.md 浅色主色调（surface-soft / surface-card）+ 灰黑文字。
      // 正文 code-block 也跟随浅色（与默认浅色主题一致），细节用 hairline 区分。
      '  --dsw-alias-markdown-code-block:#f5f0e8;',
      '  --dsw-alias-markdown-code-block-banner:#efe9de;',
      '  --dsw-alias-markdown-code-segment-selected:#e8e0d2;',
      '  --dsw-alias-markdown-code-segment-unselected:#f5f0e8;',
      '  --dsw-alias-markdown-inline-code:#e8e0d2;',
      '  --dsw-alias-markdown-placeholder:#f5f0e8;',
      '  --dsw-alias-markdown-tag:#e8e0d2;',
      '  --dsw-alias-state-business-primary:#cc785c;',
      '  --dsw-alias-state-business-tertiary:#a9583e;',
      '  --dsw-alias-state-success-primary:#5db872;',
      '  --dsw-alias-state-success-secondary:#5db8a6;',
      '  --dsw-alias-state-error-primary:#c64545;',
      '  --dsw-alias-state-warn-primary:#d4a017;',
      '  --dsw-alias-state-warn-secondary:#e8a55a;',
      '  --dsw-specific-bubble:#efe9de;',
      '  --dsw-specific-menu:#f5f0e8;',
      '  --dsw-specific-selector:#f5f0e8;',
      '  --dsw-specific-sidebar-fill:#faf9f5;',
      '  --dsw-specific-sidebar-nav-item-active:#f5f0e8;',
      '  --dsw-specific-sidebar-nav-item-hover:#f5f0e8;',
      '  --dsw-specific-sidebar-nav-item-active-accent:#cc785c;',
      '  --dsw-specific-tip:#f5f0e8;',
      // DESIGN.md accent: recolor the blue accent scale to warm coral
      '  --dsw-static-deepseek-50:rgb(250,240,234);',
      '  --dsw-static-deepseek-100:rgb(245,227,220);',
      '  --dsw-static-deepseek-200:rgb(240,213,205);',
      '  --dsw-static-deepseek-300:rgb(232,190,178);',
      '  --dsw-static-deepseek-400:rgb(217,138,112);',
      '  --dsw-static-deepseek-450:rgb(204,120,92);',
      '  --dsw-static-deepseek-500:rgb(204,120,92);',
      '  --dsw-static-deepseek-600:rgb(185,106,78);',
      '  --dsw-static-deepseek-700-delete:rgb(169,88,62);',
      '  --dsw-static-deepseek-800:rgb(120,96,82);',
      '  --dsw-static-deepseek-900:rgb(62,56,50);',
      '  --dsw-static-blue-50:rgb(250,240,234);',
      '  --dsw-static-blue-100:rgb(245,227,220);',
      '  --dsw-static-blue-400:rgb(217,138,112);',
      '  --dsw-static-blue-500:rgb(204,120,92);',
      '}',
      // 面板以浅色调 + 分隔线呈现（不再强制代码块/输出面板深色底）。
      'html.dsh-skin-cream [data-conversation-scroll] pre{',
      '  border:1px solid var(--dsw-alias-border-l2);',
      '}',
      // 新会话（hero 阶段）：scrollBody 用 justify-content:center 把“工具栏 +
      // 输入区”整体垂直居中，工具栏的 sticky 只负责滚动钉住、不会把居中偏移
      // 拉回顶部，导致工具栏悬在输入区上方而非右上角。改为 flex-start 排列，
      // 让 composerSeat 用 auto margin 自己居中 —— 工具栏回到右上角，输入区
      // 仍保持垂直居中，active/settling 阶段不受影响。
      '[data-phase="hero"] [data-conversation-scroll]{',
      '  justify-content: flex-start !important;',
      '}',
      '[data-phase="hero"] [data-conversation-scroll] [data-composer-seat]{',
      '  margin-top: auto !important;',
      '  margin-bottom: auto !important;',
      '}',
    ].join('\n')

    // ── runtime state ────────────────────────────────────────────────────────
    var state = readState()
    var styleEl = null
    var toolbarEl = null
    var scrollEl = null
    var labelEl = null
    var decBtn = null
    var incBtn = null
    var skinBtn = null
    var observer = null
    var mountObserver = null
    var handled = [] // [{el, kind}] — elements whose inline font-size we own
    var touchLog = [] // [{el, fontSize, lineHeight}] — original inline values

    function injectStyles() {
      if (styleEl !== null) return
      styleEl = document.createElement('style')
      styleEl.id = STYLE_ID
      styleEl.setAttribute('data-plugin', 'dsh-chat-skin')
      styleEl.textContent = STYLES
      document.head.appendChild(styleEl)
    }

    function removeStyles() {
      if (styleEl !== null && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl)
      styleEl = null
    }

    // ── font-size application ────────────────────────────────────────────────
    function isUserBubble(el) {
      if (el.children.length === 0) return false
      var style = window.getComputedStyle(el)
      // The user bubble: 22px pill radius + the 16px/24px narration meter.
      // (Its 525px max-width cap lives on the parent stack, so it is not a
      // reliable discriminator; the meter trio is.)
      return style.borderRadius === '22px' && style.fontSize === '16px' && style.lineHeight === '24px'
    }

    function isMarkdownRoot(el) {
      if (el.children.length === 0) return false
      var style = window.getComputedStyle(el)
      return style.fontSize === '16px' && style.lineHeight === '28px'
    }

    /** Depth of one element below its flow item (higher = closer to the text). */
    function depthOf(el, stop) {
      var d = 0
      var node = el
      while (node && node !== stop && node.parentElement) {
        d += 1
        node = node.parentElement
      }
      return d
    }

    /**
     * The markdown content root of one flow item. The rendered markdown prose
     * lives under a container whose module class is `_markdown…`; that is THE
     * root to scale (setting inline font-size/line-height there scales all its
     * block prose children). Prefer the deepest `_markdown` container; only if
     * none exists fall back to the deepest 16px/28px block-prose element (a
     * streaming/abridged shape). The naive "deepest 16/28 candidate" picks
     * inner scrollers like the table wrapper `_tableScroll…` (which shares the
     * computed meter) over the real prose container, leaving sibling
     * paragraphs unscaled — so a class-name anchor is required.
     */
    function pickMarkdownRoot(candidates, flowItem) {
      var md = null
      var mdDepth = -1
      var fallback = null
      var fallbackDepth = -1
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i]
        var d = depthOf(el, flowItem)
        var cls = typeof el.className === 'string' ? el.className : ''
        if (/\b_markdown_?\w*\b/.test(cls)) {
          if (d > mdDepth) { mdDepth = d; md = el }
          continue
        }
        if (el.querySelector('p,ul,ol,pre,table,h1,h2,h3,h4,h5,h6') !== null && d > fallbackDepth) {
          fallbackDepth = d
          fallback = el
        }
      }
      return md !== null ? md : fallback
    }

    function findTargets(flowItem) {
      var bubbles = []
      var mds = []
      var all = flowItem.querySelectorAll('*')
      for (var i = 0; i < all.length; i++) {
        var el = all[i]
        if (isUserBubble(el)) bubbles.push(el)
        else if (isMarkdownRoot(el)) mds.push(el)
      }
      var targets = []
      if (bubbles.length > 0) targets.push({ el: bubbles[0], kind: 'bubble' })
      var md = pickMarkdownRoot(mds, flowItem)
      if (md !== null) targets.push({ el: md, kind: 'markdown' })
      return targets
    }

    function alreadyHandled(el) {
      for (var i = 0; i < handled.length; i++) {
        if (handled[i].el === el) return true
      }
      return false
    }

    /** UI chrome that must never be font-scaled (interactive/icon glyphs). */
    var CHROME_TAGS = {
      BUTTON: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, SVG: 1, PATH: 1, OPTION: 1,
    }

    /** Map a tag to its scaling kind (drives the line-height fallback). */
    function kindForTag(tag) {
      if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4'
        || tag === 'H5' || tag === 'H6') return 'heading'
      if (tag === 'TH' || tag === 'TD') return 'table'
      if (tag === 'PRE' || tag === 'CODE') return 'code'
      return 'body'
    }

    /**
     * GENERIC sweep over one flow item: scale EVERY text element that carries
     * an explicit (fixed/em) font size — i.e. its computed size differs from
     * its parent's — proportionally to the toolbar size. Elements that inherit
     * (computed == parent) already scale through their (handled) ancestor.
     * This covers all output components uniformly: tool summaries + terminals,
     * think bodies, context bodies, produced-files chips, timestamps, inline
     * code, blockquotes, diff/json blocks, command rows, … — present and
     * future. Chrome (buttons/inputs/svg) is excluded; already-scaled
     * elements are skipped by their inline size.
     */
    function scaleTextDescendants(flowItem) {
      var all = flowItem.querySelectorAll('*')
      for (var i = 0; i < all.length; i++) {
        var el = all[i]
        // Already carries an inline size (ours, or app-set) — don't re-derive.
        if (el.style !== undefined && el.style.fontSize) continue
        if (CHROME_TAGS[el.tagName] !== undefined) continue
        if (el.getAttribute && el.getAttribute('data-dsh-chat-skin') !== null) continue
        if ((el.textContent || '').trim() === '') continue
        var parent = el.parentElement
        if (parent === null || parent === undefined) continue
        var st = window.getComputedStyle(el)
        var fs = st.fontSize
        if (!fs || fs === '0px') continue
        if (window.getComputedStyle(parent).fontSize === fs) continue
        el.dataset.dshChatSkin = 'auto'
        pushHandled({ el: el, kind: kindForTag(el.tagName) })
      }
    }

    function lineHeightFor(kind, size) {
      if (kind === 'heading') return Math.round(size * 1.35)
      if (kind === 'table') return Math.round(size * 1.6)
      if (kind === 'code') return Math.round(size * 1.7)
      return kind === 'bubble' ? Math.round(size * 1.5) : Math.round(size * 1.75)
    }

    /**
     * Scale ONE handled element: font-size and line-height both scale by the
     * ratio `state.size / 16` off their recorded bases, so every component
     * keeps its designed proportions while tracking the toolbar. Bases are
     * captured on first touch, so repeated clicks never compound.
     */
    function applyTo(h) {
      var ratio = state.size / 16
      var target = Math.min(64, Math.max(MIN_SIZE, Math.round(h.base * ratio)))
      h.el.style.fontSize = target + 'px'
      var lh = 0
      if (typeof h.baseLh === 'number' && h.baseLh > 0) {
        lh = Math.round(h.baseLh * ratio)
      }
      if (lh < 1) lh = lineHeightFor(h.kind, target)
      h.el.style.lineHeight = lh + 'px'
    }

    /**
     * Record one scaling handle: element, its original base font-size and
     * line-height (for proportional scaling), then apply immediately.
     */
    function pushHandled(entry) {
      if (alreadyHandled(entry.el)) return
      var st = window.getComputedStyle(entry.el)
      if (entry.base === undefined) entry.base = parseFloat(st.fontSize) || 16
      var lhRaw = st.lineHeight
      entry.baseLh = lhRaw === 'normal' ? NaN : parseFloat(lhRaw)
      handled.push(entry)
      touchLog.push({
        el: entry.el,
        fontSize: entry.el.style.fontSize,
        lineHeight: entry.el.style.lineHeight,
      })
      applyTo(entry)
    }

    function processFlowItem(flowItem) {
      // 1) The prose/bubble roots (anchor base-16 semantics + line-height).
      var targets = findTargets(flowItem)
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i]
        if (alreadyHandled(t.el)) continue
        pushHandled({ el: t.el, kind: t.kind })
      }
      // 2) Generic sweep: everything else with an explicit font size
      //    (headings, cells, code, tool rows, think, context, chips, …).
      scaleTextDescendants(flowItem)
    }

    function applySizeToAll() {
      for (var i = 0; i < handled.length; i++) {
        var h = handled[i]
        if (!h.el.isConnected) continue
        applyTo(h)
      }
    }

    function scanAll() {
      if (scrollEl === null) return
      var items = scrollEl.querySelectorAll('[data-chat-flow-kind]')
      for (var i = 0; i < items.length; i++) processFlowItem(items[i])
    }

    // ── toolbar ──────────────────────────────────────────────────────────────
    function buildToolbar() {
      toolbarEl = document.createElement('div')
      toolbarEl.className = TOOLBAR_CLASS
      toolbarEl.setAttribute('role', 'toolbar')
      toolbarEl.setAttribute('aria-label', '聊天区工具栏：字号与皮肤')

      decBtn = document.createElement('button')
      decBtn.type = 'button'
      decBtn.textContent = 'A−'
      decBtn.title = '减小聊天字号'
      decBtn.setAttribute('data-dsh-chat-skin', 'dec')

      labelEl = document.createElement('span')
      labelEl.className = 'dsh-chat-skin-label'
      labelEl.textContent = state.size + 'px'

      incBtn = document.createElement('button')
      incBtn.type = 'button'
      incBtn.textContent = 'A+'
      incBtn.title = '增大聊天字号'
      incBtn.setAttribute('data-dsh-chat-skin', 'inc')

      var divider = document.createElement('span')
      divider.className = 'dsh-chat-skin-divider'

      skinBtn = document.createElement('button')
      skinBtn.type = 'button'
      skinBtn.textContent = '🎨'
      skinBtn.title = '切换皮肤：默认 ↔ Claude 奶油珊瑚（DESIGN.md）'
      skinBtn.setAttribute('aria-pressed', 'false')
      skinBtn.setAttribute('data-dsh-chat-skin', 'skin')

      toolbarEl.appendChild(decBtn)
      toolbarEl.appendChild(labelEl)
      toolbarEl.appendChild(incBtn)
      toolbarEl.appendChild(divider)
      toolbarEl.appendChild(skinBtn)

      decBtn.addEventListener('click', function () {
        state.size = clampSize(state.size - 1)
        writeState(state)
        renderToolbar()
        applySizeToAll()
      })
      incBtn.addEventListener('click', function () {
        state.size = clampSize(state.size + 1)
        writeState(state)
        renderToolbar()
        applySizeToAll()
      })
      skinBtn.addEventListener('click', function () {
        state.skin = !state.skin
        writeState(state)
        applySkin()
        renderToolbar()
      })
    }

    function renderToolbar() {
      if (labelEl !== null) labelEl.textContent = state.size + 'px'
      if (decBtn !== null) decBtn.disabled = state.size <= MIN_SIZE
      if (incBtn !== null) incBtn.disabled = state.size >= MAX_SIZE
      if (skinBtn !== null) skinBtn.setAttribute('aria-pressed', state.skin ? 'true' : 'false')
    }

    function applySkin() {
      if (state.skin) document.documentElement.classList.add(SKIN_CLASS)
      else document.documentElement.classList.remove(SKIN_CLASS)
    }

    // ── mount / cleanup ──────────────────────────────────────────────────────
    /**
     * Scale a freshly-added node that is NOT inside a chat flow item (rare —
     * e.g. an increment observed before its owning item mounts). Just run the
     * generic sweep over it; anything meaningful inside an item is handled by
     * the batched item rescan instead.
     * @param root - an added element.
     */
    function handleStreamedIncrement(root) {
      scaleTextDescendants(root)
    }

    /**
     * Nearest ancestor (or self) that is a chat flow item, or null.
     * React streams an assistant node incrementally: the `[data-chat-flow-kind]`
     * item mounts first with little/none of its body, and the `_markdown` root
     * plus its blocks are added in later DOM mutations — so a newly added node
     * must be traced back to its owning item to re-run the item scan.
     */
    function closestFlowItem(node) {
      var n = node
      while (n !== null && n !== undefined && n.getAttribute !== undefined) {
        if (n.getAttribute('data-chat-flow-kind') !== null) return n
        n = n.parentElement
      }
      return null
    }

    // Batched streaming rescan: mutations during an active stream are
    // coalesced — each affected flow item is rescanned at most once per tick
    // (the sweep skips already-inline-scaled elements, so it stays cheap).
    var pendingItems = null
    var sweepTimer = null

    function flushPendingItems() {
      sweepTimer = null
      var items = pendingItems
      pendingItems = null
      if (items === null) return
      var ids = Array.from(items)
      for (var i = 0; i < ids.length; i++) {
        if (ids[i].isConnected) processFlowItem(ids[i])
      }
    }

    function queueItemRescan(flowItem) {
      if (pendingItems === null) pendingItems = new Set()
      pendingItems.add(flowItem)
      if (sweepTimer === null) {
        sweepTimer = window.setTimeout(flushPendingItems, 40)
      }
    }

    function ensureMounted() {
      if (toolbarEl !== null && toolbarEl.isConnected) return
      var el = document.querySelector('[data-conversation-scroll]')
      if (el === null) return
      if (scrollEl !== el) {
        // (re)attach the content observer when the scrollport instance changes
        if (observer !== null) observer.disconnect()
        observer = new MutationObserver(function (mutations) {
          for (var i = 0; i < mutations.length; i++) {
            var added = mutations[i].addedNodes
            for (var j = 0; j < added.length; j++) {
              var node = added[j]
              if (node.nodeType !== 1) continue
              if (node.getAttribute && node.getAttribute('data-chat-flow-kind') !== null) {
                queueItemRescan(node)
                continue
              }
              var flowItem = closestFlowItem(node)
              if (flowItem !== null) {
                queueItemRescan(flowItem)
                continue
              }
              var isFlowContainer = false
              var inner = node.querySelectorAll ? node.querySelectorAll('[data-chat-flow-kind]') : []
              for (var k = 0; k < inner.length; k++) {
                queueItemRescan(inner[k])
                isFlowContainer = true
              }
              if (!isFlowContainer) {
                // increment outside any item (rare) — sweep it directly
                handleStreamedIncrement(node)
              }
            }
          }
        })
        observer.observe(el, { childList: true, subtree: true })
        scrollEl = el
        handled = []
        touchLog = []
        scanAll()
      }
      if (toolbarEl === null) buildToolbar()
      if (toolbarEl.parentNode !== el) {
        el.prepend(toolbarEl)
      }
      // fresh mount after a session switch re-applies the skin + size state
      applySkin()
      applySizeToAll()
      renderToolbar()
    }

    function start() {
      injectStyles()
      applySkin()
      ensureMounted()
      if (mountObserver === null) {
        mountObserver = new MutationObserver(ensureMounted)
        mountObserver.observe(document.documentElement, { childList: true, subtree: true })
      }
      renderToolbar()
    }

    function stop() {
      if (observer !== null) {
        observer.disconnect()
        observer = null
      }
      if (mountObserver !== null) {
        mountObserver.disconnect()
        mountObserver = null
      }
      if (sweepTimer !== null) {
        window.clearTimeout(sweepTimer)
        sweepTimer = null
      }
      pendingItems = null
      if (toolbarEl !== null && toolbarEl.parentNode) toolbarEl.parentNode.removeChild(toolbarEl)
      toolbarEl = null
      // restore original inline styles
      for (var i = 0; i < touchLog.length; i++) {
        var t = touchLog[i]
        if (!t.el.isConnected) continue
        t.el.style.fontSize = t.fontSize
        t.el.style.lineHeight = t.lineHeight
      }
      handled = []
      touchLog = []
      scrollEl = null
      removeStyles()
      document.documentElement.classList.remove(SKIN_CLASS)
    }

    // ── plugin contract ──────────────────────────────────────────────────────
    exports.name = 'dsh-chat-skin'
    exports.inject = []

    exports.apply = function apply(ctx) {
      // Framework activation: ctx.effect(setup[, name]) RUNS setup now and
      // keeps its returned function as the fiber teardown — so the setup must
      // do the mounting and RETURN the cleanup.
      if (ctx !== null && ctx !== undefined && typeof ctx.effect === 'function') {
        ctx.effect(function () { start(); return stop }, 'dsh-chat-skin: toolbar + skin')
        return undefined
      }
      // Fallback for hosts without the effect runtime or for direct tests.
      start()
      return stop
    }

    return module.exports
  },
})