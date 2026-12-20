(function(){
  "use strict";
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var el = function(tag, cls, text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };

  document.querySelectorAll("[data-play]").forEach(function(a){ a.href = PLAY_URL; });

  function tabs(box, names, cur, onPick){
    names.forEach(function(n){
      var b = el("button","tab"+(n===cur?" on":""), n); b.type = "button";
      b.addEventListener("click", function(){
        box.querySelectorAll(".tab").forEach(function(x){ x.classList.toggle("on", x===b); });
        onPick(n);
      });
      box.appendChild(b);
    });
  }

  /* 인물 */
  var GRADE = {"3학년":"3학년","2학년":"2학년","1-A 백은반":"1-A","1-B 청철반":"1-B"};
  var PEOPLE = MAIN.map(function(m){
    return { n:m.n, full:m.full, g:"메인", gs:[GRADE[m.aff.split(" · ")[0]]], aff:m.aff+" · "+m.rank, title:m.title, ex:EX_MAIN, first:"능력",
      rows:[["속성",m.elem],["범람증",m.overload],["집착 방식",m.way],["필살기",m.skill]], line:m.line };
  }).concat(CAST.map(function(c){
    var ex = exOf(c.n), rows = [];
    if(c.skill) rows.push(["기술",c.skill]);
    rows.push(["기록",c.d]);
    return { n:c.n, full:c.full, g:c.g, aff:c.aff, title:c.title, ex:ex,
      first: ex.indexOf("능력")>=0 ? "능력" : ex.indexOf("기본")>=0 ? "기본" : "도감", rows:rows, line:"" };
  }));

  var grid = $("#grid"), shown = PEOPLE;
  function drawPeople(g){
    shown = g==="전체" ? PEOPLE : PEOPLE.filter(function(p){ return p.g===g || (p.gs && p.gs.indexOf(g)>=0); });
    grid.textContent = "";
    shown.forEach(function(p, i){
      var b = el("button","card"); b.type = "button"; b.setAttribute("aria-label", p.full);
      var img = el("img"); img.loading = "lazy"; img.alt = p.full; img.width = 640; img.height = 438;
      img.src = "site/t/ac/"+p.n+"_"+p.first+".webp";
      b.appendChild(img);
      b.addEventListener("click", function(){ openModal(i); });
      grid.appendChild(b);
    });
  }
  tabs($("#filters"), CAST_GROUPS, "메인", drawPeople);
  drawPeople("메인");

  /* 던전 */
  var den = $("#den"), denGrid = $("#denGrid"), denImg = $("#denImg");
  function drawDen(name){
    var d = DUNGEONS.filter(function(x){ return x.n===name; })[0];
    den.classList.toggle("solo", !d.bg);
    $("#denPlace").hidden = !d.bg;
    if(d.bg){ denImg.src = "bg/"+d.bg+".webp"; denImg.alt = d.n; }
    denGrid.textContent = "";
    d.m.forEach(function(m){
      var b = el("button","mon"); b.type = "button"; b.setAttribute("aria-label", m);
      var img = el("img"); img.loading = "lazy"; img.alt = m; img.width = 640; img.height = 438;
      img.src = "site/t/m/"+m+".webp";
      b.appendChild(img);
      b.addEventListener("click", function(){ openLight("m/"+m+".webp", m); });
      denGrid.appendChild(b);
    });
  }
  tabs($("#dtabs"), DUNGEONS.map(function(d){ return d.n; }), DUNGEONS[0].n, drawDen);
  drawDen(DUNGEONS[0].n);

  /* 창 두 개: 인물 창, 큰 그림 */
  var modal = $("#modal"), light = $("#light"), mImg = $("#mImg"), mChips = $("#mChips"), idx = 0, pushed = false;

  function show(p, e){
    mImg.style.opacity = ".35";
    var src = "ac/"+p.n+"_"+e+".webp", pre = new Image();
    pre.onload = pre.onerror = function(){ mImg.src = src; mImg.style.opacity = "1"; };
    pre.src = src;
    mImg.alt = p.full+" "+e;
    mChips.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on", b.textContent===e); });
  }
  function fill(i){
    idx = (i + shown.length) % shown.length;
    var p = shown[idx];
    $("#mAff").textContent = p.aff;
    $("#mName").textContent = p.full;
    $("#mTitle").textContent = p.title ? "「"+p.title+"」" : "";
    var rows = $("#mRows"); rows.textContent = "";
    p.rows.forEach(function(r){
      var d = el("div"); d.appendChild(el("dt","",r[0])); d.appendChild(el("dd","",r[1])); rows.appendChild(d);
    });
    var q = $("#mLine"); q.hidden = !p.line; q.textContent = p.line ? "“"+p.line+"”" : "";
    mChips.textContent = "";
    p.ex.forEach(function(e){
      var b = el("button","",e); b.type = "button";
      b.addEventListener("click", function(){ show(p, e); });
      mChips.appendChild(b);
    });
    mChips.hidden = p.ex.length < 2;
    mImg.src = "site/t/ac/"+p.n+"_"+p.first+".webp";
    show(p, p.first);
    $(".modal-box").scrollTop = 0;
  }
  function opened(){
    document.body.style.overflow = "hidden";
    if(!pushed){ history.pushState({layer:1}, ""); pushed = true; }
  }
  function openModal(i){ fill(i); modal.hidden = false; opened(); }
  function openLight(src, alt){ var im = $("#lImg"); im.src = src; im.alt = alt; light.hidden = false; opened(); }
  function closeAll(fromPop){
    if(modal.hidden && light.hidden) return;
    modal.hidden = true; light.hidden = true;
    document.body.style.overflow = "";
    if(pushed && !fromPop) history.back();
    pushed = false;
  }
  document.querySelectorAll("[data-close],[data-lclose]").forEach(function(x){ x.addEventListener("click", function(){ closeAll(false); }); });
  $("#lImg").addEventListener("click", function(){ closeAll(false); });
  window.addEventListener("popstate", function(){ closeAll(true); });
  $("#mPrev").addEventListener("click", function(){ fill(idx-1); });
  $("#mNext").addEventListener("click", function(){ fill(idx+1); });
  document.addEventListener("keydown", function(e){
    if(e.key==="Escape") closeAll(false);
    if(modal.hidden) return;
    if(e.key==="ArrowLeft") fill(idx-1);
    if(e.key==="ArrowRight") fill(idx+1);
  });
})();
