(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var C=window.QCFG;
var CATS=[['mix','grid','منوّع','كل التصنيفات',0],['quran','book','قرآن','نقاط أعلى',1],['seerah','mosque','سيرة','نقاط أعلى',1],['fiqh','scale','فقه','نقاط أعلى',1],['general','globe','معلومات عامة','',0],['history','landmark','تاريخ','',0],['science','flask','علوم','',0],['sports','ball','رياضة','',0],['games','gamepad','جيمز','',0]];
var CATNAME={};CATS.forEach(function(c){CATNAME[c[0]]=c[2]});
var ERR={auth:'سجّل الدخول من جديد',bad_login:'اسم المستخدم أو كلمة السر غلط',username_taken:'الاسم ده مستخدم، جرّب اسم تاني',bad_username:'الاسم لازم 3 إلى 20 حرف أو رقم',bad_password:'كلمة السر لازم 6 حروف على الأقل',rate_limited:'محاولات كتير، استنى شوية وجرّب',daily_limit:'خلصت جولات النهاردة. تعالى بكرة، أو العب تدريب',daily_done:'عملت التحدي اليومي النهاردة',not_enough_questions:'مفيش أسئلة كفاية في التصنيف',below_min:'أقل مبلغ للسحب هو الحد الأدنى',insufficient:'رصيدك مش كفاية',bad_account:'رقم الحساب غلط',bad_amount:'النقاط لازم تكون من مضاعفات 1000',pending_exists:'عندك طلب سحب لسه معلّق',account_too_new:'الحساب لسه جديد، جرّب بعد يومين',banned:'الحساب موقوف',ad_cap:'وصلت للحد اليومي للإعلانات',lifeline_used:'استخدمت 50/50 في الجولة دي',skip_not_allowed:'التخطي مش متاح',round_closed:'الجولة اتقفلت',too_early:'لسه',forbidden:'غير مسموح'};
var S=JSON.parse(localStorage.getItem('qz')||'{}');S.local=S.local||{xp:0,rounds:0,seen:[],streak:0,last:'',mute:false};
function save(){localStorage.setItem('qz',JSON.stringify(S))}
var cfg={points_per_egp:C.pointsPerEgp,min_withdraw_points:C.minWithdrawPoints,daily_round_limit:5,q_time_sec:20};
var P=null,round=null,mode='online',timerT=null,tStart=0,cur=0,busy=false,roundsPlayed=0,ctx={};

function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},2600)}
function pop(t){var p=$('pop');p.textContent=t;p.classList.remove('go');void p.offsetWidth;p.classList.add('go')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(x){return Number(x).toLocaleString('en-US')}
function api(fn,args){
  return fetch(C.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:C.key,Authorization:'Bearer '+C.key,'Content-Type':'application/json'},body:JSON.stringify(args||{})}).then(function(r){return r.json().then(function(j){if(!r.ok){var m=(j&&j.message)||'error';var e=new Error(m);e.code=m;throw e}return j})},function(){var e=new Error('offline');e.code='offline';throw e});
}
function msg(e){return ERR[e.code]||(e.code==='offline'?'مفيش اتصال بالنت':'حصلت مشكلة، جرّب تاني')}

/* sound */
var AC=null;function beep(f,d,t){if(S.local.mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function muteUI(){var b=$('muteBtn');b.innerHTML='<svg class="ic"><use href="#i-'+(S.local.mute?'mute':'sound')+'"/></svg>';b.classList.toggle('muted',!!S.local.mute)}
muteUI();$('muteBtn').onclick=function(){S.local.mute=!S.local.mute;save();muteUI()};

/* nav */
function show(id){document.querySelectorAll('.scr').forEach(function(e){e.classList.toggle('on',e.id==='s-'+id)});document.querySelectorAll('nav button').forEach(function(b){b.classList.toggle('on',b.dataset.s===id)});window.scrollTo(0,0);
  var full=(id==='quiz'||id==='ludo');
  Ads.banner(!full);document.querySelector('nav').style.display=full?'none':'flex';
  if(id!=='ludo'&&window.Ludo)Ludo.stop();
  if(id==='board')board('weekly');if(id==='wallet')wallet();if(id==='me')me();if(id==='home')home()}
document.querySelectorAll('nav button').forEach(function(b){b.onclick=function(){if(b.dataset.s==='wallet'&&!S.token){openAuth();return}show(b.dataset.s)}});

/* home */
function lvOf(t){return Math.floor(Math.sqrt(t/100))+1}
function rateUI(){var box=$('rateBox');if(!box)return;var ppe=Number(cfg.points_per_egp)||1000,min=Number(cfg.min_withdraw_points)||10000;
  box.innerHTML='<div style="font-size:19px;font-weight:700;color:var(--gold);line-height:1.6">'+num(min)+' نقطة = '+(min/ppe).toFixed(0)+' جنيه</div><div style="margin-top:4px">الحد الأدنى للسحب '+num(min)+' نقطة. طلب التحويل من المحفظة وبيتراجع يدوياً قبل التحويل.</div>'}
function home(){
  Ads.banner(true);rateUI();
  var cats=$('cats');if(!cats.innerHTML){cats.innerHTML=CATS.map(function(c){return '<button class="cat'+(c[4]?' rel':'')+'" data-c="'+c[0]+'"><span class="ci"><svg class="ic"><use href="#i-'+c[1]+'"/></svg></span>'+c[2]+'<small>'+c[3]+'</small></button>'}).join('');cats.onclick=function(e){var b=e.target.closest('.cat');if(b)start('normal',b.dataset.c)}}
  if(P&&S.token){
    $('hName').textContent='أهلاً '+P.username;$('hLevel').textContent=P.level;
    $('hBar').style.width=Math.max(2,Math.min(100,(P.total_earned-P.level_from)/(P.level_to-P.level_from)*100))+'%';
    $('hXp').textContent=num(P.total_earned)+' / '+num(P.level_to)+' للمستوى اللي بعده';
    $('hRounds').textContent=P.rounds_today+'/'+P.rounds_limit;$('hBest').textContent=P.best_streak;
    $('tPts').textContent=num(P.points);$('tStreak').textContent=P.streak;
    $('modeNote').innerHTML='<div class="mut">أونلاين: النقاط على السيرفر ومتحسّبة للمحفظة. '+P.rounds_limit+' جولات في اليوم + تحدي يومي.</div>';
  }else{
    var lv=lvOf(S.local.xp);$('hName').textContent='وضع التدريب (بدون حساب)';$('hLevel').textContent=lv;
    $('hBar').style.width=Math.min(100,(S.local.xp-100*(lv-1)*(lv-1))/(100*lv*lv-100*(lv-1)*(lv-1))*100)+'%';$('hXp').textContent=num(S.local.xp)+' نقطة تدريب (مش بتتحوّل لفلوس)';
    $('hRounds').textContent=S.local.rounds;$('hBest').textContent=S.local.streak;$('tPts').textContent='-';$('tStreak').textContent=S.local.streak;
    $('modeNote').innerHTML='<div style="margin-bottom:10px">سجّل حساب علشان نقاطك تتحسب في المحفظة والمتصدرين.</div><button class="sec" id="goAuth" style="width:100%">تسجيل دخول / حساب جديد</button>';
    $('goAuth').onclick=openAuth}
}
function refreshMe(){if(!S.token)return Promise.resolve();return api('quiz_me',{p_token:S.token}).then(function(r){P=r.profile;S.me=r;return r}).catch(function(e){if(e.code==='auth'){S.token=null;P=null;save()}})}

/* auth */
var authMode='login';
function openAuth(){authMode='login';authUI();$('auth').classList.add('on')}
function authUI(){var l=authMode==='login';$('aTitle').textContent=l?'تسجيل الدخول':'حساب جديد';$('aGo').textContent=l?'دخول':'إنشاء الحساب';$('aSwap').textContent=l?'إنشاء حساب جديد':'عندي حساب';$('aPass').autocomplete=l?'current-password':'new-password'}
$('aSwap').onclick=function(){authMode=authMode==='login'?'reg':'login';authUI()};$('aClose').onclick=function(){$('auth').classList.remove('on')};
$('aGo').onclick=function(){var u=$('aUser').value,p=$('aPass').value;$('aGo').disabled=true;
 api(authMode==='login'?'quiz_login':'quiz_register',{p_username:u,p_password:p}).then(function(r){S.token=r.token;P=r.profile;save();$('auth').classList.remove('on');$('aPass').value='';toast('أهلاً '+P.username);return refreshMe()}).then(function(){show('home')}).catch(function(e){toast(msg(e))}).then(function(){$('aGo').disabled=false})};

/* rounds */
function start(m,cat){
  if(busy)return;busy=true;ctx={m:m,cat:cat};
  if(S.token&&navigator.onLine!==false){
    api('quiz_start',{p_token:S.token,p_mode:m,p_cat:cat}).then(function(r){mode='online';round=r;cur=r.answered;ctx.pts=0;begin()}).catch(function(e){busy=false;if(e.code==='offline'||e.code==='daily_limit'){offerOffline(msg(e),cat)}else toast(msg(e))});
  }else{ if(m==='daily'){busy=false;toast('التحدي اليومي محتاج حساب ونت');return} offlineStart(cat)}
}
function offerOffline(why,cat){if(confirm(why+'\nتلعب تدريب (من غير نقاط محفظة)؟'))offlineStart(cat)}
function offlineStart(cat){
  mode='offline';var pool=window.QBANK.filter(function(q){return cat==='mix'||q.c===cat});
  var fresh=pool.filter(function(q){return S.local.seen.indexOf(q.q)<0});if(fresh.length<10){S.local.seen=S.local.seen.filter(function(s){return!pool.some(function(q){return q.q===s})});fresh=pool}
  fresh=fresh.slice().sort(function(){return Math.random()-.5});
  if(cat==='mix'){var by={};fresh.forEach(function(q){(by[q.c]=by[q.c]||[]).push(q)});var out=[],k=Object.keys(by);for(var r=0;out.length<10&&r<10;r++)k.forEach(function(c){if(by[c][r]&&out.length<10)out.push(by[c][r])});fresh=out}
  var qs=fresh.slice(0,10).sort(function(a,b){return a.l-b.l}).map(function(q,i){var idx=[0,1,2,3].sort(function(){return Math.random()-.5});return{i:i,q:q.q,cat:q.c,level:q.l,opts:idx.map(function(j){return q.o[j]}),ok:idx.indexOf(0)}});
  qs.forEach(function(q){S.local.seen.push(q.q)});
  round={n:qs.length,questions:qs,time_limit:20,lifeline:false,skips:0};cur=0;ctx.pts=0;ctx.correct=0;begin()
}
function begin(){busy=false;show('quiz');renderQ()}
function renderQ(){
  var q=round.questions[cur];if(!q){return finish()}
  busy=false;$('qNum').textContent=(cur+1)+'/'+round.n;$('qScore').textContent=num(ctx.pts)+(mode==='online'?' نقطة':' نقطة تدريب');
  $('qTag').textContent=CATNAME[q.cat]||q.cat;$('qText').textContent=q.q;
  $('qOpts').innerHTML=q.opts.map(function(o,j){return '<button class="opt" data-j="'+j+'">'+esc(o)+'</button>'}).join('');
  $('l5050').disabled=(mode==='online'?round.lifeline:round.lifeline);$('lSkip').disabled=round.skips>=1||ctx.m==='daily';
  $('l5050').style.display=ctx.m==='daily'?'none':'';$('lSkip').style.display=ctx.m==='daily'?'none':'';
  tStart=performance.now();var tl=(round.time_limit||20)*1000,bar=$('qTimer');bar.style.transition='none';bar.style.transform='scaleX(1)';void bar.offsetWidth;bar.style.transition='transform '+tl+'ms linear';bar.style.transform='scaleX(0)';
  clearTimeout(timerT);timerT=setTimeout(function(){if(!busy)answer(-2)},tl)
}
$('qOpts').onclick=function(e){var b=e.target.closest('.opt');if(b&&!busy)answer(+b.dataset.j)};
function mark(res,j){var bs=$('qOpts').children;for(var k=0;k<bs.length;k++){bs[k].disabled=true;if(k===res.correct_choice)bs[k].classList.add('ok')}if(j>=0&&!res.correct&&bs[j])bs[j].classList.add('bad')}
function answer(j){
  if(busy)return;busy=true;clearTimeout(timerT);$('qTimer').style.transition='none';
  var q=round.questions[cur],done=function(res){mark(res,j);if(res.correct){beep(880,.12);ctx.pts+=res.pts;ctx.correct=(ctx.correct||0)+1;if(res.pts)pop('+'+res.pts)}else if(j!==-1){beep(200,.25,'sawtooth');if(navigator.vibrate)navigator.vibrate(60)}
    $('qScore').textContent=num(ctx.pts)+' نقطة';setTimeout(function(){cur++;renderQ()},j===-1?200:1300)};
  if(mode==='online'){
    api('quiz_answer',{p_token:S.token,p_round:round.round_id,p_i:cur,p_choice:j}).then(done).catch(function(e){busy=false;if(e.code==='too_early'){busy=false;return}toast(msg(e));if(e.code==='round_closed'||e.code==='auth'){show('home')}})
  }else{
    var ok=(j===q.ok),el=(performance.now()-tStart)/1000,base=[0,10,18,28][q.level]*(['quran','seerah','fiqh'].indexOf(q.cat)>=0?1.5:1)*(el<=4?1.25:el<=8?1.1:1)*(q.half?.5:1);
    if(j===-1)round.skips++;
    done({correct:ok&&j>=0,correct_choice:q.ok,pts:ok&&j>=0?Math.round(base):0})}
}
$('l5050').onclick=function(){if(busy||$('l5050').disabled)return;var q=round.questions[cur];
  if(mode==='online'){api('quiz_5050',{p_token:S.token,p_round:round.round_id,p_i:cur}).then(function(r){round.lifeline=true;$('l5050').disabled=true;r.hide.forEach(function(j){$('qOpts').children[j].classList.add('hide')})}).catch(function(e){toast(msg(e))})}
  else{round.lifeline=true;q.half=true;$('l5050').disabled=true;var w=[0,1,2,3].filter(function(j){return j!==q.ok}).sort(function(){return Math.random()-.5}).slice(0,2);w.forEach(function(j){$('qOpts').children[j].classList.add('hide')})}};
$('lSkip').onclick=function(){if(busy||$('lSkip').disabled)return;answer(-1)};
$('qQuit').onclick=function(){if(confirm('تخرج من الجولة؟ النقاط اللي اتحسبت قبل كده تتحفظ بس لو خلصتها.')){clearTimeout(timerT);round=null;show('home')}};

function finish(){
  clearTimeout(timerT);roundsPlayed++;
  if(mode==='online'){
    api('quiz_finish',{p_token:S.token,p_round:round.round_id}).then(function(r){P=r.profile;resultUI({n:r.n,correct:r.correct,pts:r.points,comp:r.completion_bonus,streak:r.streak_bonus,canDouble:r.can_double,rejected:r.rejected});refreshMe()}).catch(function(e){toast(msg(e));show('home')});
  }else{
    var d=new Date().toISOString().slice(0,10);S.local.xp+=ctx.pts;S.local.rounds++;if(S.local.last!==d){S.local.streak=(S.local.last===new Date(Date.now()-864e5).toISOString().slice(0,10))?S.local.streak+1:1;S.local.last=d}save();
    resultUI({n:round.n,correct:ctx.correct||0,pts:ctx.pts,offline:true})}
}
function resultUI(r){
  show('result');
  $('rTitle').textContent=r.rejected?'الجولة اترفضت (سرعة غير طبيعية)':(r.correct>=8?'ممتاز! 🔥':r.correct>=5?'كويس 👏':'حاول تاني 💪');
  $('rN').textContent=r.correct+'/'+r.n;$('rPts').textContent=r.rejected?'':(r.offline?'+'+num(r.pts)+' نقطة تدريب':'+'+num(r.pts)+' نقطة 🪙');
  var br=[];if(r.comp)br.push('مكافأة إتقان +'+r.comp);if(r.streak)br.push('ستريك +'+r.streak);$('rBreak').textContent=br.join(' · ');
  var b='';if(r.canDouble&&!r.rejected)b+='<button class="big" id="rDouble">📺 زوّد نقاطك 50% بإعلان</button>';
  b+='<button class="big" id="rAgain">▶ جولة تانية</button><button class="big sec" id="rHome">الرئيسية</button>';$('rBtns').innerHTML=b;
  if($('rDouble'))$('rDouble').onclick=function(){var btn=this;btn.disabled=true;Ads.rewarded(function(){api('quiz_double',{p_token:S.token,p_round:round.round_id}).then(function(x){P=x.profile;toast('+'+x.bonus+' نقطة 🎉');btn.remove();refreshMe()}).catch(function(e){toast(msg(e));btn.disabled=false})})};
  $('rAgain').onclick=function(){afterRound(function(){start(ctx.m,ctx.cat)})};$('rHome').onclick=function(){afterRound(function(){show('home')})};
}
function afterRound(next){var n=(C.ads||{}).interstitialEveryNRounds||2;if(roundsPlayed%n===0)Ads.interstitial(next);else next()}

/* board */
function board(p){
  document.querySelectorAll('#s-board [data-p]').forEach(function(b){b.classList.toggle('onp',b.dataset.p===p);b.onclick=function(){board(b.dataset.p)}});
  $('bList').innerHTML='<div class="mut">جاري التحميل…</div>';
  api('quiz_leaderboard',{p_period:p,p_token:S.token||null}).then(function(r){
    var h=r.top.length?r.top.map(function(t){return '<div class="row" style="'+(t.me?'color:var(--gold);font-weight:800':'')+'"><span>'+(t.rank<=3?['🥇','🥈','🥉'][t.rank-1]:t.rank)+' '+esc(t.username)+'</span><b>'+num(t.points)+'</b></div>'}).join(''):'<div class="mut">لسه مفيش لاعبين في الفترة دي.</div>';
    if(r.me&&!r.top.some(function(t){return t.me}))h+='<div class="row" style="color:var(--gold)"><span>ترتيبك '+r.me.rank+'</span><b>'+num(r.me.points)+'</b></div>';$('bList').innerHTML=h}).catch(function(e){$('bList').innerHTML='<div class="mut">'+msg(e)+'</div>'})
}

/* wallet */
var KIND={round:'جولة',daily:'تحدي يومي',ad_bonus:'مكافأة إعلان',withdraw_hold:'طلب سحب',withdraw_refund:'استرجاع'};
var ST={pending:['معلّق','p'],paid:['اتدفع','d'],rejected:['مرفوض','r'],canceled:['ملغي','r']};
function wallet(){
  refreshMe().then(function(){if(!P)return;var ppe=cfg.points_per_egp,min=cfg.min_withdraw_points;
    $('wPts').textContent=num(P.points)+' نقطة';$('wEgp').textContent='≈ '+(P.points/ppe).toFixed(2)+' جنيه';
    $('wBar').style.width=Math.min(100,P.points/min*100)+'%';$('wNeed').textContent=P.points>=min?'تقدر تطلب سحب':'ناقصك '+num(min-P.points)+' نقطة للحد الأدنى ('+num(min)+' = '+(min/ppe)+' جنيه)';
    var m=S.me||{};$('wList').innerHTML=(m.withdrawals&&m.withdrawals.length)?m.withdrawals.map(function(w){var s=ST[w.status]||[w.status,''];return '<div class="row"><span>'+num(w.points)+' = '+w.amount+' ج<br><span class="mut">'+(w.method==='vodafone'?'فودافون كاش':'إنستاباي')+' · '+esc(w.account)+'</span></span><span><span class="pill '+s[1]+'">'+s[0]+'</span>'+(w.status==='pending'?'<br><button class="ghost" data-cw="'+w.id+'">إلغاء</button>':'')+'</span></div>'}).join(''):'<div class="mut">مفيش طلبات.</div>';
    $('wLedger').innerHTML=(m.ledger&&m.ledger.length)?m.ledger.map(function(l){return '<div class="row"><span>'+(KIND[l.kind]||l.kind)+'<br><span class="mut">'+new Date(l.at).toLocaleString('ar-EG')+'</span></span><b class="'+(l.delta>=0?'pos':'neg')+'" dir="ltr">'+(l.delta>=0?'+':'')+num(l.delta)+'</b></div>'}).join(''):'<div class="mut">مفيش عمليات.</div>'})
}
/* config.js هو مصدر الحقيقة للمعدل والحد الأدنى، فبنستثنيهم من إعدادات السيرفر. */
var FILE_KEYS={points_per_egp:1,min_withdraw_points:1};
api('quiz_config').then(function(c){Object.keys(c).forEach(function(k){if(FILE_KEYS[k])return;var v=parseFloat(c[k]);cfg[k]=isNaN(v)?c[k]:v});rateUI()}).catch(function(){});
$('wMethod').onchange=function(){$('wAccLbl').textContent=this.value==='vodafone'?'رقم المحفظة (فودافون كاش)':'عنوان إنستاباي أو رقم الموبايل'};
$('wGo').onclick=function(){var pts=parseInt($('wAmt').value,10);if(!pts){toast('اكتب عدد النقاط');return}if(!confirm('تأكيد سحب '+num(pts)+' نقطة ('+(pts/cfg.points_per_egp)+' جنيه) إلى '+$('wAcc').value+'؟'))return;
  api('quiz_withdraw',{p_token:S.token,p_points:pts,p_method:$('wMethod').value,p_account:$('wAcc').value}).then(function(r){P=r.profile;toast('اتسجل الطلب. هيتراجع ويتحوّل يدوي');$('wAmt').value='';wallet()}).catch(function(e){toast(msg(e))})};
$('wList').onclick=function(e){var id=e.target.dataset.cw;if(id&&confirm('إلغاء الطلب؟'))api('quiz_cancel_withdraw',{p_token:S.token,p_id:+id}).then(function(){toast('اتلغى والنقاط رجعت');wallet()}).catch(function(e){toast(msg(e))})};

/* me */
function me(){
  var b=$('meBox');
  if(S.token&&P){b.innerHTML='<h2>'+esc(P.username)+'</h2><div class="row"><span>المستوى</span><b>'+P.level+'</b></div><div class="row"><span>إجمالي ما كسبته</span><b>'+num(P.total_earned)+'</b></div><div class="row"><span>جولات</span><b>'+P.rounds_done+'</b></div><div class="row"><span>أطول ستريك</span><b>'+P.best_streak+' يوم</b></div><button class="sec big" id="logout" style="margin-top:12px">تسجيل خروج</button>';
    $('logout').onclick=function(){api('quiz_logout',{p_token:S.token}).catch(function(){}).then(function(){S.token=null;P=null;S.me=null;save();show('home')})}}
  else{b.innerHTML='<h2>حسابي</h2><div class="mut" style="margin-bottom:10px">مش مسجّل دخول.</div><button class="big" id="li">تسجيل دخول / حساب جديد</button>';$('li').onclick=openAuth}
}
$('playMix').onclick=function(){start('normal','mix')};
$('playDaily').onclick=function(){if(!S.token){openAuth();return}start('daily','mix')};
refreshMe().then(function(){home()});home();
window.addEventListener('online',function(){refreshMe().then(home)});

/* ---- Ludo ---- */
var nPlayers=2;
function startLudo(n){nPlayers=n;Ludo.start(n,onLudoWin)}
function onLudoWin(who,secs){
  if(who!==0)return;
  if(!S.token){toast('كسبت! اعمل حساب عشان النقاط تتحسب');return}
  api('quiz_ludo_win',{p_token:S.token,p_secs:secs||0}).then(function(x){P=x.profile;toast('كسبت +'+x.points+' نقطة 🎉');refreshMe()}).catch(function(e){toast(msg(e))});
}
if(window.Ludo){
  Ludo.mount();
  $('mLudo').onclick=function(){show('ludo');startLudo(nPlayers)};
  $('mQuiz').onclick=function(){var q=$('playMix');if(q)q.scrollIntoView({behavior:'smooth',block:'center'})};
  $('ludoQuit').onclick=function(){Ludo.stop();show('home')};
  Array.prototype.forEach.call(document.querySelectorAll('[data-ln]'),function(b){b.onclick=function(){startLudo(Number(b.dataset.ln))}});
}
})();
