(() => {
  "use strict";
  const KEY = "gcaEnabled";
  const skip = [
    "script,style,noscript,textarea,pre,code,kbd,samp,svg,canvas",
    "[contenteditable]:not([contenteditable=false]),[role=textbox],[translate=no],[data-no-translate],.notranslate",
    ".blob-code,.blob-code-inner,.react-code-text,.highlight,.markdown-body,.user-mention,.author,.commit-ref,.repository,.repo,.branch-name,.js-issue-title,.comment-body",
    ".vcard-fullname,.vcard-username,.user-profile-bio,.commit-title,.commit-desc,.issue-title,.js-issue-row .Link--primary,.js-issue-title,.js-blob-code-container,.CodeMirror,.monaco-editor,.cm-editor",
    "[data-testid*='message'],[data-testid='issue-title'],[data-testid='issue-pr-title-link'],[data-testid='issue-body'],[data-testid='repository-name'],[data-testid='breadcrumbs-repo-name'],[data-testid='breadcrumbs-repo-owner'],[data-testid='issue-metadata-labels'],.IssueLabel,.Label--issue,.js-topic,.topic-tag,.css-truncate-target.branch-name",
    "[itemprop=name],[itemprop=author],[itemprop=description],.sr-only,[data-gca-tip]"
  ].join(",");
  const control = "button,summary,label,nav,header,footer,legend,th,dt,h1,h2,h3,h4,h5,h6,option,optgroup,a,tool-tip,[role=heading],[role=navigation],[role=button],[role^=menuitem],[role=tab],[role=option],[role=link],[role=tooltip],[role=status],[role=alert],.Label,.State,.btn,.ActionListItem-label,[data-component=Label],[data-component=text],.blankslate,relative-time,time,[class*=socialStat]";
  const norm = s => s.trim().replace(/\s+/g," ").replace(/…/g,"...").replace(/[’‘]/g,"'").toLowerCase();
  const dict = new Map(Object.entries(globalThis.GITHUB_ZH_DICTIONARY).map(([k,v])=>[norm(k),v]));
  const counts = {commit:"次提交",star:"个星标",fork:"次复刻",watcher:"人关注",watching:"人关注",branch:"个分支",tag:"个标签",release:"个发行版",contributor:"位贡献者",comment:"条评论",issue:"个问题","pull request":"个合并请求",file:"个文件","files changed":"个文件已更改",repository:"个仓库",follower:"位关注者",result:"条结果",open:"未关闭",closed:"已关闭",workflow:"个工作流"};
  function lookup(raw, el) {
    const key = norm(raw);
    if (key === "open" && el.closest(".State,[role=tab],a[href*='issues'],a[href*='pulls'],[data-testid*='state']")) return "未关闭";
    if (key === "watching" && el.matches("[class*=socialStat]")) return "人关注";
    const license = raw.trim().match(/^([A-Za-z0-9.-]+) license$/i);
    if (license && el.closest("a[href*=ov-file]")) return license[1]+" 许可证";
    if (dict.has(key)) return dict.get(key);
    const m = key.match(/^([\d,.]+[km+]?)\s+([a-z ]+)$/);
    if (m) {
      const unit = m[2].replace(/^repositories$/, "repository").replace(/^branches$/, "branch").replace(/s$/, "");
      if (Object.hasOwn(counts,unit)) return m[1]+" "+counts[unit];
    }
    const ago = key.match(/^(\d+|an?) (minute|hour|day|week|month|year)s? ago$/);
    if (ago) return (Number(ago[1]) || 1)+({minute:"分钟",hour:"小时",day:"天",week:"周",month:"个月",year:"年"}[ago[2]])+"前";
    const parts = key.match(/^(.+?)(\s*\([\d,.]+\)|:|\.\.\.)$/);
    if (parts && dict.has(parts[1])) return dict.get(parts[1])+({"...":"…",":":"："}[parts[2]] || parts[2]);
  }
  function protectedLink(el) {
    const link = el.closest("a[href]");
    if (!link || !link.getAttribute("href")) return false;
    const path = link.pathname || "";
    if (/^\/[^/]+\/[^/]+\/(blob|tree|commit|releases\/tag|issues\/\d+|pull\/\d+|discussions\/\d+)(\/|$)/.test(path)) return true;
    if (link.matches("[data-hovercard-type=user],[data-hovercard-type=repository],.Link--primary[data-hovercard-url]")) return true;
    if (el.closest("nav,[role=navigation],[role=tab],[role^=menuitem],footer,header") || link.hash || link.search || !path) return false;
    return /^\/[^/]+(\/[^/]+)?\/?$/.test(path) && !/^\/(issues|pulls|notifications|explore|settings|marketplace|copilot|codespaces|sponsors|projects|dashboard|login|signup|new|join|pricing|features|enterprise|topics|trending|collections|events|orgs|organizations|search|logout|import|about|discussions|account|site|contact|security|customer-stories|resources|solutions)(\/|$)/i.test(path);
  }

  // Record both values so that a subsequent render by GitHub always wins.
  const changes = new Map();
  const attrs = ["placeholder","title","aria-label","data-content"];
  function update(node) {
    const attr = node.nodeType === Node.ATTRIBUTE_NODE;
    const el = attr ? node.ownerElement : node.parentElement;
    const prev = changes.get(node);
    const raw = prev && node.nodeValue === prev.zh ? prev.en : node.nodeValue;
    if (!el || !raw || raw.length > 240 || !/[a-z]/i.test(raw)) { changes.delete(node); return; }
    let zh = lookup(raw,el);
    if (zh && (el.closest(skip) || protectedLink(el) || (!attr && (
        (!el.closest(control) && !/\s/.test(raw.trim()) && !el.matches(".text-bold,.f6,.flash,.Box-title,.Counter")))))) zh = null;
    if (!attr && zh && el.matches("option") && !el.hasAttribute("value")) zh = null;
    if (attr && node.name === "data-content" && !el.matches("[data-component=text]")) zh = null;
    const value = zh ? raw.replace(raw.trim(),zh) : raw;
    if (value !== raw) changes.set(node,{en:raw,zh:value});
    else changes.delete(node);
    if (value !== node.nodeValue) node.nodeValue = value;
  }
  function attributes(el) {
    for (const key of attrs) {
      const attr = el.getAttributeNode(key);
      if (attr) update(attr);
    }
  }
  function scan(root) {
    if (!root.isConnected) return;
    if (root.nodeType === 3) return update(root);
    if (root.nodeType !== 1 || root.closest(skip)) return;
    attributes(root);
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,{
      acceptNode: n => n.nodeType === 1 && n.matches(skip) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    let n;
    while ((n = walker.nextNode())) n.nodeType === 3 ? update(n) : attributes(n);
  }
  let enabled = false;
  const watch = {subtree:true,childList:true,characterData:true,attributeFilter:attrs};
  const observer = new MutationObserver(records => {
    observer.disconnect();
    try {
      const roots = new Set();
      let clean = false;
      for (const r of records) {
        if (r.type === "attributes") { attributes(r.target); clean = true; }
        else if (r.type === "characterData") roots.add(r.target);
        else {
          for (const n of r.addedNodes) roots.add(n);
          if (r.removedNodes.length) clean = true;
        }
      }
      if (clean) for (const [node,v] of changes) {
        if (!(node.ownerElement || node).isConnected) {
          if (node.nodeValue === v.zh) node.nodeValue = v.en;
          changes.delete(node);
        }
      }
      for (const n of roots) scan(n);
    } finally { if (enabled) observer.observe(document.documentElement,watch); }
  });
  let tip, timer;
  function hide() {
    clearTimeout(timer);
    tip?.remove();
    tip = null;
  }
  function hover(event) {
    hide();
    const target = event.target;
    if (!enabled || !target.closest || target.closest("[title],tool-tip")) return;
    const el = target.closest("button,a,summary,[role=tab],[role=menuitem]") || target;
    if (!el.matches(control) && !target.closest(control)) return;
    const walker = document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let node, text;
    for (let i = 0; i < 24 && (node = walker.nextNode()); i++) {
      const record = changes.get(node);
      if (record) { text = record.en.trim(); break; }
    }
    if (!text) return;
    timer = setTimeout(() => {
      if (!el.isConnected) return;
      tip = document.createElement("div");
      tip.dataset.gcaTip = "";
      tip.setAttribute("aria-hidden","true");
      tip.lang = "en";
      tip.textContent = text;
      document.body.append(tip);
      const box = el.getBoundingClientRect();
      tip.style.left = Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,box.left))+"px";
      tip.style.top = (box.bottom+tip.offsetHeight+8 < innerHeight ? box.bottom+5 : Math.max(4,box.top-tip.offsetHeight-5))+"px";
    },500);
  }
  document.addEventListener("mouseover",hover,true);
  for (const name of ["mouseout","scroll","pointerdown","keydown"]) document.addEventListener(name,hide,true);
  function setEnabled(value) {
    enabled = value !== false;
    observer.disconnect();
    hide();
    if (enabled) {
      scan(document.body);
      observer.observe(document.documentElement,watch);
    } else {
      for (const [node,v] of changes) if (node.nodeValue === v.zh) node.nodeValue = v.en;
      changes.clear();
    }
  }
  const storage = globalThis.browser?.storage;
  if (!storage?.local) return setEnabled(true);
  let updated = false;
  storage.onChanged?.addListener((changes,area) => {
    if (area === "local" && changes[KEY]) { updated = true; setEnabled(changes[KEY].newValue); }
  });
  storage.local.get(KEY).then(r => { if (!updated) setEnabled(r[KEY]); }).catch(() => { if (!updated) setEnabled(true); });
})();
