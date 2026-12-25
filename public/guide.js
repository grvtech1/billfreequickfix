/* Makes guide text easy to follow: short lines, clear menu paths, copyable commands,
   links to other guides and tap-to-explain words. Text in, HTML out; no DOM access. */
(() => {
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ESC[c]);

  /* Words a new team member may not know. The first use in a guide can be tapped. */
  const HELP = {
    mid: [/\bMIDs?\b|\bMerchant ID\b/, 'MID (Merchant ID)', "The shop's own number in BillFree. Every bill is saved under this number."],
    parent: [/\bHO ID\b|\bHO \/ [Pp]arent (?:MID|ID)\b|\bParent ID\b/, 'HO ID / Parent ID', 'The main (head office) MID. The MIDs of all branches are linked to it.'],
    pos: [/\bPOS\b/, 'POS', 'The billing software in the shop, for example Tally, Busy or Marg.'],
    tdl: [/\bTDLs?\b/, 'TDL', 'A small add-on file that Tally loads. Its name ends in .tcp or .tdl.'],
    xps: [/\bXPS\b/, 'XPS', 'The print file that Windows makes. BillFree reads the bill text from it.'],
    dmp: [/\bDMP\b/, 'DMP', 'Dot matrix printer. It prints plain text only.'],
    rdp: [/\bRDP\b|\bRemote Desktop\b/, 'Remote Desktop (RDP)', 'The billing software runs on another PC (the server), and the shop uses it from this PC.'],
    token: [/\b[Aa]uth[_ ]?[Tt]oken\b|\bAuth Key\b|\bAccess Token\b/, 'Auth token', "A secret key for one merchant. Copy it from that merchant's BillFree dashboard. Do not send it to anyone outside BillFree."],
    webhook: [/\b[Ww]ebhook\b/, 'Webhook', 'The billing software sends each bill to BillFree by itself, over the internet.'],
    crystal: [/\bCrystal Reports?\b/, 'Crystal Reports', 'The program used to design bill formats. The format files end in .rpt.'],
    backend: [/\bbackend\b/i, 'Backend', "BillFree's internal admin panel. If you do not have access, ask L2."],
    net: [/\.NET Framework\b|\.NET\b/, '.NET Framework', 'A free Microsoft package. The BillFree utility needs it to run.'],
    spooler: [/\b[Pp]rint [Ss]pooler\b|\bspooler\b/, 'Print Spooler', 'The Windows service that runs all printing. To restart it: press Windows + R, type services.msc, press Enter, right-click Print Spooler, choose Restart.'],
    services: [/\bservices\.msc\b/, 'services.msc', 'Press Windows + R, type services.msc and press Enter. Find the name in the list and right-click it.'],
    regedit: [/\bregedit\b/i, 'Registry Editor (regedit)', 'Press Windows + R, type regedit and press Enter. Change only what the step says. If you are not sure, ask L2.'],
    gpedit: [/\bgpedit\.msc\b/, 'Group Policy (gpedit.msc)', 'Press Windows + R, type gpedit.msc and press Enter. Windows Home does not have it.'],
    taskmgr: [/\bTask Manager\b/, 'Task Manager', 'Press Ctrl + Shift + Esc to open it.'],
    eventvwr: [/\bEvent Viewer\b/, 'Event Viewer', 'Press Windows + R, type eventvwr and press Enter.'],
    cmd: [/\bCMD(?: as (?:Administrator|Admin)| \(Admin\))?|\bAdmin CMD\b/, 'CMD as Administrator', 'Press the Windows key, type cmd, right-click Command Prompt and choose Run as administrator.'],
    ps: [/\b(?:Admin )?PowerShell\b/, 'PowerShell', 'Press the Windows key, type powershell, right-click it and choose Run as administrator.'],
    devprn: [/\bDevices and Printers\b/, 'Devices and Printers', 'Press Windows + R, type control printers and press Enter. Newer Windows 11 may open Settings > Printers & scanners instead.'],
    psp: [/\bPrint [Ss]erver [Pp]roperties\b/, 'Print Server Properties', 'Press Windows + R, type printui /s /t2 and press Enter. Then open the tab named in the step.'],
    defaults: [/\bPrinting Defaults\b/, 'Printing Defaults', 'Right-click the printer > Printer properties > Advanced tab > Printing Defaults button.'],
    prefs: [/\bPrinting [Pp]references\b/, 'Printing Preferences', 'Open Devices and Printers, right-click the printer and choose Printing preferences.'],
    props: [/\b[Pp]rinter [Pp]roperties\b/, 'Printer Properties', 'Open Devices and Printers, right-click the printer and choose Printer properties.'],
    runas: [/\b[Rr]un as [Aa]dministrator\b/, 'Run as administrator', 'Right-click the file and choose Run as administrator. If Windows asks, press Yes.'],
    quarantine: [/\bquarantine\b/i, 'Quarantine', 'The place where the antivirus keeps files it has blocked. You can restore them from there.'],
    forward: [/\bForward Print(?: Job)?\b/, 'Forward Print', "BillFree also sends the same bill to the shop's own printer, so the paper copy comes out."],
    l2: [/\bL2\b/, 'L2', 'Senior support. Use the button "Copy message for L2" on this page.'],
  };

  const KEEP = new Set('MID MIDS POS TDL TDLS RDP XPS LPT USB TCP/IP TCP IP HO PC PCS API PDF CMD QR L1 L2 L3 A4 A5 ID BILLS HP'.split(' '));
  const NAMES = { BILLFREE: 'BillFree', TALLY: 'Tally', WINDOWS: 'Windows', MAC: 'Mac', PARALLELS: 'Parallels', TSPRINT: 'TSPrint', GOFRUGAL: 'GoFrugal', CRYSTAL: 'Crystal', REPORTS: 'Reports', ZOHO: 'Zoho', DEVOPS: 'DevOps', UNIVERSAL: 'Universal', MIDS: 'MIDs', BILLS: 'bills', PCS: 'PCs' };
  function calm(s) { // "READ THE STATUS FIRST" -> "Read the status first"
    const t = s.replace(/[A-Z][A-Z0-9'/]*/g, (w) => NAMES[w] || (KEEP.has(w) ? w : w.toLowerCase()));
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  const CAPS = /^((?:[A-Z0-9][A-Z0-9.,/&()'+%-]*|[/&])(?: (?:[A-Z0-9(][A-Z0-9.,/&()'+%-]*|[/&]))*?)(?::| - | -> |(?= \()|\.(?= )|$)/;
  const LABEL = /^([A-Z][\w .,&/+'-]{1,44}?(?: \([^)]{2,60}\))?):\s+(?=\S)/;

  const CMD = [
    /`([^`]+)`/g,
    / {2}((?:Get-|Set-|\(Get-|rundll32|printui|LegacyDefault|BillFree\b|LPT1:|timeout |Device = |reg |cd |curl |net )[^\n]*?)(?= {2}| \.(?=\s|$)|$)/g,
    /\b(regsvr32 "[^"]+"|reg query "[^"]+" \/v \w+|curl -I https:\/\/billfree\.in|curl ifconfig\.me|nslookup billfree\.in(?: 8\.8\.8\.8)?|net (?:stop|start) \w+|printui \/s \/t2|cd \/d C:\\[\w\\]+)/g,
  ];
  const URL = /https?:\/\/[^\s<>"')]+[^\s<>"').,;:]/g;
  const PATH = /\bHKEY_[A-Z_]+(?:\\\w+(?: NT)?)+|\b[A-Z]:\\[^\s,;()'"]*[^\s,;()'".:]/g;
  const QUOTE = /(^|[\s(=[])(?:'([^'\n]{2,70})'|"([^"\n]{1,90})")(?=$|[\s,.;:)\]!?-])/g;
  const STOPS = /(?:(?<!^\d+)(?<!\b(?:e\.g|i\.e))[.;,:](?=\s|$)|\s->|\s=>|\s—|(?<!^\d+)\s-\s|\s=\s|\b(?:or|and)\b(?! [A-Z])|\bthen\b|\bto (?=[a-z]))\s*/;
  const HARD = /(?<!^\d+)(?:(?<!\b(?:e\.g|i\.e))[.;:](?=\s)|\s-\s|\s->\s)\s*/;

  function sentences(t) {
    const byDot = t.split(/(?<=[a-z0-9)%"'\uE001]\.)(?<!\b(?:e\.g|i\.e|No|Cust|Mob|vs|Inv|approx|etc|min|sec)\.)\s+(?=[A-Z0-9("'\uE000])/);
    return byDot.flatMap((s) => {
      if (/(?:^|\s)\((?:1|a)\) .*\((?:2|b)\) /.test(s)) return s.split(/\s+(?=\((?:[1-9]|[a-h])\) )/);
      if ((s.match(/ \| /g) || []).length > 1) return s.split(' | ');
      if ((s.match(/; /g) || []).length > 2 && (s.match(/ = /g) || []).length > 2) return s.split('; ');
      return [s];
    });
  }

  // Position of a bracket that has no partner in s: ")" from the left, "(" from the right.
  function loose(s, close) {
    let depth = 0;
    const at = [...s].map((c, i) => [c, i]);
    for (const [c, i] of close ? at : at.reverse()) {
      if (c === (close ? '(' : ')')) depth++;
      else if (c === (close ? ')' : '(') && --depth < 0) return i;
    }
    return -1;
  }

  const chip = (s) => s.replace(/^(\s*)([\s\S]*?)(\s*)$/, (m, l, body, r) => (body ? l + '\uE010' + body + '\uE011' + r : m));

  function pathStart(s) { // "Open the shop and go to Settings" -> chip on "Settings"
    const open = loose(s, false);
    const tail = s.slice(open + 1);
    const note = tail.match(/ \([^()]*\)$/);
    const cut = (note ? tail.slice(0, note.index) : tail).split(STOPS).pop();
    const run = cut.match(/(?:[A-Z0-9\uE000][^\s]*)(?: (?:[A-Z0-9&\uE000][^\s]*|and|of|the|for))*$/);
    const last = run ? run[0] : cut.length < 28 ? cut : '';
    if (!last) return s;
    const from = s.length - (note ? note[0].length : 0) - last.length;
    return s.slice(0, from) + chip(s.slice(from));
  }

  function pathEnd(s) { // "Reports, e.g. C:\Arnon" -> chip on "Reports"
    const shut = loose(s, true);
    const part = shut < 0 ? s : s.slice(0, shut);
    const m = part.match(STOPS);
    const p = part.match(/ \((?!s\))/);
    const end = Math.min(m && m.index ? m.index : part.length, p ? p.index : part.length);
    const head = s.slice(0, end);
    return head.length < 50 ? chip(head) + s.slice(end) : s;
  }

  function menus(t) { // A > B > C
    if (!t.includes(' > ')) return t;
    const seg = t.split(' > ');
    return seg.map((s, i) => {
      if (i === 0) return pathStart(s);
      if (i === seg.length - 1) return pathEnd(s);
      const shut = loose(s, true);
      const stop = s.match(HARD);
      if (shut < 0 && !stop) return s.length < 64 ? chip(s) : s;
      const at = shut < 0 ? stop.index + 1 : shut; // one path ends here and the next one starts
      return pathEnd(s.slice(0, at)) + pathStart(s.slice(at));
    }).join('\uE012');
  }

  /* ctx: { titles: Map(id -> title), used: Set of words already explained in this guide } */
  function render(raw, ctx, { lead = true } = {}) {
    const held = [];
    const hold = (html) => '\uE000' + (held.push(html) - 1) + '\uE001';
    const code = (s) => hold(`<code data-copy="${esc(s)}" title="Copy" role="button" tabindex="0">${esc(s)}</code>`);
    let t = String(raw || '');

    const run = t.match(/^Run: (.+)$/);
    if (run) return `<span class="ln">Run this command:</span><code class="cmd" data-copy="${esc(run[1])}" title="Copy" role="button" tabindex="0">${esc(run[1])}</code>`;

    for (const re of CMD) t = t.replace(re, (m, c) => (m.startsWith('  ') ? ' ' : '') + code(c.trim()));
    t = t.replace(URL, (u) => hold(`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\//, '').replace(/^(.{44}).+$/, '$1…'))}</a>`));
    t = t.replace(QUOTE, (m, pre, a, b) => pre + (/^[A-Z]:\\|^HKEY/.test(a || b) ? code(a || b) : hold(`<b class="ui">${esc(a || b)}</b>`)));
    t = t.replace(PATH, (p) => code(p));
    t = t.replace(/\b[a-z][a-z0-9]*(?:-[a-z0-9]+)+\b/g, (id) => (ctx.titles.has(id) ? hold(`<button class="glink" data-id="${id}">${esc(ctx.titles.get(id))}</button>`) : id));

    t = t.replace(/ +(?=[.,;](?:\s|$))/g, '');

    let head = '';
    if (lead) {
      const c = t.match(CAPS);
      const m = t.match(LABEL);
      const big = c && /[A-Z]{4}/.test(c[1]) && !/^(NOTE|WARNING|IMPORTANT)$/.test(c[1]) && c[0].length < t.length;
      if (big) { head = calm(c[1]); t = t.slice(c[0].length).replace(/^[\s:-]+/, ''); }
      else if (m && !/^(NOTE|WARNING|IMPORTANT|Note)$/.test(m[1])) { head = m[1]; t = t.slice(m[0].length); }
    }
    const lines = t.length > 150 || / \| .* \| /.test(t) ? sentences(t) : [t];

    const words = (s) => { // plain text: explain a word the first time it appears
      let out = [s];
      for (const k in HELP) {
        if (ctx.used.has(k)) continue;
        out = out.flatMap((p) => {
          if (typeof p !== 'string' || ctx.used.has(k)) return [p];
          const m = p.match(HELP[k][0]);
          if (!m) return [p];
          ctx.used.add(k);
          return [p.slice(0, m.index), { k, w: m[0] }, p.slice(m.index + m[0].length)];
        });
      }
      return out.map((p) => (typeof p === 'string' ? esc(p) : `<button class="term" data-term="${p.k}" aria-expanded="false">${esc(p.w)}</button>`)).join('');
    };
    const html = lines.map((s) => {
      const warn = s.match(/^(NOTE|WARNING|IMPORTANT|CAUTION|EXCEPTION|Note)\b(?=[^a-z]*[:(])/);
      const body = menus(warn ? calm(warn[1]) + s.slice(warn[1].length) : s)
        .replace(/\s*(?:=>|->)\s*/g, ' → ')
        .split(/(\uE000\d+\uE001|[\uE010-\uE012])/)
        .map((p) => {
          if (p === '\uE010') return '<b class="nav">';
          if (p === '\uE011') return '</b>';
          if (p === '\uE012') return '<i class="sep" aria-label="then">›</i>';
          return p.charAt(0) === '\uE000' ? p : words(p);
        }).join('');
      return `<span class="ln${warn ? ' note' : ''}">${body.charAt(0) === '<' ? body : body.charAt(0).toUpperCase() + body.slice(1)}</span>`;
    }).join('');
    const fill = (x) => (/\uE000\d+\uE001/.test(x) ? fill(x.replace(/\uE000(\d+)\uE001/g, (m, n) => held[n])) : x);
    return fill((head ? `<b class="lead">${words(head)}</b>` : '') + html);
  }

  /* Plain text for WhatsApp and copy buttons: guide ids become guide names. */
  const plain = (s, titles) => String(s || '')
    .replace(/\b[a-z][a-z0-9]*(?:-[a-z0-9]+)+\b/g, (id) => (titles.has(id) ? `"${titles.get(id)}"` : id))
    .replace(/\s*(?:=>|->)\s*/g, ' → ');

  const help = (k) => (Object.hasOwn(HELP, k) ? { title: HELP[k][1], text: HELP[k][2] } : null);
  globalThis.KBGuide = { render, plain, help };
})();
