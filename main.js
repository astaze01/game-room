var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W=canvas.width;
var H=canvas.height;
var last=0;
var running=true;
var gameOver=false;
var timeSurvived=0;
var best=0;
var difficulty=1;
var spawnTimer=0;
var spawnInterval=1200;
var keys={};
var player={x:W*0.5-10,y:H*0.5-10,w:20,h:20,speed:280};
var lasers=[];
function reset(){
player.x=W*0.5-10;player.y=H*0.5-10;
lasers.length=0;
timeSurvived=0;
difficulty=1;
spawnTimer=0;
spawnInterval=1200;
gameOver=false;
running=true;
}
function rand(min,max){return Math.random()*(max-min)+min}
function clamp(v,min,max){return v<min?min:v>max?max:v}
function addLaser(){
var t=Math.random()<0.5?'vertical':'horizontal';
var thick=8+Math.min(14,difficulty*1.5);
var speed=120+difficulty*40;
if(t==='vertical'){
var fromLeft=Math.random()<0.5;
var seg=Math.max(40,Math.min(140,60+difficulty*8));
var y0=rand(0,H-seg);
lasers.push({x:fromLeft?-thick:W,y:y0,w:thick,h:seg,vx:fromLeft?speed:-speed,vy:0});
}else{
var fromTop=Math.random()<0.5;
var seg=Math.max(40,Math.min(140,60+difficulty*8));
var x0=rand(0,W-seg);
lasers.push({x:x0,y:fromTop?-thick:H,w:seg,h:thick,vx:0,vy:fromTop?speed:-speed});
}
}
function update(dt){
if(!running)return;
if(gameOver)return;
timeSurvived+=dt;
difficulty=1+timeSurvived*0.3;
spawnInterval=900-Math.min(650,timeSurvived*25);
spawnTimer+=dt*1000;
if(spawnTimer>=spawnInterval){
spawnTimer=0;addLaser();
if(Math.random()<Math.min(0.6,timeSurvived*0.02))addLaser();
}
var vx=0,vy=0;
if(keys['ArrowLeft']||keys['a'])vx-=1;
if(keys['ArrowRight']||keys['d'])vx+=1;
if(keys['ArrowUp']||keys['w'])vy-=1;
if(keys['ArrowDown']||keys['s'])vy+=1;
if(vx!==0||vy!==0){
var m=Math.sqrt(vx*vx+vy*vy);vx/=m;vy/=m;
player.x+=vx*player.speed*dt;
player.y+=vy*player.speed*dt;
}
player.x=clamp(player.x,0,W-player.w);
player.y=clamp(player.y,0,H-player.h);
for(var i=lasers.length-1;i>=0;i--){
var l=lasers[i];
l.x+=l.vx*dt;l.y+=l.vy*dt;
if(l.x<-l.w-10||l.x>W+10||l.y<-l.h-10||l.y>H+10)lasers.splice(i,1);
}
for(var i=0;i<lasers.length;i++){
if(Collision.rectsIntersect(player,lasers[i])){
gameOver=true;running=false;best=Math.max(best,Math.floor(timeSurvived));break;
}
}
}
function draw(){
ctx.clearRect(0,0,W,H);
ctx.fillStyle='#1c1c24';ctx.fillRect(0,0,W,H);
for(var i=0;i<lasers.length;i++){
ctx.fillStyle='#ff3b3b';
ctx.fillRect(lasers[i].x,lasers[i].y,lasers[i].w,lasers[i].h);
}
ctx.fillStyle='#7df7ff';
ctx.fillRect(player.x,player.y,player.w,player.h);
ctx.fillStyle='#eaeaea';
ctx.font='16px system-ui,Segoe UI,Arial';
ctx.textAlign='left';
ctx.fillText('시간: '+Math.floor(timeSurvived)+'초',12,22);
ctx.fillText('최고: '+best+'초',12,44);
ctx.fillText('난이도: '+difficulty.toFixed(1),12,66);
if(!running){
ctx.fillStyle='rgba(0,0,0,0.6)';
ctx.fillRect(0,0,W,H);
ctx.fillStyle='#eaeaea';
ctx.textAlign='center';
ctx.font='24px system-ui,Segoe UI,Arial';
ctx.fillText(gameOver?'게임 오버':'일시정지',W/2,H/2-20);
ctx.font='18px system-ui,Segoe UI,Arial';
ctx.fillText('스페이스로 재시작, P로 재개/일시정지',W/2,H/2+20);
}
}
function loop(ts){
var dt=(ts-last)/1000;last=ts;
update(dt);
draw();
requestAnimationFrame(loop);
}
function getKey(e){
var code=e.keyCode||e.which;
var key=e.key;
if(key){return key}
switch(code){
case 37:return 'ArrowLeft';
case 39:return 'ArrowRight';
case 38:return 'ArrowUp';
case 40:return 'ArrowDown';
case 65:return 'a';
case 68:return 'd';
case 87:return 'w';
case 83:return 's';
case 32:return ' ';
case 80:return 'p';
default:return String(code);
}
}
document.addEventListener('keydown',function(e){
var k=getKey(e);
keys[k]=true;
if(k===' '){
if(gameOver){reset()}running=true;if(e.preventDefault)e.preventDefault();
}
if(k==='p'||k==='P'){running=!running}
});
document.addEventListener('keyup',function(e){
var k=getKey(e);keys[k]=false;
});
reset();
requestAnimationFrame(function(ts){last=ts;requestAnimationFrame(loop)});
