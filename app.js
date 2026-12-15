"use strict";
/* おつかいメモ v0.11 - data stays on this device only. */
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
  food:{label:"食材",body:'<path d="M15 39c-3-8 1-17 9-21l5 5c-4 8-8 13-14 16z" fill="#f6a83b"/><path d="M24 18c-1-6 2-10 7-12-1 6-3 10-7 12zm1 1c2-5 6-8 11-8-2 5-6 8-11 8z" fill="#8fce7a"/><path d="M18 32l5-2M21 26l5-2" stroke="#c46a12"/><path d="M36 22c4 5 6 9 6 13a6.5 6.5 0 1 1-13 0c0-4 3-8 7-13z" fill="#fff"/><circle cx="36" cy="36" r="3.2" fill="#f2a71b" stroke="none"/>'},
};
/* Vivid fill + darker outline per icon. The plain body is white-filled
   with a thin outline, so merely removing grayscale never looked
   "coloured" (v0.6 feedback); the filled variant swaps the white fill
   for a saturated colour so a selected tab icon reads as 塗りつぶし. */
const ICON_COLORS = {
  question:{fill:"#ffd94d",ink:"#7a5c14"},
  cart:{fill:"#ffb26b",ink:"#92551f"},
  basket:{fill:"#f6c177",ink:"#8a5a1d"},
  pill:{fill:"#f6a8b8",ink:"#9b3a54",
    filledBody:'<g transform="rotate(-35 24 24)"><rect x="10" y="17" width="28" height="15" rx="7.5" fill="#f2789f"/><path d="M24 17h6.5a7.5 7.5 0 0 1 0 15H24z" fill="#fff"/><path d="M24 17v15"/></g>'},
  cross:{fill:"#ff7b72",ink:"#a52a2a",
    filledBody:'<circle cx="24" cy="24" r="17" fill="#ff7b72"/><path d="M24 15v18M15 24h18" stroke="#fff" stroke-width="5.5"/>'},
  baby:{fill:"#ffc2cc",ink:"#9b4a58"},
  coin:{fill:"#ffd94d",ink:"#85651d"},
  home:{fill:"#a8d8a8",ink:"#2f6b35"},
  tools:{fill:"#ffc48f",ink:"#92551f"},
  store:{fill:"#c3b2e0",ink:"#5d4f92"},
  bag:{fill:"#9fd8c9",ink:"#2e6b5e"},
  fish:{fill:"#8fc7e8",ink:"#2e6384"},
  bread:{fill:"#e8b06b",ink:"#8a5a1d"},
  flower:{fill:"#f6a8c9",ink:"#9b3a6b",
    filledBody:'<path d="M24 8a5 6 0 0 1 0 11 5 6 0 0 1 0-11zM24 29a5 6 0 0 1 0 11 5 6 0 0 1 0-11zM8 24a6 5 0 0 1 11 0 6 5 0 0 1-11 0zM29 24a6 5 0 0 1 11 0 6 5 0 0 1-11 0z" fill="#f278b8"/><circle cx="24" cy="24" r="4.5" fill="#ffd94d"/>'},
  paw:{fill:"#d9b48f",ink:"#7a5230"},
  book:{fill:"#a8c8e8",ink:"#33597d"},
  gift:{fill:"#f6a8b8",ink:"#9b3a54"},
  egg:{fill:"#fff3d6",ink:"#92551f",
    filledBody:'<path d="M24 6c7 8 11 15 11 22a11 11 0 1 1-22 0c0-7 4-14 11-22z" fill="#fff3d6"/><circle cx="24" cy="30" r="5.5" fill="#f2a71b"/>'},
  milk:{fill:"#bfe0f2",ink:"#2e6384"},
  food:{fill:"#f08c1a",ink:"#7a4a12",
    filledBody:'<path d="M15 39c-3-8 1-17 9-21l5 5c-4 8-8 13-14 16z" fill="#f08c1a"/><path d="M24 18c-1-6 2-10 7-12-1 6-3 10-7 12zm1 1c2-5 6-8 11-8-2 5-6 8-11 8z" fill="#4fae4a"/><path d="M18 32l5-2M21 26l5-2" stroke="#a85408"/><path d="M36 22c4 5 6 9 6 13a6.5 6.5 0 1 1-13 0c0-4 3-8 7-13z" fill="#fff3d6"/><circle cx="36" cy="36" r="3.2" fill="#f2a71b" stroke="none"/>'},
};
const iconSvg=(id,cls="tab-svg",filled=false)=>{
  const icon=ICONS[id]||ICONS.bag;
  const colors=ICON_COLORS[id]||ICON_COLORS.bag;
  let body=icon.body;
  if(filled){
    body=colors.filledBody||body.replaceAll('fill="#fff"',`fill="${colors.fill}"`);
  }
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
};
const cartSvg=(cls="cart-svg")=>iconSvg("cart",cls);

const STORE_TYPES = {
  undecided:{label:"未定",icon:"question",bg:"#e9ebe7",ink:"#68736b"},
  supermarket:{label:"スーパー",icon:"food",bg:"#dff0d8",ink:"#2f6b35"},
  drugstore:{label:"ドラッグストア",icon:"pill",bg:"#dcecf7",ink:"#2e6384"},
  children:{label:"子供用品",icon:"baby",bg:"#f9e2e4",ink:"#9b4a58"},
  hundred:{label:"百均",icon:"coin",bg:"#f7ecc8",ink:"#85651d"},
  homecenter:{label:"ホームセンター",icon:"tools",bg:"#f8e3cf",ink:"#92551f"},
  convenience:{label:"コンビニ",icon:"store",bg:"#e4def5",ink:"#5d4f92"},
  other:{label:"その他",icon:"bag",bg:"#e8e8e8",ink:"#555f58"},
};
const SKINS = {
  housewife:{label:"おかあさん",page:"#dff2c9",panel:"#c9edae",character:"housewife",accent:"#e85d04",button:"#2f9e44",buttonDark:"#1f7a33"},
  green:{label:"みどり",page:"#d8f3dc",panel:"#a9dfb8",accent:"#e85d04",button:"#2b9348",buttonDark:"#1b6b34"},
  sakura:{label:"さくら",page:"#ffd6e0",panel:"#ffb3c6",accent:"#d6336c",button:"#e64980",buttonDark:"#b51f57"},
  sky:{label:"そら",page:"#cfe8ff",panel:"#8ec9f7",accent:"#1971c2",button:"#228be6",buttonDark:"#14639f"},
  yellow:{label:"きいろ",page:"#fff0b3",panel:"#ffd95e",accent:"#d9480f",button:"#f08c00",buttonDark:"#c25e00"},
  monster:{label:"怪獣",page:"#c8f4cf",panel:"#7fe08f",character:"monster",accent:"#0b7285",button:"#0ca678",buttonDark:"#087f5b"},
  robot:{label:"ロボット",page:"#dbeafe",panel:"#93bcf5",character:"robot",accent:"#1d4ed8",button:"#2563eb",buttonDark:"#1e40af"},
  ghost:{label:"おばけ",page:"#e5dbff",panel:"#bda6f2",character:"ghost",accent:"#6d28d9",button:"#7c3aed",buttonDark:"#5520a8"},
  chick:{label:"ひよこ",page:"#fff3bf",panel:"#ffd43b",character:"chick",accent:"#e8590c",button:"#f59f00",buttonDark:"#c76a00"},
};
function characterSvg(kind,color,seed=0){
  /* v0.10: every character shares the same pose - holding a shopping
     basket of vegetables and an egg, with the orange ribbon as the
     common mark. Default is the original housewife (bun + ribbon);
     robot / ghost / chick / monster swap the character only. */
  const ink="#33413a";
  const ribbon=(x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M0 0L-11-6q-3 6 0 12zM0 0l11-6q3 6 0 12z" fill="#ef7d1a"/>
    <circle cx="0" cy="0" r="3.4" fill="#f6a83b"/></g>`;
  const basket=`<g>
    <path d="M28 74q22-14 44 0" fill="none" stroke="#b5762e" stroke-width="4" stroke-linecap="round"/>
    <path d="M34 66c-4-8 0-16 8-19l4 5c-4 6-7 10-12 14z" fill="#f08c1a"/>
    <path d="M42 47c-1-6 2-10 7-12-1 6-3 10-7 12zm1 1c2-5 6-8 11-8-2 5-6 8-11 8z" fill="#4fae4a"/>
    <path d="M62 50c5 5 8 10 8 15a8 8 0 1 1-16 0c0-5 3-10 8-15z" fill="#fff3d6"/>
    <circle cx="62" cy="66" r="4" fill="#f2a71b"/>
    <path d="M52 58c3-7 10-11 17-10-1 7-6 12-13 13z" fill="#7fc46a"/>
    <path d="M20 72h60l-6 24H26z" fill="#e8b06b"/>
    <path d="M20 72h60l-1.6 7H21.6z" fill="#d99a4e"/>
    <path d="M34 84l2 8M50 84v8M66 84l-2 8" stroke="#b5762e" stroke-width="3" stroke-linecap="round"/>
  </g>`;
  const cheeks=`<circle cx="30" cy="52" r="5" fill="#f6b8c1" opacity=".9"/><circle cx="70" cy="52" r="5" fill="#f6b8c1" opacity=".9"/>`;
  let body="";
  if(kind==="robot"){
    body=`<path d="M50 8v8" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
    <rect x="12" y="38" width="10" height="18" rx="5" fill="#f2a71b"/><rect x="78" y="38" width="10" height="18" rx="5" fill="#f2a71b"/>
    <rect x="20" y="16" width="60" height="48" rx="16" fill="${color}"/>
    <rect x="27" y="23" width="46" height="32" rx="12" fill="#f7fbff"/>
    <circle cx="40" cy="37" r="4" fill="${ink}"/><circle cx="60" cy="37" r="4" fill="${ink}"/>
    <circle cx="41.2" cy="35.8" r="1.2" fill="#fff"/><circle cx="61.2" cy="35.8" r="1.2" fill="#fff"/>
    <path d="M43 48q7 5 14 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>${cheeks}
    ${ribbon(50,10,.9)}`;
  }else if(kind==="ghost"){
    body=`<path d="M22 82V42c0-16 12-28 28-28s28 12 28 28v40l-9-7-9 7-10-7-10 7-9-7z" fill="${color}" stroke="#d9d2ea" stroke-width="2.5"/>
    <circle cx="40" cy="42" r="4" fill="${ink}"/><circle cx="60" cy="42" r="4" fill="${ink}"/>
    <circle cx="41.2" cy="40.8" r="1.2" fill="#fff"/><circle cx="61.2" cy="40.8" r="1.2" fill="#fff"/>
    <ellipse cx="50" cy="53" rx="4.6" ry="5.8" fill="${ink}" opacity=".78"/>
    <ellipse cx="50" cy="55.5" rx="2.4" ry="2.8" fill="#f2a0a8"/>${cheeks}
    ${ribbon(50,13,.95)}`;
  }else if(kind==="chick"){
    body=`<ellipse cx="20" cy="58" rx="9" ry="15" transform="rotate(24 20 58)" fill="${color}"/>
    <ellipse cx="80" cy="58" rx="9" ry="15" transform="rotate(-24 80 58)" fill="${color}"/>
    <ellipse cx="50" cy="50" rx="29" ry="31" fill="${color}"/>
    <circle cx="40" cy="44" r="4" fill="${ink}"/><circle cx="60" cy="44" r="4" fill="${ink}"/>
    <circle cx="41.2" cy="42.8" r="1.2" fill="#fff"/><circle cx="61.2" cy="42.8" r="1.2" fill="#fff"/>
    <path d="M43 51h14l-7 8z" fill="#ef7d1a"/>${cheeks}
    ${ribbon(50,17,.95)}`;
  }else if(kind==="monster"){
    body=`<path d="M26 24L16 7l19 8M74 24l10-17-19 8" fill="#f2c14e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 84c-6-30 4-62 30-62s36 32 30 62l-10-7-10 7-10-7-10 7-10-7z" fill="${color}"/>
    <circle cx="28" cy="34" r="3.4" fill="#fff" opacity=".55"/><circle cx="72" cy="42" r="4.4" fill="#fff" opacity=".42"/>
    <circle cx="39" cy="42" r="6.5" fill="#fff"/><circle cx="61" cy="42" r="6.5" fill="#fff"/>
    <circle cx="40" cy="43" r="3" fill="${ink}"/><circle cx="62" cy="43" r="3" fill="${ink}"/>
    <path d="M35 56h30l-6 9-4.5-5.5L50 65l-4.5-5.5L41 65z" fill="#fff"/>${cheeks}
    ${ribbon(50,19,.9)}`;
  }else{ /* housewife (default) */
    body=`<circle cx="50" cy="15" r="12" fill="#6b4a35"/>
    <path d="M18 52c0-20 14-34 32-34s32 14 32 34c0 4-1 8-3 11H21c-2-3-3-7-3-11z" fill="#6b4a35"/>
    <ellipse cx="50" cy="48" rx="27" ry="24" fill="#ffe3d3"/>
    <path d="M23 44c2-15 13-25 27-25s25 10 27 25c-8-9-17-13-27-13s-19 4-27 13z" fill="#6b4a35"/>
    <circle cx="40" cy="48" r="3.4" fill="${ink}"/><circle cx="60" cy="48" r="3.4" fill="${ink}"/>
    <circle cx="41.1" cy="46.9" r="1.1" fill="#fff"/><circle cx="61.1" cy="46.9" r="1.1" fill="#fff"/>
    <path d="M35 41q5-3 9 0M56 41q5-3 9 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M43 58q7 6 14 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>${cheeks}
    <path d="M28 96c2-14 11-22 22-22s20 8 22 22z" fill="#8fce7a"/>
    <path d="M40 76q10 7 20 0l-3 8q-7 4-14 0z" fill="#fff"/>
    ${ribbon(50,16,1)}`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}${basket}</svg>`;
}
function renderSkinDecor(){
  const wrap=$("skinDecor"); if(!wrap) return;
  const skin=SKINS[state.settings.skin]||SKINS.housewife;
  wrap.innerHTML="";
  if(!skin.character) return;
  const colors=skin.character==="monster" ? ["#8fce7a","#a8d89a","#7fc8bc","#b5dd9a"]
    : skin.character==="robot" ? ["#8fb6d9","#a8c8e0","#7aa8cf","#c3d6ea"]
    : skin.character==="chick" ? ["#ffd94d","#ffe27a","#ffc93c","#fff0a8"]
    : skin.character==="housewife" ? ["#8fce7a","#a8d89a","#f2c14e","#f6b8c1"]
    : ["#ffffff","#e6ddf5","#d9ecf7","#fde8ee"];
  const add=(cls,x,y,size,rot,opacity,delay)=>{
    const el=document.createElement("span");
    el.className=cls;
    if(x!==null) el.style.left=x;
    if(y!==null) el.style.top=y;
    el.style.width=size+"px"; el.style.height=size+"px";
    el.style.setProperty("--char-rot",rot+"deg");
    el.style.opacity=opacity;
    el.style.animationDelay=delay+"s";
    el.innerHTML=characterSvg(skin.character,colors[0],0);
    wrap.appendChild(el);
    return el;
  };
  /* Faint shadow-like character in the blank area behind the tabs. */
  add("skin-char skin-char-tabshadow",null,"58px",154,-6,.24,0).style.right="2px";
  /* Clearly visible character at the top, beside the heading. */
  add("skin-char skin-char-top",null,"-2px",64,3,.98,0).style.right="50px";
  /* Small companions peeking from the edges, varied angles. */
  const spots=[
    [-4,16,46,-12],[94,15,50,11],[-4,36,42,9],[95,38,44,-11],
    [-4,57,48,11],[94,59,46,-9],[-4,78,44,-11],[95,80,50,10],
  ];
  spots.forEach(([x,y,size,rot],i)=>{
    const el=add("skin-char",x+"%",y+"%",size,rot,.5,(i%4)*.9);
    el.innerHTML=characterSvg(skin.character,colors[i%colors.length],i);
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
    {id:uid(),name:"ハローズ",type:"supermarket",icon:"food"},
    {id:uid(),name:"ひまわり",type:"drugstore",icon:"pill"},
    {id:uid(),name:"西松屋",type:"children",icon:"baby"},
    {id:uid(),name:"ダイソー",type:"hundred",icon:"coin"},
    {id:uid(),name:"ナフコ",type:"homecenter",icon:"tools"},
  ];
  /* v0.9: no default recommendations. The list is built by the user
     (star button / settings recommendation manager). Existing users'
     favorites, including old defaults they kept, are untouched. */
  const favorites = [];
  return {
    version:0,stores,items:[],favorites,history:[],
    settings:{size:"medium",showFav:true,showPast:true,skin:"housewife",selectedStoreId:stores[1].id,recCollapsed:false,familyShareInterestAt:null,lastAddMethod:"manual"},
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
      /* v0.5: supermarket default changed cart/store -> food ingredients.
         A deliberately chosen different icon is preserved; cart/store were
         the old defaults and cannot be distinguished from a manual pick. */
      if(store.type==="supermarket" && (store.icon==="cart" || store.icon==="store")) store.icon="food";
    }
    if(parsed.settings && !SKINS[parsed.settings.skin]) parsed.settings.skin="housewife";
    /* v0.10: the plain green default becomes the housewife character skin. */
    if(parsed.settings && parsed.settings.skin==="green") parsed.settings.skin="housewife";
    parsed.settings ||= {}; parsed.orderSeq ||= 1; parsed.basketSeq ||= 1;
    if(typeof parsed.settings.recCollapsed!=="boolean") parsed.settings.recCollapsed=false;
    if(!("familyShareInterestAt" in parsed.settings)) parsed.settings.familyShareInterestAt=null;
    if(parsed.settings.lastAddMethod!=="recommendation") parsed.settings.lastAddMethod="manual";
    if(!parsed.stores.some(s=>s.id===parsed.settings.selectedStoreId)){
      parsed.settings.selectedStoreId = parsed.stores[1]?.id || parsed.stores[0].id;
    }
    return parsed;
  }catch(e){ return seedState(); }
}
let state = loadState();
let manualStoreId = state.settings.selectedStoreId;
let recDestId = state.settings.selectedStoreId;
let manualQty = 1;
let registering = false;
let editItemId = null;
let undoData = null;
let undoTimer = null;
let photoTargetItemId = null;
let photoViewerItemId = null;
let addDrawerOpen = false;
let lastAddedDestId = null;
/* v0.8: transient sorting selection for the 未定 tab only. */
const sortSelectedIds = new Set();
let sortDestinationId = null;
const photoCache = new Map();

function save(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch(e){ showToast("保存できませんでした。写真や項目を減らしてみてください",3000); }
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
function showToast(text,ms=1000){
  const t=$("toast"); t.textContent=text; t.hidden=false;
  clearTimeout(showToast._timer);
  showToast._timer=setTimeout(()=>{t.hidden=true;},ms);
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
  const skin=SKINS[state.settings.skin]||SKINS.housewife;
  const rootStyle=document.documentElement.style;
  rootStyle.setProperty("--page",skin.page);
  rootStyle.setProperty("--skin-panel",skin.panel||skin.page);
  rootStyle.setProperty("--skin-accent",skin.accent||"#ef7d1a");
  rootStyle.setProperty("--skin-button",skin.button||"#57a85e");
  rootStyle.setProperty("--skin-button-dark",skin.buttonDark||"#3d8b47");
  $("panel").style.setProperty("--panel",skin.panel||type.bg);
  $("panel").style.setProperty("--panel-ink",type.ink);
  const totalRemaining=state.items.filter(i=>!i.inBasket).length;
  $("remainingCount").textContent=totalRemaining;
  $("currentStoreLabel").textContent=store.id==="undecided" ? "未定のもの" : store.name+"で買うもの";
  document.querySelectorAll(".size-switch button").forEach(b=>{
    b.classList.toggle("active",b.dataset.size===state.settings.size);
  });
  renderSkinDecor(); renderTabs(); renderSortBar(); renderList(); renderRecommendations(); renderManualSelector(); renderRegister();
  $("favToggle").textContent="★お気に入り "+(state.settings.showFav?"ON":"OFF");
  $("favToggle").classList.toggle("on",!!state.settings.showFav);
  $("pastToggle").textContent="◷過去購入 "+(state.settings.showPast?"ON":"OFF");
  $("pastToggle").classList.toggle("on",!!state.settings.showPast);
  save();
}
function selectStore(storeId,{scrollTab=true,animateDir=0}={}){
  if(!state.stores.some(s=>s.id===storeId)) return;
  if(storeId!=="undecided") sortSelectedIds.clear();
  state.settings.selectedStoreId=storeId;
  manualStoreId=storeId; recDestId=storeId;
  render();
  if(scrollTab) ensureTabVisible(storeId);
  if(animateDir){
    const list=$("itemList");
    const cls=animateDir>0?"tab-slide-from-right":"tab-slide-from-left";
    list.classList.remove("tab-slide-from-right","tab-slide-from-left");
    void list.offsetWidth;
    list.classList.add(cls);
    list.addEventListener("animationend",()=>list.classList.remove(cls),{once:true});
  }
}
/* Scroll only the tab bar itself (never the page/panel), instantly and
   only as far as needed, so dragging/selecting tabs does not jump. */
function ensureTabVisible(storeId){
  const nav=$("storeTabs");
  const btn=[...nav.children].find(b=>b.dataset.storeId===storeId);
  if(!btn) return;
  const left=btn.offsetLeft, right=left+btn.offsetWidth;
  if(left<nav.scrollLeft) nav.scrollLeft=Math.max(0,left-4);
  else if(right>nav.scrollLeft+nav.clientWidth) nav.scrollLeft=right-nav.clientWidth+4;
}
function renderTabs(){
  const nav=$("storeTabs"); nav.innerHTML="";
  for(const store of state.stores){
    const type=typeOf(store);
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="store-tab"+(store.id===state.settings.selectedStoreId?" selected":"");
    btn.dataset.storeId=store.id;
    btn.style.setProperty("--tab-bg",store.id===state.settings.selectedStoreId ? (SKINS[state.settings.skin]?.panel||type.bg) : type.bg);
    btn.style.setProperty("--tab-ink",type.ink);
    const selected=store.id===state.settings.selectedStoreId;
    const iconId=storeIcon(store);
    /* Selected tab: truly colour-filled icon with its darker outline.
       Unselected tabs keep the plain body, muted by CSS grayscale. */
    const iconInk=selected?((ICON_COLORS[iconId]||{}).ink||type.ink):type.ink;
    btn.innerHTML=`<span class="tab-icon" style="color:${iconInk}">${iconSvg(iconId,"tab-svg",selected)}</span><span class="tab-name">${esc(store.name)}</span><span class="tab-count">${remainingOf(store.id).length}</span>`;
    btn.setAttribute("aria-label",store.name+"（長押しで並べ替え）");
    btn.addEventListener("click",()=>{
      if(Date.now()<suppressTabClickUntil) return;
      const from=state.stores.findIndex(x=>x.id===state.settings.selectedStoreId);
      const to=state.stores.findIndex(x=>x.id===store.id);
      selectStore(store.id,{animateDir:Math.sign(to-from)});
    });
    wireTabDrag(btn);
    nav.appendChild(btn);
  }
}
/* ---------- sorting from the 未定 tab (v0.8) ---------- */
function pruneSortSelection(){
  const valid=new Set(remainingOf("undecided").map(item=>item.id));
  for(const id of [...sortSelectedIds]){
    if(!valid.has(id)) sortSelectedIds.delete(id);
  }
}
function renderSortBar(){
  const bar=$("sortBar");
  if(!bar) return;
  pruneSortSelection();
  const onUndecided=state.settings.selectedStoreId==="undecided";
  const remaining=remainingOf("undecided");
  /* No sorting UI on ordinary store tabs. On 未定, hide the bar when
     there is nothing left to sort; the empty note explains the state. */
  bar.hidden=!onUndecided || !remaining.length;
  if(bar.hidden) return;

  const destinations=state.stores.filter(store=>store.id!=="undecided");
  if(!destinations.some(store=>store.id===sortDestinationId)){
    sortDestinationId=destinations[0]?.id || null;
  }
  const select=$("sortDestinationSelect");
  select.innerHTML=destinations.length
    ? destinations.map(store=>`<option value="${store.id}">${esc(store.name)}</option>`).join("")
    : `<option value="">お店を追加してね</option>`;
  select.value=sortDestinationId || "";
  select.disabled=!destinations.length;

  const count=sortSelectedIds.size;
  const moveBtn=$("sortMoveBtn");
  moveBtn.disabled=!count || !sortDestinationId;
  moveBtn.textContent=count ? `${count}点を仕分けする` : "仕分けする";
  $("sortStatus").textContent=!destinations.length
    ? "仕分け先のお店がまだないよ。設定からお店を追加してね。"
    : count
      ? `${count}点選んでいるよ。仕分け先を選んで「仕分けする」を押してね。`
      : "仕分けたい項目にチェックを入れてね。";
}
function moveCheckedUndecidedItems(){
  pruneSortSelection();
  const destination=state.stores.find(store=>store.id===sortDestinationId && store.id!=="undecided");
  if(!destination || !sortSelectedIds.size){
    renderSortBar();
    return;
  }
  const moving=remainingOf("undecided").filter(item=>sortSelectedIds.has(item.id));
  if(!moving.length){
    sortSelectedIds.clear();
    render();
    return;
  }
  for(const item of moving){
    item.storeId=destination.id;
    item.order=state.orderSeq++;
    item.favorite=isFavorite(item.name,destination.id);
  }
  sortSelectedIds.clear();
  render();
  showToast(`${moving.length}点を${destination.name}へ仕分けたよ`);
}
function itemRow(item){
  const row=document.createElement("div");
  row.className="item-row"+(item.inBasket?" in-basket":"");
  row.dataset.itemId=item.id;
  const fav=isFavorite(item.name,item.storeId);
  const hasPhoto=!!item.photoId;
  const canSort=state.settings.selectedStoreId==="undecided" && item.storeId==="undecided" && !item.inBasket;
  const sortChecked=canSort && sortSelectedIds.has(item.id);
  if(sortChecked) row.classList.add("sort-selected");
  /* Cart check button sits at the right end (easiest to tap).
     Trash sits left of the star (v0.6 feedback); quantity and the
     photo icon stay compact after it. Name tap edits; photo icon
     appears only when a photo is registered. A sorting checkbox is
     shown only for remaining items on the 未定 tab. */
  row.innerHTML=`
    ${canSort?`<input type="checkbox" class="sort-check" ${sortChecked?"checked":""} aria-label="${esc(item.name)}を仕分け対象にする">`:""}
    <span class="item-name" role="button" aria-label="${esc(item.name)}を編集">${esc(item.name)}</span>
    <span class="row-controls">
    <button type="button" class="row-icon-btn trash" aria-label="削除">🗑</button>
    <button type="button" class="star-btn ${fav?"on":""}" aria-label="よく買うもの">
      <span class="star">${fav?"★":"☆"}</span>${fav?`<span class="star-label">よく買う</span>`:""}
    </button>
    <span class="qty">
      <button type="button" data-act="minus" aria-label="個数を減らす">－</button>
      <span class="qty-num">${item.qty}</span>
      <button type="button" data-act="plus" aria-label="個数を増やす">＋</button>
    </span>
    ${hasPhoto?`<button type="button" class="row-icon-btn camera has-photo" aria-label="写真を見る">📷</button>`:""}
    </span>
    <button type="button" class="basket-btn ${item.inBasket?"on":""}" aria-label="カートに入れる">${cartSvg()}</button>`;
  const sortCheck=row.querySelector(".sort-check");
  if(sortCheck){
    sortCheck.addEventListener("change",()=>{
      if(sortCheck.checked) sortSelectedIds.add(item.id);
      else sortSelectedIds.delete(item.id);
      row.classList.toggle("sort-selected",sortCheck.checked);
      renderSortBar();
    });
  }
  row.querySelector(".basket-btn").addEventListener("click",(e)=>toggleBasket(item,row,e.currentTarget));
  row.querySelector(".star-btn").addEventListener("click",()=>{
    setFavorite(item.name,item.storeId,!fav); render();
  });
  row.querySelector('[data-act="minus"]').addEventListener("click",()=>{
    if(item.qty>1){item.qty--;render();}
  });
  row.querySelector('[data-act="plus"]').addEventListener("click",()=>{item.qty++;render();});
  row.querySelector(".trash").addEventListener("click",()=>openDeleteConfirm(item));
  row.querySelector(".item-name").addEventListener("click",()=>{ if(Date.now()<suppressItemClickUntil) return; openEditItem(item); });
  const cameraBtn=row.querySelector(".camera");
  if(cameraBtn) cameraBtn.addEventListener("click",()=>openPhotoViewer(item));
  if(!item.inBasket) wireItemDrag(row,item);
  return row;
}
/* Long-press an item to reorder it (shopping order). The row follows the
   finger, siblings slide aside, and the new order is saved in item.order.
   A quick tap still edits (name) / checks (cart); moving before the
   long-press fires cancels it so vertical scrolling keeps working. */
let suppressItemClickUntil=0;
function wireItemDrag(row,item){
  let pointerId=null,startY=0,longTimer=null,dragging=false;
  let originIndex=0,targetIndex=0,rowHeight=0,centers=[],siblings=[];
  let scrollAdjust=0;
  const cancelLong=()=>{ if(longTimer){clearTimeout(longTimer);longTimer=null;} };
  /* v0.10 fix: long-press lifted the row but it would not move. The
     browser took the vertical gesture over for list scrolling
     (touch-action:pan-y) and cancelled the pointer. Now a non-passive
     touchmove preventDefault while dragging keeps the gesture, the
     context menu / callout is always suppressed on the row, and the
     list auto-scrolls near its edges so long lists can be reordered. */
  row.addEventListener("contextmenu",(e)=>e.preventDefault());
  row.addEventListener("touchmove",(e)=>{
    if(dragging) e.preventDefault();
  },{passive:false});
  row.addEventListener("pointerdown",(e)=>{
    if(e.button!==undefined && e.button!==0) return;
    if(e.target.closest("button,input,select,textarea,a")) return;
    pointerId=e.pointerId; startY=e.clientY; dragging=false; scrollAdjust=0;
    cancelLong();
    longTimer=setTimeout(()=>{
      const list=$("itemList");
      siblings=[...list.querySelectorAll(".item-row")];
      originIndex=siblings.indexOf(row); targetIndex=originIndex;
      if(originIndex<0) return;
      dragging=true; suppressItemClickUntil=Date.now()+600;
      const rect=row.getBoundingClientRect();
      rowHeight=rect.height+8; /* row + list gap */
      centers=siblings.map(el=>{const r=el.getBoundingClientRect();return r.top+r.height/2;});
      row.classList.add("item-dragging");
      try{ row.setPointerCapture(pointerId); }catch(err){}
      if(navigator.vibrate) navigator.vibrate(12);
    },450);
  });
  row.addEventListener("pointermove",(e)=>{
    if(e.pointerId!==pointerId) return;
    if(!dragging){
      if(Math.abs(e.clientY-startY)>8) cancelLong();
      return;
    }
    e.preventDefault();
    const list=$("itemList");
    const listRect=list.getBoundingClientRect();
    if(e.clientY<listRect.top+44 && list.scrollTop>0){
      const before=list.scrollTop;
      list.scrollTop=Math.max(0,list.scrollTop-9);
      scrollAdjust+=before-list.scrollTop;
    }else if(e.clientY>listRect.bottom-44){
      const before=list.scrollTop;
      list.scrollTop=list.scrollTop+9;
      scrollAdjust-=list.scrollTop-before;
    }
    const dy=(e.clientY-startY)+scrollAdjust;
    row.style.transform=`translateY(${dy}px) scale(1.02)`;
    const center=centers[originIndex]+dy;
    targetIndex=centers.filter((c,i)=>i!==originIndex && c<center).length;
    siblings.forEach((el,i)=>{
      if(el===row) return;
      let shift=0;
      if(originIndex<targetIndex && i>originIndex && i<=targetIndex) shift=-rowHeight;
      else if(originIndex>targetIndex && i<originIndex && i>=targetIndex) shift=rowHeight;
      el.style.transform=shift?`translateY(${shift}px)`:"";
    });
  });
  const finish=(e)=>{
    if(e.pointerId!==pointerId) return;
    cancelLong(); pointerId=null;
    if(!dragging) return;
    dragging=false;
    suppressItemClickUntil=Date.now()+600;
    row.classList.remove("item-dragging");
    for(const el of siblings) el.style.transform="";
    if(targetIndex!==originIndex){
      const remaining=remainingOf(item.storeId);
      const from=remaining.findIndex(i=>i.id===item.id);
      if(from>=0){
        const [moved]=remaining.splice(from,1);
        remaining.splice(Math.max(0,Math.min(targetIndex,remaining.length)),0,moved);
        remaining.forEach((it,i)=>{ it.order=i+1; });
        state.orderSeq=Math.max(state.orderSeq,remaining.length+1);
        showToast("順番を変えたよ");
      }
    }
    render();
  };
  row.addEventListener("pointerup",finish);
  row.addEventListener("pointercancel",finish);
}
function renderList(){
  const list=$("itemList");
  list.className="item-list size-"+(state.settings.size||"medium");
  list.innerHTML="";
  const storeId=state.settings.selectedStoreId;
  const remaining=remainingOf(storeId);
  const basket=basketOf(storeId);
  if(!remaining.length && !basket.length){
    list.innerHTML=`<div class="empty-note">まだ何も入っていないよ。<br>下の手入力か、丸い＋ボタンから入れてね。</div>`;
  }
  for(const item of remaining) list.appendChild(itemRow(item));
  if(basket.length){
    const divider=document.createElement("div");
    divider.className="basket-divider"; divider.textContent="かごの中（"+basket.length+"点）";
    list.appendChild(divider);
    /* Basket items: small compact chips lined up and wrapped.
       Tap a chip to see its detail and return it to the list. */
    const chips=document.createElement("div");
    chips.className="basket-chips";
    for(const item of basket){
      const chip=document.createElement("button");
      chip.type="button";
      chip.className="basket-chip";
      chip.dataset.itemId=item.id;
      chip.setAttribute("aria-label",item.name+"の詳細を見る");
      chip.innerHTML=`<span class="basket-chip-cart">${cartSvg("basket-chip-svg")}</span><span class="basket-chip-name">${esc(item.name)}</span>${item.qty>1?`<span class="basket-chip-qty">×${item.qty}</span>`:""}`;
      chip.addEventListener("click",()=>openBasketDetail(item));
      chips.appendChild(chip);
    }
    list.appendChild(chips);
  }
}
async function openBasketDetail(item){
  const store=storeById(item.storeId);
  openSheet(item.name,`
    <div class="basket-detail">
      <p class="basket-detail-meta">${esc(store.name)}・${item.qty}点${isFavorite(item.name,item.storeId)?"・★よく買う":""}</p>
      ${item.photoId?`<img id="basketDetailPhoto" class="basket-detail-photo" alt="${esc(item.name)}の写真">`:""}
      <button type="button" class="primary-btn" id="basketReturnBtn">リストに戻す</button>
      <button type="button" class="sub-btn" id="basketEditBtn">編集する</button>
      <button type="button" class="sub-btn danger" id="basketDeleteBtn">削除する</button>
    </div>`);
  $("basketReturnBtn").addEventListener("click",()=>{
    item.inBasket=false;
    closeSheet(); render();
    showToast(item.name+"をリストに戻したよ");
  });
  $("basketEditBtn").addEventListener("click",()=>openEditItem(item));
  $("basketDeleteBtn").addEventListener("click",()=>openDeleteConfirm(item));
  if(item.photoId){
    let dataUrl=photoCache.get(item.photoId);
    if(!dataUrl){
      try{ dataUrl=await photoDb("readonly",s=>s.get(item.photoId)); }catch(e){}
      if(dataUrl) photoCache.set(item.photoId,dataUrl);
    }
    const img=$("basketDetailPhoto");
    if(img && dataUrl) img.src=dataUrl;
    else if(img) img.remove();
  }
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
      /* Starred items appear immediately, even while still on the list. */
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
  const collapsed=!!state.settings.recCollapsed;
  const body=$("recCollapseBody"), toggle=$("recCollapseBtn");
  if(body) body.hidden=collapsed;
  if(toggle){
    toggle.setAttribute("aria-expanded",String(!collapsed));
    const chev=$("recCollapseChevron");
    if(chev) chev.textContent=collapsed?"›":"⌄";
  }
  const wrap=$("recList"); wrap.innerHTML="";
  if(!state.stores.some(s=>s.id===recDestId)) recDestId=state.settings.selectedStoreId;
  /* One destination is shared by manual input and recommendations.
     Tapping adds the item first; items left in 未定 can then be checked
     and sorted together from the 未定 tab. */
  const destId=recDestId;
  const recs=recommendations(destId);
  const recWrap=$("recStoreWrap");
  if(recWrap){
    recWrap.hidden=false;
    recWrap.style.display="";
    const select=$("recStoreSelect");
    select.innerHTML=state.stores
      .map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("");
    select.value=destId;
  }
  const note=$("recNote");
  if(note){
    note.textContent=destId==="undecided"
      ? "タップすると未定に追加されるよ。あとで未定タブでチェックして仕分けできるよ。"
      : "タップすると、追加先の「"+storeById(destId).name+"」に入るよ。";
  }
  if(!recs.length){
    wrap.innerHTML=`<div class="rec-empty">おすすめはまだないよ。★を付けるとここに出るよ。</div>`;
    return;
  }
  for(const rec of recs){
    const chip=document.createElement("button");
    chip.type="button";
    chip.className="rec-chip";
    const storeName=(destId==="undecided")?` <small>${esc(storeById(rec.storeId).name)}</small>`:"";
    chip.innerHTML=`<span class="mark ${rec.kind==="past"?"history":""}">${rec.kind==="fav"?"★":"◷"}</span>${esc(rec.name)}${storeName}`;
    chip.addEventListener("click",()=>{
      state.settings.lastAddMethod="recommendation";
      addItem(rec.name,destId);
      lastAddedDestId=destId;
      showToast(rec.name+"を"+storeById(destId).name+"に追加したよ");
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
      render();
    },300);
  }else{
    item.inBasket=false;
    render();
  }
}
function openDeleteConfirm(item){
  openSheet("削除の確認",`
    <p class="note delete-confirm-text">「${esc(item.name)}」を削除する？</p>
    <button type="button" class="primary-btn danger-btn" id="confirmDeleteBtn">削除する</button>
    <button type="button" class="sub-btn" id="cancelDeleteBtn">やめる</button>`);
  $("cancelDeleteBtn").addEventListener("click",closeSheet);
  $("confirmDeleteBtn").addEventListener("click",()=>{ closeSheet(); deleteItem(item); });
}
function deleteItem(item){
  const index=state.items.findIndex(i=>i.id===item.id);
  undoData={item:{...item},index};
  state.items=state.items.filter(i=>i.id!==item.id);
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
const HISTORY_PERIODS=["今日","昨日","先週","それ以前","全部"];
function openHistory({period="今日",storeId=state.settings.selectedStoreId}={}){
  const originalTab=state.settings.selectedStoreId;
  let viewStoreId=storeId;
  let viewPeriod=HISTORY_PERIODS.includes(period)?period:"今日";
  openSheet("購入履歴",`
    <label class="field">お店
      <select id="historyStoreSelect">
        <option value="all" ${viewStoreId==="all"?"selected":""}>全部</option>
        ${state.stores.map(s=>
          `<option value="${s.id}" ${s.id===viewStoreId?"selected":""}>${esc(s.name)}</option>`).join("")}
      </select>
    </label>
    <div class="history-period-row" role="group" aria-label="履歴の期間">
      ${HISTORY_PERIODS.map(name=>
        `<button type="button" class="history-period-btn" data-period="${name}">${name}</button>`).join("")}
    </div>
    <div id="historyList"></div>
    <p class="note">項目をタップすると、買い物リストに戻るよ。閉じると元のタブに戻るよ。</p>`,
    ()=>{ state.settings.selectedStoreId=originalTab; render(); },"history");
  const draw=()=>{
    document.querySelectorAll(".history-period-btn").forEach(btn=>{
      btn.classList.toggle("selected",btn.dataset.period===viewPeriod);
      btn.setAttribute("aria-pressed",String(btn.dataset.period===viewPeriod));
    });
    const wrap=$("historyList"); if(!wrap) return;
    let rows=viewStoreId==="all" ? [...state.history]
      : state.history.filter(h=>h.storeId===viewStoreId);
    if(viewPeriod!=="全部") rows=rows.filter(h=>historyGroup(h.date)===viewPeriod);
    rows=[...rows].reverse();
    if(viewStoreId==="all"){
      /* All stores: group by store (in tab order), newest first inside. */
      const order=new Map(state.stores.map((st,i)=>[st.id,i]));
      rows.sort((a,b)=>(order.get(a.storeId)??99)-(order.get(b.storeId)??99));
    }
    if(!rows.length){
      wrap.innerHTML=`<div class="empty-note">${viewPeriod==="全部"?"履歴はまだないよ。":viewPeriod+"の履歴はないよ。"}</div>`; return;
    }
    wrap.innerHTML="";
    let lastGroup="";
    for(const h of rows){
      const group=viewStoreId==="all"
        ? storeById(h.storeId).name+(viewPeriod==="全部"?"・"+historyGroup(h.date):"")
        : historyGroup(h.date);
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
  document.querySelectorAll(".history-period-btn").forEach(btn=>{
    btn.addEventListener("click",()=>{viewPeriod=btn.dataset.period;draw();});
  });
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
  const rows=[...document.querySelectorAll(".basket-chip")];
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
function openSheet(title,html,onClose=null,kind=""){
  $("sheetTitle").textContent=title;
  $("sheetBody").innerHTML=html;
  $("sheetBackdrop").hidden=false;
  $("sheet").dataset.kind=kind;
  $("sheet").style.transform=""; $("sheet").style.opacity="";
  sheetOnClose=onClose;
}
function closeSheet(){
  $("sheetBackdrop").hidden=true;
  $("sheet").style.transform=""; $("sheet").style.opacity="";
  $("sheetBody").innerHTML="";
  const cb=sheetOnClose; sheetOnClose=null;
  if(cb) cb();
}
function openStorePicker(title,excludeId,onPick){
  const stores=state.stores.filter(s=>s.id!==excludeId);
  openSheet(title,stores.map(s=>{
    const t=typeOf(s);
    return `<button type="button" class="store-manage-row" data-store-id="${s.id}" style="--type-bg:${t.bg}">
      <span class="picker-icon" style="color:${(ICON_COLORS[storeIcon(s)]||{}).ink||t.ink}">${iconSvg(storeIcon(s),"tab-svg",true)}</span><span class="grow">${esc(s.name)}</span><span>›</span></button>`;
  }).join(""));
  document.querySelectorAll("[data-store-id]").forEach(btn=>{
    btn.addEventListener("click",()=>onPick(storeById(btn.dataset.storeId)));
  });
}
function typeGridHtml(selected){
  return `<div class="type-grid">${Object.entries(STORE_TYPES)
    .filter(([key])=>key!=="undecided")
    .map(([key,t])=>`<button type="button" class="type-option ${key===selected?"selected":""}" data-type="${key}" style="--type-bg:${t.bg}">
      <span class="type-icon" style="color:${(ICON_COLORS[t.icon]||{}).ink||t.ink}">${iconSvg(t.icon,"tab-svg",true)}</span>${t.label}</button>`).join("")}</div>`;
}
function iconGridHtml(selected){
  return `<div class="icon-grid">${Object.entries(ICONS)
    .filter(([key])=>key!=="question")
    .map(([key,icon])=>`<button type="button" class="icon-option ${key===selected?"selected":""}" data-icon="${key}" aria-label="${icon.label}" title="${icon.label}" style="color:${(ICON_COLORS[key]||{}).ink||"#555f58"}">${iconSvg(key,"tab-svg",true)}</button>`).join("")}</div>`;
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
function openAddStore(returnToSettings=false){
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
    state.settings.selectedStoreId=store.id; manualStoreId=store.id; recDestId=store.id;
    render(); showToast(name+"を追加したよ");
    if(returnToSettings) openSettings(); else closeSheet();
  });
  setTimeout(()=>$("newStoreName")?.focus(),60);
}
function openEditItem(item){
  editItemId=item.id;
  const hasPhoto=!!item.photoId;
  openSheet("項目を編集",`
    <label class="field">品名<input id="editName" type="text" value="${esc(item.name)}"></label>
    <label class="field">お店
      <select id="editStore">${state.stores.map(s=>
        `<option value="${s.id}" ${s.id===item.storeId?"selected":""}>${esc(s.name)}</option>`).join("")}</select>
    </label>
    <label class="field">個数<input id="editQty" type="number" min="1" max="99" value="${item.qty}"></label>
    <div class="field">写真
      ${hasPhoto?`<img id="editPhotoPreview" class="edit-photo-preview" alt="${esc(item.name)}の写真">`:`<p class="note">写真はまだ登録されていないよ。店員さんに見せたいときに便利だよ。</p>`}
      <div class="edit-photo-actions">
        <button type="button" class="sub-btn" id="editPhotoBtn">${hasPhoto?"写真を変更":"写真を登録"}</button>
        ${hasPhoto?`<button type="button" class="sub-btn danger" id="editPhotoDeleteBtn">写真を消す</button>`:""}
      </div>
    </div>
    <button id="saveItemBtn" type="button" class="primary-btn">保存する</button>`);
  if(hasPhoto){
    (async()=>{
      let dataUrl=photoCache.get(item.photoId);
      if(!dataUrl){ try{ dataUrl=await photoDb("readonly",s=>s.get(item.photoId)); }catch(e){} }
      const img=$("editPhotoPreview");
      if(img && dataUrl) img.src=dataUrl; else if(img) img.remove();
    })();
  }
  $("editPhotoBtn").addEventListener("click",()=>{
    photoTargetItemId=item.id; $("photoInput").click();
  });
  const delPhotoBtn=$("editPhotoDeleteBtn");
  if(delPhotoBtn) delPhotoBtn.addEventListener("click",async()=>{
    await deletePhoto(item.photoId); item.photoId=null; render(); openEditItem(item);
    showToast("写真を消したよ");
  });
  $("saveItemBtn").addEventListener("click",()=>{
    const name=$("editName").value.trim();
    if(!name){showToast("品名を入れてね");return;}
    const wasFav=isFavorite(item.name,item.storeId);
    if(wasFav) setFavorite(item.name,item.storeId,false);
    item.name=name;
    item.storeId=$("editStore").value;
    item.qty=Math.max(1,parseInt($("editQty").value,10)||1);
    if(wasFav) setFavorite(name,item.storeId,true);
    editItemId=null;
    closeSheet(); render();
  });
}
function openSettings(){
  openSheet("設定・編集",`
    <div class="field">スキン
      <div class="skin-row">${Object.entries(SKINS).map(([key,s])=>
        `<button type="button" class="skin-btn ${state.settings.skin===key?"selected":""}" data-skin="${key}" style="--skin-bg:${s.page}">${s.character?`<span class="skin-preview">${characterSvg(s.character,{housewife:"#8fce7a",monster:"#8fce7a",robot:"#8fb6d9",ghost:"#ffffff",chick:"#ffd94d"}[s.character]||"#9fd08a",key.length)}</span>`:""}${s.label}</button>`).join("")}
      </div>
    </div>
    <div class="field">お店
      <button type="button" class="primary-btn" id="settingsAddStoreBtn">＋ お店を追加</button>
      ${state.stores.filter(s=>s.id!=="undecided").map(s=>{
        const t=typeOf(s);
        return `<div class="store-manage-row" style="--type-bg:${t.bg}">
          <span class="picker-icon" style="color:${(ICON_COLORS[storeIcon(s)]||{}).ink||t.ink}">${iconSvg(storeIcon(s),"tab-svg",true)}</span><span class="grow">${esc(s.name)}</span>
          <button type="button" class="sub-btn" data-rename="${s.id}">編集</button>
          <button type="button" class="sub-btn danger" data-delete-store="${s.id}">削除</button>
        </div>`;
      }).join("")}
    </div>
    <div class="field">おすすめリスト
      <p class="note">お店ごとに、おすすめ追加に出る品目を自分で作れるよ。いらないものは消せるよ。</p>
      <button type="button" class="sub-btn" id="recManagerBtn">おすすめリストを作る・直す</button>
    </div>
    <div class="field">家族共有
      <p class="note">家族共有は準備中だよ。夫婦・家族で同じリストを見られるようにする予定だよ。</p>
      <button type="button" class="sub-btn" id="familyShareInterestBtn">${state.settings.familyShareInterestAt?"家族共有が欲しいと記録したよ":"家族共有が欲しい"}</button>
      <p class="note" id="familyShareNote">${state.settings.familyShareInterestAt?"ありがとう。この端末の中に記録したよ。":"押すと、この端末の中にだけ記録されるよ（まだ送信はされないよ）。"}</p>
    </div>
    <div class="field">バックアップ
      <p class="note">お店・項目・履歴・設定と写真を、1つのファイルに書き出せるよ。機種変更や、データが消えたときの復元に使えるよ。</p>
      <div class="backup-actions">
        <button type="button" class="sub-btn" id="exportBackupBtn">バックアップを書き出す</button>
        <button type="button" class="sub-btn" id="importBackupBtn">バックアップから戻す</button>
      </div>
      <input id="importBackupInput" type="file" accept="application/json,.json" hidden>
    </div>
    <p class="note">おつかいメモ バージョン0.11<br>お店タブと項目は長押しして動かすと順番を変えられるよ。<br>データはこの端末の中だけに保存されるよ。</p>`);
  $("recManagerBtn").addEventListener("click",()=>openRecommendationManager());
  $("familyShareInterestBtn").addEventListener("click",()=>{
    if(!state.settings.familyShareInterestAt){
      state.settings.familyShareInterestAt=new Date().toISOString();
      save();
    }
    const btn=$("familyShareInterestBtn");
    if(btn) btn.textContent="家族共有が欲しいと記録したよ";
    const note=$("familyShareNote");
    if(note) note.textContent="ありがとう。この端末の中に記録したよ。";
    showToast("ありがとう。記録したよ");
  });
  $("exportBackupBtn").addEventListener("click",exportBackup);
  $("importBackupBtn").addEventListener("click",()=>$("importBackupInput").click());
  $("importBackupInput").addEventListener("change",(e)=>{
    const file=e.target.files?.[0]; e.target.value="";
    if(file) importBackup(file);
  });
  const addStoreInSettings=$("settingsAddStoreBtn");
  if(addStoreInSettings) addStoreInSettings.addEventListener("click",()=>openAddStore(true));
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
/* ---------- recommendation list manager (v0.9) ---------- */
function openRecommendationManager(storeId=state.settings.selectedStoreId){
  let viewStoreId=state.stores.some(s=>s.id===storeId)?storeId:state.stores[0].id;
  openSheet("おすすめリスト",`
    <label class="field">お店
      <select id="recManagerStore">
        ${state.stores.map(s=>`<option value="${s.id}" ${s.id===viewStoreId?"selected":""}>${esc(s.name)}</option>`).join("")}
      </select>
    </label>
    <form id="recManagerForm" class="rec-manager-form">
      <input id="recManagerInput" type="text" placeholder="おすすめに入れる品名" autocomplete="off" aria-label="おすすめに入れる品名">
      <button type="submit" class="add-btn">＋追加</button>
    </form>
    <div id="recManagerList" class="rec-manager-list"></div>
    <button type="button" class="sub-btn danger" id="recManagerClearBtn">このお店のおすすめを全部消す</button>
    <p class="note">ここで作ったリストが、追加欄の「おすすめ追加」に出るよ。項目の★でも追加・削除できるよ。</p>`);
  const draw=()=>{
    const wrap=$("recManagerList"); if(!wrap) return;
    const favs=state.favorites.filter(f=>f.storeId===viewStoreId);
    wrap.innerHTML=favs.length ? "" : `<div class="empty-note">このお店のおすすめはまだないよ。上の欄から追加してね。</div>`;
    for(const fav of favs){
      const row=document.createElement("div");
      row.className="rec-manager-row";
      row.innerHTML=`<span class="mark">★</span><span class="grow">${esc(fav.name)}</span>
        <button type="button" class="sub-btn danger" aria-label="${esc(fav.name)}をおすすめから消す">消す</button>`;
      row.querySelector("button").addEventListener("click",()=>{
        setFavorite(fav.name,viewStoreId,false);
        render(); draw();
        showToast(fav.name+"をおすすめから消したよ");
      });
      wrap.appendChild(row);
    }
    const clearBtn=$("recManagerClearBtn");
    if(clearBtn) clearBtn.disabled=!favs.length;
  };
  $("recManagerStore").addEventListener("change",(e)=>{viewStoreId=e.target.value;draw();});
  $("recManagerForm").addEventListener("submit",(e)=>{
    e.preventDefault();
    const input=$("recManagerInput");
    const name=input.value.trim();
    if(!name) return;
    if(isFavorite(name,viewStoreId)){ showToast("もう入っているよ"); return; }
    setFavorite(name,viewStoreId,true);
    input.value="";
    render(); draw(); input.focus();
    showToast(name+"をおすすめに入れたよ");
  });
  $("recManagerClearBtn").addEventListener("click",()=>{
    const favs=state.favorites.filter(f=>f.storeId===viewStoreId);
    if(!favs.length) return;
    if(!confirm(storeById(viewStoreId).name+"のおすすめを全部消す？")) return;
    for(const fav of [...favs]) setFavorite(fav.name,viewStoreId,false);
    render(); draw();
    showToast("おすすめを全部消したよ");
  });
  draw();
}
/* ---------- backup export / import (photos included) ---------- */
async function allPhotos(){
  await loadPhotos();
  return Object.fromEntries(photoCache.entries());
}
async function exportBackup(){
  try{
    const photos=await allPhotos();
    const data={app:"otsukai-memo",version:10,exportedAt:new Date().toISOString(),state,photos};
    const blob=new Blob([JSON.stringify(data)],{type:"application/json"});
    const name="otsukai-memo-backup-"+new Date().toISOString().slice(0,10)+".json";
    const file=new File([blob],name,{type:"application/json"});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:"おつかいメモ バックアップ"});
    }else{
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a"); a.href=url; a.download=name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
    }
    showToast("バックアップを書き出したよ");
  }catch(e){ if(e?.name!=="AbortError") showToast("書き出せなかったよ",3000); }
}
async function importBackup(file){
  try{
    const data=JSON.parse(await file.text());
    const next=data?.state;
    if(data?.app!=="otsukai-memo" || !next || !Array.isArray(next.stores) || !next.stores.length){
      showToast("このファイルは戻せないよ",3000); return;
    }
    if(!confirm("今のデータを、バックアップの内容に置き換える？今のデータは消えるよ。")) return;
    next.items||=[]; next.favorites||=[]; next.history||=[]; next.settings||={};
    for(const store of next.stores){
      if(!store.icon || !ICONS[store.icon]) store.icon=(STORE_TYPES[store.type]||STORE_TYPES.other).icon;
      if(store.type==="supermarket" && (store.icon==="cart"||store.icon==="store")) store.icon="food";
    }
    if(!SKINS[next.settings.skin] || next.settings.skin==="green") next.settings.skin="housewife";
    if(typeof next.settings.recCollapsed!=="boolean") next.settings.recCollapsed=false;
    if(!("familyShareInterestAt" in next.settings)) next.settings.familyShareInterestAt=null;
    if(!next.stores.some(x=>x.id===next.settings.selectedStoreId))
      next.settings.selectedStoreId=next.stores[1]?.id||next.stores[0].id;
    state=next;
    manualStoreId=state.settings.selectedStoreId; recDestId=manualStoreId;
    photoCache.clear();
    const photos=data.photos||{};
    try{
      const db=await openPhotoDb();
      await new Promise((resolve)=>{
        const tx=db.transaction("photos","readwrite");
        const store=tx.objectStore("photos");
        store.clear();
        for(const [id,dataUrl] of Object.entries(photos)) store.put(dataUrl,id);
        tx.oncomplete=()=>{db.close();resolve();};
        tx.onerror=()=>{db.close();resolve();};
      });
    }catch(e){}
    for(const [id,dataUrl] of Object.entries(photos)) photoCache.set(id,dataUrl);
    save(); closeSheet(); render(); ensureTabVisible(state.settings.selectedStoreId);
    showToast("バックアップから戻したよ");
  }catch(e){ showToast("戻せなかったよ",3000); }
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


/* ---------- slide-up add frame (round + / - button) ---------- */
function setAddDestination(storeId){
  if(!state.stores.some(s=>s.id===storeId)) return;
  manualStoreId=storeId;
  recDestId=storeId;
  renderRecommendations();
  renderManualSelector();
}
function openAddDrawer(){
  /* Opened from a store tab, items go to that store by default;
     opened from the 未定 tab, the default stays 未定. */
  lastAddedDestId=null;
  setAddDestination(state.settings.selectedStoreId);
  addDrawerOpen=true;
  const drawer=$("addDrawer"), fab=$("addItemFab");
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden","false");
  fab.classList.add("open");
  fab.textContent="⌄";
  fab.setAttribute("aria-expanded","true");
  fab.setAttribute("aria-label","追加欄を閉じる");
  /* v0.11: remember how the user added last time. Manual last time ->
     focus for immediate typing; recommendation last time -> do not
     focus, so the keyboard does not cover the recommendations. */
  if(state.settings.lastAddMethod!=="recommendation"){
    const input=$("manualInput");
    try{ input.focus({preventScroll:true}); }catch(e){ input.focus(); }
  } else if(document.activeElement===$("manualInput")){
    $("manualInput").blur();
  }
}
function closeAddDrawer(){
  addDrawerOpen=false;
  const drawer=$("addDrawer"), fab=$("addItemFab");
  drawer.classList.remove("open","swipe-dragging");
  drawer.style.transform=""; drawer.style.opacity="";
  drawer.setAttribute("aria-hidden","true");
  fab.classList.remove("open");
  fab.textContent="＋";
  fab.setAttribute("aria-expanded","false");
  fab.setAttribute("aria-label","新しい項目を追加");
  if(document.activeElement===$("manualInput")) $("manualInput").blur();
  /* Closing after adding to another tab shows that tab. */
  const destId=lastAddedDestId;
  lastAddedDestId=null;
  if(destId && destId!==state.settings.selectedStoreId) selectStore(destId);
}
function toggleAddDrawer(){
  if(addDrawerOpen) closeAddDrawer(); else openAddDrawer();
}

/* ---------- events ---------- */
document.querySelectorAll(".size-switch button").forEach(btn=>{
  btn.addEventListener("click",()=>{state.settings.size=btn.dataset.size;render();});
});
$("settingsBtn").addEventListener("click",openSettings);
$("sortDestinationSelect").addEventListener("change",(e)=>{
  sortDestinationId=e.target.value || null;
  renderSortBar();
});
$("sortMoveBtn").addEventListener("click",moveCheckedUndecidedItems);
$("addItemFab").addEventListener("click",toggleAddDrawer);
$("todayHistoryBtn").addEventListener("click",()=>openHistory({period:"今日"}));
$("recCollapseBtn").addEventListener("click",()=>{
  state.settings.recCollapsed=!state.settings.recCollapsed;
  save(); renderRecommendations();
});
$("registerBtn").addEventListener("click",registerPass);
$("sheetClose").addEventListener("click",closeSheet);
$("sheetBackdrop").addEventListener("click",(e)=>{if(e.target.id==="sheetBackdrop")closeSheet();});
$("favToggle").addEventListener("click",()=>{state.settings.showFav=!state.settings.showFav;render();});
$("pastToggle").addEventListener("click",()=>{state.settings.showPast=!state.settings.showPast;render();});
$("recStoreSelect").addEventListener("change",(e)=>setAddDestination(e.target.value));
$("manualStoreBtn").addEventListener("click",()=>{
  openStorePicker("追加先のお店",null,(store)=>{
    closeSheet(); setAddDestination(store.id);
  });
});
$("manualQtyMinus").addEventListener("click",()=>{
  manualQty=Math.max(1,manualQty-1); $("manualQtyNum").textContent=manualQty;
});
$("manualQtyPlus").addEventListener("click",()=>{
  manualQty=Math.min(99,manualQty+1); $("manualQtyNum").textContent=manualQty;
});
$("manualInput").addEventListener("focus",()=>{
  if(state.settings.lastAddMethod!=="manual"){
    state.settings.lastAddMethod="manual"; save();
  }
});
$("manualForm").addEventListener("submit",(e)=>{
  e.preventDefault();
  const input=$("manualInput");
  const name=input.value.trim();
  if(!name) return;
  state.settings.lastAddMethod="manual";
  addItem(name,manualStoreId,manualQty);
  lastAddedDestId=manualStoreId;
  input.value=""; manualQty=1; $("manualQtyNum").textContent="1";
  showToast(name+"を"+storeById(manualStoreId).name+"に追加したよ");
  input.focus();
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
    if(editItemId===item.id && !$("sheetBackdrop").hidden) openEditItem(item);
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

/* Swipe down to hide: the add frame and the history sheet. v0.11:
   the gesture may start anywhere in the frame - top bar, middle or
   lower area, including on buttons/chips/history rows - not only the
   handle. Text inputs/selects are excluded so typing/selection is
   untouched. While the frame's own scroll is not at its top, the
   gesture scrolls the content first; once it reaches the top,
   continuing downward drags the frame itself. A plain tap still
   clicks normally; the click after a real drag is suppressed. */
function wireSwipeDown(el,{isOpen,close,scrollEl=null}){
  if(!el) return;
  let tracking=false,active=false,startX=0,startY=0,startT=0,dy=0,suppressClickUntil=0;
  const excluded=(t)=>t.closest("input,select,textarea,[contenteditable]");
  const begin=(x,y,target)=>{
    if(!isOpen() || excluded(target)) { tracking=false; return; }
    tracking=true; active=false; startX=x; startY=y; startT=Date.now(); dy=0;
  };
  const move=(x,y,prevent)=>{
    if(!tracking) return;
    if(scrollEl && scrollEl.scrollTop>2 && !active){
      /* Inner content still has somewhere to scroll up to: let it
         scroll, and re-anchor so reaching the top hands over. */
      startX=x; startY=y; startT=Date.now();
      return;
    }
    const moveY=y-startY, moveX=x-startX;
    if(!active){
      if(moveY<8 || moveY<Math.abs(moveX)*1.2) return;
      active=true;
      el.classList.add("swipe-dragging");
    }
    dy=Math.max(0,moveY);
    prevent();
    el.style.transform=`translateY(${dy}px)`;
    el.style.opacity=String(Math.max(.35,1-dy/340));
  };
  const finish=()=>{
    if(!tracking) return;
    tracking=false;
    if(!active) return;
    active=false;
    suppressClickUntil=Date.now()+400;
    el.classList.remove("swipe-dragging");
    el.style.transform=""; el.style.opacity="";
    const fast=dy>32 && Date.now()-startT<400;
    if(dy>72 || fast) close();
    dy=0;
  };
  el.addEventListener("touchstart",(e)=>{
    if(e.touches.length!==1) { tracking=false; return; }
    const t=e.touches[0];
    begin(t.clientX,t.clientY,e.target);
  },{passive:true});
  el.addEventListener("touchmove",(e)=>{
    if(e.touches.length!==1) return;
    const t=e.touches[0];
    move(t.clientX,t.clientY,()=>e.preventDefault());
  },{passive:false});
  el.addEventListener("touchend",finish);
  el.addEventListener("touchcancel",finish);
  /* Mouse / pen (desktop checking): same gesture via pointer events. */
  let pointerId=null;
  el.addEventListener("pointerdown",(e)=>{
    if(e.pointerType==="touch") return;
    pointerId=e.pointerId;
    begin(e.clientX,e.clientY,e.target);
  });
  el.addEventListener("pointermove",(e)=>{
    if(e.pointerType==="touch" || e.pointerId!==pointerId) return;
    move(e.clientX,e.clientY,()=>e.preventDefault());
  });
  const pointerFinish=(e)=>{
    if(e.pointerType==="touch" || e.pointerId!==pointerId) return;
    pointerId=null; finish();
  };
  el.addEventListener("pointerup",pointerFinish);
  el.addEventListener("pointercancel",pointerFinish);
  el.addEventListener("click",(e)=>{
    if(Date.now()<suppressClickUntil){
      e.preventDefault(); e.stopPropagation();
    }
  },true);
}
wireSwipeDown($("addDrawer"),{
  isOpen:()=>addDrawerOpen,
  close:closeAddDrawer,
  scrollEl:$("addDrawer"),
});
wireSwipeDown($("sheet"),{
  isOpen:()=>$("sheet").dataset.kind==="history" && !$("sheetBackdrop").hidden,
  close:closeSheet,
  scrollEl:$("sheet"),
});

/* Horizontal swipe on the item list switches to the adjacent store tab.
   Vertical scrolling is left to the browser (touch-action:pan-y); swipes
   starting on buttons/inputs/chips are ignored so taps keep working, and
   the recommendations row (outside the list) keeps its own horizontal scroll. */
(function wireTabSwipe(){
  const list=$("itemList");
  if(!list) return;
  let startX=0,startY=0,startT=0,tracking=false;
  list.addEventListener("touchstart",(e)=>{
    tracking=false;
    if(e.touches.length!==1) return;
    if(e.target.closest("button,input,select,textarea,a,.basket-chip,.sort-check")) return;
    const t=e.touches[0];
    startX=t.clientX; startY=t.clientY; startT=Date.now(); tracking=true;
  },{passive:true});
  list.addEventListener("touchend",(e)=>{
    if(!tracking) return;
    tracking=false;
    const t=e.changedTouches[0];
    if(!t) return;
    const dx=t.clientX-startX, dy=t.clientY-startY;
    if(Date.now()-startT>700) return;
    if(Math.abs(dx)<60 || Math.abs(dx)<Math.abs(dy)*1.8) return;
    const idx=state.stores.findIndex(s=>s.id===state.settings.selectedStoreId);
    const next=dx<0 ? idx+1 : idx-1; /* swipe left -> next tab, right -> previous */
    if(next<0 || next>=state.stores.length) return;
    selectStore(state.stores[next].id,{animateDir:dx<0?1:-1});
  },{passive:true});
  list.addEventListener("touchcancel",()=>{tracking=false;},{passive:true});
})();

/* ---------- tab bar: smooth manual scroll + long-press reorder ----------
   A plain horizontal drag scrolls the tab bar itself (no page jump, no
   conflict with list swipe). Holding a tab still for ~450ms lifts it;
   moving then reorders the tabs live. All tabs are movable, including
   未定. The new order is saved in state.stores, so it persists. */
let suppressTabClickUntil=0;
function wireTabDrag(btn){
  let pointerId=null,startX=0,startScroll=0,longTimer=null;
  let dragging=false,scrolled=false;
  let originIndex=0,targetIndex=0,dragWidth=0,centers=[],siblings=[];
  const nav=()=>$("storeTabs");
  const cancelLong=()=>{ if(longTimer){clearTimeout(longTimer);longTimer=null;} };
  const clearTransforms=()=>{ for(const el of siblings) el.style.transform=""; btn.style.transform=""; };
  btn.addEventListener("contextmenu",(e)=>e.preventDefault());
  btn.addEventListener("pointerdown",(e)=>{
    if(!btn.isConnected) return;
    if(e.button!==undefined && e.button!==0) return;
    pointerId=e.pointerId; startX=e.clientX; startScroll=nav().scrollLeft;
    dragging=false; scrolled=false;
    cancelLong();
    longTimer=setTimeout(()=>{
      dragging=true; suppressTabClickUntil=Date.now()+600;
      siblings=[...nav().children];
      originIndex=siblings.indexOf(btn); targetIndex=originIndex;
      const rect=btn.getBoundingClientRect();
      dragWidth=rect.width+4; /* tab width + gap */
      centers=siblings.map(el=>{const r=el.getBoundingClientRect();return r.left+r.width/2;});
      btn.classList.add("tab-dragging");
      try{ btn.setPointerCapture(pointerId); }catch(err){}
      if(navigator.vibrate) navigator.vibrate(12);
    },450);
  });
  btn.addEventListener("pointermove",(e)=>{
    if(e.pointerId!==pointerId) return;
    const dx=e.clientX-startX;
    if(!dragging){
      if(Math.abs(dx)>8){
        cancelLong(); scrolled=true;
        suppressTabClickUntil=Date.now()+400;
        nav().scrollLeft=startScroll-dx; /* smooth 1:1 tab-bar scroll */
      }
      return;
    }
    e.preventDefault();
    /* Browser-tab style: dragged tab follows the finger (transform only,
       DOM order unchanged); siblings slide aside as it crosses them. */
    const navRect=nav().getBoundingClientRect();
    if(e.clientX<navRect.left+36) nav().scrollLeft-=8;
    else if(e.clientX>navRect.right-36) nav().scrollLeft+=8;
    const scrollDelta=nav().scrollLeft-startScroll;
    const follow=dx+scrollDelta;
    btn.style.transform=`translate(${follow}px,-4px) scale(1.06)`;
    const center=centers[originIndex]+follow;
    targetIndex=centers.filter((c,i)=>i!==originIndex && c<center).length;
    siblings.forEach((el,i)=>{
      if(el===btn) return;
      let shift=0;
      if(originIndex<targetIndex && i>originIndex && i<=targetIndex) shift=-dragWidth;
      else if(originIndex>targetIndex && i<originIndex && i>=targetIndex) shift=dragWidth;
      el.style.transform=shift?`translateX(${shift}px)`:"";
    });
  });
  const finish=(e)=>{
    if(e.pointerId!==pointerId) return;
    cancelLong(); pointerId=null;
    if(dragging){
      dragging=false;
      btn.classList.remove("tab-dragging");
      suppressTabClickUntil=Date.now()+600;
      clearTransforms();
      if(targetIndex!==originIndex){
        const order=siblings.map(b=>b.dataset.storeId);
        const [moved]=order.splice(originIndex,1);
        order.splice(targetIndex,0,moved);
        state.stores.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
        showToast("タブの順番を変えたよ");
      }
      render(); /* persists order + selected (last touched) tab */
      ensureTabVisible(state.settings.selectedStoreId);
    }else if(scrolled){
      suppressTabClickUntil=Date.now()+400;
    }
  };
  btn.addEventListener("pointerup",finish);
  btn.addEventListener("pointercancel",finish);
}

render();
/* Start on the last touched tab (persisted in settings) and show it. */
ensureTabVisible(state.settings.selectedStoreId);
loadPhotos().then(()=>{ render(); ensureTabVisible(state.settings.selectedStoreId); });
if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}
