(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `
  <div class="card">
    <h2>${esc(L.t1||'')}</h2>
    <div class="field"><label>${esc(L.url||'')}</label>
      <input type="text" id="url" placeholder="${esc(L.phUrl||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url" dir="ltr"></div>
    <div class="field"><label>${esc(L.size||'')}</label>
      <div class="seg" id="size">
        <button data-v="240">240 px</button>
        <button data-v="320" class="on">320 px</button>
        <button data-v="480">480 px</button>
      </div></div>
    <div class="field"><label>${esc(L.level||'')}</label>
      <div class="seg" id="lvl">
        <button data-v="L">L · 7%</button>
        <button data-v="M" class="on">M · 15%</button>
        <button data-v="Q">Q · 25%</button>
        <button data-v="H">H · 30%</button>
      </div></div>
  </div>
  <div class="card">
    <h2>${esc(L.t2||'')}</h2>
    <div class="qrbox"><canvas id="qr" width="320" height="320"></canvas></div>
    <div class="note" id="payload" style="word-break:break-all"></div>
    <div class="row" style="margin-top:10px">
      <button class="btn ghost" id="cp">${esc(T('copy'))}</button>
      <button class="btn grad" id="dl">${esc(T('download'))}</button>
    </div>
    <div class="err" id="err"></div>
    <div class="note">${esc(L.hint||'')}</div>
  </div>`;
  let size = 320, lvl = 'M', value = '', finalUrl = '';
  function normalize(){
    let v = $('#url').value.trim();
    if(!v) return {err: 'empty'};
    if(/\s/.test(v)) return {err: 'bad'};
    if(!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(v)) v = 'https://' + v;
    try{
      const u = new URL(v);
      if(!u.hostname || (u.hostname.indexOf('.') < 0 && u.hostname !== 'localhost')) return {err: 'bad'};
      return {url: u.href};
    }catch(e){ return {err: 'bad'}; }
  }
  function draw(url){
    const cv = $('#qr'), ctx = cv.getContext('2d');
    if(!url){ ctx.clearRect(0,0,cv.width,cv.height); return; }
    const qr = qrcode(0, lvl); qr.addData(url, 'Byte'); qr.make();
    const n = qr.getModuleCount(), quiet = 4, total = n + quiet*2;
    const cell = Math.max(2, Math.floor(size/total));
    const dim = cell * total;
    cv.width = dim; cv.height = dim; cv.style.width = 'min(240px, 100%)'; cv.style.height = 'auto';
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,dim,dim);
    ctx.fillStyle = '#000000';
    for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(qr.isDark(r,c)) ctx.fillRect((c+quiet)*cell, (r+quiet)*cell, cell, cell);
  }
  function sync(){
    const err = $('#err');
    err.style.display = 'none';
    const r = normalize();
    if(r.err === 'empty'){
      value = ''; finalUrl = ''; $('#payload').textContent = ''; draw('');
      err.style.display = 'block'; err.textContent = L.empty || T('err');
      return;
    }
    if(r.err === 'bad'){
      value = ''; finalUrl = ''; $('#payload').textContent = ''; draw('');
      err.style.display = 'block'; err.textContent = L.errUrl || T('err');
      return;
    }
    try{
      finalUrl = r.url; value = r.url;
      draw(r.url);
      $('#payload').textContent = (L.payload||'') + ' ' + r.url;
    }catch(e){
      value = ''; $('#payload').textContent = '';
      const cv = $('#qr'); cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
      err.style.display = 'block'; err.textContent = L.big || T('err');
    }
  }
  function seg(id, fn){ $$('#'+id+' button').forEach(b => b.onclick = function(){ $$('#'+id+' button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); fn(b.dataset.v); }); }
  seg('size', v => { size = +v; sync(); });
  seg('lvl', v => { lvl = v; sync(); });
  $('#url').addEventListener('input', sync);
  $('#cp').onclick = function(){ if(value) copyText(value); else toast(T('err')); };
  $('#dl').onclick = function(){ if(!value){ toast(T('err')); return; } const cv = $('#qr'); cv.toBlob(function(b){ if(b) saveBlob(b, 'url-qr.png'); }, 'image/png'); };
  const D = CFG.demo || {};
  if(isDemo()){ $('#url').value = D.url || CFG.demoText || 'https://example.com'; }
  sync();
})();
