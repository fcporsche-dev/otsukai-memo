"use strict";
/* おつかいメモ v0.1 - data stays on this device only. */
const STORAGE_KEY = "otsukai-memo-v0";
const $ = (id) => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));


/* Cute inline SVG icon set (no external assets). */
const ICONS = {
  question:{label:"はてな",body:'<circle cx="24" cy="24" r="17" fill="#fff"/><path d="M19 19a5.5 5.5 0 1 1 7.6 5c-1.7.8-2.6 1.7-2.6 3.6"/><circle cx="24" cy="33.5" r="1.8" fill="currentColor" stroke="none"/>'},
  cart:{label:"カート",body:'<path d="M7 10h5l4 22h22l4-16H14" fill="none"/><path d="M17 16h25l-3 13H19z" fill="#fff"/><path d="M24 16l2 13M32 16l-1 13M18.5 22h22"/><circle cx="20" cy="39" r="3" fill="#fff"/><circle cx="36" cy="39" r="3" fill="#fff"/>'},
  basket:{label:"かご",body:'<path d="M17 18l7-10 7 10"/><path d="M8 18h32l-4 20H12z" fill="#fff"/><path d="M17 24l2 9M24 24v9M31 24l-2 9M11 28h26"/>'},
  pill:{label:"くすり",body:'<rect x="10" y="17" width="28" height="15" rx="7.5" transform="rotate(-35 24 24)" fill="#fff"/><path d="M18.5 18.5l9 9"/>'},
  cross:{label:"十字",body:'<circle cx="24" cy="24" r="17" fill="#fff"/><path d="M24 15v18M15 24h18" stroke-width="5"/>'},
  baby:{label:"ベビー服",body:'<path d="M17 8l-8 7 5 5 2-2v13a7 7 0 0 0 16 0V18l2 2 5-5-8-7a7 7 0 0 1-14 0z" fill="#fff"/><circle cx="20" cy="35" r="1.4" fill="currentColor" stroke="none"/><circle cx="28" cy="35" r="1.4" fill="currentColor" stroke="none"/>'},
  coin:{label:"100円",body:'<circle cx="24" cy="24" r="17" fill="#fff"/><circle cx="24" cy="24" r="12.5" fill="none"/><text x="24" y="28.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor" stroke="none">100</text>'},
  home:{label:"おうち",body:'<path d="M8 23L24 9l16 14"/><path d="M13 20v18h22V20" fill="#fff"/><path d="M20 38V28h8v10"/>'},
  tools:{label:"工具",body:'<path d="M31 8a8 8 0 0 0-7.6 10.2L10 31.6a4.2 4.2 0 1 0 6 6l13.4-13.4A8 8 0 0 0 40 16l-6.5 6.5-5-1.5-1.5-5z" fill="#fff"/>'},
  store:{label:"お店",body:'<path d="M9 18l3-8h24l3 8a6 6 0 0 1-12 0 6 6 0 0 1-12 0 6 6 0 0 1-6 0z" fill="#fff"/><path d="M12 26v13h24V26"/><path d="M19 39V30h10v9"/>'},
  bag:{label:"バッグ",body:'<path d="M11 16h26l-2.5 24h-21z" fill="#fff"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/>'},
  fish:{label:"さかな",body:'<path d="M6 24c6-8 13-11 20-8l9-6-2 14 2 14-9-6c-7 3-14 0-20-8z" fill="#fff"/><circle cx="15" cy="22" r="1.8" fill="currentColor" stroke="none"/><path d="M24 17c3 4 3 10 0 14"/>'},
  bread:{label:"パン",body:'<path d="M14 14h20a7 7 0 0 1 3 13.4V38H11V27.4A7 7 0 0 1 14 14z" fill="#fff"/><path d="M18 21l3 3M26 21l3 3"/>'},
  flower:{label:"お花",body:'<circle cx="24" cy="24" r="4.5" fill="#fff"/><path d="M24 8a5 6 0 0 1 0 11 5 6 0 0 1 0-11zM24 29a5 6 0 0 1 0 11 5 6 0 0 1 0-11zM8 24a6 5 0 0 1 11 0 6 5 0 0 1-11 0zM29 24a6 5 0 0 1 11 0 6 5 0 0 1-11 0z" fill="#fff"/>'},
  paw:{label:"ペット",body:'<ellipse cx="24" cy="31" rx="9" ry="7" fill="#fff"/><circle cx="12" cy="22" r="4" fill="#fff"/><circle cx="19" cy="15" r="4.2" fill="#fff"/><circle cx="29" cy="15" r="4.2" fill="#fff"/><circle cx="36" cy="22" r="4" fill="#fff"/>'},
  book:{label:"本",body:'<path d="M13 8h24v32H13z" fill="#fff"/><path d="M13 8a4 4 0 0 0-4 4v24a4 4 0 0 0 4 4"/><path d="M19 17h12M19 24h12"/>'},
  gift:{label:"プレゼント",body:'<rect x="9" y="19" width="30" height="9" fill="#fff"/><path d="M13 28v12h22V28M24 19v21"/><path d="M24 19a6 6 0 1 1 6-6c0 4-6 6-6 6zm0 0a6 6 0 1 0-6-6c0 4 6 6 6 6z" fill="#fff"/>'},
  egg:{label:"たまご",body:'<path d="M24 6c7 8 11 15 11 22a11 11 0 1 1-22 0c0-7 4-14 11-22z" fill="#fff"/><circle cx="24" cy="30" r="5.5"/>'},
  milk:{label:"牛乳",body:'<path d="M17 14l4-7h6l4 7v26H17z" fill="#fff"/><path d="M17 14h14M17 24h14"/>'},
};
const iconSvg=(id,cls="tab-svg")=>{
  const icon=ICONS[id]||ICONS.bag;
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${icon.body}</svg>`;
};
const cartSvg=(cls="cart-svg")=>iconSvg("cart",cls);

const STORE_TYPES = {
  undecided:{label:"未定",icon:"question",bg:"#e9ebe7",ink:"#68736b"},
  supermarket:{label:"スーパー",icon:"cart",bg:"#dff0d8",ink:"#2f6b35"},
  drugstore:{label:"ドラッグストア",icon:"pill",bg:"#dcecf7",ink:"#2e6384"},
  children:{label:"子供用品",icon:"baby",bg:"#f9e2e4",ink:"#9b4a58"},
  hundred:{label:"百均",icon:"coin",bg:"#f7ecc8",ink:"#85651d"},
  homecenter:{label:"ホームセンター",icon:"tools",bg:"#f8e3cf",ink:"#92551f"},
  convenience:{label:"コンビニ",icon:"store",bg:"#e4def5",ink:"#5d4f92"},
  other:{label:"その他",icon:"bag",bg:"#e8e8e8",ink:"#555f58"},
};
const SKINS = {
  green:{label:"みどり",page:"#f4f8ef"},
  sakura:{label:"さくら",page:"#fdf3f4"},
  sky:{label:"そら",page:"#f0f6fb"},
  yellow:{label:"きいろ",page:"#fdf9ec"},
  monster:{label:"怪獣",page:"#eef6e9",character:"monster"},
  robot:{label:"ロボット",page:"#eef3f8",character:"robot"},
  ghost:{label:"おばけ",page:"#f3f0fa",character:"ghost"},
};
function characterSvg(kind,color){
  if(kind==="robot") return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6v8" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="4" fill="#f2a71b"/><rect x="12" y="14" width="40" height="34" rx="10" fill="${color}"/><rect x="7" y="26" width="6" height="12" rx="3" fill="${color}"/><rect x="51" y="26" width="6" height="12" rx="3" fill="${color}"/><circle cx="24" cy="29" r="4" fill="#fff"/><circle cx="40" cy="29" r="4" fill="#fff"/><circle cx="24" cy="29" r="1.8" fill="#33413a"/><circle cx="40" cy="29" r="1.8" fill="#33413a"/><path d="M24 40h16" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M22 52v6M42 52v6" stroke="${color}" stroke-width="5" stroke-linecap="round"/></svg>`;
  if(kind==="ghost") return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 56V30a18 18 0 0 1 36 0v26l-7-6-7 6-7-6-7 6z" fill="${color}"/><circle cx="25" cy="29" r="3.2" fill="#33413a"/><circle cx="39" cy="29" r="3.2" fill="#33413a"/><ellipse cx="32" cy="38" rx="4" ry="5" fill="#33413a" opacity=".75"/><circle cx="19" cy="37" r="4" fill="#f6b8c1" opacity=".8"/><circle cx="45" cy="37" r="4" fill="#f6b8c1" opacity=".8"/></svg>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 15l-5-9 11 4M47 15l5-9-11 4" fill="${color}"/><path d="M14 54c-4-18 2-38 18-38s22 20 18 38l-7-5-6 5-5-5-6 5-6-5z" fill="${color}"/><circle cx="25" cy="30" r="4.5" fill="#fff"/><circle cx="40" cy="30" r="4.5" fill="#fff"/><circle cx="25" cy="30" r="2" fill="#33413a"/><circle cx="40" cy="30" r="2" fill="#33413a"/><path d="M23 43h19l-4 6-5-5-5 5z" fill="#fff"/><circle cx="17" cy="39" r="3.6" fill="#f6b8c1" opacity=".75"/><circle cx="48" cy="39" r="3.6" fill="#f6b8c1" opacity=".75"/></svg>`;
}
function renderSkinDecor(){
  const wrap=$("skinDecor"); if(!wrap) return;
  const skin=SKINS[state.settings.skin]||SKINS.green;
  wrap.innerHTML="";
  if(!skin.character) return;
  const colors=skin.character==="monster" ? ["#8fce7a","#f2c14e","#7fc8bc","#f2a0a8"]
    : skin.character==="robot" ? ["#8fb6d9","#a8c8a2","#f2c14e","#c3b2e0"]
    : ["#ffffff","#e6ddf5","#d9ecf7","#fde8ee"];
  /* Peeking from screen edges / corners only: never behind item text. */
  const spots=[
    [-5,3,44,-14],[93,1,38,12],[-6,20,40,10],[94,19,46,-12],
    [-5,40,34,-8],[95,42,36,14],[-6,60,42,12],[93,62,40,-10],
    [-5,80,38,-12],[94,82,44,10],[7,-4,34,8],[82,-4,32,-10],
    [5,94,38,-8],[84,95,34,12],
  ];
  spots.forEach(([x,y,size,rot],i)=>{
    const el=document.createElement("span");
    el.className="skin-char";
    el.style.left=x+"%"; el.style.top=y+"%";
    el.style.width=size+"px"; el.style.height=size+"px";
    el.style.transform=`rotate(${rot}deg)`;
    el.innerHTML=characterSvg(skin.character,colors[i%colors.length]);
    wrap.appendChild(el);
  });
}
const SEED_FAVORITES = {
  "ハローズ":["卵","牛乳","食パン","納豆","玉ねぎ","ヨーグルト","バナナ"],
  "ひまわり":["ティッシュ","洗剤","シャンプー"],
  "西松屋":["おしりふき","子供の服","おむつ"],
  "ダイソー":["ゴミ袋","乾電池"],
  "ナフコ":["電球","傘"],
};

function seedState(){
  const stores = [
    {id:"undecided",name:"未定",type:"undecided",icon:"question"},
    {id:uid(),name:"ハローズ",type:"supermarket",icon:"cart"},
    {id:uid(),name:"ひまわり",type:"drugstore",icon:"pill"},
    {id:uid(),name:"西松屋",type:"children",icon:"baby"},
    {id:uid(),name:"ダイソー",type:"hundred",icon:"coin"},
    {id:uid(),name:"ナフコ",type:"homecenter",icon:"tools"},
  ];
  const favorites = [];
  for(const store of stores){
    for(const name of (SEED_FAVORITES[store.name] || [])){
      favorites.push({id:uid(),name,storeId:store.id});
    }
  }
  return {
    version:0,stores,items:[],favorites,history:[],
    settings:{size:"medium",showFav:true,showPast:true,skin:"green",selectedStoreId:stores[1].id},
    orderSeq:1,basketSeq:1,
  };
}
function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return seedState();
    const parsed = JSON.parse(raw);
    if(!parsed || !Array.isArray(parsed.stores) || !parsed.stores.length) return seedState();
    parsed.items ||= []; parsed.favorites ||= []; parsed.history ||= [];
    for(const store of parsed.stores){
      if(!store.icon || !ICONS[store.icon]) store.icon=(STORE_TYPES[store.type]||STORE_TYPES.other).icon;
    }
    if(parsed.settings && !SKINS[parsed.settings.skin]) parsed.settings.skin="green";
    parsed.settings ||= {}; parsed.orderSeq ||= 1; parsed.basketSeq ||= 1;
    if(!parsed.stores.some(s=>s.id===parsed.settings.selectedStoreId)){
      parsed.settings.selectedStoreId = parsed.stores[1]?.id || parsed.stores[0].id;
    }
    return parsed;
  }catch(e){ return seedState(); }
}
let state = loadState();
let manualStoreId = state.settings.selectedStoreId;
let recStoreId = state.settings.selectedStoreId;
let registering = false;
let checkedUndecided = new Set();
let checkedRecs = new Set();
let undoData = null;
let undoTimer = null;
let photoTargetItemId = null;
let photoViewerItemId = null;
const photoCache = new Map();

function save(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch(e){ showToast("保存できませんでした。写真や項目を減らしてみてください"); }
}
const storeById = (id) => state.stores.find(s=>s.id===id) || state.stores[0];
const selectedStore = () => storeById(state.settings.selectedStoreId);
const typeOf = (store) => STORE_TYPES[store?.type] || STORE_TYPES.other;
const storeIcon = (store) => (store && ICONS[store.icon]) ? store.icon : typeOf(store).icon;
const itemsOf = (storeId) => state.items.filter(i=>i.storeId===storeId);
const remainingOf = (storeId) => itemsOf(storeId).filter(i=>!i.inBasket).sort((a,b)=>a.order-b.order);
const basketOf = (storeId) => itemsOf(storeId).filter(i=>i.inBasket).sort((a,b)=>a.basketOrder-b.basketOrder);
const isFavorite = (name,storeId) => state.favorites.some(f=>f.name===name && f.storeId===storeId);
function setFavorite(name,storeId,on){
  state.favorites = state.favorites.filter(f=>!(f.name===name && f.storeId===storeId));
  if(on) state.favorites.push({id:uid(),name,storeId});
  for(const item of state.items){
    if(item.name===name && item.storeId===storeId) item.favorite = on;
  }
}
function showToast(text){
  const t=$("toast"); t.textContent=text; t.hidden=false;
  clearTimeout(showToast._timer);
  showToast._timer=setTimeout(()=>{t.hidden=true;},2400);
}

/* ---------- IndexedDB photos ---------- */
function openPhotoDb(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("otsukai-memo-photos",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("photos");
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
async function photoDb(mode,fn){
  const db=await openPhotoDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("photos",mode);
    const req=fn(tx.objectStore("photos"));
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    tx.oncomplete=()=>db.close();
  });
}
async function loadPhotos(){
  try{
    const db=await openPhotoDb();
    await new Promise((resolve)=>{
      const tx=db.transaction("photos","readonly");
      const store=tx.objectStore("photos");
      const keysReq=store.getAllKeys(); const valsReq=store.getAll();
      tx.oncomplete=()=>{
        (keysReq.result||[]).forEach((k,i)=>photoCache.set(k,valsReq.result[i]));
        db.close(); resolve();
      };
      tx.onerror=()=>{db.close();resolve();};
    });
  }catch(e){ /* photos unavailable; app still works */ }
}
async function putPhoto(id,dataUrl){
  photoCache.set(id,dataUrl);
  try{ await photoDb("readwrite",s=>s.put(dataUrl,id)); }catch(e){}
}
async function deletePhoto(id){
  if(!id) return;
  photoCache.delete(id);
  try{ await photoDb("readwrite",s=>s.delete(id)); }catch(e){}
}
function compressPhoto(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>{
      URL.revokeObjectURL(url);
      const max=1280;
      const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      resolve(canvas.toDataURL("image/jpeg",0.82));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("image load failed"));};
    img.src=url;
  });
}

/* ---------- rendering ---------- */
function render(){
  const store=selectedStore();
  const type=typeOf(store);
  document.documentElement.style.setProperty("--page",(SKINS[state.settings.skin]||SKINS.green).page);
  $("panel").style.setProperty("--panel",type.bg);
  $("panel").style.setProperty("--panel-ink",type.ink);
  const totalRemaining=state.items.filter(i=>!i.inBasket).length;
  $("remainingCount").textContent=totalRemaining;
  $("currentStoreLabel").textContent=store.id==="undecided" ? "未定のもの" : store.name+"で買うもの";
  document.querySelectorAll(".size-switch button").forEach(b=>{
    b.classList.toggle("active",b.dataset.size===state.settings.size);
  });
  renderSkinDecor(); renderTabs(); renderList(); renderRecommendations(); renderManualSelector(); renderRegister();
  $("favToggle").textContent="★お気に入り "+(state.settings.showFav?"ON":"OFF");
  $("favToggle").classList.toggle("on",!!state.settings.showFav);
  $("pastToggle").textContent="◷過去購入 "+(state.settings.showPast?"ON":"OFF");
  $("pastToggle").classList.toggle("on",!!state.settings.showPast);
  $("recFoldLabel").textContent = store.id==="undecided"
    ? "おすすめ追加（チェックして仕分け）" : "おすすめ追加（タップで追加）";
  save();
}
function renderTabs(){
  const nav=$("storeTabs"); nav.innerHTML="";
  for(const store of state.stores){
    const type=typeOf(store);
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="store-tab"+(store.id===state.settings.selectedStoreId?" selected":"");
    btn.style.setProperty("--tab-bg",type.bg);
    btn.style.setProperty("--tab-ink",type.ink);
    btn.innerHTML=`<span class="tab-icon" style="color:${type.ink}">${iconSvg(storeIcon(store))}</span><span class="tab-name">${esc(store.name)}</span><span class="tab-count">${remainingOf(store.id).length}</span>`;
    btn.addEventListener("click",()=>{
      state.settings.selectedStoreId=store.id;
      manualStoreId=store.id; recStoreId=store.id;
      checkedUndecided.clear(); checkedRecs.clear();
      render();
      btn.scrollIntoView({behavior:"smooth",inline:"nearest",block:"nearest"});
    });
    nav.appendChild(btn);
  }
}
function itemRow(item){
  const row=document.createElement("div");
  row.className="item-row"+(item.inBasket?" in-basket":"");
  row.dataset.itemId=item.id;
  const fav=isFavorite(item.name,item.storeId);
  const hasPhoto=!!item.photoId;
  const undecided=state.settings.selectedStoreId==="undecided" && !item.inBasket;
  row.innerHTML=`
    ${undecided?`<input class="sort-check" type="checkbox" aria-label="仕分け対象" ${checkedUndecided.has(item.id)?"checked":""}>`:""}
    <button type="button" class="basket-btn ${item.inBasket?"on":""}" aria-label="カートに入れる・戻す">${cartSvg()}</button>
    <span class="item-name">${esc(item.name)}</span>
    <span class="row-controls">
    <button type="button" class="star-btn ${fav?"on":""}" aria-label="よく買うもの">
      <span class="star">${fav?"★":"☆"}</span>${fav?`<span class="star-label">よく買う</span>`:""}
    </button>
    <span class="qty">
      <button type="button" data-act="minus" aria-label="個数を減らす">－</button>
      <span class="qty-num">${item.qty}</span>
      <button type="button" data-act="plus" aria-label="個数を増やす">＋</button>
    </span>
    <button type="button" class="row-icon-btn trash" aria-label="削除">🗑</button>
    <button type="button" class="row-icon-btn pen" aria-label="編集">✎</button>
    <button type="button" class="row-icon-btn camera ${hasPhoto?"has-photo":""}" aria-label="写真">📷</button>
    </span>`;
  const check=row.querySelector(".sort-check");
  if(check) check.addEventListener("change",()=>{
    check.checked?checkedUndecided.add(item.id):checkedUndecided.delete(item.id);
    renderSortBar();
  });
  row.querySelector(".basket-btn").addEventListener("click",(e)=>toggleBasket(item,row,e.currentTarget));
  row.querySelector(".star-btn").addEventListener("click",()=>{
    setFavorite(item.name,item.storeId,!fav); render();
  });
  row.querySelector('[data-act="minus"]').addEventListener("click",()=>{
    if(item.qty>1){item.qty--;render();}
  });
  row.querySelector('[data-act="plus"]').addEventListener("click",()=>{item.qty++;render();});
  row.querySelector(".trash").addEventListener("click",()=>deleteItem(item));
  row.querySelector(".pen").addEventListener("click",()=>openEditItem(item));
  row.querySelector(".camera").addEventListener("click",()=>{
    if(item.photoId) openPhotoViewer(item);
    else { photoTargetItemId=item.id; $("photoInput").click(); }
  });
  return row;
}
function renderList(){
  const list=$("itemList");
  list.className="item-list size-"+(state.settings.size||"medium");
  list.innerHTML="";
  const storeId=state.settings.selectedStoreId;
  const remaining=remainingOf(storeId);
  const basket=basketOf(storeId);
  if(!remaining.length && !basket.length){
    list.innerHTML=`<div class="empty-note">まだ何も入っていないよ。<br>下の「おすすめ追加」か「手入力追加」から入れてね。</div>`;
  }
  for(const item of remaining) list.appendChild(itemRow(item));
  if(basket.length){
    const divider=document.createElement("div");
    divider.className="basket-divider"; divider.textContent="かごの中";
    list.appendChild(divider);
    for(const item of basket) list.appendChild(itemRow(item));
  }
  renderSortBar();
}
function renderSortBar(){
  const bar=$("sortBar");
  const isUndecided=state.settings.selectedStoreId==="undecided";
  if(!isUndecided || !remainingOf("undecided").length){ bar.hidden=true; bar.innerHTML=""; return; }
  bar.hidden=false;
  const n=checkedUndecided.size;
  bar.innerHTML=`
    <span>${n?n+"点を仕分け":"チェックして仕分けできるよ"}</span>
    <button type="button" class="sub-btn" id="sortManualBtn" ${n?"":"disabled"}>お店を選んで仕分け</button>
    <button type="button" class="sub-btn" id="sortAutoBtn">自動で振り分け</button>`;
  const manual=$("sortManualBtn"), auto=$("sortAutoBtn");
  if(manual) manual.addEventListener("click",()=>{
    openStorePicker("仕分け先のお店",null,(store)=>{
      for(const item of state.items){
        if(checkedUndecided.has(item.id)){
          item.storeId=store.id; item.order=state.orderSeq++;
          if(item.favorite) setFavorite(item.name,store.id,true);
        }
      }
      checkedUndecided.clear(); closeSheet(); render();
      showToast(store.name+"に仕分けしたよ");
    });
  });
  if(auto) auto.addEventListener("click",()=>{
    const targets=checkedUndecided.size
      ? state.items.filter(i=>checkedUndecided.has(i.id))
      : remainingOf("undecided");
    let moved=0;
    for(const item of targets){
      const dest=autoStoreFor(item.name);
      if(dest){ item.storeId=dest; item.order=state.orderSeq++; moved++; }
    }
    checkedUndecided.clear(); render();
    showToast(moved?moved+"点を自動で振り分けたよ":"過去のお店が分からなかったよ");
  });
}
function autoStoreFor(name){
  const fav=state.favorites.find(f=>f.name===name && f.storeId!=="undecided");
  if(fav) return fav.storeId;
  const hist=[...state.history].reverse().find(h=>h.name===name && h.storeId!=="undecided");
  return hist?hist.storeId:null;
}
function recommendations(sourceStoreId){
  const storeId=sourceStoreId || state.settings.selectedStoreId;
  const inList=new Set(itemsOf(storeId).map(i=>i.name));
  const result=[]; const seen=new Set();
  if(state.settings.showFav){
    for(const fav of state.favorites){
      if(storeId!=="undecided" && fav.storeId!==storeId) continue;
      const key=fav.name+"|"+fav.storeId;
      if(seen.has(key)) continue;
      if(storeId!=="undecided" && inList.has(fav.name)) continue;
      seen.add(key);
      result.push({key,name:fav.name,storeId:fav.storeId,kind:"fav"});
    }
  }
  if(state.settings.showPast){
    const past=[...state.history].reverse();
    for(const h of past){
      if(storeId!=="undecided" && h.storeId!==storeId) continue;
      const key=h.name+"|"+h.storeId;
      if(seen.has(key)) continue;
      if(storeId!=="undecided" && inList.has(h.name)) continue;
      seen.add(key);
      result.push({key,name:h.name,storeId:h.storeId,kind:"past"});
    }
  }
  return result;
}
function renderRecommendations(){
  const wrap=$("recList"); wrap.innerHTML="";
  const isUndecided=state.settings.selectedStoreId==="undecided";
  if(!state.stores.some(s=>s.id===recStoreId)) recStoreId=state.settings.selectedStoreId;
  const sourceId=isUndecided ? "undecided" : recStoreId;
  const recs=recommendations(sourceId);
  $("recSortActions").hidden=!isUndecided;
  const recWrap=$("recStoreWrap");
  if(recWrap){
    recWrap.hidden=isUndecided;
    const select=$("recStoreSelect");
    const current=select.value;
    select.innerHTML=state.stores.filter(s=>s.id!=="undecided")
      .map(s=>`<option value="${s.id}">${esc(s.name)}のおすすめ</option>`).join("");
    select.value=state.stores.some(s=>s.id===recStoreId && s.id!=="undecided")
      ? recStoreId : (state.settings.selectedStoreId!=="undecided" ? state.settings.selectedStoreId : (state.stores[1]?.id||"undecided"));
    recStoreId=select.value;
  }
  const note=$("recNote");
  if(note){
    note.textContent=isUndecided
      ? "チェックして、下のボタンでお店へ仕分けできるよ。"
      : "タップすると「"+storeById(recStoreId).name+"」に追加されるよ。";
  }
  if(!recs.length){
    wrap.innerHTML=`<div class="rec-empty">おすすめはまだないよ。★を付けるとここに出るよ。</div>`;
    return;
  }
  for(const rec of recs){
    const chip=document.createElement("button");
    chip.type="button";
    chip.className="rec-chip"+(checkedRecs.has(rec.key)?" selected":"");
    const storeName=isUndecided?` <small>${esc(storeById(rec.storeId).name)}</small>`:"";
    chip.innerHTML=`<span class="mark ${rec.kind==="past"?"history":""}">${rec.kind==="fav"?"★":"◷"}</span>${esc(rec.name)}${storeName}`;
    chip.addEventListener("click",()=>{
      if(isUndecided){
        checkedRecs.has(rec.key)?checkedRecs.delete(rec.key):checkedRecs.add(rec.key);
        renderRecommendations();
      }else{
        addItem(rec.name,recStoreId);
        showToast(rec.name+"を"+storeById(recStoreId).name+"に追加したよ");
      }
    });
    wrap.appendChild(chip);
  }
}
function renderManualSelector(){
  const store=storeById(manualStoreId);
  const btn=$("manualStoreBtn");
  btn.textContent=store.name+" ▼";
  btn.style.setProperty("--sel-bg",typeOf(store).bg);
  $("manualInput").placeholder = store.id==="undecided" ? "買うものを入れる" : store.name+"で買うものを入れる";
}
function renderRegister(){
  const storeId=state.settings.selectedStoreId;
  const basket=basketOf(storeId);
  const btn=$("registerBtn");
  btn.textContent=`かご${basket.length}点・レジ通過！`;
  btn.disabled=!basket.length;
  const today=todayHistory(storeId);
  const badge=$("todayBadge");
  badge.hidden=!today.length;
  badge.textContent=today.length;
}
function addItem(name,storeId,qty=1){
  const clean=String(name||"").trim();
  if(!clean) return null;
  const existing=state.items.find(i=>i.name===clean && i.storeId===storeId && !i.inBasket);
  if(existing){ existing.qty+=qty; render(); return existing; }
  const item={
    id:uid(),name:clean,storeId,qty:Math.max(1,qty),
    favorite:isFavorite(clean,storeId),inBasket:false,
    order:state.orderSeq++,basketOrder:0,photoId:null,createdAt:new Date().toISOString(),
  };
  state.items.push(item); render(); return item;
}
function toggleBasket(item,row,btn){
  if(!item.inBasket){
    btn.classList.add("on","sparkle");
    row.classList.add("moving-down");
    setTimeout(()=>{
      item.inBasket=true; item.basketOrder=state.basketSeq++;
      checkedUndecided.delete(item.id);
      render();
    },300);
  }else{
    item.inBasket=false;
    render();
  }
}
function deleteItem(item){
  const index=state.items.findIndex(i=>i.id===item.id);
  undoData={item:{...item},index};
  state.items=state.items.filter(i=>i.id!==item.id);
  checkedUndecided.delete(item.id);
  render();
  $("undoText").textContent=item.name+"を消したよ";
  $("undoToast").hidden=false;
  clearTimeout(undoTimer);
  undoTimer=setTimeout(()=>{$("undoToast").hidden=true;undoData=null;},5000);
}

/* ---------- history ---------- */
const dayKey=(d)=>{const x=new Date(d);return x.getFullYear()+"-"+x.getMonth()+"-"+x.getDate();};
function todayHistory(storeId){
  const today=dayKey(new Date());
  return state.history.filter(h=>h.storeId===storeId && dayKey(h.date)===today);
}
function historyGroup(dateStr){
  const now=new Date(); const d=new Date(dateStr);
  const startOf=(x)=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime();
  const diff=Math.round((startOf(now)-startOf(d))/86400000);
  if(diff<=0) return "今日";
  if(diff===1) return "昨日";
  if(diff<=7) return "先週";
  return "それ以前";
}
function openHistory({todayOnly=false,storeId=state.settings.selectedStoreId}={}){
  const originalTab=state.settings.selectedStoreId;
  let viewStoreId=storeId;
  openSheet(todayOnly?"今日の履歴":"購入履歴",`
    <label class="field">お店
      <select id="historyStoreSelect">
        ${state.stores.map(s=>
          `<option value="${s.id}" ${s.id===viewStoreId?"selected":""}>${esc(s.name)}</option>`).join("")}
      </select>
    </label>
    <div id="historyList"></div>
    <p class="note">項目をタップすると、買い物リストに戻るよ。閉じると元のタブに戻るよ。</p>`,
    ()=>{ state.settings.selectedStoreId=originalTab; render(); });
  const draw=()=>{
    const wrap=$("historyList"); if(!wrap) return;
    let rows=state.history.filter(h=>h.storeId===viewStoreId);
    if(todayOnly) rows=rows.filter(h=>dayKey(h.date)===dayKey(new Date()));
    rows=[...rows].reverse();
    if(!rows.length){
      wrap.innerHTML=`<div class="empty-note">履歴はまだないよ。</div>`; return;
    }
    wrap.innerHTML="";
    let lastGroup="";
    for(const h of rows){
      const group=historyGroup(h.date);
      if(group!==lastGroup){
        const title=document.createElement("div");
        title.className="history-group-title"; title.textContent=group;
        wrap.appendChild(title); lastGroup=group;
      }
      const row=document.createElement("button");
      row.type="button"; row.className="history-row";
      row.innerHTML=`<span class="grow">${esc(h.name)}</span><span class="meta">${h.qty}点・${esc(storeById(h.storeId).name)}</span><span>↩</span>`;
      row.addEventListener("click",()=>{
        row.classList.add("leaving");
        setTimeout(()=>{
          state.history=state.history.filter(x=>x.id!==h.id);
          const item=addItem(h.name,h.storeId,h.qty);
          if(item && h.photoId && !item.photoId) item.photoId=h.photoId;
          if(h.favorite) setFavorite(h.name,h.storeId,true);
          render(); draw();
          showToast(h.name+"をリストに戻したよ");
        },300);
      });
      wrap.appendChild(row);
    }
  };
  const select=$("historyStoreSelect");
  if(select) select.addEventListener("change",()=>{viewStoreId=select.value;draw();});
  draw();
}
function registerPass(){
  if(registering) return;
  const storeId=state.settings.selectedStoreId;
  const basket=basketOf(storeId);
  if(!basket.length) return;
  registering=true;
  const btn=$("todayHistoryBtn");
  const target=btn.getBoundingClientRect();
  const tx=target.left+target.width/2, ty=target.top+target.height/2;
  const layer=$("flyLayer");
  layer.innerHTML="";
  const rows=[...document.querySelectorAll(".item-row.in-basket")];
  const sources=rows.length ? rows : [$("itemList")];
  const clones=sources.map((row,i)=>{
    const rect=row.getBoundingClientRect();
    const clone=document.createElement("div");
    clone.className="fly-item";
    const item=basket[Math.min(i,basket.length-1)];
    clone.innerHTML=cartSvg("fly-cart")+"<span>"+esc(item?item.name:"")+"</span>";
    clone.style.left=rect.left+"px";
    clone.style.top=rect.top+"px";
    clone.style.width=Math.min(rect.width,300)+"px";
    layer.appendChild(clone);
    row.classList.add("registering-out");
    return {clone,rect};
  });
  /* Force layout, then fly each clone from its own row into the history button. */
  void layer.offsetWidth;
  clones.forEach(({clone,rect},i)=>{
    const dx=tx-(rect.left+Math.min(rect.width,300)/2);
    const dy=ty-(rect.top+rect.height/2);
    clone.style.transitionDelay=(i*45)+"ms";
    clone.style.transform=`translate(${dx}px,${dy}px) scale(.12) rotate(${i%2?14:-14}deg)`;
    clone.style.opacity="0.1";
  });
  const now=new Date().toISOString();
  setTimeout(()=>{
    for(const item of basket){
      state.history.push({
        id:uid(),name:item.name,storeId:item.storeId,qty:item.qty,date:now,
        favorite:isFavorite(item.name,item.storeId),photoId:item.photoId||null,
      });
    }
    const ids=new Set(basket.map(i=>i.id));
    state.items=state.items.filter(i=>!ids.has(i.id));
    layer.innerHTML="";
    registering=false;
    render();
    btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse");
    showToast("レジ通過！今日の履歴に入れたよ");
  },680);
}

/* ---------- sheets ---------- */
let sheetOnClose=null;
function openSheet(title,html,onClose=null){
  $("sheetTitle").textContent=title;
  $("sheetBody").innerHTML=html;
  $("sheetBackdrop").hidden=false;
  sheetOnClose=onClose;
}
function closeSheet(){
  $("sheetBackdrop").hidden=true;
  $("sheetBody").innerHTML="";
  const cb=sheetOnClose; sheetOnClose=null;
  if(cb) cb();
}
function openStorePicker(title,excludeId,onPick){
  const stores=state.stores.filter(s=>s.id!==excludeId);
  openSheet(title,stores.map(s=>{
    const t=typeOf(s);
    return `<button type="button" class="store-manage-row" data-store-id="${s.id}" style="--type-bg:${t.bg}">
      <span class="picker-icon" style="color:${t.ink}">${iconSvg(storeIcon(s))}</span><span class="grow">${esc(s.name)}</span><span>›</span></button>`;
  }).join(""));
  document.querySelectorAll("[data-store-id]").forEach(btn=>{
    btn.addEventListener("click",()=>onPick(storeById(btn.dataset.storeId)));
  });
}
function typeGridHtml(selected){
  return `<div class="type-grid">${Object.entries(STORE_TYPES)
    .filter(([key])=>key!=="undecided")
    .map(([key,t])=>`<button type="button" class="type-option ${key===selected?"selected":""}" data-type="${key}" style="--type-bg:${t.bg}">
      <span class="type-icon" style="color:${t.ink}">${iconSvg(t.icon)}</span>${t.label}</button>`).join("")}</div>`;
}
function iconGridHtml(selected){
  return `<div class="icon-grid">${Object.entries(ICONS)
    .filter(([key])=>key!=="question")
    .map(([key,icon])=>`<button type="button" class="icon-option ${key===selected?"selected":""}" data-icon="${key}" aria-label="${icon.label}" title="${icon.label}">${iconSvg(key)}</button>`).join("")}</div>`;
}
function wireIconGrid(set){
  document.querySelectorAll(".icon-option").forEach(btn=>{
    btn.addEventListener("click",()=>{
      set(btn.dataset.icon);
      document.querySelectorAll(".icon-option").forEach(b=>b.classList.toggle("selected",b===btn));
    });
  });
}
function wireTypeGrid(get,set){
  document.querySelectorAll(".type-option").forEach(btn=>{
    btn.addEventListener("click",()=>{
      set(btn.dataset.type);
      document.querySelectorAll(".type-option").forEach(b=>b.classList.toggle("selected",b===btn));
    });
  });
}
function openAddStore(){
  let type="supermarket";
  let icon=STORE_TYPES[type].icon;
  openSheet("お店を追加",`
    <label class="field">店舗名<input id="newStoreName" type="text" placeholder="例：ハローズ" autocomplete="off"></label>
    <div class="field">種類（色）${typeGridHtml(type)}</div>
    <div class="field">アイコン${iconGridHtml(icon)}</div>
    <button id="saveStoreBtn" type="button" class="primary-btn">追加する</button>`);
  wireTypeGrid(()=>type,(v)=>{type=v;});
  wireIconGrid((v)=>icon=v);
  $("saveStoreBtn").addEventListener("click",()=>{
    const name=$("newStoreName").value.trim();
    if(!name){showToast("店舗名を入れてね");return;}
    const store={id:uid(),name,type,icon};
    state.stores.push(store);
    state.settings.selectedStoreId=store.id; manualStoreId=store.id; recStoreId=store.id;
    closeSheet(); render(); showToast(name+"を追加したよ");
  });
  setTimeout(()=>$("newStoreName")?.focus(),60);
}
function openEditItem(item){
  openSheet("項目を編集",`
    <label class="field">品名<input id="editName" type="text" value="${esc(item.name)}"></label>
    <label class="field">お店
      <select id="editStore">${state.stores.map(s=>
        `<option value="${s.id}" ${s.id===item.storeId?"selected":""}>${esc(s.name)}</option>`).join("")}</select>
    </label>
    <label class="field">個数<input id="editQty" type="number" min="1" max="99" value="${item.qty}"></label>
    <button id="saveItemBtn" type="button" class="primary-btn">保存する</button>`);
  $("saveItemBtn").addEventListener("click",()=>{
    const name=$("editName").value.trim();
    if(!name){showToast("品名を入れてね");return;}
    const wasFav=isFavorite(item.name,item.storeId);
    if(wasFav) setFavorite(item.name,item.storeId,false);
    item.name=name;
    item.storeId=$("editStore").value;
    item.qty=Math.max(1,parseInt($("editQty").value,10)||1);
    if(wasFav) setFavorite(name,item.storeId,true);
    closeSheet(); render();
  });
}
function openSettings(){
  openSheet("設定・編集",`
    <div class="field">スキン
      <div class="skin-row">${Object.entries(SKINS).map(([key,s])=>
        `<button type="button" class="skin-btn ${state.settings.skin===key?"selected":""}" data-skin="${key}" style="--skin-bg:${s.page}">${s.label}</button>`).join("")}
      </div>
    </div>
    <div class="field">お店
      ${state.stores.filter(s=>s.id!=="undecided").map(s=>{
        const t=typeOf(s);
        return `<div class="store-manage-row" style="--type-bg:${t.bg}">
          <span class="picker-icon" style="color:${t.ink}">${iconSvg(storeIcon(s))}</span><span class="grow">${esc(s.name)}</span>
          <button type="button" class="sub-btn" data-rename="${s.id}">編集</button>
          <button type="button" class="sub-btn danger" data-delete-store="${s.id}">削除</button>
        </div>`;
      }).join("")}
    </div>
    <p class="note">おつかいメモ バージョン0.1<br>データはこの端末の中だけに保存されるよ。</p>`);
  document.querySelectorAll("[data-skin]").forEach(btn=>{
    btn.addEventListener("click",()=>{state.settings.skin=btn.dataset.skin;render();openSettings();});
  });
  document.querySelectorAll("[data-rename]").forEach(btn=>{
    btn.addEventListener("click",()=>openRenameStore(storeById(btn.dataset.rename)));
  });
  document.querySelectorAll("[data-delete-store]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const store=storeById(btn.dataset.deleteStore);
      if(!confirm(store.name+"を削除する？項目は未定へ移るよ。")) return;
      for(const item of state.items) if(item.storeId===store.id) item.storeId="undecided";
      state.favorites=state.favorites.filter(f=>f.storeId!==store.id);
      state.stores=state.stores.filter(s=>s.id!==store.id);
      if(state.settings.selectedStoreId===store.id) state.settings.selectedStoreId="undecided";
      if(manualStoreId===store.id) manualStoreId="undecided";
      closeSheet(); render(); showToast(store.name+"を削除したよ");
    });
  });
}
function openRenameStore(store){
  let type=store.type;
  let icon=storeIcon(store);
  openSheet("お店を編集",`
    <label class="field">店舗名<input id="renameStoreName" type="text" value="${esc(store.name)}"></label>
    <div class="field">種類（色）${typeGridHtml(type)}</div>
    <div class="field">アイコン${iconGridHtml(icon)}</div>
    <button id="saveRenameBtn" type="button" class="primary-btn">保存する</button>`);
  wireTypeGrid(()=>type,(v)=>{type=v;});
  wireIconGrid((v)=>icon=v);
  $("saveRenameBtn").addEventListener("click",()=>{
    const name=$("renameStoreName").value.trim();
    if(!name){showToast("店舗名を入れてね");return;}
    store.name=name; store.type=type; store.icon=icon;
    closeSheet(); render();
  });
}

/* ---------- photo viewer ---------- */
async function openPhotoViewer(item){
  photoViewerItemId=item.id;
  $("photoViewerName").textContent=item.name;
  let dataUrl=photoCache.get(item.photoId);
  if(!dataUrl){
    try{ dataUrl=await photoDb("readonly",s=>s.get(item.photoId)); }catch(e){}
    if(dataUrl) photoCache.set(item.photoId,dataUrl);
  }
  if(!dataUrl){ showToast("写真を開けなかったよ"); return; }
  $("photoViewerImg").src=dataUrl;
  $("photoViewerImg").alt=item.name+"の写真";
  $("photoViewer").hidden=false;
}
function closePhotoViewer(){
  $("photoViewer").hidden=true;
  $("photoViewerImg").removeAttribute("src");
  photoViewerItemId=null;
}

/* ---------- events ---------- */
document.querySelectorAll(".size-switch button").forEach(btn=>{
  btn.addEventListener("click",()=>{state.settings.size=btn.dataset.size;render();});
});
$("addStoreBtn").addEventListener("click",openAddStore);
$("settingsBtn").addEventListener("click",openSettings);
$("historyAllBtn").addEventListener("click",()=>openHistory({todayOnly:false}));
$("todayHistoryBtn").addEventListener("click",()=>openHistory({todayOnly:true}));
$("registerBtn").addEventListener("click",registerPass);
$("sheetClose").addEventListener("click",closeSheet);
$("sheetBackdrop").addEventListener("click",(e)=>{if(e.target.id==="sheetBackdrop")closeSheet();});
$("favToggle").addEventListener("click",()=>{state.settings.showFav=!state.settings.showFav;render();});
$("pastToggle").addEventListener("click",()=>{state.settings.showPast=!state.settings.showPast;render();});
$("recStoreSelect").addEventListener("change",(e)=>{recStoreId=e.target.value;renderRecommendations();});
function wireFold(btnId,bodyId){
  $(btnId).addEventListener("click",()=>{
    const body=$(bodyId);
    const open=body.hidden;
    body.hidden=!open;
    $(btnId).setAttribute("aria-expanded",String(open));
  });
}
wireFold("recFoldBtn","recBody");
wireFold("manualFoldBtn","manualBody");
$("manualStoreBtn").addEventListener("click",()=>{
  openStorePicker("仕分け先のお店",null,(store)=>{
    manualStoreId=store.id; closeSheet(); renderManualSelector();
  });
});
$("manualForm").addEventListener("submit",(e)=>{
  e.preventDefault();
  const input=$("manualInput");
  const name=input.value.trim();
  if(!name) return;
  addItem(name,manualStoreId);
  input.value="";
  showToast(name+"を"+storeById(manualStoreId).name+"に追加したよ");
  input.focus();
});
$("recManualBtn").addEventListener("click",()=>{
  if(!checkedRecs.size){showToast("おすすめをチェックしてね");return;}
  openStorePicker("追加先のお店","undecided",(store)=>{
    for(const rec of recommendations().filter(r=>checkedRecs.has(r.key))){
      addItem(rec.name,store.id);
    }
    checkedRecs.clear(); closeSheet(); render();
    showToast(store.name+"に追加したよ");
  });
});
$("recAutoBtn").addEventListener("click",()=>{
  if(!checkedRecs.size){showToast("おすすめをチェックしてね");return;}
  let added=0;
  for(const rec of recommendations().filter(r=>checkedRecs.has(r.key))){
    const dest=rec.storeId!=="undecided"?rec.storeId:autoStoreFor(rec.name);
    if(dest){ addItem(rec.name,dest); added++; }
  }
  checkedRecs.clear(); render();
  showToast(added?added+"点を自動で振り分けたよ":"振り分け先が分からなかったよ");
});
$("undoBtn").addEventListener("click",()=>{
  if(!undoData) return;
  state.items.splice(Math.min(undoData.index,state.items.length),0,undoData.item);
  undoData=null; $("undoToast").hidden=true; clearTimeout(undoTimer); render();
});
$("photoInput").addEventListener("change",async(e)=>{
  const file=e.target.files?.[0];
  e.target.value="";
  if(!file || !photoTargetItemId) return;
  const item=state.items.find(i=>i.id===photoTargetItemId);
  if(!item) return;
  try{
    const dataUrl=await compressPhoto(file);
    const photoId=item.photoId || uid();
    await putPhoto(photoId,dataUrl);
    item.photoId=photoId;
    render();
    showToast("写真を登録したよ");
    if(!$("photoViewer").hidden) openPhotoViewer(item);
  }catch(err){ showToast("写真を登録できなかったよ"); }
});
$("photoViewerClose").addEventListener("click",closePhotoViewer);
$("photoChangeBtn").addEventListener("click",()=>{
  photoTargetItemId=photoViewerItemId;
  $("photoInput").click();
});
$("photoDeleteBtn").addEventListener("click",async()=>{
  const item=state.items.find(i=>i.id===photoViewerItemId);
  if(item){ await deletePhoto(item.photoId); item.photoId=null; }
  closePhotoViewer(); render(); showToast("写真を消したよ");
});

render();
loadPhotos().then(render);
if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}
