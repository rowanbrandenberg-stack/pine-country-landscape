'use strict';
const $=q=>document.querySelector(q);
const icons={
chart:'M4 19V5M4 19h16M9 15v-3m5 3V5m5 10V9',
draw:'M4 20h4L20 8a2.5 2.5 0 0 0-4-4L4 16v4zM14 6l4 4M4 7h6M7 4v6M13 20h7',
team:'M12 21v-9C12 6 16 3 22 3c0 6-4 10-10 10zM12 16C6 16 2 13 2 7c6 0 10 3 10 9zM5 21h14',
estimate:'M7 5H5v16h14V5h-2M9 3h6v4H9zM8 11h8m-8 4h8',
compare:'M3 8V5h6M3 16v3h6M21 8V5h-6M21 16v3h-6M12 2v20',
move:'M9 8v8m6-8v8',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
photo:'M3 6h4l2-3h6l2 3h4v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
copy:'M9 9h11v12H9zM5 15H3V3h11v2',
save:'M4 5h16v16H4zM8 5v6h8V5m-8 16v-6h8v6',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.3'
};
const icon=(key,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="'+icons[key]+'"/></svg>';
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const live=true;
if(live)document.documentElement.classList.add('live');
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

const looks={patio:'Paver patio',lawn:'Open lawn',pines:'Pine garden'};
const paths={self:['Sketch my own layout','Mark the patio, turf and features you want to keep.','draw'],team:['Have Pine Country design it','Share how you use your yard and let our team suggest a layout.','team'],estimate:['Request an estimate','Skip design and describe the work for our team to review.','estimate']};
const services={pavers:'Pavers',turf:'Artificial turf',both:'Pavers and turf'};
const intent=['Design and installation','Installation only','Design only','Still exploring'];
const nextSteps=['An AI concept of my yard, reviewed by the team','A price range for my project','A site visit with Pine Country','A comparison of layout options','Just the estimate'];
const priorities=['Start with the essentials','Build in phases','Explore the full design','I’m not sure yet'];
const plans=['As soon as feasible','Spring 2027','Summer 2027','Later','Flexible'];
const initial=()=>({stage:'start',style:'patio',selected:false,split:34,firstMode:'',mode:'',service:'',intent:'',want:'',when:'',size:'',notes:'',keep:'',cost:'',priority:'',photo:'',shapes:[],marked:'',sampleSketch:false,keepSketch:false,render:'',id:crypto.randomUUID()});
let s=initial(), editor=null,noticeTimer,loading=false,uploadSerial=0;
const asset=key=>'./assets/'+key+'.webp';
const display=$('#display'),steps=$('#steps');
const btn=(a,b,cl='button',ico='')=>'<button type="button" class="'+cl+'" data-act="'+a+'">'+(ico?icon(ico):'')+b+'</button>';
function toast(t){let n=$('#status');n.hidden=false;n.textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,4500)}
function dialog(title,body,extra=''){$('#dialogBody').innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body+extra+btn('close','Close',extra?'button secondary':'button');$('#dialog').showModal()}
$('#how').onclick=()=>dialog('How it works','<h3>Explore a sample</h3><p>Drag the divider and try three AI concepts for the same fictional yard. These are illustrations, not photos of completed jobs.</p><h3>Show us your priorities</h3><p>Sketch on a photo, ask for layout help or skip design. Your own photo gets a hand-drawn overlay. The studio does not generate an AI image of your property.</p><h3>Get a written scope</h3><p>Pine Country checks the site, measurements, drainage, access and available materials before confirming pricing. A sketch is never a construction plan or an authorization to build.</p>');
$('#reset').onclick=()=>dialog('Start a new yard?','<p>This clears your current photo, sketch and project notes from this tab.</p>',btn('restart','Clear this project'));
function choose(x){
 s.mode=x;s.firstMode=s.firstMode||x;
 if(live)window.pclTrackYardChoice?.(x);
 if(x==='estimate'&&!s.intent)s.intent='Installation only';
 if(x!=='estimate'&&s.intent==='Installation only')s.intent='';
 if(s.selected&&x!=='estimate'&&s.inspire===undefined)s.inspire=true;
 show(x==='estimate'?'details':'design')
}
function gallery(){
 display.innerHTML='<div class="viewer"><img class="after" src="'+asset(s.style)+'" alt="'+looks[s.style]+' concept in a fenced yard with ponderosa pines"><img class="before" src="'+asset('before')+'" alt="The same example yard before landscaping"><span class="beforetag">Before</span><span class="aftertag">AI concept</span><div class="cut"><span>'+icon('move',26)+'</span></div><input id="split" aria-label="Compare original and concept" type="range" min="0" max="100" value="'+s.split+'"></div><div class="meta"><span class="sub">'+icon('compare',17)+'Drag to compare</span><span>One sample yard · Three ideas</span></div><div class="looks">'+Object.entries(looks).map(([k,v])=>'<button class="look" data-style="'+k+'" aria-pressed="'+(s.style===k)+'"><img src="'+asset(k)+'" alt=""><span>'+v+'</span></button>').join('')+'</div>';
 const slide=()=>{s.split=Number($('#split').value);$('.viewer').style.setProperty('--split',s.split+'%');$('.beforetag').hidden=s.split<20;$('.aftertag').hidden=s.split>74;$('#split').setAttribute('aria-valuetext',s.split+'% original photo')};
 $('#split').oninput=slide;slide();
 document.querySelectorAll('.look').forEach(b=>b.onclick=()=>{s.style=b.dataset.style;s.selected=true;$('.after').src=asset(s.style);$('.after').alt=looks[s.style]+' concept in a fenced yard';if(s.split>80){$('#split').value=28;slide()}document.querySelectorAll('.look').forEach(x=>x.setAttribute('aria-pressed',x===b));if($('#refLabel'))$('#refLabel').textContent='Use '+looks[s.style].toLowerCase()+' as inspiration'})
}
function home(){
 gallery();steps.innerHTML='<div class="eyebrow">Flagstaff yard studio</div><h1 tabindex="-1">Where would you like to start?</h1><p class="intro">Try out a layout, get design help or ask us to review a project you already have in mind.</p><div class="choices">'+Object.entries(paths).map(([k,v])=>'<button class="choice" data-mode="'+k+'"><span class="icon">'+icon(v[2],25)+'</span><span><b>'+v[0]+'</b><small>'+v[1]+'</small></span></button>').join('')+'</div><p class="note sub bottomnote">'+icon('lock',16)+'No account needed. You choose what to share.</p>';
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode))
}
function clearPhoto(){uploadSerial++;loading=false;s.photo='';s.marked='';s.shapes=[];s.keepSketch=false;s.sampleSketch=false}
function uploadBox(){
 return '<div class="upload">'+btn('photo',s.photo?'Replace my yard photo':'Add a photo of my yard','button secondary','photo')+'<p class="note">'+(s.photo?'Your photo stays in this tab until you choose to share it.':'Use a wide view from the door or corner. JPG, PNG or WebP up to 15 MB. Avoid faces and addresses.')+'</p>'+(s.photo?btn('remove','Remove photo','link'):'')+'</div>'
}
function heading(back,cta,h,desc){return btn(back,cta,'back')+'<h1 tabindex="-1">'+h+'</h1><p class="intro">'+desc+'</p>'}
function field(k,title,ph,kind='text',max=110){return '<label class="field">'+title+' <small>Optional</small>'+(kind==='area'?'<textarea data-field="'+k+'" placeholder="'+ph+'" maxlength="'+max+'">'+esc(s[k])+'</textarea>':'<input data-field="'+k+'" type="text" placeholder="'+ph+'" maxlength="'+max+'" value="'+esc(s[k])+'">')+'</label>'}
function drop(k,title,opts,req=false){return '<label class="field">'+title+(req?'':' <small>Optional</small>')+'<select data-field="'+k+'" '+(req?'required':'')+'><option value="">Choose one</option>'+opts.map(t=>'<option '+(s[k]===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'}
function sketchView(){
 const src=s.photo||asset('before');
 display.innerHTML='<div id="board"></div><div class="line"><span class="note">'+(s.photo?'Your photo · Concept sketch':'Practice on the sample yard')+'</span>'+btn('exitSketch',s.photo?'Close editor':'Back to examples','link')+'</div>';
 editor=new YardSketch($('#board'),{src,shapes:structuredClone(s.shapes),onChange:sh=>{s.shapes=structuredClone(sh);s.marked='';s.keepSketch=sh.length>0;if(!s.choseService){let types=new Set(sh.map(r=>r.type));s.service=types.has('pavers')?(types.has('turf')?'both':'pavers'):types.has('turf')?'turf':''}}});
 editor.ready.catch(()=>toast('We couldn’t open the photo. Try another JPG or PNG.'))
}
function picture(src,label){display.innerHTML='<img class="single" src="'+src+'" alt="'+esc(label)+'"><div class="meta"><span>'+esc(label)+'</span>'+(s.stage==='review'?'<a class="link" download="Pine-Country-'+(s.photo?'yard':'sample')+(src.startsWith('data:')?'.jpg':'.webp')+'" href="'+src+'">'+icon('save')+'Save image</a>':'')+'</div>'}
function design(){
 const self=s.mode==='self',drawing=self&&(s.photo||s.sampleSketch)&&!s.pause;
 if(drawing)sketchView();else if(s.photo)picture(s.marked&&self?s.marked:s.photo,'Your yard photo');else gallery();
 steps.innerHTML=heading('home','Change starting point',self?'Sketch your yard':'Tell us about your yard',self?'Draw a layout on your own photo or practice on the example. You can also describe your idea in words.':'Tell us what should change and what you want to keep. A photo gives our team a useful starting point.')+
 uploadBox()+(!s.photo&&!drawing&&self?btn('practice','Sketch on the sample yard','link','draw'):s.photo&&self&&!drawing?btn('practice','Continue sketching','link','draw'):'')+
 field('notes',self?'What should the layout do?':'How do you use this space?','Room for six to eat outside, with a path to the gate.','area',260)+field('keep','What stays?','Keep the pines and leave the gate clear.')+
 (!s.photo&&!drawing?'<label class="ref"><input id="inspire" type="checkbox" '+(s.inspire?'checked':'')+'> <span id="refLabel">Use '+looks[s.style].toLowerCase()+' as inspiration</span></label>':'')+
 '<div class="stack">'+btn('details','Add project details')+'<p class="note">A sketch shows intent. Measurements and pricing come after review.</p></div>';
 if($('#inspire'))$('#inspire').onchange=e=>s.inspire=e.target.checked;
}
function photoLabel(){if(s.photo)return s.mode==='self'&&s.marked?'Your layout · Concept only':'Your yard · Original photo';if(s.mode==='self'&&s.marked)return 'Example yard · Your practice sketch';return 'AI concept · Example yard'}
function currentImage(){return (s.mode==='self'&&s.marked)||s.photo||asset(!s.inspire&&s.service==='turf'?'lawn':s.style)}
function project(){
 display.className='details';picture(currentImage(),photoLabel());
 const direct=s.mode==='estimate';
 steps.innerHTML=heading(direct?'home':'design',direct?'Change starting point':'Back to your ideas',direct?'Estimate request':'Project details',direct?'A rough idea is enough to start. Skip anything you don’t know yet.':'Help Pine Country understand the scope before a site visit.')+
 '<form id="scope"><label class="field">What are you considering?<select required data-field="service"><option value="">Choose a service</option>'+Object.entries(services).map(([k,v])=>'<option value="'+k+'" '+(s.service===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 (direct?field('notes','Project summary','Replace the front walk and widen the turn.','area',260):drop('intent','What would you like help with?',intent,true))+
 drop('want','What would help you decide?',nextSteps)+'<p id="interest" class="note" hidden>We’re measuring interest. This does not order a rendering or authorize AI processing.</p>'+drop('priority','How would you like to approach the work?',priorities)+'<details class="extra"><summary>Size, timing &amp; budget <small>Optional</small></summary>'+field('size','Approximate size','For example, 12 × 18 ft or 300 sq ft','text',62)+drop('when','When would you like it done?',plans)+field('cost','Budget you have in mind','A range or “I’m not sure yet”','text',55)+'</details>'+
 (direct?'<div style="margin-top:16px">'+uploadBox()+'</div>':'')+
 '<p class="hint">We’ll look at your priorities, access and site conditions before pricing the work. You can leave the budget open.</p><div class="stack">'+btn('review','Review project brief')+'</div></form>';
 const want=$('[data-field="want"]');const hint=()=>{$('#interest').hidden=want.value!==nextSteps[0]};want.onchange=hint;hint();
 $('[data-field="service"]').onchange=e=>{s.service=e.target.value;s.choseService=!!s.service};
 $('#scope').onsubmit=e=>{e.preventDefault();show('review')};
}
function rows(){
 const r=[['Path',paths[s.mode][0]],['Project',services[s.service]],['Goal',s.mode==='estimate'?'Estimate requested':s.intent]];
 if(s.mode!=='estimate'&&s.inspire)r.push(['Inspiration',looks[s.style]+' sample']);
 if(s.mode==='self'&&s.shapes.length)r.push(['Sketch',(s.photo?'Own photo':'Sample yard')+' · '+[...new Set(s.shapes.map(t=>({pavers:'pavers',turf:'turf',keep:'keep in place'})[t.type]))].join(', ')]);
 r.push(['Next step',s.want],['Approach',s.priority],['Size',s.size],['Timing',s.when],['Budget',s.cost],['Priorities',s.notes],['Keep',s.mode==='estimate'?'':s.keep]);
 return r.filter(([,v])=>v&&v.trim())
}
function brief(){return ['Pine Country Yard Studio',...rows().map(([k,v])=>k+' — '+v),'Concept only. Confirm scope, grading, access, dimensions and materials on site.'].join('\n')}
function review(){
 picture(currentImage(),photoLabel());
 steps.innerHTML=heading('details','Edit project details','Your project brief','See how your ideas fit together. Save a copy or ask Pine Country to talk through the options.')+
 '<p class="print">Pine Country Landscape · Concept only · Site review required</p><dl>'+rows().map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
 '<p class="hint">This is a starting point. We’ll discuss what to keep, simplify or build in stages before quoting. We’ll explain any consultation fee before you book. Nothing here schedules work or commits you to a price.</p>'+
 (s.want===nextSteps[0]?'<p class="hint">Your interest in a reviewed AI concept is recorded in the brief. Your photo has not been sent to an AI service.</p>':'')+
 (s.intent==='Design only'&&s.mode!=='estimate'?'<p class="hint caution">Design-only interest is a request for discussion. No standalone design service is booked here.</p>':'')+
 '<div class="stack">'+btn('connect',s.mode==='estimate'?'Discuss my estimate request':'Talk through my options')+
 '<div class="line">'+btn('print','Save my plan as PDF','link','print')+btn('copy','Copy notes','link','copy')+'</div><p class="note">You can save a copy without sharing contact details.</p>'+'</div>'
}
function makeEntry(){
 return {id:crypto.randomUUID(),service:s.service,notes:brief(),photos:[s.photo,s.photo&&s.mode==='self'&&s.marked].filter(Boolean),mode:s.mode,firstMode:s.firstMode}
}
function transfer(entry){
 let raw=JSON.stringify(entry);
 if(!live)return;
 try{if(raw.length>3900000||entry.notes.length>1150||entry.photos.some(p=>p.length>1500000))throw Error();
 sessionStorage.setItem('pcl-yard-brief-v1',raw);
 location.assign('/?pick='+s.service+'#inquiry')
 }catch(e){dialog('Keep a copy first','<p>Your browser could not transfer this brief automatically. Save the image and copy your notes before opening the estimate form.</p><a class="link" href="/?pick='+s.service+'#inquiry">Open the estimate form</a>')}
}
function show(stage,focus=true){
 editor?.destroy();editor=null;s.stage=stage;display.className='';
 $('#main').className='wrap '+(stage!=='start'?'inner':'');
 ({start:home,design,details:project,review})[stage]();
 document.querySelectorAll('[data-field]').forEach(el=>el.addEventListener('input',()=>s[el.dataset.field]=el.value));
 if(focus){steps.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0)}
}
async function commit(){
 if(loading){toast('Wait for your photo to finish loading.');return false}
 if(editor){if(editor.pending()){toast('Finish or cancel your open outline first.');$('#board').scrollIntoView({block:'center'});return false}
 try{await editor.ready;s.marked=s.shapes.length?editor.jpeg():''}catch{toast('Please try another photo.');return false}}
 return true
}
async function readPhoto(f){
 if(!f)return;if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>15*1024*1024){toast('Choose a JPG, PNG or WebP no larger than 15 MB.');return}
 const token=++uploadSerial;loading=true;
 try{const pic=await createImageBitmap(f,{imageOrientation:'from-image'});if(uploadSerial!==token){pic.close();return}
 let c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(pic.width,pic.height));c.width=Math.max(1,Math.round(pic.width*scale));c.height=Math.max(1,Math.round(pic.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(pic,0,0,c.width,c.height);pic.close();
 let jpg;for(let q of [.88,.76,.64,.53,.39]){jpg=c.toDataURL('image/jpeg',q);if(jpg.length<1450000)break}
 if(jpg.length>1499900)throw Error();
 clearPhoto();s.photo=jpg;s.pause=false;show(s.stage);toast('Photo ready. Stored only in this tab.')
 }catch(e){if(uploadSerial===token)toast('We couldn’t read this photo. Try a different JPG or PNG.')}finally{if(uploadSerial===token)loading=false}
}
$('#upload').onchange=e=>{readPhoto(e.target.files[0]);e.target.value=''};
document.addEventListener('click',async e=>{
 if(e.target.closest('a[download]'))toast('If the download doesn’t start, press and hold or right-click the image to save it.');
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
 if(a==='close')$('#dialog').close();
 if(a==='connect')contactForm();
 if(a==='restart'){$('#dialog').close();clearPhoto();s=initial();show('start')}
 if(a==='home'){if(!await commit())return;s.pause=false;show('start')}
 if(a==='photo'){if(s.shapes.length||s.photo)dialog('Replace this photo?','<p>Choosing a new image clears the current outlines. Your notes stay in the brief.</p>',btn('choosePhoto','Choose a new photo'));else $('#upload').click()}
 if(a==='choosePhoto'){$('#dialog').close();$('#upload').click()}
 if(a==='remove'){dialog('Remove the photo?','<p>This also clears the shapes drawn on it.</p>',btn('confirmRemove','Remove photo'))}
 if(a==='confirmRemove'){$('#dialog').close();clearPhoto();show(s.stage)}
 if(a==='practice'){s.sampleSketch=!s.photo;s.pause=false;show('design')}
 if(a==='exitSketch'){if(!await commit())return;s.pause=true;show('design')}
 if(a==='design'){s.pause=false;show('design')}
 if(a==='details'){if(!await commit())return;show('details')}
 if(a==='review'){if(loading){toast('Wait for the photo to finish loading.');return}$('#scope').requestSubmit()}
 if(a==='copy'){try{await navigator.clipboard.writeText(brief());toast('Project notes copied.')}catch{dialog('Copy your project notes','<textarea readonly rows="8">'+esc(brief())+'</textarea>');$('#dialog textarea').select()}}
 if(a==='print')window.print();
 
});
show('start',false);

// Contact is collected only on an explicit request. Nothing is posted from the studio.
function contactForm(){
 const entry=makeEntry(),count=entry.photos.length;
 const evidence=count===2?'Your yard photo and marked copy':count?'Your yard photo':'No photo';
 const a='Review on Pine Country’s form';
 const b='Please review your details on the next page and submit the form there. This step sends no request.';
 dialog('Let’s talk about your yard',
 '<p>Which part would you like to tackle first? We can talk through a smaller first step or the whole project.</p>'+
 '<form id="reach" autocomplete="'+(live?'on':'off')+'">'+
 '<div class="pair"><label class="field">Your name<input id="rName" autocomplete="'+(live?'name':'off')+'" type="text" required maxlength="80" placeholder="Full name"></label>'+
 '<label class="field">Project ZIP<input id="rZip" inputmode="numeric" type="text" autocomplete="'+(live?'postal-code':'off')+'" required pattern="[0-9]{5}" maxlength="5" title="Enter a 5-digit ZIP code" placeholder="86001"></label></div>'+
 '<fieldset class="method"><legend>How should we reach you?</legend><div class="chips"><button type="button" aria-pressed="true" class="tog" id="byMail">Email</button><button type="button" aria-pressed="false" class="tog" id="byCall">Phone call</button></div></fieldset>'+
 '<label class="field" id="mailField">Email address<input id="rMail" type="email" placeholder="name@example.com" autocomplete="'+(live?'email':'off')+'" maxlength="254" required></label>'+
 '<label class="field" hidden id="callField">Phone number<input id="rCall" type="tel" autocomplete="'+(live?'tel':'off')+'" maxlength="22" disabled placeholder="(928) 555-0100"></label>'+
 '<label class="ref"><input type="checkbox" required id="rYes"><span id="consentText">I’d like Pine Country to email me about this project only.</span></label>'+
 '<p class="hint">'+esc(services[s.service])+' · '+evidence+'<br>Includes your project notes. Sample photos stay out of the request.</p>'+
 '<p class="note">'+b+'</p><button type="submit" class="button">'+a+'</button></form>');
 const form=$('#reach'),mail=$('#rMail'),phone=$('#rCall'),name=$('#rName'),zip=$('#rZip'),yes=$('#rYes');
 const select=email=>{
   $('#mailField').hidden=!email;$('#callField').hidden=email;
   mail.disabled=!email;phone.disabled=email;mail.required=email;phone.required=!email;
   $('#byMail').setAttribute('aria-pressed',String(email));$('#byCall').setAttribute('aria-pressed',String(!email));
   $('#consentText').textContent='I’d like Pine Country to '+(email?'email':'call')+' me about this project only.';
   yes.checked=false;
 };
 $('#byMail').onclick=()=>select(true);$('#byCall').onclick=()=>select(false);
 for (const el of [mail,phone,name,zip])el.oninput=()=>{el.setCustomValidity('');yes.checked=false};
 form.onsubmit=event=>{
  event.preventDefault();
  const email=!mail.disabled;
  const val=email?mail.value.trim():phone.value.replace(/[\s.()+-]/g,'').replace(/^1(?=\d{10}$)/,'');
  name.setCustomValidity(!name.value.trim()||/[<>]/.test(name.value)?'Enter your name.':'');
  mail.setCustomValidity(email&&!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(val)?'Enter a valid email address.':'');
  phone.setCustomValidity(!email&&!/^\d{10}$/.test(val)?'Enter a ten-digit US phone number.':'');
  if(!form.reportValidity()||!yes.checked)return;
  const contact={name:name.value.trim(),zip:zip.value,channel:email?'email':'phone',value:val,followUp:true,requestedAt:new Date().toISOString()};
  entry.contact=contact;
  const log='Project follow-up requested '+contact.requestedAt+'. Use final form preference. No promotions.';
  if(entry.notes.length+log.length+1<=1150)entry.notes+='\n'+log;
  $('#dialog').close();transfer(entry);
 };
 $('#dialog').scrollTop=0;
}
$('#dialog').addEventListener('close',()=>{if(!$('#dialog').open)$('#dialogBody').replaceChildren()});
