(function(){
  var stage=document.getElementById('stage');
  var slides=Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var bar=document.getElementById('bar'),dotsEl=document.getElementById('dots');
  var cur=0;
  function fit(){
    var s=Math.min(window.innerWidth/1600,(window.innerHeight-34)/900);
    stage.style.transform='translate('+(-800*s)+'px,'+(-450*s-12)+'px) scale('+s+')';
  }
  var cols=['#7ee8c7','#8fd3ff','#ffb996','#ffe66d','#ff9ecb','#c3a6ff'];
  slides.forEach(function(sl,i){
    for(var k=0;k<7;k++){
      var b=document.createElement('div');b.className='bub';
      var sz=60+Math.round(((i*7+k*37)%11)*14);
      b.style.cssText='width:'+sz+'px;height:'+sz+'px;background:'+cols[(i+k)%cols.length]+';left:'+((k*227+i*91)%1500)+'px;top:'+((k*173+i*59)%800)+'px;animation-duration:'+(6+(k%4)*2)+'s;animation-delay:-'+(k*1.3)+'s';
      sl.insertBefore(b,sl.firstChild);
    }
    var d=document.createElement('i');d.addEventListener('click',function(){go(i);});dotsEl.appendChild(d);
  });
  function go(n,fromHash){
    n=Math.max(0,Math.min(slides.length-1,n));
    slides.forEach(function(sl,i){sl.classList.toggle('on',i===n);});
    [].forEach.call(dotsEl.children,function(d,i){d.classList.toggle('on',i===n);});
    cur=n;bar.style.width=((n+1)/slides.length*100)+'%';
    if(!fromHash){try{history.replaceState(null,'','#s'+(n+1));}catch(e){try{location.hash='s'+(n+1);}catch(_){}}}
  }
  function fromHash(){var m=/^#s(\d+)$/.exec(location.hash);go(m?parseInt(m[1],10)-1:0,true);}
  window.addEventListener('hashchange',fromHash);
  window.addEventListener('resize',fit);
  document.getElementById('next').onclick=function(){go(cur+1);};
  document.getElementById('prev').onclick=function(){go(cur-1);};
  document.addEventListener('keydown',function(e){
    var k=e.key;
    if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();go(cur+1);}
    else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();go(cur-1);}
    else if(k==='Home')go(0);else if(k==='End')go(slides.length-1);
    else if((k===' '||k==='Enter')&&e.target===document.body){e.preventDefault();go(cur+1);}
  });
  /* click anywhere: left 30% = back, elsewhere = next; right-click = back */
  function isCtl(t){return t.closest&&t.closest('button,a,input,select,textarea,label,#dots,#prev,#next');}
  document.addEventListener('click',function(e){
    if(e.button!==0||isCtl(e.target))return;
    var sel=window.getSelection&&window.getSelection();if(sel&&String(sel).length)return;
    go(cur+(e.clientX<window.innerWidth*0.3?-1:1));
  });
  document.addEventListener('contextmenu',function(e){
    if(isCtl(e.target))return;
    e.preventDefault();go(cur-1);
  });
  var tx=null;
  document.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;},{passive:true});
  document.addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(d)>60)go(cur+(d<0?1:-1));},{passive:true});

  /* auto demo */
  var doorsEl=document.getElementById('doors'),capEl=document.getElementById('cap'),tagEl=document.getElementById('freeTag');
  var info={free:['ว่าง','d-g',''],used:['มีคนใช้','d-r',''],verify:['ยืนยันตัวตน','d-b',' bk'],warn:['ประตูไม่สนิท','d-y',' bk'],repair:['ปิดซ่อม','d-x','']};
  var st,act,timers=[];
  function nn(i){return String(i+1).padStart(2,'0');}
  function render(){
    doorsEl.innerHTML='';
    st.forEach(function(s,i){
      var d=document.createElement('div');d.className='door s-'+s+(i===act?' act':'');
      d.innerHTML='<div class="row" style="justify-content:space-between"><span class="n">'+nn(i)+'</span><i class="dot '+info[s][1]+info[s][2]+'"></i></div><span class="w">'+info[s][0]+'</span>';
      doorsEl.appendChild(d);
    });
    tagEl.textContent='ว่าง '+st.filter(function(s){return s==='free';}).length+'/'+st.length;
  }
  var script=[
    [0,function(){st=['free','used','free','free','free','repair'];act=-1;return 'เริ่มต้น: ว่าง 4 ช่อง · ช่อง 02 มีคนใช้ · ช่อง 06 ปิดซ่อม';}],
    [2400,function(){act=0;return 'ผู้ใช้เลือกช่อง 01 ในเว็บ (0 บาท) และตั้ง PIN';}],
    [4800,function(){st[0]='verify';return 'ตู้ปลดล็อก ใส่ของ แล้วปิดประตู';}],
    [7200,function(){st[0]='used';return 'ประตูสนิท น้ำหนักเพิ่ม → ไฟแดง';}],
    [9800,function(){act=1;st[1]='verify';return 'กด PIN ถูก แล้วสแกนหน้า → ไฟน้ำเงิน';}],
    [12400,function(){st[1]='free';act=-1;return 'ผ่านทั้งสองขั้น ตู้เปิด หยิบของ → ไฟเขียว';}],
    [14800,function(){act=2;st[2]='warn';return 'ประตูปิดไม่สนิท → ไฟเหลือง เว็บแจ้งเตือน';}],
    [17400,function(){st[2]='free';act=-1;return 'ปิดสนิทแล้ว กลับเป็นไฟเขียว';}]
  ];
  function runDemo(){
    timers.forEach(clearTimeout);timers=[];
    script.forEach(function(x){timers.push(setTimeout(function(){capEl.textContent=x[1]();render();},x[0]));});
    timers.push(setTimeout(function(){if(cur===3)runDemo();},20000));
  }
  var _go=go;
  go=function(n,f){_go(n,f);if(n===3){runDemo();}else{timers.forEach(clearTimeout);timers=[];}};
  go=go;
  st=['free','used','free','free','free','repair'];act=-1;render();
  fit();fromHash();
})();
