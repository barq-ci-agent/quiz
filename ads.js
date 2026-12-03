/* Ad layer: Adsterra (Social Bar + Native Banner). No rewarded ads: points never depend on ads. */
window.Ads=(function(){
 var loaded={};var ON=!!(window.QCFG.ads||{}).enabled;
 function load(src,attrs,id){if(!ON||loaded[id])return;loaded[id]=1;var s=document.createElement('script');s.src=src;s.async=true;s.setAttribute('data-cfasync','false');if(attrs)for(var k in attrs)s.setAttribute(k,attrs[k]);document.body.appendChild(s)}
 var nativeOn=false;
 function native(){if(!ON||nativeOn)return;nativeOn=true;var b=document.getElementById('adBanner');b.textContent='';var d=document.createElement('div');d.id='container-2f82ce7722c4c5b11a02a14a59f50ca9';b.appendChild(d);load('https://bauval.org/21/2f82ce7722c4c5b11a02a14a59f50ca9',{fetchpriority:'high'},'native')}
 return{
  banner:function(on){var b=document.getElementById('adBanner');b.style.display=(on&&ON)?'flex':'none';if(on)native()},
  interstitial:function(done){load('https://bauval.org/14/8151c2591fc34a8c63dc0985bbf5327f',null,'social');done(true)},
  rewarded:function(done){done(false)}
 }})();
