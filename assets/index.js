
(function(){
  'use strict';
  var list = document.getElementById('clan-list');
  if(!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll('.clan'));
  var search = document.getElementById('clan-search');
  var chipbox = document.getElementById('fchips');
  var chips = chipbox ? Array.prototype.slice.call(chipbox.querySelectorAll('.fchip')) : [];
  var notice = document.getElementById('prio-notice');
  var empty = document.getElementById('find-empty');
  var count = document.getElementById('find-count');
  var total = cards.length;
  var activeSurname = '';

  function norm(s){ return String(s == null ? '' : s).replace(/[\s\u3000]+/g, '').replace(/씨$/, '').toLowerCase(); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function slugOf(c){ return c.getAttribute('data-slug') || ''; }
  function snOf(c){ return c.getAttribute('data-surname') || ''; }
  function snList(c){ return (c.getAttribute('data-surname') || '').split('|'); }
  function nameOf(c){ return c.getAttribute('data-name') || ''; }
  function bySurname(sn){ return cards.filter(function(c){ return snList(c).indexOf(sn) >= 0; }); }
  function isKnownSurname(q){ return cards.some(function(c){ return snList(c).some(function(x){ return norm(x) === q; }); }); }
  function canonical(){ cards.forEach(function(c){ list.appendChild(c); }); }
  function orderBy(slugs){
    var map = {}; cards.forEach(function(c){ map[slugOf(c)] = c; });
    var seen = {};
    slugs.forEach(function(s){ if(map[s] && !seen[s]){ seen[s] = 1; list.appendChild(map[s]); } });
    cards.forEach(function(c){ if(!seen[slugOf(c)]) list.appendChild(c); });
  }

  // ── 1) ?c= / ?s= 우선 노출 ──
  var params = new URLSearchParams(location.search);
  var c = params.get('c'), s = params.get('s');
  var note = '', prio = null;
  var bySlug = {}; cards.forEach(function(x){ bySlug[slugOf(x)] = x; });
  if(c && bySlug[c]){
    var csns = snList(bySlug[c]);
    var same = cards.filter(function(x){ return snList(x).some(function(y){ return csns.indexOf(y) >= 0; }); }).map(slugOf);
    var sn = csns.length > 1 ? csns.join('·') : csns[0];
    prio = [c].concat(same.filter(function(x){ return x !== c; }));
    note = '<b>' + esc(nameOf(bySlug[c])) + '</b> 카드를 맨 앞에 두고' + (same.length > 1 ? ', 같은 ' + esc(sn) + '씨 가문을 바로 아래에 보여드려요.' : ' 보여드려요.');
  } else if(s && norm(s)){
    var q = norm(s);
    var hit = bySurname(q);
    if(hit.length){
      prio = hit.map(slugOf);
      note = '<b>' + esc(q) + '씨</b> 가문을 먼저 보여드려요.';
    } else {
      note = '아직 ‘' + esc(s) + '’씨 가문 카드는 준비 중이에요. 전체 카드를 보여드릴게요.';
    }
  }
  if(note && notice){
    notice.innerHTML = note + ' <a href="./">전체 순서로 보기</a>';
    notice.hidden = false;
  }
  if(prio && prio.length) orderBy(prio);

  // ── 2) 검색 + 성씨 필터 ──
  function applyFilter(){
    var q = norm(search ? search.value : '');
    var snOnly = q && isKnownSurname(q);
    var shown = 0;
    cards.forEach(function(card){
      var ok = true;
      if(activeSurname && snList(card).indexOf(activeSurname) < 0) ok = false;
      if(ok && q){
        if(snOnly) ok = snList(card).some(function(x){ return norm(x) === q; });
        else ok = (card.getAttribute('data-search') || '').indexOf(q) >= 0;
      }
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    if(empty) empty.hidden = shown !== 0;
    if(count){
      count.textContent = (!q && !activeSurname) ? ('가문 카드 ' + total + '종') : ('가문 카드 ' + total + '종 가운데 ' + shown + '종');
    }
  }

  function syncURL(){
    try{
      var u = location.pathname + (activeSurname ? '?s=' + encodeURIComponent(activeSurname) : '');
      history.replaceState(null, '', u + location.hash);
    }catch(e){}
  }

  function setChip(sn){
    activeSurname = sn;
    chips.forEach(function(b){
      var on = (b.getAttribute('data-surname') || '') === sn;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(search) search.value = '';
    if(!sn) canonical();
    applyFilter();
    syncURL();
  }

  chips.forEach(function(b){
    b.addEventListener('click', function(){ setChip(b.getAttribute('data-surname') || ''); });
  });
  if(search){
    search.addEventListener('input', applyFilter);
    search.addEventListener('search', applyFilter);
  }
  applyFilter();
})();
