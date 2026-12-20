(function(){
  "use strict";
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var el = function(tag, cls, text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };

  document.querySelectorAll("[data-play]").forEach(function(a){ a.href = PLAY_URL; });

  /* 인물 목록: 메인 여섯 + 서른여섯 */
  var PEOPLE = MAIN.map(function(m){
    return { n:m.n, full:m.full, g:"메인", aff:m.aff+" · "+m.rank, title:m.title, d:m.wayDesc, ex:EX_MAIN, first:m.first,
      rows:[["속성",m.elem],["과부하",m.overload],["당신을 부르는 말",m.call],["집착 방식",m.way],["갭",m.gap],["필살기",m.skill]], line:m.line };
  }).concat(CAST.map(function(c){
    var ex = exOf(c.n), rows = [];
    if(c.title) rows.push(["칭호","「"+c.title+"」"]);
    if(c.skill) rows.push(["기술",c.skill]);
    rows.push(["기록",c.d]);
    return { n:c.n, full:c.full, g:c.g, aff:c.aff, title:c.title, d:c.d, ex:ex,
      first: ex.indexOf("기본")>=0 ? "기본" : ex.indexOf("능력")>=0 ? "능력" : "도감", rows:rows, line:"" };
  }));

  var grid = $("#grid"), filters = $("#filters"), cur = "메인", shown = PEOPLE;

  function draw(){
    shown = cur==="전체" ? PEOPLE : PEOPLE.filter(function(p){ return p.g===cur; });
    grid.textContent = "";
    shown.forEach(function(p, i){
      var b = el("button","card"); b.type = "button";
      var pic = el("div","pic"), img = el("img");
      img.loading = "lazy"; img.alt = p.full; img.width = 640; img.height = 438;
      img.src = "site/t/ac/"+p.n+"_"+p.first+".webp";
      pic.appendChild(img); b.appendChild(pic);
      var meta = el("div","meta");
      var t = meta;
      t.appendChild(el("div","aff",p.aff));
      var nm = el("div","nm",p.full);
      if(p.title) nm.appendChild(el("small","", "「"+p.title+"」"));
      t.appendChild(nm); b.appendChild(meta);
      b.appendChild(el("p","one",p.d));
      var open = el("div","open");
      open.appendChild(el("span","", p.g==="메인" ? "표정 "+p.ex.length+"컷 열기" : p.ex.length>1 ? "이미지 "+p.ex.length+"컷 열기" : "기록 열기"));
      open.appendChild(el("span","", "+"));
      b.appendChild(open);
      b.addEventListener("click", function(){ openModal(i); });
      grid.appendChild(b);
    });
  }

  CAST_GROUPS.forEach(function(g){
    var c = el("button","chip"+(g===cur?" on":""), g); c.type = "button";
    c.addEventListener("click", function(){
      cur = g;
      filters.querySelectorAll(".chip").forEach(function(x){ x.classList.toggle("on", x===c); });
      draw();
    });
    filters.appendChild(c);
  });
  draw();

  /* 인물 창 */
  var modal = $("#modal"), mImg = $("#mImg"), mChips = $("#mChips"), idx = 0, opened = false;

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
      if(p.g!=="메인" && r[0]==="칭호") return;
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

  function openModal(i){
    fill(i);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if(!opened){ history.pushState({m:1}, ""); opened = true; }
  }
  function closeModal(fromPop){
    if(modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if(opened && !fromPop) history.back();
    opened = false;
  }
  modal.querySelectorAll("[data-close]").forEach(function(x){ x.addEventListener("click", function(){ closeModal(false); }); });
  window.addEventListener("popstate", function(){ closeModal(true); });
  $("#mPrev").addEventListener("click", function(){ fill(idx-1); });
  $("#mNext").addEventListener("click", function(){ fill(idx+1); });
  document.addEventListener("keydown", function(e){
    if(modal.hidden) return;
    if(e.key==="Escape") closeModal(false);
    if(e.key==="ArrowLeft") fill(idx-1);
    if(e.key==="ArrowRight") fill(idx+1);
  });
})();
