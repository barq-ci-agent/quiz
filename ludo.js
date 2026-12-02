/* ليدو — لعبة حركة جوه نفس التطبيق. محرك اللعبة + الرسم على canvas. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};

var PATH=[[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14]];
var HOME=[
 [[7,13],[7,12],[7,11],[7,10],[7,9]],
 [[1,7],[2,7],[3,7],[4,7],[5,7]],
 [[7,1],[7,2],[7,3],[7,4],[7,5]],
 [[13,7],[12,7],[11,7],[10,7],[9,7]]
];
var YARD=[[0,9],[0,0],[9,0],[9,9]];
var START=[0,13,26,39];
var SAFE={0:1,8:1,13:1,21:1,26:1,34:1,39:1,47:1};
var COL=['#22c55e','#ef4444','#eab308','#3b82f6'];
var NAMES=['أنت','أحمر','أصفر','أزرق'];
var YARDPOS=[
 [[1.5,10.5],[3.5,10.5],[1.5,12.5],[3.5,12.5]],
 [[1.5,1.5],[3.5,1.5],[1.5,3.5],[3.5,3.5]],
 [[10.5,1.5],[12.5,1.5],[10.5,3.5],[12.5,3.5]],
 [[10.5,10.5],[12.5,10.5],[10.5,12.5],[12.5,12.5]]
];

var G=null, cv=null, ctx=null, cell=0, pad=0, animating=false, onWin=null;

function abs(p,pos){return (START[p]+pos)%52}
function yardCell(p,i){return YARDPOS[p][i]}

function newGame(n){
  var P=[];
  for(var i=0;i<4;i++)P.push({tokens:[-1,-1,-1,-1],ai:i!==0,out:false,home:0,sixes:0,active:i<n});
  G={n:n,players:P,turn:0,dice:0,rolled:false,done:false,msg:'ارمِ الزهر',startedAt:Date.now(),winner:-1};
}

function canMove(p,d){
  var pl=G.players[p],res=[];
  for(var i=0;i<4;i++){
    var pos=pl.tokens[i];
    if(pos===56)continue;
    if(pos===-1){ if(d===6)res.push(i); continue; }
    if(pos+d<=56)res.push(i);
  }
  return res;
}

function move(p,i,d){
  var pl=G.players[p];
  var from=pl.tokens[i];
  var to=from===-1?0:from+d;
  pl.tokens[i]=to;
  var extra=false;
  if(to===56){pl.home++;extra=true;G.msg=NAMES[p]+' وصّل قطعة للبيت';}
  if(to<=50){
    var a=abs(p,to);
    if(!SAFE[a]){
      for(var q=0;q<4;q++){
        if(q===p||!G.players[q].active)continue;
        var op=G.players[q];
        for(var j=0;j<4;j++){
          if(op.tokens[j]>=0&&op.tokens[j]<=50&&abs(q,op.tokens[j])===a){
            op.tokens[j]=-1;op.out=false;op.home=Math.max(0,op.home);
            extra=true;G.msg='قطعة '+NAMES[q]+' اتأكلت!';
          }
        }
      }
    }
  }
  if(d===6)extra=true;
  if(pl.home>=4){G.done=true;G.winner=p;G.msg=NAMES[p]+' كسب!';if(onWin)onWin(p,Math.round((Date.now()-G.startedAt)/1000));}
  return extra;
}

function endTurn(extra){
  if(G.done)return;
  if(extra&&!G.done){G.rolled=false;G.dice=0;G.msg=(G.msg||'')+' — دور تاني';}
  else{G.rolled=false;G.dice=0;G.players[G.turn].sixes=0;nextPlayer();G.msg='دور '+NAMES[G.turn];}
  draw();
  if(G.players[G.turn].ai)setTimeout(aiPlay,650);
}

function nextPlayer(){
  for(var k=0;k<4;k++){G.turn=(G.turn+1)%4;if(G.players[G.turn].active)return;}
}

function roll(){
  if(G.done||G.rolled||animating)return;
  if(G.players[G.turn].ai)return;
  doRoll();
}

function doRoll(){
  var pl=G.players[G.turn];
  var d=1+Math.floor(Math.random()*6);
  pl.sixes=(d===6)?pl.sixes+1:0;
  G.dice=d;G.rolled=true;
  if(pl.sixes>=3){G.msg='تلات ستات ورا بعض — الدور راح';pl.sixes=0;G.rolled=false;G.dice=0;setTimeout(function(){nextPlayer();G.msg='دور '+NAMES[G.turn];draw();if(G.players[G.turn].ai)setTimeout(aiPlay,600)},500);draw();return;}
  var mv=canMove(G.turn,d);
  G.msg='الزهر '+d;
  if(!mv.length){G.msg='الزهر '+d+' — مفيش حركة';draw();setTimeout(function(){endTurn(d===6?false:false)},600);return;}
  draw();
  if(!pl.ai&&mv.length===1){setTimeout(function(){play(G.turn,mv[0],d)},320);}
}

function play(p,i,d){
  if(G.done)return;
  var extra=move(p,i,d);
  G.rolled=false;
  draw();
  if(G.done)return;
  setTimeout(function(){endTurn(extra)},260);
}

function aiPlay(){
  if(G.done||G.players[G.turn].ai!==true)return;
  if(!G.rolled){doRoll();return;}
  var d=G.dice,mv=canMove(G.turn,d);
  if(!mv.length){endTurn(false);return;}
  var best=mv[0],bestScore=-1e9;
  for(var k=0;k<mv.length;k++){
    var i=mv[k],pos=G.players[G.turn].tokens[i],sc=0;
    var to=pos===-1?0:pos+d;
    if(to===56)sc+=120;
    if(pos===-1)sc+=70;
    if(to<=50&&!SAFE[abs(G.turn,to)]){
      for(var q=0;q<4;q++){if(q===G.turn||!G.players[q].active)continue;
        for(var j=0;j<4;j++){var t=G.players[q].tokens[j];
          if(t>=0&&t<=50&&abs(q,t)===abs(G.turn,to))sc+=100;}}
    }
    sc+=to*0.4;
    if(sc>bestScore){bestScore=sc;best=i;}
  }
  play(G.turn,best,d);
}

/* ---------- rendering ---------- */
function resize(){
  var box=document.getElementById('ludoWrap')||cv.parentNode;
  var avail=box.clientWidth||360;
  var w=Math.min(avail-2,440);
  var h=Math.min(window.innerHeight*0.58,500);
  var s=Math.min(w,h);
  cell=Math.floor(s/15);pad=0;
  var size=cell*15;
  cv.width=size*2;cv.height=size*2;
  cv.style.width=size+'px';cv.style.height=size+'px';
  ctx.setTransform(2,0,0,2,0,0);
  draw();
}

function cx(c){return c*cell+cell/2}
function cy(r){return r*cell+cell/2}

function draw(){
  if(!ctx)return;
  var size=cell*15;
  ctx.clearRect(0,0,size,size);
  ctx.fillStyle='#0b1230';ctx.fillRect(0,0,size,size);
  // yards
  for(var p=0;p<4;p++){
    var o=YARD[p];
    ctx.fillStyle=COL[p]+'22';
    ctx.strokeStyle=COL[p]+'99';ctx.lineWidth=1;
    roundRect(o[0]*cell+2,o[1]*cell+2,6*cell-4,6*cell-4,cell*0.6);
    ctx.fill();ctx.stroke();
  }
  // ring cells
  for(var i=0;i<52;i++){
    var c=PATH[i];
    ctx.fillStyle=SAFE[i]?'#1b2a5e':'#131c42';
    ctx.strokeStyle='#25316b';ctx.lineWidth=1;
    roundRect(c[0]*cell+1,c[1]*cell+1,cell-2,cell-2,cell*0.18);
    ctx.fill();ctx.stroke();
    if(SAFE[i]){ctx.fillStyle='#5b6bb5';ctx.beginPath();ctx.arc(cx(c[0]),cy(c[1]),cell*0.16,0,7);ctx.fill();}
  }
  // home columns
  for(var p2=0;p2<4;p2++){
    for(var h=0;h<5;h++){
      var cc=HOME[p2][h];
      ctx.fillStyle=COL[p2]+'55';ctx.strokeStyle=COL[p2]+'aa';
      roundRect(cc[0]*cell+1,cc[1]*cell+1,cell-2,cell-2,cell*0.18);
      ctx.fill();ctx.stroke();
    }
  }
  // center
  ctx.fillStyle='#0f1838';ctx.beginPath();
  ctx.moveTo(6*cell,6*cell);ctx.lineTo(9*cell,6*cell);ctx.lineTo(7.5*cell,7.5*cell);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0f1838';ctx.beginPath();
  ctx.moveTo(9*cell,9*cell);ctx.lineTo(6*cell,9*cell);ctx.lineTo(7.5*cell,7.5*cell);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#2a3775';ctx.strokeRect(6*cell,6*cell,3*cell,3*cell);

  // tokens
  var hl=(G&&G.rolled&&!G.players[G.turn].ai)?canMove(G.turn,G.dice):[];
  for(var pp=0;pp<4;pp++){
    if(!G.players[pp].active)continue;
    for(var t=0;t<4;t++){
      var pos=G.players[pp].tokens[t],x,y;
      if(pos===-1){var yc=yardCell(pp,t);x=yc[0]*cell;y=yc[1]*cell;}
      else if(pos<=50){var pc=PATH[abs(pp,pos)];x=cx(pc[0]);y=cy(pc[1]);}
      else if(pos<=55){var hc=HOME[pp][pos-51];x=cx(hc[0]);y=cy(hc[1]);}
      else{var hc2=HOME[pp][4];x=cx(hc2[0]);y=cy(hc2[1]);}
      // stack offset for multiple tokens on same ring cell
      if(pos>=0&&pos<=50){
        var n=0,tot=0;
        for(var q2=0;q2<4;q2++){if(!G.players[q2].active)continue;
          for(var j2=0;j2<4;j2++){var t2=G.players[q2].tokens[j2];
            if(t2>=0&&t2<=50&&abs(q2,t2)===abs(pp,pos)){tot++;if(q2<pp||(q2===pp&&j2<t))n++;}}}
        if(tot>1){var off=(n-(tot-1)/2)*cell*0.22;x+=off;y+=off*0.5;}
      }
      var r=cell*0.33;
      if(hl.indexOf(t)>=0&&pp===G.turn){
        ctx.beginPath();ctx.arc(x,y,r*1.5,0,7);
        ctx.fillStyle='rgba(255,214,10,'+(0.25+0.18*Math.sin(Date.now()/220))+')';ctx.fill();
      }
      ctx.beginPath();ctx.arc(x,y,r,0,7);
      ctx.fillStyle=COL[pp];ctx.fill();
      ctx.lineWidth=2;ctx.strokeStyle='#0b1230';ctx.stroke();
      ctx.fillStyle='#0b1230';ctx.font='bold '+(cell*0.34)+'px system-ui,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(t+1),x,y+1);
    }
  }
}

function roundRect(x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}

function hitTest(ev){
  if(!G||G.done||!G.rolled)return -1;
  var p=G.turn;if(G.players[p].ai)return -1;
  var rect=cv.getBoundingClientRect();
  var t=ev.touches?ev.touches[0]:ev;
  var x=(t.clientX-rect.left)*(cell*15/rect.width);
  var y=(t.clientY-rect.top)*(cell*15/rect.height);
  var mv=canMove(p,G.dice),best=-1,bd=1e9;
  for(var k=0;k<mv.length;k++){
    var i=mv[k],pos=G.players[p].tokens[i],tx,ty;
    if(pos===-1){var yc=yardCell(p,i);tx=yc[0]*cell;ty=yc[1]*cell;}
    else if(pos<=50){var pc=PATH[abs(p,pos)];tx=cx(pc[0]);ty=cy(pc[1]);}
    else{var hc=HOME[p][Math.min(pos-51,4)];tx=cx(hc[0]);ty=cy(hc[1]);}
    var d=Math.hypot(tx-x,ty-y);
    if(d<bd){bd=d;best=i;}
  }
  return bd<cell*0.9?best:-1;
}

/* ---------- public ---------- */
var Ludo={
  mount:function(){
    cv=$('ludoCv');if(!cv)return;
    ctx=cv.getContext('2d');
    cv.addEventListener('click',function(e){var i=hitTest(e);if(i>=0)play(G.turn,i,G.dice);});
    cv.addEventListener('touchstart',function(e){var i=hitTest(e);if(i>=0){e.preventDefault();play(G.turn,i,G.dice);}},{passive:false});
    window.addEventListener('resize',resize);
    setInterval(function(){if(G&&G.rolled&&!G.players[G.turn].ai&&!G.done)draw();},300);
  },
  start:function(n,cb){
    onWin=cb||null;
    if(!cv){cv=$('ludoCv');if(cv)ctx=cv.getContext('2d');}
    newGame(n);
    resize();
    $('ludoDice').textContent='🎲';
    $('ludoDice').onclick=function(){roll();};
    $('ludoTurn').textContent='دورك — ارمِ الزهر';
    draw();
    tick();
  },
  stop:function(){G=null;},
  state:function(){return G;},
  _dbg:{roll:function(){doRoll()},play:function(i,d){play(G.turn,i,d)}}
};

var tickT=null;
function tick(){
  if(tickT)clearInterval(tickT);
  tickT=setInterval(function(){
    if(!G){clearInterval(tickT);return;}
    var who=G.players[G.turn];
    $('ludoTurn').textContent=G.done?(NAMES[G.winner]+' كسب!'):(who.ai?'دور '+NAMES[G.turn]+' (كمبيوتر)':'دورك — '+(G.rolled?'اختار قطعة':'ارمِ الزهر'));
    $('ludoMsg').textContent=G.msg||'';
    $('ludoDice').textContent=G.dice?['⚀','⚁','⚂','⚃','⚄','⚅'][G.dice-1]:'🎲';
    $('ludoDice').disabled=G.done||G.rolled||who.ai;
    var sc=[0,0,0,0];
    for(var p=0;p<4;p++){if(!G.players[p].active)continue;var h=0;for(var i=0;i<4;i++)if(G.players[p].tokens[i]===56)h++;sc[p]=h;}
    $('ludoScore').innerHTML=[0,1,2,3].filter(function(p){return G.players[p].active}).map(function(p){
      return '<span style="color:'+COL[p]+'">'+NAMES[p]+': '+sc[p]+'/4</span>';}).join(' · ');
  },200);
}

window.Ludo=Ludo;
})();
