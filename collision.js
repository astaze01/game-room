var Collision={
rectsIntersect:function(a,b){
return !(a.x+a.w<b.x||b.x+b.w<a.x||a.y+a.h<b.y||b.y+b.h<a.y);
}
};
if(typeof module!=='undefined'&&module.exports){
module.exports=Collision
}else if(typeof window!=='undefined'){
window.Collision=Collision
}
