/* Pine Country Yard Studio. No network calls, persistent state, or uploads. */
(() => {
'use strict';
const names = {pavers:'Pavers', turf:'Turf', keep:'Keep'};
const cap = v => Math.max(0, Math.min(1,v));
const copy = ss => ss.map(({type,points}) => ({type,points:points.map(p=>({x:cap(p.x),y:cap(p.y)}))}));
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function valid(points){
  let area=0;
  const n=points.length;
  for(let i=0;i<n;i++){
    const a=points[i],b=points[(i+1)%n];
    area+=a.x*b.y-b.x*a.y;
    for(let j=i+2;j<n;j++){
      if(i===0&&j===n-1)continue;
      const c=points[j],d=points[(j+1)%n];
      if(cross(a,b,c)*cross(a,b,d)<0 && cross(c,d,a)*cross(c,d,b)<0)return false;
    }
  }
  return Math.abs(area)>0.0001;
}
const template=`
<style>
.ys-editor{color:#1c3328;font:inherit;text-align:left;--ys-line:#d5ddd5}
.ys-editor *{box-sizing:border-box}
.ys-editor .ys-stage{position:relative;isolation:isolate;background:#eaf0e9;border-radius:16px;}
.ys-editor .ys-stage canvas{display:block;margin:auto;cursor:crosshair;width:100%;height:auto;max-height:63vh;object-fit:contain;border-radius:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.ys-editor .ys-stage canvas[data-view="true"]{cursor:default}
.ys-editor .ys-btn{box-sizing:border-box;display:inline-flex;width:auto;min-width:0;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 14px;background:#fff;border:1px solid var(--ys-line);border-radius:10px;cursor:pointer;color:#1c3328;font:inherit;font-weight:700;font-size:.94rem;line-height:1.15;letter-spacing:normal;white-space:normal;text-transform:none;box-shadow:none;transition:background .16s,border-color .16s}
.ys-editor .ys-btn:hover:not(:disabled){background:#eef3ec;border-color:#6a8072}
.ys-editor .ys-btn:disabled{opacity:.48;cursor:default}
.ys-editor .ys-btn:focus-visible,.ys-editor canvas:focus-visible{outline:3px solid #d6a63a;outline-offset:2px}
.ys-editor .ys-btn[aria-pressed="true"]{background:#e8f0e8;border-color:#1c3328;box-shadow:inset 0 0 0 1px #1c3328}
.ys-editor .ys-bar{display:flex;flex-wrap:wrap;gap:7px;align-items:stretch;margin-top:12px}
.ys-editor .ys-bar .ys-btn{flex:1 1 0;padding:9px 4px}
.ys-editor .ys-chip{display:inline-block;width:19px;height:19px;border:1px solid #0002;border-radius:5px;flex-shrink:0}
.ys-editor .ys-pavers{background:repeating-linear-gradient(to bottom,transparent 0px 5px,#978777 5px 6px),repeating-linear-gradient(to right,#c5b9a8 0 8px,#978777 8px 9px)}
.ys-editor .ys-turf{background:repeating-linear-gradient(118deg,#55834f 0 4px,#649559 4px 8px)}
.ys-editor .ys-keep{background:#fcf3d6;border:2px dashed #bb8820}
.ys-editor .ys-readout{font-size:.93rem;line-height:1.46;color:#3e5648;margin:12px 0 8px;min-height:2.9em}
.ys-editor .ys-actions{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.ys-editor .ys-actions .ys-btn{padding-inline:12px}
.ys-editor .ys-actions .ys-btn[data-action="finish"]{background:#1c3328;color:white;border-color:transparent;margin-left:auto}
.ys-editor .ys-actions .ys-btn[data-action="finish"]:hover:not(:disabled){background:#355943}
.ys-editor .ys-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.87rem;color:#52695b;margin-top:8px}
.ys-editor .ys-link{font:inherit;color:#1c3328;border:0;background:transparent;padding:6px 0;box-shadow:none;cursor:pointer;text-decoration:underline;text-underline-offset:3px;min-height:36px}
.ys-editor .ys-help{display:none;color:#45584b;line-height:1.45;font-size:.88rem;margin-top:8px}
.ys-editor:has(canvas:focus-visible) .ys-help{display:block}
@media(max-width:440px){.ys-editor .ys-btn{font-size:.89rem;gap:5px}.ys-editor .ys-actions .ys-btn{padding-inline:9px}.ys-editor .ys-stage canvas{max-height:53vh}}
</style>
<div class="ys-editor">
  <div class="ys-stage"><canvas tabindex="0" width="900" height="600" aria-label="Mark the yard. Use arrow keys to move, space to place a point, Enter to finish or Escape to cancel."></canvas></div>
  <div class="ys-help">Use the arrow keys to move the cursor. Hold Shift for finer steps. Press Space to add a point and Enter to finish.</div>
  <div class="ys-bar" role="group" aria-label="Area type">
  ${Object.entries(names).map(([k,n])=>`<button type="button" class="ys-btn" data-tool="${k}"><span class="ys-chip ys-${k}" aria-hidden="true"></span>${n}</button>`).join('')}
  </div>
  <div class="ys-readout" role="status" aria-live="polite">Opening your photo…</div>
  <div class="ys-actions">
    <button type="button" class="ys-btn" data-action="undo">Undo</button>
    <button type="button" class="ys-btn" data-action="cancel">Cancel</button>
    <button type="button" class="ys-btn" data-action="finish">Finish area</button>
  </div>
  <div class="ys-footer"><span class="ys-count"></span><button type="button" data-action="view" class="ys-link">View original</button></div>
</div>`;
window.YardSketch = class {
 constructor(root,{src,shapes=[],onChange=()=>{}}){
   this.root=root;this.call=onChange;this.shapes=copy(shapes);this.tool='pavers';this.points=[];this.peek=false;
   this.cursor={x:0.5,y:0.5};this.keyboard=false;this.loaded=false;
   root.innerHTML=template;
   const el=this.el=root.querySelector('.ys-editor');
   const c=this.canvas=el.querySelector('canvas');
   this.status=el.querySelector('.ys-readout');
   this.toggle=el.querySelector('[data-action=view]');
   el.addEventListener('click',e=>{
     const b=e.target.closest('button');
     if(!b||!this.loaded)return;
     const {tool,action}=b.dataset;
     if(tool){this.peek=false;this.tool=tool;this.paint();return}
     if(action==='view'){this.peek=!this.peek;this.paint();return}
     if(action==='finish')this.finish();
     if(action==='undo')this.undo();
     if(action==='cancel'){this.points=[];this.paint()}
   });
   c.addEventListener('click',e=>{
      if(this.peek||!this.loaded)return;
      const r=c.getBoundingClientRect(), t=Math.min(r.width/c.width,r.height/c.height);
      const x=.5+(e.clientX-r.left-r.width/2)/(c.width*t);
      const y=.5+(e.clientY-r.top-r.height/2)/(c.height*t);
      if(x<0||x>1||y<0||y>1)return;
      this.keyboard=false;this.cursor={x,y};
      const first=this.points[0];
      if(this.points.length>=3 && Math.hypot((first.x-x)*c.width*t,(first.y-y)*c.height*t)<13) this.finish();
      else this.place();
   });
   c.addEventListener('blur',()=>{this.keyboard=false;this.paint()});
   c.addEventListener('keydown',e=>{
      if(this.peek||!this.loaded||e.metaKey||e.altKey||e.ctrlKey)return;
      const move={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if(!move&&!['Enter',' ','Escape','Backspace'].includes(e.key))return;
      e.preventDefault();this.keyboard=true;
      const dx=e.shiftKey?.005:.03;
      if(move){
        this.cursor={x:cap(this.cursor.x+move[0]*dx),y:cap(this.cursor.y+move[1]*dx)};
        this.paint();
      }else if(e.key===' ')this.place();
      else if(e.key==='Enter')this.finish();
      else if(e.key==='Backspace')this.undo();
      else {this.points=[];this.paint()}
   });
   const img=this.image=new Image();
   this.ready=new Promise((ok,fail)=>{
     img.onload=()=>{
       if(this.dead){ok();return}
       const ratio=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
       c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));
       this.loaded=true;this.paint();ok();
     };
     img.onerror=()=>{if(!this.dead)this.status.textContent='This photo could not be opened. Try a different photo.';fail(new Error('Photo decode failed'))};
   });
   img.src=src;
 }
 pending(){return !!this.points.length}
 destroy(){this.dead=true;if(this.root.contains(this.el))this.root.replaceChildren()}
 undo(){
   if(this.points.length){this.points.pop();this.paint()}
   else if(this.shapes.length){this.shapes.pop();this.changed()}
 }
 place(){
   if(this.shapes.length>=12){this.status.textContent='All 12 areas are in use. Undo one to make room.';return}
   if(this.points.length>=64){this.status.textContent='Finish this area before adding more points.';return}
   const prev=this.points.at(-1),p=this.cursor;
   if(prev && Math.hypot(p.x-prev.x,p.y-prev.y)<.002)return;
   this.points.push({...p});this.paint();
 }
 finish(){
   if(this.points.length<3)return;
   if(!valid(this.points)){this.status.textContent='Undo a corner and trace a wider shape without crossing its edges.';return}
   this.shapes.push({type:this.tool,points:this.points});this.points=[];this.changed()
 }
 changed(){this.paint();this.call(copy(this.shapes))}
 paint(){
   if(!this.loaded||this.dead)return;
   const n=this.points.length, k=this.shapes.length;
   this.canvas.dataset.view=String(this.peek);
   this.toggle.textContent=this.peek?'Show sketch':'View original';
   this.el.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===this.tool)));
   this.el.querySelector('[data-action=undo]').disabled=this.peek||!(k+n);
   this.el.querySelector('[data-action=cancel]').disabled=this.peek||!n;
   this.el.querySelector('[data-action=finish]').disabled=this.peek||n<3;
   this.el.querySelector('.ys-count').textContent=k+' of 12 areas marked';
   this.status.textContent=this.peek?'Original photo. Select a material to resume editing.':
     n>=3?n+' corners marked. Add another or finish this area.':
     n?'Add '+(3-n)+' more corner'+(n===2?'':'s')+' to finish the outline.':
     k===12?'All 12 areas are marked. Undo the last one to make room.':
     'Tap at least three corners around '+({pavers:'a patio or path',turf:'a lawn area',keep:'something to protect'})[this.tool]+'. Then finish the area.';
   this.draw(this.canvas,false);
 }
 draw(c,output){
   const ctx=c.getContext('2d'), w=c.width,h=c.height;
   ctx.drawImage(this.image,0,0,w,h);
   if(this.peek&&!output)return;
   const u=Math.max(w,h)/710;
   const drawArea=({type,points},active)=>{
     if(!points.length)return;
     const pts=points.map(({x,y})=>[x*w,y*h]);
     const path=new Path2D();
     path.moveTo(...pts[0]);pts.slice(1).forEach(p=>path.lineTo(...p));
     if(!active)path.closePath();
     ctx.save();
     if(pts.length>=3){
       ctx.save();ctx.clip(path);
       ctx.globalAlpha=active?.42:.76;
       if(type==='pavers'){
         const tones=['#cfc5b7','#adaba3','#b9b5a9','#c4bdb2','#bcb5a6'];
         ctx.fillStyle='#746d61';ctx.fillRect(0,0,w,h);
         for(let y=0,i=0;y<h;i++){
           const rh=(6+15*y/h)*u, rw=rh*2.6;
           for(let x=-(i%2)*rw*.5,j=0;x<w;x+=rw,j++){
             ctx.fillStyle=tones[(i*37+j*17+Math.floor(i*j/5))%tones.length];
             ctx.fillRect(x,y,rw-u,rh-u);
           }
           y+=rh;
         }
       }else if(type==='turf'){
         ctx.fillStyle='#638d44';ctx.fillRect(0,0,w,h);
         const line=44*u;
         ctx.fillStyle='rgba(47,99,41,.42)';
         for(let x=-h;x<w;x+=line*2){
           ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+line,0);ctx.lineTo(x+line+h*.48,h);ctx.lineTo(x+h*.48,h);ctx.fill();
         }
       }else {ctx.globalAlpha=.18;ctx.fillStyle='#ffd777';ctx.fillRect(0,0,w,h)}
       ctx.restore();
     }
     ctx.lineJoin='round';ctx.lineCap='round';
     ctx.lineWidth=4*u;ctx.strokeStyle='#172f26a0';ctx.stroke(path);
     ctx.strokeStyle=type==='keep'?'#ffcf5e':'#fff';ctx.lineWidth=2.2*u;
     if(type==='keep'||active)ctx.setLineDash([6*u,5*u]);ctx.stroke(path);
     if(active){
       pts.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,(i?5:7)*u,0,Math.PI*2);ctx.fillStyle=i?'white':'#ffd675';ctx.fill();ctx.lineWidth=2.5*u;ctx.strokeStyle='#1c3328';ctx.setLineDash([]);ctx.stroke()});
     }else{
       const mx=pts.reduce((s,p)=>s+p[0],0)/pts.length, my=pts.reduce((s,p)=>s+p[1],0)/pts.length;
       ctx.font='bold '+14*u+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
       const label=names[type], bw=ctx.measureText(label).width+22*u, bh=26*u;
       const x=Math.max(bw/2,Math.min(w-bw/2,mx)),y=Math.max(bh/2,Math.min(h-bh/2,my));
       ctx.fillStyle=type==='keep'?'#f9d477':'#183627ed';ctx.beginPath();
       if(ctx.roundRect)ctx.roundRect(x-bw/2,y-bh/2,bw,bh,6*u);else ctx.rect(x-bw/2,y-bh/2,bw,bh);
       ctx.fill();ctx.fillStyle=type==='keep'?'#192e24':'#fff';ctx.fillText(label,x,y+u);
     }
     ctx.restore();
   };
   this.shapes.forEach(s=>drawArea(s,false));
   if(output)return;
   drawArea({type:this.tool,points:this.points},true);
   if(this.keyboard){
     ctx.save();ctx.translate(this.cursor.x*w,this.cursor.y*h);ctx.scale(u,u);
     ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(13,0);ctx.moveTo(0,-13);ctx.lineTo(0,13);
     ctx.lineWidth=4;ctx.strokeStyle='#102218';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
   }
 }
 jpeg(){
    if(!this.loaded||this.dead)return '';
    const c=document.createElement('canvas');
    for(let f=1;f>.15;f*=.77){
      c.width=Math.max(1,Math.round(this.canvas.width*f));c.height=Math.max(1,Math.round(this.canvas.height*f));
      this.draw(c,true);
      for(const q of [.87,.7]){const out=c.toDataURL('image/jpeg',q);if(out.startsWith('data:image/jpeg;')&&out.length<1450000)return out}
    }
    throw Error('Photo exceeds attachment limit');
 }
};
})();
