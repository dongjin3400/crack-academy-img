/* 벨라르크 학생회 기록실 · 동작 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = (n, e) => `site/t/ac/${n}_${e}.webp`;   // 작은 그림
  const F = (n, e) => `ac/${n}_${e}.webp`;          // 원본
  const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mainOf = n => MAIN.find(m => m.n === n);

  /* 플레이 링크 */
  $$("[data-play]").forEach(a => a.href = PLAY_URL);

  /* 메뉴 */
  const burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", e => { if (e.target.tagName === "A") { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

  /* 등장 효과 · 메뉴 표시 · 떠 있는 버튼 */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  const watch = () => $$(".reveal:not(.in)").forEach(x => io.observe(x));
  const links = $$(".menu a");
  const secIo = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => secIo.observe(s));

  /* 숫자 */
  const cIo = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cIo.unobserve(e.target);
    const to = +e.target.dataset.count, t0 = performance.now(), d = 1100;
    const step = t => { const p = Math.min(1, (t - t0) / d); e.target.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) $$("[data-count]").forEach(x => cIo.observe(x));

  /* 그림 바꾸기 */
  function swap(img, src, alt) {
    if (img.dataset.src === src) return;
    img.dataset.src = src; img.classList.add("sw");
    const pre = new Image();
    pre.onload = pre.onerror = () => { if (img.dataset.src !== src) return; img.src = src; img.alt = alt || ""; img.classList.remove("sw"); };
    pre.src = src;
  }
  function thumbs(box, n, list, cur, onPick) {
    box.innerHTML = "";
    list.forEach(e => {
      const b = el("button", "th" + (e === cur ? " on" : ""), `<img src="${T(n, e)}" alt="" loading="lazy"><span>${e}</span>`);
      b.type = "button"; b.setAttribute("aria-label", `${n} ${e}`);
      b.addEventListener("click", () => { $$(".th", box).forEach(x => x.classList.remove("on")); b.classList.add("on"); onPick(e); });
      box.appendChild(b);
    });
    box.scrollLeft = 0;
  }

  /* ── 여섯 ── */
  const sixBox = $("#sixBox"), sixTabs = $("#sixTabs"), sixImg = $("#sixImg"), sixThumbs = $("#sixThumbs"), sixInfo = $("#sixInfo");
  MAIN.forEach((m, i) => {
    const b = el("button", "six-tab", `<span class="face" style="background-image:url('${T(m.n, "기본")}')"></span><b>${m.n}</b><small>${esc(m.title)}</small>`);
    b.type = "button"; b.style.setProperty("--tc", m.color); b.setAttribute("role", "tab");
    b.addEventListener("click", () => showSix(i));
    sixTabs.appendChild(b);
  });
  function showSix(i, ex) {
    const m = MAIN[i];
    $$(".six-tab", sixTabs).forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i); });
    sixBox.style.setProperty("--c", m.color);
    const cur = ex || m.first;
    swap(sixImg, F(m.n, cur), `${m.full} ${cur}`);
    thumbs(sixThumbs, m.n, EX_MAIN, cur, e => swap(sixImg, F(m.n, e), `${m.full} ${e}`));
    sixInfo.innerHTML = `
      <p class="six-rank">${m.sym} ${esc(m.rank)} · ${esc(m.aff)}</p>
      <h3 class="six-name">${esc(m.full)}</h3>
      <p class="six-title">「${esc(m.title)}」 · ${esc(m.elem)}</p>
      <p class="six-line">"${esc(m.line)}"</p>
      <dl class="six-dl">
        <div><dt>과부하</dt><dd>${esc(m.overload)}</dd></div>
        <div><dt>집착 방식</dt><dd><b>${esc(m.way)}.</b> ${esc(m.wayDesc)}</dd></div>
        <div><dt>갭</dt><dd>${esc(m.gap)}</dd></div>
        <div><dt>호칭</dt><dd>${esc(m.call)}</dd></div>
        <div><dt>필살기</dt><dd><b>${esc(m.skill)}</b></dd></div>
      </dl>
      <div class="memo"><p>${esc(m.memo)}<i>${esc(m.by)}</i></p></div>`;
  }
  showSix(0);

  /* ── 팀 신청서 ── */
  const slotsBox = $("#slots"), jealList = $("#jealList"), form = $(".form"), formState = $("#formState"), jealCta = $("#jealCta");
  const picked = {};
  TEAM_SLOTS.forEach(s => {
    const row = el("div", "slot", `<em>${s.label}</em><div class="pick"></div>`);
    s.opts.forEach(n => {
      const c = el("button", "chip", esc(FULL[n]));
      c.type = "button"; c.dataset.n = n;
      c.addEventListener("click", () => { picked[s.key] = picked[s.key] === n ? null : n; drawTeam(); });
      $(".pick", row).appendChild(c);
    });
    row.dataset.key = s.key; slotsBox.appendChild(row);
  });
  function drawTeam() {
    $$(".slot[data-key]", slotsBox).forEach(r => $$(".chip", r).forEach(c => c.classList.toggle("on", picked[r.dataset.key] === c.dataset.n)));
    const chosen = TEAM_SLOTS.map(s => picked[s.key]).filter(Boolean);
    const left = TEAM_SLOTS.length - chosen.length;
    // 그 칸이 채워졌는데 뽑히지 못한 여섯만 질투 대기에 오른다
    const waiting = [];
    TEAM_SLOTS.forEach(s => { if (picked[s.key]) s.opts.forEach(n => { if (n !== picked[s.key] && JEALOUS[n]) waiting.push(n); }); });
    jealList.innerHTML = "";
    if (!waiting.length) jealList.appendChild(el("li", "empty", chosen.length ? "이번엔 아무도 밀려나지 않았다." : "아직 아무도 없다."));
    waiting.forEach(n => {
      const m = mainOf(n);
      const li = el("li", "", `<span class="face" style="background-image:url('${T(n, "질투")}');--tc:${m.color}"></span><div><b>${esc(m.full)}</b><span>${esc(JEALOUS[n])}</span></div>`);
      jealList.appendChild(li);
    });
    form.classList.toggle("done", left === 0);
    formState.textContent = left ? `빈칸 ${left}` : "서명 완료 · 3월 6일 17:58 제출";
    jealCta.hidden = left !== 0;
  }
  $("#formReset").addEventListener("click", () => { Object.keys(picked).forEach(k => picked[k] = null); drawTeam(); });
  drawTeam();

  /* ── 인물 명부 ── */
  const castGrid = $("#castGrid"), castChips = $("#castChips"), castSearch = $("#castSearch"), castNone = $("#castNone");
  let castG = "전체", castView = CAST.slice();
  CAST_GROUPS.forEach(g => {
    const cnt = g === "전체" ? CAST.length : CAST.filter(c => c.g === g).length;
    const c = el("button", "chip" + (g === "전체" ? " on" : ""), `${g === "봉인" ? "기록 봉인" : g} <b>${cnt}</b>`);
    c.type = "button";
    c.addEventListener("click", () => { castG = g; $$(".chip", castChips).forEach(x => x.classList.remove("on")); c.classList.add("on"); drawCast(); });
    castChips.appendChild(c);
  });
  castSearch.addEventListener("input", drawCast);
  function drawCast() {
    const q = castSearch.value.trim();
    castView = CAST.filter(c => (castG === "전체" || c.g === castG) && (!q || (c.full + c.title + c.skill + c.aff).includes(q)));
    castGrid.innerHTML = "";
    castView.forEach((c, i) => {
      const n = exOf(c.n).length;
      const b = el("button", "card reveal" + (c.sealed ? " sealed" : ""), `
        <span class="cnt">${n}컷</span>
        <span class="ph"><img src="${T(c.n, "도감")}" alt="${esc(c.full)}" loading="lazy"></span>
        <span class="tx"><span class="ti">${c.title ? "「" + esc(c.title) + "」" : "&nbsp;"}</span><h4>${esc(c.full)}</h4><p class="af">${esc(c.aff)}</p><p class="ds">${esc(c.d)}</p></span>`);
      b.type = "button"; b.style.transitionDelay = Math.min(i, 11) * 35 + "ms";
      b.addEventListener("click", () => openCast(i));
      castGrid.appendChild(b);
    });
    castNone.hidden = castView.length > 0;
    watch();
  }
  drawCast();

  /* 인물 창 */
  const modal = $("#modal"), mImg = $("#mImg"), mThumbs = $("#mThumbs");
  let mIdx = 0, mList = [];
  function fillModal(c) {
    const list = c.list || exOf(c.n), cur = c.cur || list[0];
    $(".modal-box", modal).style.setProperty("--c", c.color || "#d8b96a");
    mImg.dataset.src = ""; swap(mImg, F(c.n, cur), `${c.full} ${cur}`);
    thumbs(mThumbs, c.n, list, cur, e => swap(mImg, F(c.n, e), `${c.full} ${e}`));
    mThumbs.hidden = list.length < 2;
    $("#mAff").textContent = c.aff;
    $("#mName").textContent = c.full;
    $("#mTitle").textContent = c.title ? `「${c.title}」` : "";
    $("#mDesc").textContent = c.d || "";
    $("#mSkill").innerHTML = c.skill ? `기술 <b>${esc(c.skill)}</b>` : "";
    $(".modal-box", modal).scrollTop = 0;
  }
  function openCast(i, list) { mList = list || castView; mIdx = i; fillModal(mList[mIdx]); openLayer(modal); $(".m-nav", modal).hidden = mList.length < 2; }
  $("#mPrev").addEventListener("click", () => { mIdx = (mIdx - 1 + mList.length) % mList.length; fillModal(mList[mIdx]); });
  $("#mNext").addEventListener("click", () => { mIdx = (mIdx + 1) % mList.length; fillModal(mList[mIdx]); });

  /* 랭킹 명판 → 인물 */
  $$(".plates li[data-to]").forEach(li => li.addEventListener("click", () => {
    const n = li.dataset.to, i = MAIN.findIndex(m => m.n === n);
    if (i >= 0) { showSix(i); $("#six").scrollIntoView(); return; }
    const c = CAST.find(x => x.n === n); if (c) openCast(0, [c]);
  }));

  /* ── 도감 ── */
  const monGrid = $("#monGrid"), placeGrid = $("#placeGrid"), gradeChips = $("#gradeChips"), zoneChips = $("#zoneChips");
  const PT = Object.fromEntries(GRADES.map(g => [g.g, g.pt]));
  let monG = "전체", zone = "전체", monView = [], placeView = [];
  const unveiled = new Set();
  function chipRow(box, names, label, onPick) {
    names.forEach((g, k) => {
      const c = el("button", "chip" + (k === 0 ? " on" : ""), label(g)); c.type = "button";
      c.addEventListener("click", () => { $$(".chip", box).forEach(x => x.classList.remove("on")); c.classList.add("on"); onPick(g); });
      box.appendChild(c);
    });
  }
  chipRow(gradeChips, ["전체", ...GRADES.map(g => g.g)], g => g === "전체" ? "전체" : `${g} <b>${PT[g]}점</b>`, g => { monG = g; drawMon(); });
  chipRow(zoneChips, ["전체", "학원", "수습 미궁", "안개숲", "고대 유적"], g => g, g => { zone = g; drawPlace(); });
  function drawMon() {
    monView = MONSTERS.filter(m => monG === "전체" || m.g === monG);
    monGrid.innerHTML = "";
    monView.forEach((m, i) => {
      const veil = m.g === "이변" && !unveiled.has(m.n);
      const b = el("button", "cx reveal" + (veil ? " veil" : ""), `<img src="site/t/m/${m.n}.webp" alt="${m.n}" loading="lazy"><span class="cap"><b><span class="gr g-${m.g}">${m.g}</span>${veil ? "？？？" : m.n}</b><i>${PT[m.g]}점 · ${m.at}</i></span>`);
      b.type = "button"; b.style.transitionDelay = Math.min(i, 11) * 30 + "ms";
      b.addEventListener("click", () => {
        if (m.g === "이변" && !unveiled.has(m.n)) { unveiled.add(m.n); b.classList.remove("veil"); $(".cap b", b).lastChild.textContent = m.n; return; }
        openLb(monView.filter(x => x.g !== "이변" || unveiled.has(x.n)).map(x => ({ src: `m/${x.n}.webp`, cap: x.n, sub: `${x.g} · ${PT[x.g]}점` })), m.n);
      });
      monGrid.appendChild(b);
    });
    watch();
  }
  function drawPlace() {
    placeView = PLACES.filter(p => zone === "전체" || p.z === zone);
    placeGrid.innerHTML = "";
    placeView.forEach((p, i) => {
      const b = el("button", "cx reveal", `<img src="site/t/bg/${p.n}.webp" alt="${p.n}" loading="lazy"><span class="cap"><b>${p.n}</b><i>${p.z}</i></span>`);
      b.type = "button"; b.style.transitionDelay = Math.min(i, 11) * 30 + "ms";
      b.addEventListener("click", () => openLb(placeView.map(x => ({ src: `bg/${x.n}.webp`, cap: x.n, sub: x.z })), p.n));
      placeGrid.appendChild(b);
    });
    watch();
  }
  drawMon(); drawPlace();
  $$(".tab").forEach(t => t.addEventListener("click", () => {
    $$(".tab").forEach(x => { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
    $$(".pane").forEach(p => p.classList.toggle("on", p.id === "pane-" + t.dataset.tab));
    watch();
  }));

  /* 그림 크게 보기 */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let lbList = [], lbIdx = 0;
  function lbShow() { const x = lbList[lbIdx]; lbImg.src = x.src; lbImg.alt = x.cap; lbCap.innerHTML = `${esc(x.cap)}<i>${esc(x.sub)}</i>`; }
  function openLb(list, name) { lbList = list; lbIdx = Math.max(0, list.findIndex(x => x.cap === name)); lbShow(); openLayer(lb); }
  $("#lbPrev").addEventListener("click", () => { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; lbShow(); });
  $("#lbNext").addEventListener("click", () => { lbIdx = (lbIdx + 1) % lbList.length; lbShow(); });

  /* 창 열고 닫기 (뒤로 가기로도 닫힌다) */
  let layer = null;
  function openLayer(x) { if (layer === x) return; layer = x; x.hidden = false; document.body.classList.add("lock"); history.pushState({ layer: 1 }, ""); }
  function closeLayer(fromPop) { if (!layer) return; layer.hidden = true; layer = null; document.body.classList.remove("lock"); if (!fromPop) history.back(); }
  addEventListener("popstate", () => closeLayer(true));
  $$("[data-close]").forEach(x => x.addEventListener("click", () => closeLayer()));
  addEventListener("keydown", e => {
    if (!layer) return;
    if (e.key === "Escape") closeLayer();
    if (e.key === "ArrowLeft") (layer === lb ? $("#lbPrev") : $("#mPrev")).click();
    if (e.key === "ArrowRight") (layer === lb ? $("#lbNext") : $("#mNext")).click();
  });

  watch();
})();
