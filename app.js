"use strict";
/* おつかいメモ v0 - data stays on this device only. */
const STORAGE_KEY = "otsukai-memo-v0";
const $ = (id) => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const STORE_TYPES = {
  undecided:{label:"未定",icon:"？",bg:"#e9ebe7",ink:"#68736b"},
  supermarket:{label:"スーパー",icon:"🧺",bg:"#dff0d8",ink:"#2f6b35"},
  drugstore:{label:"ドラッグストア",icon:"💊",bg:"#dcecf7",ink:"#2e6384"},
  children:{label:"子供用品",icon:"👕",bg:"#f9e2e4",ink:"#9b4a58"},
  hundred:{label:"百均",icon:"💯",bg:"#f7ecc8",ink:"#85651d"},
  homecenter:{label:"ホームセンター",icon:"🏠",bg:"#f8e3cf",ink:"#92551f"},
  convenience:{label:"コンビニ",icon:"🏪",bg:"#e4def5",ink:"#5d4f92"},
  other:{label:"その他",icon:"🛍️",bg:"#e8e8e8",ink:"#555f58"},
};
const SKINS = {
  green:{label:"みどり",page:"#f4f8ef"},
  sakura:{label:"さくら",page:"#fdf3f4"},
  sky:{label:"そら",page:"#f0f6fb"},
  yellow:{label:"きいろ",page:"#fdf9ec"},
};
const SEED_FAVORITES = {
  "ハローズ":["卵","牛乳","食パン","納豆","玉ねぎ","ヨーグルト","バナナ"],
  "ひまわり":["ティッシュ","洗剤","シャンプー"],
  "西松屋":["おしりふき","子供の服","おむつ"],
  "ダイソー":["ゴミ袋","乾電池"],
  "ナフコ":["電球","傘"],
};

function seedState(){
  const stores = [
    {id:"undecided",name:"未定",type:"undecided"},
    {id:uid(),name:"ハローズ",type:"supermarket"},
    {id:uid(),name:"ひまわり",type:"drugstore"},
    {id:uid(),name:"西松屋",type:"children"},
    {id:uid(),name:"ダイソー",type:"hundred"},
    {id:uid(),name:"ナフコ",type:"homecenter"},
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
    parsed.settings ||= {}; parsed.orderSeq ||= 1; parsed.basketSeq ||= 1;
    if(!parsed.stores.some(s=>s.id===parsed.settings.selectedStoreId)){
      parsed.settings.selectedStoreId = parsed.stores[1]?.id || parsed.stores[0].id;
    }
    return parsed;
  }catch(e){ return seedState(); }
}
let state = loadState();
let manualStoreId = state.settings.selectedStoreId;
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
  renderTabs(); renderList(); renderRecommendations(); renderManualSelector(); renderRegister();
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
    btn.innerHTML=`<span class="tab-icon">${type.icon}</span><span class="tab-name">${esc(store.name)}</span><span class="tab-count">${remainingOf(store.id).length}</span>`;
    btn.addEventListener("click",()=>{
      state.settings.selectedStoreId=store.id;
      manualStoreId=store.id;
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
    <button type="button" class="basket-btn ${item.inBasket?"on":""}" aria-label="かごに入れる・戻す">🧺</button>
    <span class="item-name">${esc(item.name)}</span>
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
    <button type="button" class="row-icon-btn camera ${hasPhoto?"has-photo":""}" aria-label="写真">${hasPhoto?"📷":"📷"}</button>`;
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
function recommendations(){
  const storeId=state.settings.selectedStoreId;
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
  const recs=recommendations();
  const isUndecided=state.settings.selectedStoreId==="undecided";
  $("recSortActions").hidden=!isUndecided;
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
        addItem(rec.name,state.settings.selectedStoreId);
        showToast(rec.name+"を追加したよ");
      }
    });
    wrap.appendChild(chip);
  }
}
function renderManualSelector(){
  const store=storeById(manualStoreId);
  const btn=$("manualStoreBtn");
  btn.textContent=typeOf(store).icon+" "+store.name+" ▼";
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
  const storeId=state.settings.selectedStoreId;
  const basket=basketOf(storeId);
  if(!basket.length) return;
  const btn=$("todayHistoryBtn");
  const chip=$("flyChip");
  const rect=btn.getBoundingClientRect();
  chip.hidden=false;
  chip.style.left=(window.innerWidth/2-18)+"px";
  chip.style.top=(window.innerHeight-190)+"px";
  chip.style.transform="translate(0,0) scale(1)";
  chip.style.opacity="1";
  requestAnimationFrame(()=>{
    const dx=rect.left+rect.width/2-window.innerWidth/2;
    const dy=rect.top+rect.height/2-(window.innerHeight-172);
    chip.style.transform=`translate(${dx}px,${dy}px) scale(.35)`;
    chip.style.opacity="0.15";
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
    chip.hidden=true;
    render();
    btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse");
    showToast("レジ通過！今日の履歴に入れたよ");
  },560);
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
      <span>${t.icon}</span><span class="grow">${esc(s.name)}</span><span>›</span></button>`;
  }).join(""));
  document.querySelectorAll("[data-store-id]").forEach(btn=>{
    btn.addEventListener("click",()=>onPick(storeById(btn.dataset.storeId)));
  });
}
function typeGridHtml(selected){
  return `<div class="type-grid">${Object.entries(STORE_TYPES)
    .filter(([key])=>key!=="undecided")
    .map(([key,t])=>`<button type="button" class="type-option ${key===selected?"selected":""}" data-type="${key}" style="--type-bg:${t.bg}">
      <span class="type-icon">${t.icon}</span>${t.label}</button>`).join("")}</div>`;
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
  openSheet("お店を追加",`
    <label class="field">店舗名<input id="newStoreName" type="text" placeholder="例：ハローズ" autocomplete="off"></label>
    <div class="field">種類（アイコンと色）${typeGridHtml(type)}</div>
    <button id="saveStoreBtn" type="button" class="primary-btn">追加する</button>`);
  wireTypeGrid(()=>type,(v)=>type=v);
  $("saveStoreBtn").addEventListener("click",()=>{
    const name=$("newStoreName").value.trim();
    if(!name){showToast("店舗名を入れてね");return;}
    const store={id:uid(),name,type};
    state.stores.push(store);
    state.settings.selectedStoreId=store.id; manualStoreId=store.id;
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
    <div class="field">スキン（淡い色）
      <div class="skin-row">${Object.entries(SKINS).map(([key,s])=>
        `<button type="button" class="skin-btn ${state.settings.skin===key?"selected":""}" data-skin="${key}" style="--skin-bg:${s.page}">${s.label}</button>`).join("")}
      </div>
    </div>
    <div class="field">お店
      ${state.stores.filter(s=>s.id!=="undecided").map(s=>{
        const t=typeOf(s);
        return `<div class="store-manage-row" style="--type-bg:${t.bg}">
          <span>${t.icon}</span><span class="grow">${esc(s.name)}</span>
          <button type="button" class="sub-btn" data-rename="${s.id}">名前変更</button>
          <button type="button" class="sub-btn danger" data-delete-store="${s.id}">削除</button>
        </div>`;
      }).join("")}
    </div>
    <p class="note">おつかいメモ バージョン0<br>データはこの端末の中だけに保存されるよ。</p>`);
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
  openSheet("お店を編集",`
    <label class="field">店舗名<input id="renameStoreName" type="text" value="${esc(store.name)}"></label>
    <div class="field">種類（アイコンと色）${typeGridHtml(type)}</div>
    <button id="saveRenameBtn" type="button" class="primary-btn">保存する</button>`);
  wireTypeGrid(()=>type,(v)=>type=v);
  $("saveRenameBtn").addEventListener("click",()=>{
    const name=$("renameStoreName").value.trim();
    if(!name){showToast("店舗名を入れてね");return;}
    store.name=name; store.type=type;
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
