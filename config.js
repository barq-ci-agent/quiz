/* ==========================================================================
   ملف إعدادات اللعبة — ده المصدر الوحيد لمعدل النقاط والحد الأدنى للسحب.
   أي تغيير هنا بيتم من الريبو (تعديل الملف + نشر) وبيتطبق على كل اللاعبين.
   ملاحظة للمشرف: لو غيّرت pointsPerEgp هنا، لازم يتغير نفس الرقم في إعدادات
   السيرفر (quiz.config.points_per_egp) عشان مبلغ طلب السحب المسجل يطابق المعروض.
   ========================================================================== */
window.QCFG={
  url:"https://hcxgznflhxjjrasdpkbq.supabase.co",
  key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjeGd6bmZsaHhqanJhc2Rwa2JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MDgzMzMsImV4cCI6MjExMDk4NDMzM30.4VD48Qyc55RVJIbqTTjAfaes0UtWFGVjZx6EhF430wo",
  appName:"سؤال وجواب",

  /* معدل النقاط: كام نقطة = 1 جنيه. مثال: 1000 يعني 10,000 نقطة = 10 جنيه */
  pointsPerEgp:1000,
  /* أقل عدد نقاط يسمح بطلب السحب */
  minWithdrawPoints:10000,

  /* الإعلانات: المساحات جاهزة في ads.js، ومفيش كود شبكة محطوط.
     لما تختار شبكة متحقق منها، حط كودها في ads.js وخلي enabled:true */
  ads:{enabled:false,interstitialEveryNRounds:3, fakeSeconds:3}
};
