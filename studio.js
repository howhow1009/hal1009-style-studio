"use strict";
const $ = s => document.querySelector(s);
const isOffline = location.protocol === "file:";
const icons = {
 studio:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
 all:'<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-6 5 7"/>',
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>',
 loop:'<path d="M3 9a7 7 0 0 1 7-5h6l4 3m0-4v4h-4M21 15a7 7 0 0 1-7 5H8l-4-3m0 4v-4h4"/>',
 save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 3"/>',
 search:'<circle cx="10" cy="10" r="6.8"/><path d="m15.4 15.4 5.4 5.4"/>',external:'<path d="M13 3h8v8m0-8L10 14M10 5H5v14h14v-5"/>',shuffle:'<path d="M3 7h3c4 0 6 10 10 10h5m-4-4 4 4-4 4M3 17h3c1.5 0 3-1.7 4.5-4M13.5 8c1-1 1.5-1 3-1h4m-4-4 4 4-4 4"/>',
 sort:'<path d="M3 6h17M3 12h12M3 18h7"/>',up:'<path d="m6 14 6-6 6 6"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',back:'<path d="m14 5-7 7 7 7"/>',next:'<path d="m10 5 7 7-7 7"/>',play:'<path d="m8 4 12 8-12 8z"/>'
};
function icon(key){return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+(icons[key]||'')+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function btn(cls,txt,action,ico){const n=el('button',cls);n.type='button';if(ico)n.innerHTML=icon(ico);if(txt)n.append(document.createTextNode(txt));n.onclick=action;return n}
const views=[['all','全部參考','all'],['style','靜態風格','image'],['motionStyle','動效風格','film'],['motion','循環動效','loop'],['saved','我的收藏','save']];
const preferred=['study-halftone','motion-style-paper-collage','atlas-cyanotype','study-dispersion','lemo-watercolor','study-type','motion-style-generative-particles','atlas-low-poly','hero-topography','motion-style-clay-stop','lemo-ukiyoe','atlas-film-noir-lighting','gradient-omolon','motion-style-kinetic-type','atlas-risograph','lemo-paper-lantern','atlas-spirograph','mg-03-isometric'];
const pageSize=24, number=n=>n.toLocaleString('zh-TW'),storageKey='hal.studio.favorites.v1';
let cards=[],byId=new Map(),filtered=[],animations=[],detailAnim=null,active=null,detailMotion=false,playing=true,timer,modalReturn,view='all',chip='全部',page=1,query='',order='featured';
function loadFavorites() {
  let favorites = new Set();
  try {
    const current = localStorage.getItem(storageKey);
    const raw = current ?? localStorage.getItem('suiyue.studio.favorites.v1');
    if (raw === null) return favorites;
    const ids = JSON.parse(raw);
    if (Array.isArray(ids)) {
      favorites = new Set(ids.filter(id => typeof id === 'string'));
      if (current === null) localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    }
  } catch { /* In restricted browsers the selection stays in memory. */ }
  return favorites;
}
const saved = loadFavorites();
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),1900)}
function inView(c,v){if(v==='all')return true;if(v==='saved')return saved.has(c.id);if(v==='motionStyle')return c.motionStyle;return c.kind===v}
function goTop(){document.querySelector('#catalog').scrollIntoView({block:'start'})}
function updateURL(){if(isOffline)return;const u=new URL(location.href);u.search='';for(const [k,v] of Object.entries({view:view==='all'?'':view,category:chip==='全部'?'':chip,q:query,sort:order==='featured'?'':order,page:page===1?'':page,card:active?.id||''}))if(v)u.searchParams.set(k,v);u.hash='';history.replaceState({},'',u)}
function nav(){let frag=document.createDocumentFragment();for(const [v,label,ico] of views){const b=btn('view',label,()=>{view=v;chip='全部';query='';$('#q').value='';page=1;refresh();goTop()},ico);b.setAttribute('aria-current',v===view);b.append(el('small','',number(cards.filter(c=>inView(c,v)).length)));frag.append(b)}$('#views').replaceChildren(frag)}
function syncFavorites(){nav();document.querySelectorAll('button[data-fav]').forEach(n=>{const yes=saved.has(n.dataset.fav);n.setAttribute('aria-pressed',yes);n.setAttribute('aria-label',(yes?'取消收藏':'收藏')+'「'+byId.get(n.dataset.fav).title+'」');if(n.classList.contains('save-detail'))n.innerHTML=icon('save')+(yes?'已收藏':'加入收藏')})}
function toggleSaved(c){if(saved.has(c.id))saved.delete(c.id);else saved.add(c.id);try{localStorage.setItem(storageKey,JSON.stringify([...saved]))}catch{toast('目前瀏覽器無法儲存收藏')}if(view==='saved')refresh();else syncFavorites()}
function favButton(c,full=false){const n=btn(full?'save-detail':'fav',full?(saved.has(c.id)?'已收藏':'加入收藏'):'',()=>toggleSaved(c),'save');n.dataset.fav=c.id;n.setAttribute('aria-pressed',saved.has(c.id));n.setAttribute('aria-label',(saved.has(c.id)?'取消收藏':'收藏')+'「'+c.title+'」');return n}
async function copy(s,msg,trigger){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const t=el('textarea');t.value=s;t.style.cssText='position:fixed;left:-10000px';(document.querySelector('dialog[open]')||document.body).append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove();trigger?.focus()}if(ok){toast(msg);if(trigger){const old=trigger.innerHTML;trigger.textContent='已複製';setTimeout(()=>{trigger.innerHTML=old},1400)}}else{window.prompt('請選取並複製以下內容',s)}}
function media(c,animate,pool,full=false){const p=el('div','preview');if(animate){const host=el('div','art-host');host.setAttribute('role','img');host.setAttribute('aria-label',c.title+'動態示意');p.append(host);pool.push({host,c})}else{const im=el('img');im.loading=full?'eager':'lazy';im.decoding='async';im.alt=c.title+'靜態示意';window.HalStudioImages.observe(im,c.id,full);p.append(im)}if(!full){const tag=el('span','kind');tag.innerHTML=icon(animate?'play':'image')+(animate?'動態':'靜態');p.append(tag)}return p}
function mount({host,c}){return window.HalStudioMotion.mount(host,c)}
function cardNode(c,pool){const article=el('article','card');const open=btn('open-card','',()=>show(c));open.setAttribute('aria-label','查看「'+c.title+'」風格詳情');open.append(media(c,c.kind==='motion'||view==='motionStyle',pool));const info=el('div','info');info.append(el('h3','',c.title),el('span','desc',c.description));open.append(info);const foot=el('div','card-foot');const copyButton=btn('copy-small','複製提示詞',e=>copy(c.prompt,'提示詞已複製',e.currentTarget),'copy');foot.append(el('span','card-tag',c.category),copyButton);article.append(open,favButton(c),foot);return article}
function pagination(total){const p=$('#pages');p.replaceChildren();if(total<=1)return;const go=i=>{page=i;refresh();goTop()};const previous=btn('','',()=>go(page-1),'back');previous.disabled=page===1;previous.setAttribute('aria-label','上一頁');p.append(previous);
 let last=0;for(const i of [...new Set([1,page-1,page,page+1,total])].filter(x=>x>=1&&x<=total).sort((a,b)=>a-b)){if(last&&i>last+1)p.append(el('span','','…'));const b=btn('',String(i),()=>go(i));b.setAttribute('aria-label','第 '+i+' 頁');if(i===page)b.setAttribute('aria-current','page');p.append(b);last=i}const next=btn('','',()=>go(page+1),'next');next.disabled=page===total;next.setAttribute('aria-label','下一頁');p.append(next)}
function refresh(){window.HalStudioImages.reset();const pool=[];for(const a of animations)a?.destroy();animations=[];nav();const scoped=cards.filter(c=>inView(c,view));const cats=[...new Set(cards.map(c=>c.category))].filter(t=>scoped.some(c=>c.category===t));if(!cats.includes(chip))chip='全部';const chipBar=$('#chips');chipBar.replaceChildren();for(const t of ['全部',...cats]){const b=btn('chip',t,()=>{chip=t;page=1;refresh()});b.setAttribute('aria-pressed',chip===t);chipBar.append(b)}
 const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);filtered=scoped.filter(c=>(chip==='全部'||c.category===chip)&&words.every(w=>c.searchText.includes(w)));if(order==='name')filtered.sort((a,b)=>a.title.localeCompare(b.title,'zh-Hant-TW'));
 const max=Math.ceil(filtered.length/pageSize);page=Math.max(1,Math.min(page,max));$('#view-title').textContent=views.find(v=>v[0]===view)[1];$('#view-number').textContent=number(filtered.length);$('#notice').textContent=filtered.length?'':view==='saved'&&!saved.size?'還沒有收藏。點選風格卡上的書籤，即可收藏到此瀏覽器。':'找不到符合的風格。試試其他關鍵字或類別。';$('#grid').replaceChildren(...filtered.slice((page-1)*pageSize,page*pageSize).map(c=>cardNode(c,pool)));animations=pool.map(mount);pagination(max);updateURL()}
function artControls(c,box){detailAnim?.destroy();detailAnim=null;const pool=[];box.replaceChildren(media(c,detailMotion,pool,true));const tools=el('div','modes');if(c.kind==='style'&&c.motionStyle){for(const [m,t] of [[false,'靜態示意'],[true,'動態示意']]){const b=btn('mode',t,()=>{detailMotion=m;playing=true;artControls(c,box)});b.setAttribute('aria-pressed',m===detailMotion);tools.append(b)}}if(detailMotion){detailAnim=mount(pool[0]);const toggle=btn('mode',playing?'暫停動畫':'播放動畫',()=>{playing=!playing;detailAnim?.[playing?'play':'pause']();toggle.textContent=playing?'暫停動畫':'播放動畫'});if(!playing)detailAnim?.pause();tools.append(toggle)}box.append(tools)}
function show(c){modalReturn=document.activeElement;active=c;detailMotion=c.kind==='motion'||(view==='motionStyle'&&c.motionStyle);playing=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;const d=$('#detail');const wrap=el('div','modal-layout'),art=el('div','modal-art'),body=el('div','detail-copy');const title=el('h2','',c.title);title.id='detail-title';d.setAttribute('aria-labelledby',title.id);body.append(title);const tags=el('div','tags');for(const tag of c.tags||[])tags.append(btn('',tag,()=>{d.close();view='all';query=tag;$('#q').value=tag;chip='全部';page=1;refresh();goTop()}));body.append(tags,el('p','',c.description),favButton(c,true));const p=el('section','prompt');p.append(el('h3','','創作提示詞'),el('p','',c.prompt),btn('','複製提示詞',e=>copy(c.prompt,'提示詞已複製',e.currentTarget),'copy'));body.append(p);
 const notes=(c.details||[]).filter(item=>['製作重點','色標順序','動態風格類型'].includes(item.label)&&item.text);
 if(notes.length){
   const panel=el('details');
   panel.append(el('summary','','設計筆記'));
   for(const note of notes) panel.append(el('h4','',note.label),el('p','',note.text));
   body.append(panel);
 }
 wrap.append(art,body);$('#detail-body').replaceChildren(wrap);if(!d.open)d.showModal();artControls(c,art);d.scrollTop=0;document.body.style.overflow='hidden';updateURL()}
$('#detail').addEventListener('close',()=>{document.body.style.overflow='';detailAnim?.destroy();detailAnim=null;active=null;updateURL();modalReturn?.focus?.({preventScroll:true})});
$('#detail').addEventListener('click',e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()});
$('#close').onclick=()=>$('#detail').close();$('#q').oninput=e=>{query=e.target.value;page=1;refresh()};$('#sort').onchange=e=>{order=e.target.value;page=1;refresh()};$('#share').onclick=e=>{if(isOffline){toast('分享離線圖鑑時，請將完整網站壓縮檔傳給對方。');return}copy(new URL('./',location.href).href,'已複製圖鑑網址',e.currentTarget)};$('#explore').onclick=()=>{if(cards.length)show(cards[Math.floor(Math.random()*cards.length)])};document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!$('#detail').open&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();$('#q').focus()}});
async function loadCards() {
  if (isOffline) {
    return new Promise((resolve, reject) => {
      const data = document.createElement('script');
      data.onload = () => Array.isArray(window.HalStudioOfflineCards)
        ? resolve(window.HalStudioOfflineCards)
        : reject(new Error('離線資料格式錯誤'));
      data.onerror = () => reject(new Error('找不到離線資料'));
      data.src = 'offline-data.js';
      document.head.append(data);
    });
  }
  const response = await fetch('cards.json?v=4aeae641b32a');
  if (!response.ok) throw new Error('無法載入資料');
  return response.json();
}
async function init(){cards=await loadCards();const rank=new Map(preferred.map((s,i)=>[s,i]));cards.sort((a,b)=>(rank.get(a.id)??1000)-(rank.get(b.id)??1000));for(const c of cards){c.searchText=[c.title,c.category,...c.tags,c.description,c.prompt,c.searchAliases||''].join(' ').toLocaleLowerCase();byId.set(c.id,c)}const params=new URLSearchParams(location.search);const initial=params.get('card');view=views.some(v=>v[0]===params.get('view'))?params.get('view'):'all';query=params.get('q')||'';chip=params.get('category')||'全部';page=parseInt(params.get('page'),10)||1;order=params.get('sort')==='name'?'name':'featured';$('#q').value=query;$('#sort').value=order;refresh();if(byId.has(initial))show(byId.get(initial))}
init().catch(()=>{$('#notice').textContent=isOffline?'請先完整解壓縮網站，再開啟資料夾內的 index.html。':'資料載入失敗，請重新整理頁面再試一次。'});
