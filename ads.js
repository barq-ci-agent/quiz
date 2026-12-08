/* طبقة الإعلانات: المساحات جاهزة في التصميم، ومفيش كود شبكة محطوط غير لما الشبكة تتحقق.
   للتفعيل: حط كود الشبكة في place() تحت، وخلي QCFG.ads.enabled = true في config.js */
window.Ads=(function(){
 var C=(window.QCFG&&window.QCFG.ads)||{};
 var ON=!!C.enabled;
 function $(id){return document.getElementById(id)}
 function place(slot,host){
   if(!host)return;
   /* TODO(network): كود الشبكة بيتحط هنا (script أو iframe) بدل العنصر ده. */
   var d=document.createElement('div');
   d.className='adph';
   d.setAttribute('data-slot',slot);
   d.textContent='مساحة إعلانية';
   host.appendChild(d);
 }
 return {
  banner:function(on){
   var b=$('adBanner');if(!b)return;
   if(!on){b.classList.remove('on');b.innerHTML='';return}
   b.classList.add('on');
   if(!b.firstChild)place('banner',b);
  },
  interstitial:function(done){
   if(!ON){done(false);return}
   var f=$('adFull');if(!f){done(false);return}
   var box=$('adBox');box.innerHTML='';place('full',box);
   f.classList.add('on');
   var t=setTimeout(function(){f.classList.remove('on');done(true)},(C.fakeSeconds||3)*1000);
   f.onclick=function(){clearTimeout(t);f.classList.remove('on');done(true)};
  },
  rewarded:function(done){done(false)}
 };
})();
