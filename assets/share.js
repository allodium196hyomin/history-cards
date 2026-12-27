
(function(){
  function copyText(t){
    try{
      if(navigator.clipboard && window.isSecureContext){ return navigator.clipboard.writeText(t).then(function(){return true;}, function(){return legacy(t);}); }
    }catch(e){}
    return Promise.resolve(legacy(t));
  }
  function legacy(t){
    try{
      var ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.top='0'; ta.style.left='0'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0,t.length);
      var ok=document.execCommand('copy'); document.body.removeChild(ta); return ok;
    }catch(e){ return false; }
  }
  var timer=null;
  function toast(msg){
    var el=document.getElementById('toast'); if(!el) return;
    el.textContent=msg; el.classList.add('show');
    clearTimeout(timer); timer=setTimeout(function(){ el.classList.remove('show'); }, 3200);
  }
  document.querySelectorAll('[data-share]').forEach(function(b){
    b.addEventListener('click', function(){
      var url=b.getAttribute('data-url'), title=b.getAttribute('data-title')||document.title;
      copyText(url).then(function(ok){
        if(ok){ toast('링크가 복사됐어요! 가족 단톡방에 붙여넣어 보내세요.'); }
        else if(navigator.share){ navigator.share({title:title, url:url}).catch(function(){}); }
        else { window.prompt('아래 주소를 길게 눌러 복사하세요', url); }
      });
    });
  });
})();
