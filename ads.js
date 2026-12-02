/* Ad layer: placeholders. Real ad SDK goes inside these 3 functions. Nothing else changes. */
window.Ads=(function(){
 var full=document.getElementById('adFull'),box=document.getElementById('adBox'),btn=document.getElementById('adClose');
 function show(label,secs,done){full.style.display='flex';btn.style.display='none';var n=secs;box.textContent=label+' ('+n+')';
  var t=setInterval(function(){n--;if(n>0)box.textContent=label+' ('+n+')';else{clearInterval(t);box.textContent='انتهى الإعلان';btn.style.display='block'}},1000);
  btn.onclick=function(){full.style.display='none';done(true)}}
 return{
  banner:function(on){document.getElementById('adBanner').style.display=on?'flex':'none'},
  interstitial:function(done){show('إعلان تجريبي',(window.QCFG.ads||{}).fakeSeconds||3,done)},
  rewarded:function(done){show('إعلان بمكافأة (تجريبي)',5,done)}
 }})();
