"use strict";
/* おつかいメモ v0.30 - new basket icon (green background, white
   basket, logo band) and a personal-information line at the top
   of the data-handling section. */
const APP_VERSION = "0.36";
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
/* v0.12: virtual 一覧 (overview) tab - every item in one place,
   grouped by store, so nothing is forgotten. It is not a real store:
   it never appears in state.stores, cannot be a destination, and is
   fixed at the front of the tab bar. */
const OVERVIEW_ID = "__overview";
const OVERVIEW_TAB = {id:OVERVIEW_ID,name:"一覧",type:"overview",icon:"basket"};
const OVERVIEW_TYPE = {label:"一覧",icon:"basket",bg:"#e8e4f5",ink:"#5d4f92"};
const isOverview = (id) => id===OVERVIEW_ID;
/* Tab order for display / swipe: overview first, then the real stores. */
const tabOrderIds = () => [OVERVIEW_ID, ...state.stores.map(s=>s.id)];
const SKINS = {
  green:{label:"みどり",page:"#d8f3dc",panel:"#a9dfb8",accent:"#e85d04",button:"#2b9348",buttonDark:"#1b6b34"},
  momo:{label:"もも",page:"#ffd6e0",panel:"#ffb3c6",accent:"#d6336c",button:"#e64980",buttonDark:"#b51f57"},
  sky:{label:"そら",page:"#cfe8ff",panel:"#8ec9f7",accent:"#1971c2",button:"#228be6",buttonDark:"#14639f"},
  yellow:{label:"きいろ",page:"#fff0b3",panel:"#ffd95e",accent:"#d9480f",button:"#f08c00",buttonDark:"#c25e00"},
  monster:{label:"怪獣",page:"#c8f4cf",panel:"#7fe08f",character:"monster",accent:"#0b7285",button:"#0ca678",buttonDark:"#087f5b"},
  robot:{label:"ロボット",page:"#dbeafe",panel:"#93bcf5",character:"robot",accent:"#1d4ed8",button:"#2563eb",buttonDark:"#1e40af"},
  ghost:{label:"おばけ",page:"#e5dbff",panel:"#bda6f2",character:"ghost",accent:"#6d28d9",button:"#7c3aed",buttonDark:"#5520a8"},
  chick:{label:"ひよこ",page:"#fff3bf",panel:"#ffd43b",character:"chick",accent:"#e8590c",button:"#f59f00",buttonDark:"#c76a00"},
  /* v0.21: sheep + baby character skins (original designs). */
  sheep:{label:"ひつじ",page:"#e3f0fb",panel:"#b7d9f2",character:"sheep",accent:"#e8893a",button:"#4a90c9",buttonDark:"#2f6ea6"},
  baby:{label:"あかちゃん",page:"#fff0e6",panel:"#ffd9c4",character:"baby",accent:"#e86a92",button:"#d95782",buttonDark:"#b53f68"},
  /* v0.28: dog + cat character skins (original designs; dog eyes
     are sparkly brown, cat eyes are round black - user choice). */
  dog:{label:"いぬ",page:"#fff4df",panel:"#f2cf9f",character:"dog",accent:"#d94f45",button:"#b5794b",buttonDark:"#8a5634"},
  cat:{label:"ねこ",page:"#fff0f3",panel:"#ffd6e0",character:"cat",accent:"#ef8fa5",button:"#d95782",buttonDark:"#b53f68"},
  /* v0.17: pattern skins (no character, like the solid skins, so no
     peeking character and the tab position stays normal). The
     pattern itself is drawn in styles.css from body[data-skin];
     page/panel here only tint buttons and the settings preview. */
  /* v0.18: polka recoloured to off-white with charcoal + coral
     dots; wagara is now a colourful chiyogami pine + plum on
     cream. Pattern stays on the outer background only - the tab
     panel itself is plain solid again (styles.css). */
  polka:{label:"水玉",page:"#fffdf7",panel:"#f3e9dc",pattern:true,accent:"#e4574d",button:"#3a3f44",buttonDark:"#26292d"},
  wagara:{label:"和柄",page:"#fdf6e3",panel:"#f3e5bd",pattern:true,accent:"#d64541",button:"#1e7a46",buttonDark:"#145c33"},
  check:{label:"チェック",page:"#fff1f1",panel:"#f6caca",pattern:true,accent:"#d64541",button:"#d64541",buttonDark:"#b03030"},
  /* v0.21: star + small-flower pattern skins. */
  star:{label:"星",page:"#eaf4ff",panel:"#cfe6ff",pattern:true,accent:"#e89b1c",button:"#4a90d9",buttonDark:"#2f6fb5"},
  flower:{label:"小花",page:"#fff8ee",panel:"#ffe0ea",pattern:true,accent:"#e86a92",button:"#d95782",buttonDark:"#b53f68"},
  /* v0.29: three more pattern skins. */
  sakura:{label:"さくら",page:"#fff5f7",panel:"#ffd9e4",pattern:true,accent:"#e86a92",button:"#d95782",buttonDark:"#b53f68"},
  lemon:{label:"レモン",page:"#fffbe8",panel:"#f7ecc0",pattern:true,accent:"#d9a404",button:"#c9971c",buttonDark:"#9c7414"},
  nordic:{label:"北欧",page:"#f4f1e8",panel:"#d8e4e0",pattern:true,accent:"#2e7d74",button:"#2e7d74",buttonDark:"#1f5c55"},
};
function characterSvg(kind,color,seed=0){
  /* v0.10: every character shares the same pose - holding a shopping
     basket of vegetables and an egg, with the orange ribbon as the
     common mark. Default is the chick (v0.13; the mother skin was
     removed); robot / ghost / monster swap the character only. */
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
  }else if(kind==="monster"){
    body=`<path d="M26 24L16 7l19 8M74 24l10-17-19 8" fill="#f2c14e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M20 84c-6-30 4-62 30-62s36 32 30 62l-10-7-10 7-10-7-10 7-10-7z" fill="${color}"/>
    <circle cx="28" cy="34" r="3.4" fill="#fff" opacity=".55"/><circle cx="72" cy="42" r="4.4" fill="#fff" opacity=".42"/>
    <circle cx="39" cy="42" r="6.5" fill="#fff"/><circle cx="61" cy="42" r="6.5" fill="#fff"/>
    <circle cx="40" cy="43" r="3" fill="${ink}"/><circle cx="62" cy="43" r="3" fill="${ink}"/>
    <path d="M35 56h30l-6 9-4.5-5.5L50 65l-4.5-5.5L41 65z" fill="#fff"/>${cheeks}
    ${ribbon(50,19,.9)}`;
  }else if(kind==="sheep"){
    /* v0.22: closer to the approved reference - a big cloud of
       scalloped wool, long droopy ears, round cream face, rosy
       cheeks and a small yellow bow (not the orange ribbon, which
       swallowed the face at peek size). Basket stays in front. */
    const wool=`<g fill="#fffaf0" stroke="#c3a276" stroke-width="2.8">
      <circle cx="27" cy="35" r="14"/><circle cx="39" cy="24" r="15"/><circle cx="54" cy="21" r="15"/>
      <circle cx="68" cy="27" r="14"/><circle cx="76" cy="41" r="12"/><circle cx="23" cy="50" r="12"/>
      <circle cx="77" cy="56" r="11"/><circle cx="30" cy="66" r="11"/><circle cx="68" cy="68" r="11"/></g>
      <path d="M31 34q5-6 11-3M52 27q6-5 12-1M25 52q6-3 10 1M66 55q6-3 10 1" fill="none" stroke="#e6d2ae" stroke-width="2.6" stroke-linecap="round"/>`;
    body=`<ellipse cx="14" cy="47" rx="8" ry="17" transform="rotate(30 14 47)" fill="#9a7d6b" stroke="#7a5f4f" stroke-width="2.4"/>
    <ellipse cx="86" cy="47" rx="8" ry="17" transform="rotate(-30 86 47)" fill="#9a7d6b" stroke="#7a5f4f" stroke-width="2.4"/>
    <ellipse cx="15" cy="49" rx="3.8" ry="11" transform="rotate(30 15 49)" fill="#c9aa94"/>
    <ellipse cx="85" cy="49" rx="3.8" ry="11" transform="rotate(-30 85 49)" fill="#c9aa94"/>
    ${wool}
    <ellipse cx="50" cy="52" rx="21" ry="22" fill="#ffe8d4" stroke="#d9b28f" stroke-width="1.8"/>
    <g fill="#fffaf0" stroke="#c3a276" stroke-width="2.5">
      <circle cx="34" cy="36" r="8.5"/><circle cx="46" cy="31" r="9.5"/><circle cx="58" cy="31" r="9.5"/><circle cx="68" cy="37" r="8"/></g>
    <ellipse cx="41" cy="50" rx="4" ry="5.2" fill="#3a2c24"/><ellipse cx="59" cy="50" rx="4" ry="5.2" fill="#3a2c24"/>
    <circle cx="42.4" cy="48" r="1.5" fill="#fff"/><circle cx="60.4" cy="48" r="1.5" fill="#fff"/>
    <circle cx="47.5" cy="58" r="1.1" fill="#b98268"/><circle cx="52.5" cy="58" r="1.1" fill="#b98268"/><path d="M45 61q2.5 2.6 5 0q2.5 2.6 5 0" fill="none" stroke="#8a5a48" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="31" cy="58" rx="5.6" ry="3.8" fill="#f6a8b8" opacity=".9"/><ellipse cx="69" cy="58" rx="5.6" ry="3.8" fill="#f6a8b8" opacity=".9"/>
    <g transform="translate(70 22) rotate(12)">
      <path d="M0 0L-12-7q-4 7 0 14zM0 0l12-7q4 7 0 14z" fill="#ffd94d" stroke="#d99a1f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.8" fill="#f6c445" stroke="#d99a1f" stroke-width="1.8"/></g>`;
  }else if(kind==="dog"){
    /* v0.28: droopy brown ears, forehead patch, sparkly brown
       eyes (candidate D), muzzle, tongue and a red collar. */
    body=`<path d="M26 34C12 38 7 59 13 74c3 8 12 8 16-1 4-11 3-28-3-39zM74 34c14 4 19 25 13 40-3 8-12 8-16-1-4-11-3-28 3-39z" fill="#9a6238"/>
    <path d="M21 47c-4 8-4 17 0 24M79 47c4 8 4 17 0 24" fill="none" stroke="#c98a55" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="50" cy="52" rx="29" ry="30" fill="#f7d9ab"/>
    <path d="M25 40c3-11 15-18 27-17-1 9-7 16-17 19-6 2-11 1-10-2z" fill="#c98550"/>
    <ellipse cx="38" cy="51" rx="5" ry="6.2" fill="#7a4a28"/><ellipse cx="62" cy="51" rx="5" ry="6.2" fill="#7a4a28"/>
    <ellipse cx="38" cy="51.6" rx="2.8" ry="3.8" fill="#2e211a"/><ellipse cx="62" cy="51.6" rx="2.8" ry="3.8" fill="#2e211a"/>
    <circle cx="39.8" cy="48.6" r="1.8" fill="#fff"/><circle cx="63.8" cy="48.6" r="1.8" fill="#fff"/>
    <circle cx="36.2" cy="54" r="1" fill="#fff"/><circle cx="60.2" cy="54" r="1" fill="#fff"/>
    <path d="M33 47q5-4 10 0M57 47q5-4 10 0" fill="none" stroke="#7a5540" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M34 64c3-6 9-9 16-9s13 3 16 9c2 8-6 14-16 14S32 72 34 64z" fill="#fffaf0"/>
    <path d="M43 59q7-4 14 0q1 6-7 7t-7-7z" fill="#3a2a20"/>
    <path d="M50 66v3M50 69q-5 5-10 1M50 69q5 5 10 1" fill="none" stroke="#7a5540" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M45 72q5 7 10 0q0 7-5 7t-5-7z" fill="#f49bab"/>
    <ellipse cx="27" cy="62" rx="5.2" ry="3.8" fill="#f4a7ad"/><ellipse cx="73" cy="62" rx="5.2" ry="3.8" fill="#f4a7ad"/>
    <path d="M34 78q16 7 32 0l-2 6q-14 5-28 0z" fill="#e4574d"/><circle cx="50" cy="82" r="3.8" fill="#ffd94d" stroke="#c9971c" stroke-width="1.4"/>`;
  }else if(kind==="cat"){
    /* v0.28: round face, round black eyes (candidate A), orange
       patches, whiskers and a pink collar with a bell. */
    body=`<path d="M29 40L21 17q1-3 4-2l17 12M71 40l8-23q-1-3-4-2L58 27" fill="#f7bd7f" stroke="#df9a55" stroke-width="2" stroke-linejoin="round"/>
    <path d="M29 34l-4-12 10 7M71 34l4-12-10 7" fill="#f7b8c4"/>
    <ellipse cx="50" cy="54" rx="30" ry="29" fill="#ffe7c7"/>
    <path d="M24 43c2-10 12-17 24-17-1 8-6 14-15 17-5 2-10 2-9 0z" fill="#f2a65e"/>
    <path d="M66 29c7 3 12 9 14 17-6 1-12-2-15-8-2-4-1-8 1-9z" fill="#f7c489"/>
    <path d="M42 29q1 4 0 7M50 28q1 4 0 7M58 29q-1 4 0 7" fill="none" stroke="#df9a55" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="38" cy="52" rx="5.2" ry="6.4" fill="#3a2a20"/><ellipse cx="62" cy="52" rx="5.2" ry="6.4" fill="#3a2a20"/>
    <circle cx="39.8" cy="49.6" r="1.9" fill="#fff"/><circle cx="63.8" cy="49.6" r="1.9" fill="#fff"/>
    <circle cx="36.6" cy="54.8" r=".9" fill="#fff"/><circle cx="60.6" cy="54.8" r=".9" fill="#fff"/>
    <path d="M46.5 61h7l-3.5 3.8z" fill="#ef8fa5"/>
    <path d="M50 64.8q-3 4-7.5 1.5M50 64.8q3 4 7.5 1.5" fill="none" stroke="#8a6250" stroke-width="2" stroke-linecap="round"/>
    <path d="M15 58l14 2M17 67l13-2M85 58l-14 2M83 67l-13-2" stroke="#c4a58e" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse cx="27" cy="63" rx="5.6" ry="4" fill="#f6a8b8"/><ellipse cx="73" cy="63" rx="5.6" ry="4" fill="#f6a8b8"/>
    <path d="M35 78q15 7 30 0l-2 6q-13 5-26 0z" fill="#ef8fa5"/><circle cx="50" cy="82" r="4" fill="#ffd94d" stroke="#c9971c" stroke-width="1.4"/>`;
  }else if(kind==="baby"){
    /* v0.22: closer to the approved reference - cream bonnet with
       a pink scalloped lace edge and side flaps, brown hair curl,
       big eyes, open smile, rosy cheeks and a dotted pink bib. */
    const lace=[[20,52],[20,39],[27,28],[38,20],[50,17],[62,20],[73,28],[80,39],[80,52]]
      .map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.4"/>`).join("");
    body=`<path d="M22 88c1-15 12-24 28-24s27 9 28 24z" fill="#ffd3e2" stroke="#e89bb8" stroke-width="2.2"/>
    <path d="M17 66V44c0-19 14-31 33-31s33 12 33 31v22l-10-6-8 5-9-5-12 6-12-6-9 5-8-5z" fill="#fff7ee" stroke="#dfa0b4" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="50" cy="50" r="24" fill="#ffe4d1" stroke="#e0b49a" stroke-width="1.8"/>
    <g fill="#fffaf2" stroke="#e3b3c4" stroke-width="1.9">${lace}</g>
    <path d="M50 34q1-9 10-9 6 0 5 6-6-3-10 2-3 4-5 1z" fill="#9a6a44"/>
    <path d="M35 44q4-3 8-1M57 43q4-2 8 1" fill="none" stroke="#9a6a44" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="40" cy="51" rx="4.2" ry="5.4" fill="#3a2c24"/><ellipse cx="60" cy="51" rx="4.2" ry="5.4" fill="#3a2c24"/>
    <circle cx="41.5" cy="49" r="1.6" fill="#fff"/><circle cx="61.5" cy="49" r="1.6" fill="#fff"/>
    <path d="M43 61q7 7 14 0q-1 8-7 8t-7-8z" fill="#8a4a42"/>
    <ellipse cx="50" cy="67" rx="3.6" ry="2.2" fill="#f6a8b8"/>
    <ellipse cx="31" cy="59" rx="5.8" ry="4" fill="#f6a8b8" opacity=".92"/><ellipse cx="69" cy="59" rx="5.8" ry="4" fill="#f6a8b8" opacity=".92"/>
    <path d="M34 76q16 10 32 0l-4 12q-12 7-24 0z" fill="#ffe3ee" stroke="#e89bb8" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="43" cy="82" r="1.8" fill="#fff"/><circle cx="55" cy="84" r="1.8" fill="#fff"/><circle cx="50" cy="79" r="1.6" fill="#fff"/>
    <g transform="translate(81 42)">
      <path d="M0 0l10-6q3 6 0 12zM0 0l3 12-7 3z" fill="#f6a8c1" stroke="#df7fa2" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.4" fill="#ffd3e2" stroke="#df7fa2" stroke-width="1.6"/></g>`;
  }else{ /* chick (default) */
    body=`<ellipse cx="20" cy="58" rx="9" ry="15" transform="rotate(24 20 58)" fill="${color}"/>
    <ellipse cx="80" cy="58" rx="9" ry="15" transform="rotate(-24 80 58)" fill="${color}"/>
    <ellipse cx="50" cy="50" rx="29" ry="31" fill="${color}"/>
    <circle cx="40" cy="44" r="4" fill="${ink}"/><circle cx="60" cy="44" r="4" fill="${ink}"/>
    <circle cx="41.2" cy="42.8" r="1.2" fill="#fff"/><circle cx="61.2" cy="42.8" r="1.2" fill="#fff"/>
    <path d="M43 51h14l-7 8z" fill="#ef7d1a"/>${cheeks}
    ${ribbon(50,17,.95)}`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}${basket}</svg>`;
}
/* v0.12: small character peeking over the selected tab - upper body
   out, both hands gripping the tab's top edge. Pose/expression are
   fixed by store genre; the skin swaps the character itself. */
const GENRE_POSES = {
  supermarket:{prop:"carrot",mouth:"smile"},
  drugstore:{prop:"medicine",mouth:"smile"},
  homecenter:{prop:"hammer",mouth:"open"},
  convenience:{prop:"wave",mouth:"open"},
  children:{prop:"heart",mouth:"smile"},
  hundred:{prop:"coin",mouth:"wink"},
  undecided:{prop:"question",mouth:"flat"},
  overview:{prop:"check",mouth:"smile"},
  other:{prop:"basket",mouth:"smile"},
};
function peekingCharacterSvg(kind,color,genre){
  const ink="#33413a";
  const pose=GENRE_POSES[genre]||GENRE_POSES.other;
  const ribbon=`<g transform="translate(50 12)">
    <path d="M0 0L-10-5q-3 5 0 10zM0 0l10-5q3 5 0 10z" fill="#ef7d1a"/>
    <circle cx="0" cy="0" r="3.2" fill="#f6a83b"/></g>`;
  const cheeks=`<circle cx="32" cy="46" r="4.6" fill="#f6b8c1" opacity=".9"/><circle cx="68" cy="46" r="4.6" fill="#f6b8c1" opacity=".9"/>`;
  const eyes = pose.mouth==="wink"
    ? `<path d="M35 40q5-4 10 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="40" r="3.4" fill="${ink}"/>`
    : `<circle cx="40" cy="40" r="3.4" fill="${ink}"/><circle cx="60" cy="40" r="3.4" fill="${ink}"/>
       <circle cx="41.1" cy="38.9" r="1.1" fill="#fff"/><circle cx="61.1" cy="38.9" r="1.1" fill="#fff"/>`;
  const mouth = pose.mouth==="open"
    ? `<ellipse cx="50" cy="51" rx="4.6" ry="5.4" fill="${ink}"/><ellipse cx="50" cy="53.6" rx="2.6" ry="2.6" fill="#f2a0a8"/>`
    : pose.mouth==="flat"
      ? `<path d="M44 51h12" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M43 50q7 6 14 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  let head="",torsoFill="#8fce7a",handFill="#ffe3d3";
  if(kind==="robot"){
    torsoFill="#8fb6d9";
    head=`<rect x="14" y="34" width="9" height="16" rx="4.5" fill="#f2a71b"/><rect x="77" y="34" width="9" height="16" rx="4.5" fill="#f2a71b"/>
    <rect x="21" y="14" width="58" height="44" rx="15" fill="${color}"/>
    <rect x="28" y="20" width="44" height="31" rx="11" fill="#f7fbff"/>${eyes}${mouth}${cheeks}${ribbon}`;
  }else if(kind==="ghost"){
    torsoFill="#e6ddf5";
    head=`<path d="M23 66V40c0-15 12-26 27-26s27 11 27 26v26l-9-6-9 6-9-6-9 6-9-6z" fill="${color}" stroke="#d9d2ea" stroke-width="2.5"/>${eyes}${mouth}${cheeks}${ribbon}`;
  }else if(kind==="monster"){
    torsoFill=color;
    head=`<path d="M27 22L18 7l17 7M73 22l9-15-17 7" fill="#f2c14e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M21 68c-5-26 4-52 29-52s34 26 29 52l-9-6-10 6-10-6-10 6-10-6z" fill="${color}"/>
    <circle cx="39" cy="38" r="6" fill="#fff"/><circle cx="61" cy="38" r="6" fill="#fff"/>
    <circle cx="40" cy="39" r="2.8" fill="${ink}"/><circle cx="62" cy="39" r="2.8" fill="${ink}"/>
    <path d="M36 52h28l-5 8-4.5-5L50 60l-4.5-5L41 60z" fill="#fff"/>${cheeks}${ribbon}`;
  }else if(kind==="sheep"){
    torsoFill="#fffaf0"; handFill="#9a7d6b";
    /* v0.22: cloud wool + long droopy ears + yellow bow, drawn
       bold enough to read at the 58px peek size. */
    const wool=`<g fill="#fffaf0" stroke="#c3a276" stroke-width="2.8">
      <circle cx="28" cy="32" r="13"/><circle cx="40" cy="22" r="14"/><circle cx="55" cy="20" r="14"/>
      <circle cx="68" cy="26" r="13"/><circle cx="75" cy="39" r="11"/><circle cx="24" cy="47" r="11"/>
      <circle cx="76" cy="52" r="10"/></g>
      <path d="M32 31q5-5 10-3M53 25q6-4 11-1" fill="none" stroke="#e6d2ae" stroke-width="2.5" stroke-linecap="round"/>`;
    head=`<ellipse cx="15" cy="44" rx="7.5" ry="16" transform="rotate(30 15 44)" fill="#9a7d6b" stroke="#7a5f4f" stroke-width="2.3"/>
    <ellipse cx="85" cy="44" rx="7.5" ry="16" transform="rotate(-30 85 44)" fill="#9a7d6b" stroke="#7a5f4f" stroke-width="2.3"/>
    <ellipse cx="16" cy="46" rx="3.5" ry="10" transform="rotate(30 16 46)" fill="#c9aa94"/>
    <ellipse cx="84" cy="46" rx="3.5" ry="10" transform="rotate(-30 84 46)" fill="#c9aa94"/>
    ${wool}
    <ellipse cx="50" cy="49" rx="20" ry="21" fill="#ffe8d4" stroke="#d9b28f" stroke-width="1.7"/>
    <g fill="#fffaf0" stroke="#c3a276" stroke-width="2.4">
      <circle cx="35" cy="34" r="8"/><circle cx="46" cy="29" r="9"/><circle cx="58" cy="29" r="9"/><circle cx="67" cy="35" r="7.5"/></g>
    <ellipse cx="41" cy="47" rx="3.9" ry="5" fill="#3a2c24"/><ellipse cx="59" cy="47" rx="3.9" ry="5" fill="#3a2c24"/>
    <circle cx="42.4" cy="45" r="1.5" fill="#fff"/><circle cx="60.4" cy="45" r="1.5" fill="#fff"/>
    <circle cx="47.5" cy="55" r="1.1" fill="#b98268"/><circle cx="52.5" cy="55" r="1.1" fill="#b98268"/><path d="M45 58q2.5 2.6 5 0q2.5 2.6 5 0" fill="none" stroke="#8a5a48" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="32" cy="55" rx="5.4" ry="3.7" fill="#f6a8b8" opacity=".92"/><ellipse cx="68" cy="55" rx="5.4" ry="3.7" fill="#f6a8b8" opacity=".92"/>
    <g transform="translate(69 20) rotate(12)">
      <path d="M0 0L-11-6.5q-4 6.5 0 13zM0 0l11-6.5q4 6.5 0 13z" fill="#ffd94d" stroke="#d99a1f" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.6" fill="#f6c445" stroke="#d99a1f" stroke-width="1.7"/></g>`;
  }else if(kind==="dog"){
    torsoFill="#f2cf9f"; handFill="#fff0d6";
    head=`<path d="M26 23C12 27 7 48 13 63c3 8 12 8 16-1 4-11 3-28-3-39zM74 23c14 4 19 25 13 40-3 8-12 8-16-1-4-11-3-28 3-39z" fill="#9a6238"/>
    <path d="M21 36c-4 8-4 17 0 24M79 36c4 8 4 17 0 24" fill="none" stroke="#c98a55" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="50" cy="43" rx="29" ry="29" fill="#f7d9ab"/>
    <path d="M25 31c3-11 15-18 27-17-1 9-7 16-17 19-6 2-11 1-10-2z" fill="#c98550"/>
    <ellipse cx="38" cy="42" rx="5" ry="6.2" fill="#7a4a28"/><ellipse cx="62" cy="42" rx="5" ry="6.2" fill="#7a4a28"/>
    <ellipse cx="38" cy="42.6" rx="2.8" ry="3.8" fill="#2e211a"/><ellipse cx="62" cy="42.6" rx="2.8" ry="3.8" fill="#2e211a"/>
    <circle cx="39.8" cy="39.6" r="1.8" fill="#fff"/><circle cx="63.8" cy="39.6" r="1.8" fill="#fff"/>
    <circle cx="36.2" cy="45" r="1" fill="#fff"/><circle cx="60.2" cy="45" r="1" fill="#fff"/>
    <path d="M33 38q5-4 10 0M57 38q5-4 10 0" fill="none" stroke="#7a5540" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M34 55c3-6 9-9 16-9s13 3 16 9c2 8-6 14-16 14S32 63 34 55z" fill="#fffaf0"/>
    <path d="M43 50q7-4 14 0q1 6-7 7t-7-7z" fill="#3a2a20"/>
    <path d="M50 57v3M50 60q-5 5-10 1M50 60q5 5 10 1" fill="none" stroke="#7a5540" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M45 63q5 7 10 0q0 7-5 7t-5-7z" fill="#f49bab"/>
    <ellipse cx="27" cy="53" rx="5.2" ry="3.8" fill="#f4a7ad"/><ellipse cx="73" cy="53" rx="5.2" ry="3.8" fill="#f4a7ad"/>
    <path d="M34 69q16 7 32 0l-2 6q-14 5-28 0z" fill="#e4574d"/><circle cx="50" cy="73" r="3.8" fill="#ffd94d" stroke="#c9971c" stroke-width="1.4"/>`;
  }else if(kind==="cat"){
    torsoFill="#ffd6e0"; handFill="#fff3df";
    head=`<path d="M29 31L21 8q1-3 4-2l17 12M71 31l8-23q-1-3-4-2L58 18" fill="#f7bd7f" stroke="#df9a55" stroke-width="2" stroke-linejoin="round"/>
    <path d="M29 25l-4-12 10 7M71 25l4-12-10 7" fill="#f7b8c4"/>
    <ellipse cx="50" cy="45" rx="30" ry="28" fill="#ffe7c7"/>
    <path d="M24 34c2-10 12-17 24-17-1 8-6 14-15 17-5 2-10 2-9 0z" fill="#f2a65e"/>
    <path d="M66 20c7 3 12 9 14 17-6 1-12-2-15-8-2-4-1-8 1-9z" fill="#f7c489"/>
    <path d="M42 20q1 4 0 7M50 19q1 4 0 7M58 20q-1 4 0 7" fill="none" stroke="#df9a55" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="38" cy="43" rx="5.2" ry="6.4" fill="#3a2a20"/><ellipse cx="62" cy="43" rx="5.2" ry="6.4" fill="#3a2a20"/>
    <circle cx="39.8" cy="40.6" r="1.9" fill="#fff"/><circle cx="63.8" cy="40.6" r="1.9" fill="#fff"/>
    <circle cx="36.6" cy="45.8" r=".9" fill="#fff"/><circle cx="60.6" cy="45.8" r=".9" fill="#fff"/>
    <path d="M46.5 52h7l-3.5 3.8z" fill="#ef8fa5"/>
    <path d="M50 55.8q-3 4-7.5 1.5M50 55.8q3 4 7.5 1.5" fill="none" stroke="#8a6250" stroke-width="2" stroke-linecap="round"/>
    <path d="M15 49l14 2M17 58l13-2M85 49l-14 2M83 58l-13-2" stroke="#c4a58e" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse cx="27" cy="54" rx="5.6" ry="4" fill="#f6a8b8"/><ellipse cx="73" cy="54" rx="5.6" ry="4" fill="#f6a8b8"/>
    <path d="M35 69q15 7 30 0l-2 6q-13 5-26 0z" fill="#ef8fa5"/><circle cx="50" cy="73" r="4" fill="#ffd94d" stroke="#c9971c" stroke-width="1.4"/>`;
  }else if(kind==="baby"){
    torsoFill="#ffd3e2";
    /* v0.22: cream bonnet, pink lace scallops, curl, bib collar. */
    const lace=[[21,49],[21,37],[28,27],[39,19],[50,16],[61,19],[72,27],[79,37],[79,49]]
      .map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join("");
    head=`<path d="M18 63V42c0-18 13-30 32-30s32 12 32 30v21l-9-5-8 5-9-5-12 5-12-5-9 5-8-5z" fill="#fff7ee" stroke="#dfa0b4" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="50" cy="47" r="23" fill="#ffe4d1" stroke="#e0b49a" stroke-width="1.7"/>
    <g fill="#fffaf2" stroke="#e3b3c4" stroke-width="1.8">${lace}</g>
    <path d="M50 32q1-8 9-8 6 0 5 5-5-2-9 2-3 4-5 1z" fill="#9a6a44"/>
    <path d="M36 42q3.5-2.6 7-1M57 41q3.5-1.6 7 1" fill="none" stroke="#9a6a44" stroke-width="2.1" stroke-linecap="round"/>
    <ellipse cx="41" cy="48" rx="4" ry="5.2" fill="#3a2c24"/><ellipse cx="59" cy="48" rx="4" ry="5.2" fill="#3a2c24"/>
    <circle cx="42.4" cy="46" r="1.5" fill="#fff"/><circle cx="60.4" cy="46" r="1.5" fill="#fff"/>
    <path d="M44 57q6 6 12 0q-1 7-6 7t-6-7z" fill="#8a4a42"/>
    <ellipse cx="50" cy="62.4" rx="3.2" ry="2" fill="#f6a8b8"/>
    <ellipse cx="33" cy="55" rx="5.4" ry="3.8" fill="#f6a8b8" opacity=".94"/><ellipse cx="67" cy="55" rx="5.4" ry="3.8" fill="#f6a8b8" opacity=".94"/>
    <path d="M34 64q16 10 32 0l-2 8q-4 3-7 0q-3 4-7 1q-4 3-7-1q-3 3-7 0z" fill="#ffe3ee" stroke="#e89bb8" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="44" cy="68" r="1.5" fill="#fff"/><circle cx="55" cy="68" r="1.5" fill="#fff"/>
    <g transform="translate(80 40)">
      <path d="M0 0l9-5.5q3 5.5 0 11zM0 0l3 11-6.5 3z" fill="#f6a8c1" stroke="#df7fa2" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.2" fill="#ffd3e2" stroke="#df7fa2" stroke-width="1.5"/></g>`;
  }else{ /* chick (default) */
    torsoFill="#ffd94d";
    head=`<ellipse cx="50" cy="42" rx="27" ry="28" fill="${color}"/>${eyes}
    <path d="M43 46h14l-7 8z" fill="#ef7d1a"/>${cheeks}${ribbon}`;
  }
  /* Genre prop held up at the side. */
  const props={
    carrot:`<g transform="translate(84 30) rotate(18)"><path d="M0 22C-3 12 1 3 8-1l4 5C9 10 5 17 0 22z" fill="#f08c1a"/><path d="M8-1C7-7 10-11 15-13c-1 6-3 10-7 12zm1 1c2-5 6-8 11-8-2 5-6 8-11 8z" fill="#4fae4a"/></g>`,
    /* v0.16: drugstore prop is a medicine cross badge with a small
       bandage beside the character - no hand (the old thumbs-up
       hand looked wrong on the ひまわり tab). */
    medicine:`<g transform="translate(84 32)"><rect x="-12" y="-14" width="24" height="24" rx="7" fill="#fff" stroke="#bcd6e8" stroke-width="2"/><path d="M-2.6-9h5.2v6.4H9v5.2H2.6V9H-2.6V2.6H-9V-2.6h6.4z" fill="#e4574d"/><g transform="translate(2 16) rotate(-24)"><rect x="-11" y="-4" width="22" height="8" rx="4" fill="#f3cf9f" stroke="#d9a45f" stroke-width="1.4"/><rect x="-3.4" y="-4" width="6.8" height="8" fill="#fbe7c8"/><circle cx="-7" cy="0" r=".9" fill="#d9a45f"/><circle cx="7" cy="0" r=".9" fill="#d9a45f"/></g></g>`,
    hammer:`<g transform="translate(84 26) rotate(24)"><rect x="-2.5" y="2" width="5" height="24" rx="2" fill="#b5762e"/><path d="M-11-8h16a5 5 0 0 1 5 5v4H-6v-4a5 5 0 0 1-5-5z" fill="#9fb3bd" stroke="${ink}" stroke-width="1.6"/></g>`,
    wave:`<g transform="translate(84 30)"><path d="M0 22V8M-7 12L0 4l7 8" stroke="#ffe3d3" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-11 0a13 13 0 0 1 22 0" fill="none" stroke="#f2a71b" stroke-width="3" stroke-linecap="round"/></g>`,
    heart:`<path d="M84 46c-10-8-13-13-9-18 3-4 8-3 9 1 1-4 6-5 9-1 4 5 1 10-9 18z" fill="#f2789f"/>`,
    coin:`<g transform="translate(84 36)"><circle r="11" fill="#ffd94d" stroke="#c9971c" stroke-width="2.5"/><text y="4.5" text-anchor="middle" font-size="10" font-weight="800" fill="#85651d">100</text></g>`,
    question:`<g transform="translate(84 34)"><circle r="11" fill="#fff" stroke="#9aa79f" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#68736b">?</text></g>`,
    check:`<g transform="translate(84 36)"><circle r="11" fill="#3d8b47"/><path d="M-5 0l4 4 7-8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    basket:`<g transform="translate(72 28) scale(.42)"><path d="M28 74q22-14 44 0" fill="none" stroke="#b5762e" stroke-width="5"/><path d="M20 72h60l-6 24H26z" fill="#e8b06b"/><path d="M20 72h60l-1.6 7H21.6z" fill="#d99a4e"/></g>`,
  };
  /* Upper-body torso behind the tab edge + hands gripping the edge.
     The SVG bottom (y=78) is the tab's top edge line. */
  return `<svg viewBox="0 0 100 78" aria-hidden="true">
    <path d="M27 78c1-13 11-20 23-20s22 7 23 20z" fill="${torsoFill}"/>
    ${head}
    ${(kind==="sheep"||kind==="baby"||kind==="dog"||kind==="cat")
      ? `<g transform="translate(14 3) scale(.8)">${props[pose.prop]||props.basket}</g>`
      : (props[pose.prop]||props.basket)}
    <path d="M24 66q-6 4-6 10" fill="none" stroke="${handFill}" stroke-width="7" stroke-linecap="round"/>
    <path d="M76 66q6 4 6 10" fill="none" stroke="${handFill}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="18" cy="76" rx="7" ry="5" fill="${handFill}" stroke="rgba(51,65,58,.25)"/>
    <ellipse cx="82" cy="76" rx="7" ry="5" fill="${handFill}" stroke="rgba(51,65,58,.25)"/>
  </svg>`;
}
function currentGenre(){
  if(isOverview(state.settings.selectedStoreId)) return "overview";
  return selectedStore().type || "other";
}
/* v0.13: the peeking character is the selected-tab indicator. When
   the selected tab changes it slides from the old tab to the new
   one; tab-bar scrolling repositions it instantly. */
let lastPeekStoreId=null, lastPeekPos=null;
function positionPeekChar(animate=false){
  const el=document.querySelector(".skin-char-peek");
  const nav=$("storeTabs");
  if(!el || !nav) return;
  const btn=[...nav.children].find(b=>b.dataset.storeId===state.settings.selectedStoreId);
  if(!btn){ el.style.display="none"; return; }
  const r=btn.getBoundingClientRect();
  const size=58;
  const left=Math.max(2,Math.min(window.innerWidth-size-2, r.left+r.width/2-size/2));
  /* Hands (SVG bottom) sit on the tab's top edge. */
  const top=r.top-size*0.78+4;
  el.style.display="";
  if(animate && lastPeekPos && (Math.abs(lastPeekPos.left-left)>1 || Math.abs(lastPeekPos.top-top)>1)){
    el.style.transition="none";
    el.style.left=lastPeekPos.left+"px"; el.style.top=lastPeekPos.top+"px";
    void el.offsetWidth;
    el.style.transition="left .25s ease, top .25s ease";
  }else{
    el.style.transition="none";
  }
  el.style.left=left+"px"; el.style.top=top+"px";
  lastPeekPos={left,top};
}
function renderSkinDecor(){
  const wrap=$("skinDecor"); if(!wrap) return;
  const skin=SKINS[state.settings.skin]||SKINS.chick;
  wrap.innerHTML="";
  const sil=$("listSilhouette");
  if(sil) sil.innerHTML="";
  if(!skin.character){ lastPeekStoreId=null; lastPeekPos=null; return; }
  const colors=skin.character==="monster" ? ["#8fce7a","#a8d89a","#7fc8bc","#b5dd9a"]
    : skin.character==="robot" ? ["#8fb6d9","#a8c8e0","#7aa8cf","#c3d6ea"]
    : skin.character==="chick" ? ["#ffd94d","#ffe27a","#ffc93c","#fff0a8"]
    : skin.character==="sheep" ? ["#ffeecf","#fdf3e3","#ffffff","#f7ead2"]
    : skin.character==="baby" ? ["#ffe3d3","#ffd9e6","#fff0e6","#ffe9d9"]
    : skin.character==="dog" ? ["#f2cf9f","#f7d9ab","#fff0d6","#eec48d"]
    : skin.character==="cat" ? ["#ffd6e0","#ffe7c7","#fff0f3","#f7c489"]
    : ["#ffffff","#e6ddf5","#d9ecf7","#fde8ee"];
  /* v0.12: large faint silhouette behind the item list. */
  if(sil) sil.innerHTML=characterSvg(skin.character,colors[0],0);
  /* v0.12: small character peeking over the selected tab, hands on
     the tab edge, pose/expression fixed by store genre. */
  const peek=document.createElement("span");
  peek.className="skin-char skin-char-peek";
  peek.dataset.genre=currentGenre();
  peek.style.width="58px"; peek.style.height="46px";
  peek.innerHTML=peekingCharacterSvg(skin.character,colors[0],currentGenre());
  wrap.appendChild(peek);
  const peekMoved=!!lastPeekStoreId && lastPeekStoreId!==state.settings.selectedStoreId;
  lastPeekStoreId=state.settings.selectedStoreId;
  positionPeekChar(peekMoved);
  /* v0.18: the small companion characters at the left/right edges
     of the tab background were removed - only the peeking
     character on the selected tab and the list silhouette stay. */
}
const SEED_FAVORITES = {
  "スーパー":["卵","牛乳","食パン","納豆","玉ねぎ","ヨーグルト","バナナ"],
  "ドラッグ":["ティッシュ","洗剤","シャンプー"],
  "子供用品":["おしりふき","子供の服","おむつ"],
  "100均":["ゴミ袋","乾電池"],
  "ホーム":["電球","傘"],
};

function seedState(){
  const stores = [
    {id:"undecided",name:"未定",type:"undecided",icon:"question"},
    {id:uid(),name:"スーパー",type:"supermarket",icon:"food"},
    {id:uid(),name:"ドラッグ",type:"drugstore",icon:"pill"},
    {id:uid(),name:"子供用品",type:"children",icon:"baby"},
    {id:uid(),name:"100均",type:"hundred",icon:"coin"},
    {id:uid(),name:"ホーム",type:"homecenter",icon:"tools"},
  ];
  /* v0.9: no default recommendations. The list is built by the user
     (star button / settings recommendation manager). Existing users'
     favorites, including old defaults they kept, are untouched. */
  const favorites = [];
  return {
    version:0,stores,items:[],favorites,history:[],
    settings:{size:"medium",showFav:true,showPast:true,skin:"chick",selectedStoreId:stores[1].id,recCollapsed:false,familyShare:null,familyMemberId:null,familyShareLeavePending:null,familyShareInterestId:null,familyShareInterestRecordedAt:null,lastAddMethod:"manual"},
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
    /* v0.13: the mother skin was removed and the chick is the
       default; anyone on it (or an unknown skin) moves to the chick.
       A deliberately chosen plain skin is kept. */
    if(parsed.settings && !SKINS[parsed.settings.skin]) parsed.settings.skin="chick";
    parsed.settings ||= {}; parsed.orderSeq ||= 1; parsed.basketSeq ||= 1;
    if(typeof parsed.settings.recCollapsed!=="boolean") parsed.settings.recCollapsed=false;
    /* v0.23/v0.26: family sharing credentials live in
       settings.familyShare. memberCount/memberLimit are the last
       server-reported values; anything malformed means not sharing. */
    const fs=parsed.settings.familyShare;
    parsed.settings.familyShare=(fs && typeof fs.code==="string" && fs.code.length>=16
      && Number.isInteger(fs.revision) && fs.revision>=1)
      ? {code:fs.code,revision:fs.revision,dirty:!!fs.dirty,
         memberCount:Number.isInteger(fs.memberCount)&&fs.memberCount>=0?fs.memberCount:null,
         memberLimit:Number.isInteger(fs.memberLimit)&&fs.memberLimit>=1?fs.memberLimit:null,
         memberRegistered:!!fs.memberRegistered} : null;
    const memberId=parsed.settings.familyMemberId;
    parsed.settings.familyMemberId=
      (typeof memberId==="string" && /^[A-Za-z0-9_-]{16,128}$/.test(memberId)) ? memberId : null;
    const pending=parsed.settings.familyShareLeavePending;
    parsed.settings.familyShareLeavePending=
      (pending && typeof pending.code==="string" && pending.code.length>=16
       && typeof pending.memberId==="string"
       && /^[A-Za-z0-9_-]{16,128}$/.test(pending.memberId))
        ? {code:pending.code,memberId:pending.memberId} : null;
    /* v0.24: anonymous one-per-device interest record. The random
       device identifier stays on this device; only its hash is kept
       by the Worker. A malformed value is discarded. */
    const interestId=parsed.settings.familyShareInterestId;
    parsed.settings.familyShareInterestId=
      (typeof interestId==="string" && /^[A-Za-z0-9_-]{16,128}$/.test(interestId)) ? interestId : null;
    const interestRecordedAt=parsed.settings.familyShareInterestRecordedAt;
    parsed.settings.familyShareInterestRecordedAt=
      (typeof interestRecordedAt==="string" && !Number.isNaN(Date.parse(interestRecordedAt)))
        ? interestRecordedAt : null;
    delete parsed.settings.familyShareInterestAt;
    if(parsed.settings.lastAddMethod!=="recommendation") parsed.settings.lastAddMethod="manual";
    if(!parsed.stores.some(s=>s.id===parsed.settings.selectedStoreId) && !isOverview(parsed.settings.selectedStoreId)){
      parsed.settings.selectedStoreId = parsed.stores[1]?.id || parsed.stores[0].id;
    }
    /* v0.12: optional deadline per item (YYYY-MM-DD or null). */
    for(const item of parsed.items){
      if(typeof item.deadline!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.deadline)) item.deadline=null;
    }
    return parsed;
  }catch(e){ return seedState(); }
}
let state = loadState();
let manualStoreId = isOverview(state.settings.selectedStoreId) ? "undecided" : state.settings.selectedStoreId;
let recDestId = manualStoreId;
let manualQty = 1;
let registering = false;
let editItemId = null;
let undoData = null;
let undoTimer = null;
let photoTargetItemId = null;
let photoViewerItemId = null;
let addDrawerOpen = false;
let lastAddedDestId = null;
let justBasketedId = null;
/* v0.8: transient sorting selection for the 未定 tab only. */
const sortSelectedIds = new Set();
let sortDestinationId = null;
const photoCache = new Map();

function save(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch(e){ showToast("保存できませんでした。写真や項目を減らしてみてください",3000); }
  noteLocalChange();
}
const storeById = (id) => isOverview(id) ? OVERVIEW_TAB : (state.stores.find(s=>s.id===id) || state.stores[0]);
const selectedStore = () => storeById(state.settings.selectedStoreId);
const typeOf = (store) => store?.type==="overview" ? OVERVIEW_TYPE : (STORE_TYPES[store?.type] || STORE_TYPES.other);
const storeIcon = (store) => (store && ICONS[store.icon]) ? store.icon : typeOf(store).icon;
const itemsOf = (storeId) => state.items.filter(i=>i.storeId===storeId);
const remainingOf = (storeId) => itemsOf(storeId).filter(i=>!i.inBasket).sort((a,b)=>a.order-b.order);
const basketOf = (storeId) => itemsOf(storeId).filter(i=>i.inBasket).sort((a,b)=>a.basketOrder-b.basketOrder);
const isFavorite = (name,storeId) => state.favorites.some(f=>f.name===name && f.storeId===storeId);
/* v0.12 deadlines: faint ○月○日までに購入 beside the name; a badge on
   the store tab when a remaining item is due within 2 days or overdue.
   No notifications. */
const DEADLINE_RE = /^\d{4}-\d{2}-\d{2}$/;
const validDeadline = (v) => (typeof v==="string" && DEADLINE_RE.test(v)) ? v : null;
function deadlineDaysLeft(deadline){
  if(!validDeadline(deadline)) return null;
  const [y,m,d]=deadline.split("-").map(Number);
  const due=new Date(y,m-1,d);
  const now=new Date();
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  return Math.round((due-today)/86400000);
}
/* v0.36: overdue and due-soon are separate states. Only remaining
   items count; basket items are already being bought. */
function deadlineState(item){
  if(!item || item.inBasket) return null;
  const left=deadlineDaysLeft(item.deadline);
  if(left===null) return null;
  if(left<0) return "overdue";
  if(left<=2) return "soon";
  return "normal";
}
const isUrgentDeadline = (item) => ["overdue","soon"].includes(deadlineState(item));
function deadlineLabel(deadline,stateName=null){
  if(!validDeadline(deadline)) return "";
  const [,m,d]=deadline.split("-").map(Number);
  if(stateName==="overdue") return m+"月"+d+"日・期限切れ";
  if(stateName==="soon") return m+"月"+d+"日・期限が近い";
  return m+"月"+d+"日までに購入";
}
function deadlineCountsFor(storeId){
  const counts={overdue:0,soon:0};
  for(const item of state.items){
    if(!isOverview(storeId) && item.storeId!==storeId) continue;
    const stateName=deadlineState(item);
    if(stateName==="overdue" || stateName==="soon") counts[stateName]++;
  }
  return counts;
}
function setFavorite(name,storeId,on){
  state.favorites = state.favorites.filter(f=>!(f.name===name && f.storeId===storeId));
  if(on) state.favorites.push({id:uid(),name,storeId});
  for(const item of state.items){
    if(item.name===name && item.storeId===storeId) item.favorite = on;
  }
}
function showToast(text,ms=null){
  const t=$("toast"); t.textContent=text; t.hidden=false;
  /* v0.36: ordinary messages stay readable for about 2-2.5 seconds,
     scaled by length. Explicit longer warnings keep their duration. */
  const duration=ms ?? Math.min(2500,Math.max(2000,1700+String(text).length*35));
  t.dataset.duration=String(duration);
  clearTimeout(showToast._timer);
  showToast._timer=setTimeout(()=>{t.hidden=true;},duration);
}


/* ---------- family sharing (v0.26: one code field + member limit) ----------
   Invite-code sharing through a Cloudflare Worker + D1.
   Shared: stores, items, favorites (recommendations), history.
   Device-only: photos, skin, display settings, selected tab.
   The last synced shared snapshot ("base") is kept in a separate
   localStorage key so conflicts can be merged three-way instead of
   silently overwriting the other person's changes. */
const SHARE_API = "https://otsukai-memo-share.inhokucco.workers.dev";
const SHARE_BASE_KEY = "otsukai-memo-share-base";
let syncBusy = false;
let applyingRemote = false;
let syncPushTimer = null;
let syncStatus = "idle"; /* idle | syncing | ok | error */
let syncErrorText = "";
let lastSyncedAt = null;
let familyShareInterestBusy = false;
let familyShareInterestStatusText = "";

const sharing = () => state.settings.familyShare || null;
function randomDeviceId(){
  try{
    if(window.crypto && typeof crypto.randomUUID==="function") return crypto.randomUUID();
  }catch(e){}
  const bytes=new Uint8Array(24);
  if(window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for(let i=0;i<bytes.length;i++) bytes[i]=Math.floor(Math.random()*256);
  return [...bytes].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function ensureFamilyMemberId(){
  const existing=state.settings.familyMemberId;
  if(typeof existing==="string" && /^[A-Za-z0-9_-]{16,128}$/.test(existing)) return existing;
  const id=randomDeviceId();
  state.settings.familyMemberId=id;
  try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
  return id;
}
function familyMemberCountText(){
  const fs=sharing();
  if(fs && Number.isInteger(fs.memberCount) && Number.isInteger(fs.memberLimit)){
    return "現在"+fs.memberCount+"人／"+fs.memberLimit+"人までです。";
  }
  return "現在の人数を確認しています（上限は"+((fs&&fs.memberLimit)||5)+"人です）。";
}
function updateMemberInfo(body){
  const fs=sharing();
  if(!fs || !body) return;
  if(Number.isInteger(body.memberCount)) fs.memberCount=body.memberCount;
  if(Number.isInteger(body.memberLimit)) fs.memberLimit=body.memberLimit;
  const el=$("familyShareMemberCount");
  if(el) el.textContent=familyMemberCountText();
}
function sharedStateOf(src){
  const cleanItem=(i)=>({id:i.id,name:i.name,storeId:i.storeId,qty:i.qty,
    favorite:!!i.favorite,inBasket:!!i.inBasket,order:i.order,
    basketOrder:i.basketOrder,createdAt:i.createdAt||null,deadline:i.deadline||null});
  return {
    stores:src.stores.map(s=>({id:s.id,name:s.name,type:s.type,icon:s.icon})),
    items:src.items.map(cleanItem),
    favorites:src.favorites.map(f=>({id:f.id,name:f.name,storeId:f.storeId})),
    history:src.history.map(h=>({id:h.id,name:h.name,storeId:h.storeId,qty:h.qty,
      favorite:!!h.favorite,date:h.date,deadline:h.deadline||null})),
    orderSeq:src.orderSeq,basketSeq:src.basketSeq,
  };
}
const sharedJson = (shared) => JSON.stringify(shared);
function loadShareBase(){
  try{ const raw=localStorage.getItem(SHARE_BASE_KEY); return raw?JSON.parse(raw):null; }
  catch(e){ return null; }
}
function saveShareBase(shared){
  try{
    if(shared) localStorage.setItem(SHARE_BASE_KEY,JSON.stringify(shared));
    else localStorage.removeItem(SHARE_BASE_KEY);
  }catch(e){}
}
function setSyncStatus(status,errorText=""){
  syncStatus=status; syncErrorText=errorText;
  const el=$("familyShareStatus");
  if(el) el.textContent=familyShareStatusText();
  const btn=$("familyShareSyncBtn");
  if(btn) btn.disabled=syncBusy;
}
function familyShareStatusText(){
  if(syncBusy || syncStatus==="syncing") return "同期しています…";
  if(syncStatus==="error") return syncErrorText || "同期できませんでした。通信状態をご確認のうえ、もう一度お試しください。";
  if(sharing() && sharing().dirty) return "まだ送れていない変更があります。通信できる状態で自動的に送ります。";
  if(lastSyncedAt) return "同期できています（最終同期 "+lastSyncedAt.toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"})+"）。";
  return "共有中です。変更は自動的に同期されます。";
}
function noteLocalChange(){
  const fs=sharing();
  if(!fs || applyingRemote) return;
  const base=loadShareBase();
  const dirty=!base || sharedJson(sharedStateOf(state))!==sharedJson(base);
  if(dirty!==fs.dirty){
    fs.dirty=dirty;
    try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
    const el=$("familyShareStatus");
    if(el && !syncBusy) el.textContent=familyShareStatusText();
  }
  if(dirty){
    clearTimeout(syncPushTimer);
    syncPushTimer=setTimeout(()=>{ syncNow(); },800);
  }
}
async function shareApi(path,options={}){
  const fs=sharing();
  const headers={"Content-Type":"application/json",...(options.headers||{})};
  const code=options.code || (fs && !options.noAuth ? fs.code : null);
  if(code) headers["X-Family-Code"]=code;
  const memberId=options.memberId || (fs && !options.noAuth ? ensureFamilyMemberId() : null);
  if(memberId) headers["X-Member-Id"]=memberId;
  const res=await fetch(SHARE_API+path,{...options,headers});
  let body=null;
  try{ body=await res.json(); }catch(e){}
  return {status:res.status,body};
}
function applySharedState(shared){
  const photoByItem=new Map(state.items.map(i=>[i.id,i.photoId||null]));
  const photoByHistory=new Map(state.history.map(h=>[h.id,h.photoId||null]));
  applyingRemote=true;
  try{
    state.stores=shared.stores.map(s=>({...s}));
    state.items=shared.items.map(i=>({...i,photoId:photoByItem.get(i.id)||null}));
    state.favorites=shared.favorites.map(f=>({...f}));
    state.history=shared.history.map(h=>({...h,photoId:photoByHistory.get(h.id)||null}));
    state.orderSeq=Math.max(state.orderSeq||1,shared.orderSeq||1);
    state.basketSeq=Math.max(state.basketSeq||1,shared.basketSeq||1);
    if(!isOverview(state.settings.selectedStoreId)
       && !state.stores.some(s=>s.id===state.settings.selectedStoreId)){
      state.settings.selectedStoreId=state.stores[1]?.id||state.stores[0].id;
    }
    if(!state.stores.some(s=>s.id===manualStoreId)) manualStoreId="undecided";
    if(!state.stores.some(s=>s.id===recDestId)) recDestId="undecided";
    sortSelectedIds.clear();
    undoData=null; $("undoToast").hidden=true;
    render();
  }finally{ applyingRemote=false; }
}
/* Three-way merge by id. A deletion only wins when the other side did
   not touch the entry; if both sides edited different fields, both
   edits survive; if both edited the same field, this device's value
   is kept and then pushed, so nothing vanishes without a trace in
   the merged result the other device receives next. */
function mergeCollection(base,local,remote){
  const byId=(list)=>new Map(list.map(x=>[x.id,x]));
  const b=byId(base), l=byId(local), r=byId(remote);
  const ids=[...new Set([...b.keys(),...l.keys(),...r.keys()])];
  const out=new Map();
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  for(const id of ids){
    const bv=b.get(id), lv=l.get(id), rv=r.get(id);
    if(eq(lv,bv)){ if(rv) out.set(id,rv); continue; }
    if(eq(rv,bv)){ if(lv) out.set(id,lv); continue; }
    if(!lv && rv){ out.set(id,rv); continue; }   /* deleted here, edited there: keep */
    if(lv && !rv){ out.set(id,lv); continue; }   /* edited here, deleted there: keep */
    if(!lv || !rv) continue;
    const merged={...rv};
    const keys=new Set([...Object.keys(bv||{}),...Object.keys(lv),...Object.keys(rv)]);
    for(const key of keys){
      if(!eq(lv[key],bv?.[key])) merged[key]=lv[key];
    }
    out.set(id,merged);
  }
  return out;
}
function mergeShared(base,local,remote){
  base=base||{stores:[],items:[],favorites:[],history:[],orderSeq:1,basketSeq:1};
  const stores=mergeCollection(base.stores,local.stores,remote.stores);
  /* Store order: whichever side reordered wins; both -> this device. */
  const orderOf=(list)=>list.map(s=>s.id).filter(id=>stores.has(id));
  const baseOrder=orderOf(base.stores), localOrder=orderOf(local.stores), remoteOrder=orderOf(remote.stores);
  const localReordered=JSON.stringify(localOrder.filter(id=>baseOrder.includes(id)))
    !==JSON.stringify(baseOrder.filter(id=>localOrder.includes(id)));
  const primary=localReordered?localOrder:remoteOrder;
  const secondary=localReordered?remoteOrder:localOrder;
  const storeList=[...primary,...secondary.filter(id=>!primary.includes(id))]
    .map(id=>stores.get(id)).filter(Boolean);
  if(!storeList.some(s=>s.id==="undecided")){
    storeList.unshift({id:"undecided",name:"未定",type:"undecided",icon:"question"});
  }
  const storeIds=new Set(storeList.map(s=>s.id));
  const fixStore=(list)=>list.map(x=>storeIds.has(x.storeId)?x:{...x,storeId:"undecided"});
  const ordered=(map,localList,remoteList)=>{
    const seen=new Set(), out=[];
    for(const x of [...localList,...remoteList]){
      if(map.has(x.id) && !seen.has(x.id)){ seen.add(x.id); out.push(map.get(x.id)); }
    }
    return out;
  };
  return {
    stores:storeList,
    items:fixStore(ordered(mergeCollection(base.items,local.items,remote.items),local.items,remote.items)),
    favorites:fixStore(ordered(mergeCollection(base.favorites,local.favorites,remote.favorites),local.favorites,remote.favorites)),
    history:fixStore(ordered(mergeCollection(base.history,local.history,remote.history),local.history,remote.history)),
    orderSeq:Math.max(local.orderSeq||1,remote.orderSeq||1),
    basketSeq:Math.max(local.basketSeq||1,remote.basketSeq||1),
  };
}
async function pushShared(){
  const fs=sharing(); if(!fs) return true;
  for(let attempt=0;attempt<3;attempt++){
    const local=sharedStateOf(state);
    const {status,body}=await shareApi("/api/state",{
      method:"PUT",
      body:JSON.stringify({baseRevision:fs.revision,state:local}),
    });
    if(status===200 && body){
      updateMemberInfo(body);
      fs.memberRegistered=true;
      fs.revision=body.revision;
      saveShareBase(body.state);
      fs.dirty=sharedJson(sharedStateOf(state))!==sharedJson(body.state);
      lastSyncedAt=new Date();
      try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
      if(fs.dirty) continue;
      return true;
    }
    if(status===409 && body && body.state){
      updateMemberInfo(body);
      const merged=mergeShared(loadShareBase(),local,body.state);
      fs.revision=body.revision;
      saveShareBase(body.state);
      applySharedState(merged);
      fs.dirty=true;
      continue;
    }
    if(status===404) throw new Error("family_not_found");
    if(body && body.error==="member_limit_reached"){ updateMemberInfo(body); throw new Error(body.error); }
    if(status===403 && body && (body.error==="sharing_disabled" || body.error==="sharing_expired")) throw new Error(body.error);
    throw new Error("push_failed_"+status);
  }
  throw new Error("conflict_loop");
}
async function pullShared(){
  const fs=sharing(); if(!fs) return true;
  const {status,body}=await shareApi("/api/state",{method:"GET"});
  if(status===404) throw new Error("family_not_found");
  if(body && body.error==="member_limit_reached"){ updateMemberInfo(body); throw new Error(body.error); }
  if(status===403 && body && (body.error==="sharing_disabled" || body.error==="sharing_expired")) throw new Error(body.error);
  if(status!==200 || !body) throw new Error("pull_failed_"+status);
  updateMemberInfo(body);
  fs.memberRegistered=true;
  lastSyncedAt=new Date();
  if(body.revision===fs.revision && !fs.dirty) return true;
  if(body.revision>fs.revision){
    if(fs.dirty){
      const merged=mergeShared(loadShareBase(),sharedStateOf(state),body.state);
      fs.revision=body.revision;
      saveShareBase(body.state);
      applySharedState(merged);
      fs.dirty=true;
      return pushShared();
    }
    fs.revision=body.revision;
    saveShareBase(body.state);
    applySharedState(body.state);
    fs.dirty=false;
    try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
  }
  return true;
}
async function syncNow(){
  const fs=sharing();
  if(!fs || syncBusy) return;
  syncBusy=true; setSyncStatus("syncing");
  try{
    if(!fs.memberRegistered){
      /* v0.26 migration: an already-sharing device registers its
         own member slot on its first sync after updating. */
      const reg=await shareApi("/api/members",{method:"POST"});
      if(reg.status!==200 || !reg.body){
        if(reg.body && reg.body.error==="member_limit_reached"){
          updateMemberInfo(reg.body); throw new Error("member_limit_reached");
        }
        if(reg.status===404) throw new Error("family_not_found");
        if(reg.body && (reg.body.error==="sharing_disabled" || reg.body.error==="sharing_expired")){
          throw new Error(reg.body.error);
        }
        throw new Error("member_register_failed_"+reg.status);
      }
      updateMemberInfo(reg.body);
      fs.memberRegistered=true;
      try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
    }
    if(fs.dirty) await pushShared();
    else await pullShared();
    setSyncStatus("ok");
  }catch(e){
    const text=e && e.message==="family_not_found"
      ? "共有が見つかりませんでした。招待コードをご確認ください。"
      : e && e.message==="sharing_disabled"
        ? "この家族共有は現在停止しています。同期は止まっていますが、リストはこの端末に残っています。"
        : e && e.message==="sharing_expired"
          ? "この家族共有の期限が終わりました。同期は止まっていますが、リストはこの端末に残っています。"
          : e && e.message==="member_limit_reached"
            ? "この家族は人数の上限に達しているため、この端末では同期できません。リストはこの端末に残っています。"
            : "同期できませんでした。通信状態をご確認のうえ、もう一度お試しください。変更はこの端末に残っています。";
    setSyncStatus("error",text);
  }finally{
    syncBusy=false;
    const el=$("familyShareStatus");
    if(el) el.textContent=familyShareStatusText();
    const btn=$("familyShareSyncBtn");
    if(btn) btn.disabled=false;
  }
}
async function createFamilyShare(trialCodeRaw){
  /* A new family can only be started with a one-time trial
     invitation code issued from the admin screen. General sharing
     remains "coming soon". */
  if(sharing() || syncBusy) return;
  const trialCode=String(trialCodeRaw||"").trim().toUpperCase();
  if(trialCode.replace(/[^0-9A-Z]/g,"").length<24){
    showToast("試用招待コードをご確認ください",3000); return;
  }
  if(!confirm("試用コードを使って家族共有を始めます。この端末のリストが共有リストになります。今この端末にあるお店・項目・おすすめ・履歴がインターネット上の共有用保存場所へ送られます。写真とスキンは送られず、この端末に残ります。試用コードは1回だけ使えます。よろしいですか？")) return;
  syncBusy=true; setSyncStatus("syncing");
  try{
    const {status,body}=await shareApi("/api/families",{
      method:"POST",noAuth:true,
      body:JSON.stringify({state:sharedStateOf(state),trialCode,memberId:ensureFamilyMemberId()}),
    });
    if(status!==201 || !body || !body.code){
      const err=body && body.error;
      throw new Error(err || ("create_failed_"+status));
    }
    state.settings.familyShare={code:body.code,revision:body.revision,dirty:false,
      memberCount:Number.isInteger(body.memberCount)?body.memberCount:1,
      memberLimit:Number.isInteger(body.memberLimit)?body.memberLimit:5,
      memberRegistered:true};
    saveShareBase(body.state);
    lastSyncedAt=new Date();
    save();
    setSyncStatus("ok");
    showToast("家族共有を始めました",2500);
    openSettings();
  }catch(e){
    const messages={
      trial_code_required:"試用招待コードが必要です。",
      trial_code_invalid:"試用招待コードが見つかりませんでした。入力内容をご確認ください。",
      trial_code_used:"この試用招待コードはすでに使われています。",
      trial_code_disabled:"この試用招待コードは停止しています。",
      trial_code_expired:"この試用招待コードの有効期限が終わっています。",
    };
    const text=messages[e && e.message]
      || "共有を始められませんでした。通信状態をご確認のうえ、もう一度お試しください。";
    setSyncStatus("error",text);
    showToast(text,3500);
  }finally{
    syncBusy=false;
    const el=$("familyShareStatus"); if(el) el.textContent=familyShareStatusText();
  }
}
async function joinFamilyShare(codeRaw){
  if(sharing() || syncBusy) return;
  const code=String(codeRaw||"").trim().toUpperCase();
  if(code.replace(/[^0-9A-Z]/g,"").length<16){
    showToast("招待コードをご確認ください",3000); return;
  }
  if(!confirm("家族の招待コードで参加します。この端末のリストが共有リストに置き換わります。今この端末にあるお店・項目・おすすめ・履歴は、共有リストの内容に置き換わります。残したい項目がある場合は、先に設定のバックアップを書き出してください。写真とスキンは送られず、この端末に残ります。よろしいですか？")) return;
  syncBusy=true; setSyncStatus("syncing");
  const memberId=ensureFamilyMemberId();
  try{
    /* Do not mark this device as sharing until registration and the
       first fetch both succeed, so a full family cannot leave a
       half-joined state behind. */
    const reg=await shareApi("/api/members",{method:"POST",code,memberId});
    if(reg.status!==200 || !reg.body){
      throw new Error(reg.status===404?"family_not_found":(reg.body && reg.body.error)||("join_failed_"+reg.status));
    }
    const {status,body}=await shareApi("/api/state",{method:"GET",code,memberId});
    if(status!==200 || !body) throw new Error(status===404?"family_not_found":(body && body.error)||("join_failed_"+status));
    state.settings.familyShare={code,revision:body.revision,dirty:false,
      memberCount:Number.isInteger(body.memberCount)?body.memberCount:reg.body.memberCount,
      memberLimit:Number.isInteger(body.memberLimit)?body.memberLimit:reg.body.memberLimit,
      memberRegistered:true};
    const pending=state.settings.familyShareLeavePending;
    if(pending && pending.code===code && pending.memberId===ensureFamilyMemberId()){
      state.settings.familyShareLeavePending=null;
    }
    saveShareBase(body.state);
    applySharedState(body.state);
    lastSyncedAt=new Date();
    save();
    setSyncStatus("ok");
    showToast("家族共有に参加しました",2500);
    openSettings();
  }catch(e){
    const text=e && e.message==="family_not_found"
      ? "招待コードが見つかりませんでした。入力内容をご確認ください。"
      : e && e.message==="sharing_disabled"
        ? "この家族共有は現在停止しているため、参加できません。"
        : e && e.message==="sharing_expired"
          ? "この家族共有の期限が終わっているため、参加できません。"
          : e && e.message==="member_limit_reached"
            ? "この家族は人数の上限に達しているため、参加できませんでした。"
            : "参加できませんでした。通信状態をご確認のうえ、もう一度お試しください。";
    setSyncStatus("error",text);
    showToast(text,3500);
  }finally{
    syncBusy=false;
    const el=$("familyShareStatus"); if(el) el.textContent=familyShareStatusText();
  }
}

function submitFamilyShareCode(codeRaw){
  const code=String(codeRaw||"").trim().toUpperCase();
  if(!code){ showToast("コードをご確認ください",3000); return; }
  if(code.startsWith("TRIAL-") || code.replace(/[^0-9A-Z]/g,"").startsWith("TRIAL")){
    createFamilyShare(code);
  }else{
    joinFamilyShare(code);
  }
}
function ensureFamilyShareInterestId(){
  const existing=state.settings.familyShareInterestId;
  if(typeof existing==="string" && /^[A-Za-z0-9_-]{16,128}$/.test(existing)) return existing;
  const id=randomDeviceId();
  state.settings.familyShareInterestId=id;
  try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
  return id;
}
function paintFamilyShareInterest(){
  const btn=$("familyShareInterestBtn");
  const status=$("familyShareInterestStatus");
  const recorded=!!state.settings.familyShareInterestRecordedAt;
  if(btn){
    btn.disabled=recorded || familyShareInterestBusy;
    btn.textContent=recorded ? "記録しました"
      : familyShareInterestBusy ? "送信しています…" : "家族共有が欲しい";
  }
  if(status){
    status.textContent=recorded
      ? "ご希望を記録しました。ありがとうございます。"
      : familyShareInterestStatusText;
  }
}
async function submitFamilyShareInterest(){
  if(sharing() || familyShareInterestBusy
     || state.settings.familyShareInterestRecordedAt) return;
  familyShareInterestBusy=true;
  familyShareInterestStatusText="";
  paintFamilyShareInterest();
  try{
    const deviceId=ensureFamilyShareInterestId();
    const res=await fetch(SHARE_API+"/api/family-share-interest",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({deviceId,appVersion:APP_VERSION}),
    });
    let body=null;
    try{ body=await res.json(); }catch(e){}
    if(!res.ok || !body || body.ok!==true || body.recorded!==true){
      throw new Error("interest_failed_"+res.status);
    }
    state.settings.familyShareInterestRecordedAt=new Date().toISOString();
    familyShareInterestStatusText="";
    try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
    showToast("家族共有のご希望を記録しました",2500);
  }catch(e){
    familyShareInterestStatusText=
      "送信できませんでした。通信状態をご確認のうえ、もう一度お試しください。";
    showToast("送信できませんでした。もう一度お試しください",3500);
  }finally{
    familyShareInterestBusy=false;
    paintFamilyShareInterest();
  }
}
async function retryFamilyShareLeave(manual=false){
  const pending=state.settings.familyShareLeavePending;
  if(!pending) return true;
  const fs=sharing();
  if(fs && fs.code===pending.code && ensureFamilyMemberId()===pending.memberId){
    state.settings.familyShareLeavePending=null;
    try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
    return true;
  }
  try{
    const {status}=await shareApi("/api/member",{
      method:"DELETE",code:pending.code,memberId:pending.memberId,
    });
    if(status!==200 && status!==404) throw new Error("leave_failed_"+status);
    state.settings.familyShareLeavePending=null;
    try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
    const note=$("familyShareLeavePendingNote");
    if(note) note.remove();
    if(manual) showToast("共有をやめたことを送りました",2500);
    return true;
  }catch(e){
    if(manual) showToast("まだ送れませんでした。通信状態をご確認ください",3500);
    return false;
  }
}
async function leaveFamilyShare(){
  const fs=sharing();
  if(!fs) return;
  if(!confirm("この端末での家族共有をやめますか？今のリストはこの端末に残りますが、相手の変更は届かなくなり、こちらの変更も送られなくなります。この端末の人数の枠は外れます。招待コードを控えておくと、後から同じ家族へ参加し直せます。")) return;
  clearTimeout(syncPushTimer);
  const pending={code:fs.code,memberId:ensureFamilyMemberId()};
  state.settings.familyShare=null;
  state.settings.familyShareLeavePending=pending;
  saveShareBase(null);
  lastSyncedAt=null;
  setSyncStatus("idle");
  save();
  openSettings();
  const sent=await retryFamilyShareLeave(false);
  showToast(sent ? "家族共有をやめました"
    : "家族共有をやめました。人数の枠を外す通知は、通信できる状態で送り直します",3500);
  if(!sent) openSettings();
}
function familyShareSectionHtml(){
  const fs=sharing();
  if(!fs){
    const recorded=!!state.settings.familyShareInterestRecordedAt;
    return `<ul class="settings-notes">
        <li><strong>家族共有は現在準備中です。</strong>家族で同じリストを使える機能を予定しています。</li>
        <li>下のボタンは<strong>アンケート</strong>です。欲しい方は<strong>1回だけ</strong>押してください。</li>
        <li><strong>押してくれた人が多い場合は、機能追加を進めます。</strong></li>
        <li>同じ端末で何度も数えないため、名前とは関係ないランダムな番号・日時・アプリのバージョンを送ります。</li>
        <li><strong>誰が押したかは分かりません。</strong></li>
        <li><strong>名前・メールアドレス・買い物の内容・写真は送信されません。</strong></li>
      </ul>
      <button type="button" class="primary-btn" id="familyShareInterestBtn" ${recorded?"disabled":""}>${recorded?"記録しました":"家族共有が欲しい"}</button>
      <p class="note" id="familyShareInterestStatus" aria-live="polite">${recorded?"ご希望を記録しました。ありがとうございます。":esc(familyShareInterestStatusText)}</p>
      ${state.settings.familyShareLeavePending?`<p class="note" id="familyShareLeavePendingNote">共有をやめた通知をまだ送れていません。通信できる状態で自動的に送り直します。<br><button type="button" class="sub-btn" id="familyShareLeaveRetryBtn">今すぐ送り直す</button></p>`:""}
      <div class="family-share-subsection">
        <p class="family-share-subheading">コードをお持ちの方</p>
        <ul class="settings-notes">
          <li>試用コード：この端末のリストで共有を始めます。<strong>1回だけ</strong>使えます。</li>
          <li>家族コード：すでに始まっている共有に参加します。</li>
          <li><strong>参加すると、この端末のリストは共有リストに置き換わります。</strong></li>
          <li>残したい項目がある場合は、先にバックアップを書き出してください。</li>
          <li>写真とスキンは、この端末に残ります。</li>
        </ul>
        <label class="field">コード
          <span class="family-share-join">
            <input id="familyShareCodeInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TRIAL-… または家族コード" aria-label="試用コードまたは家族の招待コード">
            <button type="button" class="sub-btn" id="familyShareCodeBtn">コードを使う</button>
          </span>
        </label>
      </div>
      <p class="note" id="familyShareStatus" aria-live="polite"></p>`;
  }
  return `<ul class="settings-notes"><li>家族共有中です。変更は自動で同期されます。</li></ul>
    <p class="note family-share-member-count" id="familyShareMemberCount">${esc(familyMemberCountText())}</p>
    <label class="field">招待コード
      <span class="family-share-code-row">
        <input id="familyShareCode" type="text" readonly value="${esc(fs.code)}" aria-label="招待コード">
        <button type="button" class="sub-btn" id="familyShareCopyBtn">コピー</button>
      </span>
    </label>
    <ul class="settings-notes">
      <li><strong>招待コードを知っている人は、リストを見たり変更したりできます。</strong></li>
      <li>家族以外には伝えないでください。</li>
      <li>共有をやめた端末でも、このコードで参加し直せます。</li>
    </ul>
    <p class="note" id="familyShareStatus">${esc(familyShareStatusText())}</p>
    <div class="backup-actions">
      <button type="button" class="sub-btn" id="familyShareSyncBtn">今すぐ同期する</button>
      <button type="button" class="sub-btn danger" id="familyShareLeaveBtn">共有をやめる</button>
    </div>`;
}
function wireFamilyShareSection(){
  const interestBtn=$("familyShareInterestBtn");
  if(interestBtn) interestBtn.addEventListener("click",submitFamilyShareInterest);
  paintFamilyShareInterest();
  const codeBtn=$("familyShareCodeBtn");
  const codeInput=$("familyShareCodeInput");
  if(codeBtn && codeInput) codeBtn.addEventListener("click",()=>submitFamilyShareCode(codeInput.value));
  if(codeInput) codeInput.addEventListener("keydown",(e)=>{
    if(e.key==="Enter"){ e.preventDefault(); submitFamilyShareCode(codeInput.value); }
  });
  const leaveRetryBtn=$("familyShareLeaveRetryBtn");
  if(leaveRetryBtn) leaveRetryBtn.addEventListener("click",()=>retryFamilyShareLeave(true));
  const copyBtn=$("familyShareCopyBtn");
  if(copyBtn) copyBtn.addEventListener("click",async()=>{
    const input=$("familyShareCode");
    try{
      await navigator.clipboard.writeText(input.value);
      showToast("招待コードをコピーしました",2000);
    }catch(e){
      input.focus(); input.select();
      showToast("コードを選んだ状態にしました。コピーしてください",3000);
    }
  });
  const syncBtn=$("familyShareSyncBtn");
  if(syncBtn) syncBtn.addEventListener("click",syncNow);
  const leaveBtn=$("familyShareLeaveBtn");
  if(leaveBtn) leaveBtn.addEventListener("click",leaveFamilyShare);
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
  const skin=SKINS[state.settings.skin]||SKINS.chick;
  /* v0.15: only character skins reserve room above the tabs, so the
     peeking character clears the header text. Solid skins keep the
     exact v0.14 tab position. */
  document.body.classList.toggle("character-skin",!!skin.character);
  /* v0.17: pattern skins draw their pattern from body[data-skin]. */
  document.body.classList.toggle("pattern-skin",!!skin.pattern);
  document.body.dataset.skin=state.settings.skin;
  const rootStyle=document.documentElement.style;
  rootStyle.setProperty("--page",skin.page);
  rootStyle.setProperty("--skin-panel",skin.panel||skin.page);
  rootStyle.setProperty("--skin-accent",skin.accent||"#ef7d1a");
  rootStyle.setProperty("--skin-button",skin.button||"#57a85e");
  rootStyle.setProperty("--skin-button-dark",skin.buttonDark||"#3d8b47");
  /* v0.12: panel colour is linked to the selected store tab's own
     colour (folder look). The skin no longer overrides store colours;
     it only tints the page background and buttons subtly. */
  $("panel").style.setProperty("--panel",type.bg);
  $("panel").style.setProperty("--panel-ink",type.ink);
  const totalRemaining=state.items.filter(i=>!i.inBasket).length;
  $("remainingCount").textContent=totalRemaining;
  $("currentStoreLabel").textContent=isOverview(store.id) ? "全てのお店のもの"
    : store.id==="undecided" ? "未定のもの" : store.name+"で買うもの";
  document.querySelectorAll(".size-switch button").forEach(b=>{
    b.classList.toggle("active",b.dataset.size===state.settings.size);
  });
  renderTabs(); renderSkinDecor(); renderSortBar(); renderList(); renderBasketBar(); renderRecommendations(); renderManualSelector(); renderRegister();
  $("favToggle").textContent="★お気に入り "+(state.settings.showFav?"ON":"OFF");
  $("favToggle").classList.toggle("on",!!state.settings.showFav);
  $("pastToggle").textContent="◷過去購入 "+(state.settings.showPast?"ON":"OFF");
  $("pastToggle").classList.toggle("on",!!state.settings.showPast);
  save();
}
function selectStore(storeId,{scrollTab=true,animateDir=0}={}){
  if(!isOverview(storeId) && !state.stores.some(s=>s.id===storeId)) return;
  if(storeId!=="undecided") sortSelectedIds.clear();
  state.settings.selectedStoreId=storeId;
  /* Overview is not a destination: adding from there defaults to 未定. */
  manualStoreId=isOverview(storeId)?"undecided":storeId; recDestId=manualStoreId;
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
  /* v0.14: leave a peek of the neighbouring tab on whichever side
     still has tabs, so it is clear more tabs exist left/right
     instead of the selected tab sitting flush at the edge. */
  const peek=22;
  const idx=[...nav.children].indexOf(btn);
  const hasLeft=idx>0, hasRight=idx<nav.children.length-1;
  const left=btn.offsetLeft, right=left+btn.offsetWidth;
  const viewLeft=nav.scrollLeft+(hasLeft?peek:0);
  const viewRight=nav.scrollLeft+nav.clientWidth-(hasRight?peek:0);
  if(left<viewLeft) nav.scrollLeft=Math.max(0,left-(hasLeft?peek:0));
  else if(right>viewRight) nav.scrollLeft=right-nav.clientWidth+(hasRight?peek:0);
}
function renderTabs(){
  const nav=$("storeTabs"); nav.innerHTML="";
  /* v0.12: 一覧 overview tab first, then the real stores. Tab colour
     never changes on selection - each tab always carries its store
     colour, and the panel below matches the selected tab. */
  for(const store of [OVERVIEW_TAB, ...state.stores]){
    const type=typeOf(store);
    const selected=store.id===state.settings.selectedStoreId;
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="store-tab"+(selected?" selected":"")+(isOverview(store.id)?" overview-tab":"");
    btn.dataset.storeId=store.id;
    btn.style.setProperty("--tab-bg",type.bg);
    btn.style.setProperty("--tab-ink",type.ink);
    const iconId=storeIcon(store);
    const iconInk=selected?((ICON_COLORS[iconId]||{}).ink||type.ink):type.ink;
    /* v0.13: the tab number counts remaining + basket items, so it
       only reaches 0 after purchase (register pass), not when items
       are put in the basket. */
    const count=isOverview(store.id) ? state.items.length : itemsOf(store.id).length;
    const deadlineCounts=deadlineCountsFor(store.id);
    /* v0.14: icon and count side by side on the top row, name below,
       so the peeking character no longer overlaps the title. The
       count is not shown when it is 0 (space kept, layout stable). */
    const deadlineBadges=
      (deadlineCounts.overdue?`<span class="tab-urgent-badge overdue" aria-label="期限切れ${deadlineCounts.overdue}点">!${deadlineCounts.overdue>1?deadlineCounts.overdue:""}</span>`:"")+
      (deadlineCounts.soon?`<span class="tab-urgent-badge soon" aria-label="期限が近いもの${deadlineCounts.soon}点">!${deadlineCounts.soon>1?deadlineCounts.soon:""}</span>`:"");
    btn.innerHTML=`<span class="tab-meta-row"><span class="tab-icon" style="color:${iconInk}">${iconSvg(iconId,"tab-svg",selected)}</span><span class="tab-count${count?"":" is-zero"}"${count?"":' aria-hidden="true"'}>${count}</span></span><span class="tab-name-row"><span class="tab-name">${esc(store.name)}</span>${deadlineBadges}</span>`;
    btn.setAttribute("aria-label",store.name+(isOverview(store.id)?"（全てのお店）":"（長押しで並べ替え）")+(deadlineCounts.overdue?`、期限切れ${deadlineCounts.overdue}点`:"")+(deadlineCounts.soon?`、期限が近いもの${deadlineCounts.soon}点`:""));
    btn.addEventListener("click",()=>{
      if(Date.now()<suppressTabClickUntil) return;
      const order=tabOrderIds();
      const from=order.indexOf(state.settings.selectedStoreId);
      const to=order.indexOf(store.id);
      selectStore(store.id,{animateDir:Math.sign(to-from)});
    });
    /* Overview stays fixed at the front; real stores reorder by drag. */
    if(!isOverview(store.id)) wireTabDrag(btn);
    nav.appendChild(btn);
  }
  positionPeekChar();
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
  const deadlineKind=deadlineState(item);
  if(deadlineKind==="overdue" || deadlineKind==="soon") row.classList.add("urgent-deadline","deadline-"+deadlineKind);
  const deadlineHtml=item.deadline
    ? `<span class="item-deadline${deadlineKind?" "+deadlineKind:""}">${esc(deadlineLabel(item.deadline,deadlineKind))}</span>` : "";
  /* v0.27: star at the item's left, no よく使う text. A clean,
     precise five-pointed star with a clear outline: gold fill with
     a deep-orange outline when ON, pale fill with a grey-green
     outline when OFF. The press-moment light leak is unchanged. */
  row.innerHTML=`
    ${canSort?`<input type="checkbox" class="sort-check" ${sortChecked?"checked":""} aria-label="${esc(item.name)}を仕分け対象にする">`:""}
    <button type="button" class="star-btn ${fav?"on":""}" aria-label="よく買うもの" aria-pressed="${fav}">
      <svg class="star-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,1.7 14.44,8.64 21.8,8.82 15.95,13.28 18.05,20.33 12,16.15 5.95,20.33 8.05,13.28 2.2,8.82 9.56,8.64" fill="${fav?"#f6b73c":"#ffffff"}" stroke="${fav?"#b96a00":"#7d8f83"}" stroke-width="1.6" stroke-linejoin="round"/></svg>
    </button>
    <span class="item-name" role="button" aria-label="${esc(item.name)}を編集">${esc(item.name)}${deadlineHtml}</span>
    <span class="row-controls">
    <button type="button" class="row-icon-btn trash" aria-label="削除">🗑</button>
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
    /* v0.16: the star glows only for the moment it is pressed
       (light leaking out), then returns to normal - no persistent
       ON glow. render() rebuilt the row, so flash the new button. */
    const btn=document.querySelector(`.item-row[data-item-id="${item.id}"] .star-btn`);
    if(btn){
      btn.classList.add("star-flash");
      setTimeout(()=>btn.classList.remove("star-flash"),520);
    }
  });
  row.querySelector('[data-act="minus"]').addEventListener("click",()=>{
    if(item.qty>1){item.qty--;render();}
  });
  row.querySelector('[data-act="plus"]').addEventListener("click",()=>{item.qty++;render();});
  row.querySelector(".trash").addEventListener("click",()=>openDeleteConfirm(item));
  row.querySelector(".item-name").addEventListener("click",()=>{ if(Date.now()<suppressItemClickUntil) return; openEditItem(item); });
  const cameraBtn=row.querySelector(".camera");
  if(cameraBtn) cameraBtn.addEventListener("click",()=>openPhotoViewer(item));
  /* Long-press reorder is per-store; in the overview (grouped by
     store) rows keep tap operations but do not drag across groups. */
  if(!item.inBasket && !isOverview(state.settings.selectedStoreId)) wireItemDrag(row,item);
  return row;
}
/* Long-press an item to reorder it (shopping order). The row follows the
   finger, siblings slide aside, and the new order is saved in item.order.
   A quick tap still edits (name) / checks (cart); moving before the
   long-press fires cancels it so vertical scrolling keeps working. */
let suppressItemClickUntil=0;
function wireItemDrag(row,item){
  let pointerId=null,startX=0,startY=0,longTimer=null,dragging=false;
  let originIndex=0,targetIndex=0,rowHeight=0,centers=[],siblings=[];
  let scrollAdjust=0,lastClientY=0,autoScrollRaf=null;
  /* v0.17: large drags bugged out. Two causes: (1) the auto-scroll
     compensation had the wrong sign, so once the list scrolled the
     row jumped away from the finger and the target index went
     wrong; (2) auto-scroll only ran on pointermove, so holding the
     finger still at the edge never scrolled and a long list could
     not be traversed smoothly. Now a rAF loop auto-scrolls while
     the finger is near an edge (speed grows toward the edge) and
     repositions the row every frame. */
  const stopAutoScroll=()=>{ if(autoScrollRaf){cancelAnimationFrame(autoScrollRaf);autoScrollRaf=null;} };
  const applyDragPosition=()=>{
    const dy=(lastClientY-startY)+scrollAdjust;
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
  };
  const autoScrollStep=()=>{
    autoScrollRaf=null;
    if(!dragging) return;
    const list=$("itemList");
    const listRect=list.getBoundingClientRect();
    const edge=52;
    let delta=0;
    if(lastClientY<listRect.top+edge && list.scrollTop>0)
      delta=-Math.ceil((listRect.top+edge-lastClientY)/edge*14);
    else if(lastClientY>listRect.bottom-edge)
      delta=Math.ceil((lastClientY-(listRect.bottom-edge))/edge*14);
    if(delta){
      const before=list.scrollTop;
      list.scrollTop=Math.max(0,before+delta);
      /* Content moved by (scrollTop-before); the row must move the
         same extra amount to stay under the finger. */
      scrollAdjust+=list.scrollTop-before;
      if(list.scrollTop!==before) applyDragPosition();
    }
    autoScrollRaf=requestAnimationFrame(autoScrollStep);
  };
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
    pointerId=e.pointerId; startX=e.clientX; startY=e.clientY; lastClientY=e.clientY; dragging=false; scrollAdjust=0;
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
      stopAutoScroll();
      autoScrollRaf=requestAnimationFrame(autoScrollStep);
    },450);
  });
  row.addEventListener("pointermove",(e)=>{
    if(e.pointerId!==pointerId) return;
    if(!dragging){
      if(Math.abs(e.clientY-startY)>8 || Math.abs(e.clientX-startX)>8) cancelLong();
      return;
    }
    e.preventDefault();
    lastClientY=e.clientY;
    applyDragPosition();
  });
  const finish=(e)=>{
    if(e.pointerId!==pointerId) return;
    cancelLong(); pointerId=null;
    if(!dragging) return;
    dragging=false;
    stopAutoScroll();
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
  /* v0.17: if the browser cancels the pointer mid-drag, put
     everything back instead of applying a half-finished move. */
  const cancelDrag=(e)=>{
    if(e.pointerId!==pointerId) return;
    cancelLong(); pointerId=null;
    if(!dragging) return;
    dragging=false;
    stopAutoScroll();
    suppressItemClickUntil=Date.now()+600;
    row.classList.remove("item-dragging");
    for(const el of siblings) el.style.transform="";
    render();
  };
  row.addEventListener("pointerup",finish);
  row.addEventListener("pointercancel",cancelDrag);
}
function basketChipsEl(basket,{showStore=false,interactive=true}={}){
  const chips=document.createElement("div");
  chips.className="basket-chips";
  for(const item of basket){
    const chip=document.createElement(interactive?"button":"span");
    if(interactive) chip.type="button";
    chip.className="basket-chip"+(item.id===justBasketedId?" chip-pop-in":"");
    chip.dataset.itemId=item.id;
    if(interactive) chip.setAttribute("aria-label",item.name+"の詳細を見る");
    chip.innerHTML=`<span class="basket-chip-cart">${cartSvg("basket-chip-svg")}</span><span class="basket-chip-name">${esc(item.name)}</span>${showStore?`<span class="basket-chip-store">${esc(storeById(item.storeId).name)}</span>`:""}${item.qty>1?`<span class="basket-chip-qty">×${item.qty}</span>`:""}`;
    if(interactive) chip.addEventListener("click",()=>openBasketDetail(item));
    chips.appendChild(chip);
  }
  return chips;
}
function currentBasketItems(){
  const storeId=state.settings.selectedStoreId;
  return isOverview(storeId)
    ? state.stores.flatMap(store=>basketOf(store.id))
    : basketOf(storeId);
}
/* v0.36: an empty list explains both entrances that first-time users
   missed: the round + for items, and store registration. */
function emptyGuideHtml(){
  return `<div class="empty-note empty-guide">
    <p>まだ何も入っていないよ。<br>右下の丸い＋ボタンから、品目を追加できるよ。</p>
    <div class="empty-guide-actions">
      <button type="button" class="primary-btn empty-add-item-btn">＋ 品目を追加</button>
      <button type="button" class="sub-btn empty-add-store-btn">＋ お店を追加</button>
    </div>
    <p class="empty-guide-note">お店の追加・名前変更・削除は、右上の設定からもできるよ。</p>
  </div>`;
}
function wireEmptyGuide(){
  document.querySelector(".empty-add-item-btn")?.addEventListener("click",openAddDrawer);
  document.querySelector(".empty-add-store-btn")?.addEventListener("click",()=>openAddStore(false));
}
function renderList(){
  const list=$("itemList");
  list.className="item-list size-"+(state.settings.size||"medium");
  list.innerHTML="";
  const storeId=state.settings.selectedStoreId;
  if(isOverview(storeId)){
    /* v0.12 一覧: every item in one tab, grouped and labelled by
       store (tab order), so nothing is forgotten. All row operations
       (cart, star, qty, delete, edit, photo) work as usual. */
    let any=false;
    for(const store of state.stores){
      const remaining=remainingOf(store.id);
      const basket=basketOf(store.id);
      if(!remaining.length) continue;
      any=true;
      const type=typeOf(store);
      const head=document.createElement("div");
      head.className="overview-group-title";
      head.style.setProperty("--group-bg",type.bg);
      head.style.setProperty("--group-ink",type.ink);
      head.innerHTML=`<span class="overview-group-icon" style="color:${(ICON_COLORS[storeIcon(store)]||{}).ink||type.ink}">${iconSvg(storeIcon(store),"tab-svg",true)}</span><span>${esc(store.name)}</span><span class="overview-group-count">残り${remaining.length}点${basket.length?"・かご"+basket.length+"点":""}</span>`;
      list.appendChild(head);
      for(const item of remaining) list.appendChild(itemRow(item));
    }
    if(!any){
      list.innerHTML=state.items.some(i=>i.inBasket)
        ? `<div class="empty-note">残りはないよ。<br>かごの中は下のレジ通過ボタンの上にあるよ。</div>`
        : emptyGuideHtml();
    }
    wireEmptyGuide();
    return;
  }
  const remaining=remainingOf(storeId);
  const basket=basketOf(storeId);
  if(!remaining.length && !basket.length){
    list.innerHTML=emptyGuideHtml();
  }else if(!remaining.length){
    list.innerHTML=`<div class="empty-note">残りはないよ。<br>かごの中は下のレジ通過ボタンの上にあるよ。</div>`;
  }
  for(const item of remaining) list.appendChild(itemRow(item));
  wireEmptyGuide();
}
/* v0.28: basket contents sit in a bar directly above the register
   button, in the space left of the fixed round + button (outside
   the scrolling list and outside the swipe-moving tab content).
   Empty basket = bar hidden, no space. Chips wrap onto new rows
   so the whole basket stays visible; the + button never moves.
   On the overview tab every store's basket items are shown with
   their store name; the register pass already covers all stores. */
function renderBasketBar(){
  const bar=$("basketBar");
  const overview=isOverview(state.settings.selectedStoreId);
  const basket=currentBasketItems();
  document.body.classList.toggle("basket-visible",basket.length>0);
  if(!basket.length){ bar.hidden=true; bar.innerHTML=""; return; }
  bar.hidden=false;
  bar.innerHTML="";
  const label=document.createElement("button");
  label.type="button";
  label.className="basket-bar-label";
  label.setAttribute("aria-label","かごの中を大きく見る");
  label.innerHTML=`<span class="basket-bar-count"></span><span class="basket-bar-hint">全部見る ›</span>`;
  bar.appendChild(label);
  const chips=basketChipsEl(basket,{showStore:overview,interactive:false});
  bar.appendChild(chips);
  /* v0.34: the resting basket bar is only about two chip rows high.
     Measure the rendered chips so the label can state exactly how
     many are hidden below those two rows. Tapping anywhere on the
     bar opens the large basket window (wired once in events). */
  const updateHiddenCount=()=>{
    if(!label.isConnected) return;
    const visible=[...chips.children].filter(chip=>
      chip.offsetTop + chip.offsetHeight <= chips.clientHeight + 2
    ).length;
    const hiddenCount=Math.max(0,basket.length-visible);
    label.querySelector(".basket-bar-count").textContent=
      "かご "+basket.length+"点"+(hiddenCount?"・ほか"+hiddenCount+"点":"");
  };
  updateHiddenCount();
  requestAnimationFrame(updateHiddenCount);
}
function openBasketWindow(){
  const basket=currentBasketItems();
  if(!basket.length) return;
  const overview=isOverview(state.settings.selectedStoreId);
  openSheet("かごの中（"+basket.length+"点）",`
    <div class="basket-window-list">
      ${basket.map(item=>{
        const store=storeById(item.storeId);
        return `<button type="button" class="basket-window-row" data-basket-item-id="${esc(item.id)}" aria-label="${esc(item.name)}の詳細を見る">
          <span class="basket-window-cart">${cartSvg("basket-window-svg")}</span>
          <span class="basket-window-main">
            <span class="basket-window-name">${esc(item.name)}</span>
            <span class="basket-window-meta">${esc(store.name)}・${item.qty}点${item.photoId?"・写真あり":""}</span>
          </span>
          <span class="basket-window-chevron" aria-hidden="true">›</span>
        </button>`;
      }).join("")}
    </div>
    <p class="basket-window-note">${overview?"一覧タブなので、全てのお店のかごを表示しています。":"このお店のかごを表示しています。"}品物をタップすると、リストに戻したり編集したりできます。</p>`,null,"basket");
  document.querySelectorAll("[data-basket-item-id]").forEach(row=>{
    row.addEventListener("click",()=>{
      const item=state.items.find(i=>i.id===row.dataset.basketItemId);
      if(item) openBasketDetail(item);
    });
  });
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
  /* v0.12: the destination selector exists only below the manual
     input; recommendations share that same destination. */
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
      /* v0.17: a deadline set in the add sheet applies to items
         added from favorites/recommendations too (it was ignored),
         and is then cleared so the next item starts without one. */
      addItem(rec.name,destId,1,$("manualDeadline").value);
      $("manualDeadline").value=""; syncDeadlineClear();
      lastAddedDestId=destId;
      showToast(rec.name+"を"+storeById(destId).name+"に追加したよ");
      /* v0.12: switch to the destination tab immediately, while the
         add sheet stays open. */
      if(destId!==state.settings.selectedStoreId) selectStore(destId);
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
  const basket=isOverview(storeId) ? state.items.filter(i=>i.inBasket) : basketOf(storeId);
  const btn=$("registerBtn");
  btn.textContent=`かご${basket.length}点・レジ通過！`;
  btn.disabled=!basket.length;
  const today=isOverview(storeId)
    ? state.history.filter(h=>dayKey(h.date)===dayKey(new Date()))
    : todayHistory(storeId);
  const badge=$("todayBadge");
  badge.hidden=!today.length;
  badge.textContent=today.length;
}
function addItem(name,storeId,qty=1,deadline=null){
  const clean=String(name||"").trim();
  if(!clean) return null;
  const due=validDeadline(deadline);
  const existing=state.items.find(i=>i.name===clean && i.storeId===storeId && !i.inBasket);
  if(existing){ existing.qty+=qty; if(due) existing.deadline=due; render(); return existing; }
  const item={
    id:uid(),name:clean,storeId,qty:Math.max(1,qty),
    favorite:isFavorite(clean,storeId),inBasket:false,
    order:state.orderSeq++,basketOrder:0,photoId:null,createdAt:new Date().toISOString(),
    deadline:due,
  };
  state.items.push(item); render(); return item;
}
function toggleBasket(item,row,btn){
  if(!item.inBasket){
    if(row.classList.contains("moving-down")) return;
    btn.classList.add("on","sparkle");
    /* v0.12: restore the moving-down action - the row visibly slides
       down toward the basket before becoming a basket chip. */
    row.classList.add("moving-down");
    const reduced=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(()=>{
      item.inBasket=true; item.basketOrder=state.basketSeq++;
      justBasketedId=item.id;
      render();
      setTimeout(()=>{ if(justBasketedId===item.id) justBasketedId=null; },600);
    },reduced?30:450);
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
function historyDateLabel(dateStr){
  const d=new Date(dateStr);
  const group=historyGroup(dateStr);
  const md=(d.getMonth()+1)+"月"+d.getDate()+"日";
  return (group==="今日"||group==="昨日") ? group+"（"+md+"）" : md;
}
function openHistory({period="今日"}={}){
  let viewPeriod=HISTORY_PERIODS.includes(period)?period:"今日";
  /* v0.27: store filter beside the 履歴 heading. Opening from a
     store tab starts on that store; opening from the overview tab
     starts on すべて (all stores grouped by date, as before). */
  let viewStoreId=isOverview(state.settings.selectedStoreId)
    ? "all" : state.settings.selectedStoreId;
  openSheet("履歴",`
    <div class="history-period-row" role="group" aria-label="履歴の期間">
      ${HISTORY_PERIODS.map(name=>
        `<button type="button" class="history-period-btn" data-period="${name}">${name}</button>`).join("")}
    </div>
    <div id="historyList"></div>
    <p class="note">項目をタップすると、買い物リストに戻るよ。</p>`,
    null,"history");
  const storeSelect=document.createElement("select");
  storeSelect.id="historyStoreSelect";
  storeSelect.className="history-store-select";
  storeSelect.setAttribute("aria-label","履歴のお店を選ぶ");
  storeSelect.innerHTML=`<option value="all">すべて</option>`+
    state.stores.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
  storeSelect.value=viewStoreId;
  $("sheetClose").before(storeSelect);
  storeSelect.addEventListener("change",()=>{viewStoreId=storeSelect.value;draw();});
  const draw=()=>{
    document.querySelectorAll(".history-period-btn").forEach(btn=>{
      btn.classList.toggle("selected",btn.dataset.period===viewPeriod);
      btn.setAttribute("aria-pressed",String(btn.dataset.period===viewPeriod));
    });
    const wrap=$("historyList"); if(!wrap) return;
    /* Grouped by date, newest first. すべて keeps the v0.12
       all-stores view; a chosen store shows only that store.
       The period filter combines with the store filter. */
    let rows=[...state.history];
    if(viewStoreId!=="all") rows=rows.filter(h=>h.storeId===viewStoreId);
    if(viewPeriod!=="全部") rows=rows.filter(h=>historyGroup(h.date)===viewPeriod);
    rows.sort((a,b)=>new Date(b.date)-new Date(a.date));
    if(!rows.length){
      const storeName=viewStoreId==="all"?"":storeById(viewStoreId).name+"の";
      wrap.innerHTML=`<div class="empty-note">${viewPeriod==="全部"?storeName+"履歴はまだないよ。":storeName+viewPeriod+"の履歴はないよ。"}</div>`; return;
    }
    wrap.innerHTML="";
    let lastDay="";
    for(const h of rows){
      const day=dayKey(h.date);
      if(day!==lastDay){
        const title=document.createElement("div");
        title.className="history-group-title"; title.textContent=historyDateLabel(h.date);
        wrap.appendChild(title); lastDay=day;
      }
      const row=document.createElement("button");
      row.type="button"; row.className="history-row";
      row.innerHTML=`<span class="grow">${esc(h.name)}</span><span class="meta">${h.qty}点・${esc(storeById(h.storeId).name)}</span><span>↩</span>`;
      row.addEventListener("click",()=>{
        row.classList.add("leaving");
        setTimeout(()=>{
          state.history=state.history.filter(x=>x.id!==h.id);
          const item=addItem(h.name,h.storeId,h.qty,validDeadline(h.deadline));
          if(item && h.photoId && !item.photoId) item.photoId=h.photoId;
          if(h.favorite) setFavorite(h.name,h.storeId,true);
          render(); draw();
          showToast(h.name+"をリストに戻したよ");
        },300);
      });
      wrap.appendChild(row);
    }
  };
  document.querySelectorAll(".history-period-btn").forEach(btn=>{
    btn.addEventListener("click",()=>{viewPeriod=btn.dataset.period;draw();});
  });
  draw();
}
/* v0.12 success action: confetti + the character celebrating.
   Lightweight DOM pieces, removed after the burst; skipped entirely
   when the user prefers reduced motion. */
function celebrateRegister(){
  const reduced=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced) return;
  const layer=$("flyLayer");
  const skin=SKINS[state.settings.skin]||SKINS.chick;
  const colors=["#ef7d1a","#f2a71b","#57a85e","#62b9dc","#f2789f","#7c3aed"];
  for(let i=0;i<42;i++){
    const piece=document.createElement("span");
    piece.className="confetti-piece";
    piece.style.left=(8+Math.random()*84)+"vw";
    piece.style.background=colors[i%colors.length];
    piece.style.animationDelay=(Math.random()*0.25)+"s";
    piece.style.setProperty("--confetti-x",(Math.random()*120-60)+"px");
    piece.style.setProperty("--confetti-rot",(Math.random()*540-270)+"deg");
    if(i%3===0) piece.style.borderRadius="50%";
    layer.appendChild(piece);
  }
  if(skin.character){
    const char=document.createElement("div");
    char.className="celebrate-char";
    const color={monster:"#8fce7a",robot:"#8fb6d9",ghost:"#ffffff",chick:"#ffd94d",sheep:"#ffeecf",baby:"#ffe3d3",dog:"#f2cf9f",cat:"#ffd6e0"}[skin.character]||"#9fd08a";
    char.innerHTML=characterSvg(skin.character,color,0);
    layer.appendChild(char);
  }
  setTimeout(()=>{ layer.innerHTML=""; },1900);
}
function registerPass(){
  if(registering) return;
  const storeId=state.settings.selectedStoreId;
  const basket=isOverview(storeId) ? state.items.filter(i=>i.inBasket) : basketOf(storeId);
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
        deadline:item.deadline||null,
      });
    }
    const ids=new Set(basket.map(i=>i.id));
    state.items=state.items.filter(i=>!ids.has(i.id));
    layer.innerHTML="";
    registering=false;
    render();
    btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse");
    celebrateRegister();
    showToast("レジ通過！履歴に入れたよ");
  },680);
}

/* ---------- sheets ---------- */
let sheetOnClose=null;
function openSheet(title,html,onClose=null,kind=""){
  const staleSelect=$("historyStoreSelect");
  if(staleSelect) staleSelect.remove();
  if($("sheet").dataset.kind!==kind) $("sheet").scrollTop=0;
  $("sheetTitle").textContent=title;
  $("sheetBody").innerHTML=html;
  $("sheetBackdrop").hidden=false;
  /* v0.17: hide the round + button while a sheet is open - it sat
     in front of the settings sheet and covered part of the delete
     buttons (v0.14 made it frontmost for the add sheet). */
  document.body.classList.add("sheet-open");
  $("sheet").dataset.kind=kind;
  $("sheet").style.transform=""; $("sheet").style.opacity="";
  sheetOnClose=onClose;
}
function closeSheet(){
  const staleSelect=$("historyStoreSelect");
  if(staleSelect) staleSelect.remove();
  $("sheetBackdrop").hidden=true;
  document.body.classList.remove("sheet-open");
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
    <label class="field">店舗名<input id="newStoreName" type="text" placeholder="例：スーパー" autocomplete="off"></label>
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
    <div class="field">期限（任意）
      <span class="deadline-row">
        <input id="editDeadline" type="date" value="${esc(item.deadline||"")}">
        <button type="button" class="deadline-clear" id="editDeadlineClear" aria-label="期限を取り消す" title="期限を取り消す" ${item.deadline?"":"hidden"}>×</button>
      </span>
    </div>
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
  /* v0.17: clear a mistaken deadline in the edit sheet too. */
  const syncEditDeadlineClear=()=>{
    const btn=$("editDeadlineClear");
    if(btn) btn.hidden=!$("editDeadline").value;
  };
  $("editDeadline").addEventListener("change",syncEditDeadlineClear);
  $("editDeadline").addEventListener("input",syncEditDeadlineClear);
  $("editDeadlineClear").addEventListener("click",()=>{
    $("editDeadline").value=""; syncEditDeadlineClear();
    showToast("期限を取り消したよ");
  });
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
    item.deadline=validDeadline($("editDeadline").value);
    if(wasFav) setFavorite(name,item.storeId,true);
    editItemId=null;
    closeSheet(); render();
  });
}
function openSettings(){
  /* v0.19: skin picker grouped as シンプル / キャラ / 模様, and
     every sentence on the settings screen is polite Japanese. */
  const skinBtn=([key,sk])=>
    `<button type="button" class="skin-btn ${state.settings.skin===key?"selected":""}" data-skin="${key}" style="--skin-bg:${sk.page}">${sk.character?`<span class="skin-preview">${characterSvg(sk.character,{monster:"#8fce7a",robot:"#8fb6d9",ghost:"#ffffff",chick:"#ffd94d",sheep:"#ffeecf",baby:"#ffe3d3",dog:"#f2cf9f",cat:"#ffd6e0"}[sk.character]||"#9fd08a",key.length)}</span>`:""}${sk.label}</button>`;
  const skinGroup=(label,keys)=>
    `<div class="skin-group"><div class="skin-group-label">${label}</div><div class="skin-row">${keys.map(k=>skinBtn([k,SKINS[k]])).join("")}</div></div>`;
  openSheet("設定・編集",`
    <div class="field settings-section"><span class="settings-heading">スキン</span>
      ${skinGroup("シンプル",["green","momo","sky","yellow"])}
      ${skinGroup("キャラ",["chick","dog","cat","monster","robot","ghost","sheep","baby"])}
      ${skinGroup("模様",["polka","wagara","check","star","flower","sakura","lemon","nordic"])}
    </div>
    <div class="field settings-section"><span class="settings-heading">お店</span>
      <ul class="settings-notes"><li>お店の追加・名前変更・削除は、こちらでできます。</li><li>よく行くお店を登録すると、お店ごとに買うものを分けられます。</li></ul>
      <button type="button" class="primary-btn" id="settingsAddStoreBtn">＋ お店を追加する</button>
      ${state.stores.filter(s=>s.id!=="undecided").map(s=>{
        const t=typeOf(s);
        return `<div class="store-manage-row" style="--type-bg:${t.bg}">
          <span class="picker-icon" style="color:${(ICON_COLORS[storeIcon(s)]||{}).ink||t.ink}">${iconSvg(storeIcon(s),"tab-svg",true)}</span><span class="grow">${esc(s.name)}</span>
          <button type="button" class="sub-btn" data-rename="${s.id}">編集</button>
          <button type="button" class="sub-btn danger" data-delete-store="${s.id}">削除</button>
        </div>`;
      }).join("")}
    </div>
    <div class="field settings-section"><span class="settings-heading">おすすめリスト</span>
      <ul class="settings-notes"><li>お店ごとに、よく買う品目を登録できます。</li><li>登録した品目は「おすすめ」からすぐ追加できます。</li></ul>
      <button type="button" class="sub-btn" id="recManagerBtn">おすすめリストを作成・編集する</button>
    </div>
    <div class="field settings-section"><span class="settings-heading">家族共有</span>
      ${familyShareSectionHtml()}
    </div>
    <div class="field settings-section"><span class="settings-heading">バックアップ</span>
      <ul class="settings-notes"><li>お店・項目・履歴・設定・写真を、1つのファイルに保存できます。</li><li>機種変更や、データが消えたときの復元に使えます。</li></ul>
      <div class="backup-actions">
        <button type="button" class="sub-btn" id="exportBackupBtn">バックアップを書き出す</button>
        <button type="button" class="sub-btn" id="importBackupBtn">バックアップから戻す</button>
      </div>
      <ul class="settings-notes">
        <li>ファイル名は <span class="backup-filename">otsukai-memo-backup-YYYY-MM-DD.json</span>（日付入り）です。</li>
        <li>Android：ダウンロードされた場合は「ダウンロード」フォルダに入ります。</li>
        <li>iPhone：共有画面で「ファイルに保存」を選ぶと、「ファイル」アプリに入ります。</li>
        <li>戻すときは「バックアップから戻す」で、そのファイルを選んでください。</li>
      </ul>
      <input id="importBackupInput" type="file" accept="application/json,.json" hidden>
    </div>
    <div class="field settings-section"><span class="settings-heading">データの取り扱いについて</span>
      <ul class="settings-notes">
        <li><strong>名前・メールアドレス・住所などの個人情報は収集していません。</strong></li>
        <li>共有していない間、リストと写真は<strong>外部へ送信されません</strong>。</li>
        <li>「家族共有が欲しい」ボタンを押したときだけ、個人が分からない形で記録されます。</li>
        <li>コードを使うときは、確認と人数を数えるため、コードと端末ごとのランダムな番号を送ります。保存されるのは、元の内容が分からない形に変換したものだけです。</li>
        <li>共有中は、お店・項目・おすすめ・履歴がインターネット上の共有用保存場所へ送られ、招待コードを持つ人と共有されます。</li>
        <li><strong>写真とスキンは送信されません。</strong></li>
        <li>共有をやめると、この端末からの送信は止まります。</li>
      </ul>
    </div>
    <p class="note">おつかいメモ バージョン${APP_VERSION}<br>お店タブと項目は、長押しして動かすことで順番を変更できます。</p>`,null,"settings");
  $("recManagerBtn").addEventListener("click",()=>openRecommendationManager());
  wireFamilyShareSection();
  $("exportBackupBtn").addEventListener("click",exportBackup);
  $("importBackupBtn").addEventListener("click",()=>$("importBackupInput").click());
  $("importBackupInput").addEventListener("change",(e)=>{
    const file=e.target.files?.[0]; e.target.value="";
    if(file) importBackup(file);
  });
  const addStoreInSettings=$("settingsAddStoreBtn");
  if(addStoreInSettings) addStoreInSettings.addEventListener("click",()=>openAddStore(true));
  /* v0.17: scope to the buttons - body also carries data-skin now
     (pattern drawing), and an unscoped selector wired the whole
     page body as a skin button that reopened settings on any tap. */
  document.querySelectorAll(".skin-btn[data-skin]").forEach(btn=>{
    btn.addEventListener("click",()=>{state.settings.skin=btn.dataset.skin;render();openSettings();});
  });
  document.querySelectorAll("[data-rename]").forEach(btn=>{
    btn.addEventListener("click",()=>openRenameStore(storeById(btn.dataset.rename)));
  });
  document.querySelectorAll("[data-delete-store]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const store=storeById(btn.dataset.deleteStore);
      if(!confirm(store.name+"を削除しますか？項目は「未定」へ移動します。")) return;
      for(const item of state.items) if(item.storeId===store.id) item.storeId="undecided";
      state.favorites=state.favorites.filter(f=>f.storeId!==store.id);
      state.stores=state.stores.filter(s=>s.id!==store.id);
      if(state.settings.selectedStoreId===store.id) state.settings.selectedStoreId="undecided";
      if(manualStoreId===store.id) manualStoreId="undecided";
      if(recDestId===store.id) recDestId="undecided";
      closeSheet(); render(); showToast(store.name+"を削除しました");
    });
  });
}
/* ---------- recommendation list manager (v0.9) ---------- */
function openRecommendationManager(storeId=isOverview(state.settings.selectedStoreId)?"undecided":state.settings.selectedStoreId){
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
/* v0.16: Android showed 書き出せなかったよ. Cause: the old code
   awaited the photo DB before calling navigator.share(), so the
   tap's user activation had expired and share() rejected with
   NotAllowedError - with no fallback. Now: build the file
   synchronously from the in-memory photo cache (loaded at
   startup) so share keeps its activation, and if share still
   fails for any reason other than the user cancelling, fall back
   to a plain download instead of giving up. */
let exportBusy=false;
async function exportBackup(){
  if(exportBusy) return;
  exportBusy=true;
  try{
    let photos=Object.fromEntries(photoCache.entries());
    const missingPhoto=state.items.some(i=>i.photoId && !(i.photoId in photos));
    if(missingPhoto){
      /* Rare: cache not loaded yet. Loading may spend the tap's
         activation, so this path goes straight to download. */
      await loadPhotos();
      photos=Object.fromEntries(photoCache.entries());
    }
    const exportState=JSON.parse(JSON.stringify(state));
    /* Never put the invite code or the anonymous interest
       identifier in a backup file: both belong to this device. */
    if(exportState.settings){
      delete exportState.settings.familyShare;
      delete exportState.settings.familyMemberId;
      delete exportState.settings.familyShareLeavePending;
      delete exportState.settings.familyShareInterestId;
      delete exportState.settings.familyShareInterestRecordedAt;
    }
    const data={app:"otsukai-memo",version:27,exportedAt:new Date().toISOString(),state:exportState,photos};
    const blob=new Blob([JSON.stringify(data)],{type:"application/json"});
    const name="otsukai-memo-backup-"+new Date().toISOString().slice(0,10)+".json";
    let shared=false;
    if(!missingPhoto && typeof File!=="undefined" && navigator.canShare && navigator.share){
      try{
        const file=new File([blob],name,{type:"application/json"});
        if(navigator.canShare({files:[file]})){
          await navigator.share({files:[file],title:"おつかいメモ バックアップ"});
          shared=true;
        }
      }catch(e){
        if(e?.name==="AbortError") return; /* user cancelled the share sheet */
        /* fall through to download */
      }
    }
    if(shared){
      showToast("バックアップを書き出したよ");
      return;
    }
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url; a.download=name; a.rel="noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    showToast("バックアップをダウンロードしたよ");
  }catch(e){
    showToast("書き出せなかったよ。もう一度押してみてね",3500);
  }finally{
    exportBusy=false;
  }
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
    if(!SKINS[next.settings.skin]) next.settings.skin="chick"; /* v0.13: removed skin -> chick */
    if(typeof next.settings.recCollapsed!=="boolean") next.settings.recCollapsed=false;
    /* Keep this device's sharing setup across a restore; the
       restored list is then pushed as a local change. */
    next.settings.familyShare=state.settings.familyShare
      ? {...state.settings.familyShare,dirty:true} : null;
    next.settings.familyMemberId=state.settings.familyMemberId||null;
    next.settings.familyShareLeavePending=state.settings.familyShareLeavePending
      ? {...state.settings.familyShareLeavePending} : null;
    /* The interest record is one-per-device, so a restore keeps
       this device's identifier/record and ignores any in the file. */
    next.settings.familyShareInterestId=state.settings.familyShareInterestId||null;
    next.settings.familyShareInterestRecordedAt=
      state.settings.familyShareInterestRecordedAt||null;
    delete next.settings.familyShareInterestAt;
    if(!next.stores.some(x=>x.id===next.settings.selectedStoreId) && !isOverview(next.settings.selectedStoreId))
      next.settings.selectedStoreId=next.stores[1]?.id||next.stores[0].id;
    for(const item of next.items) item.deadline=validDeadline(item.deadline);
    state=next;
    manualStoreId=isOverview(state.settings.selectedStoreId)?"undecided":state.settings.selectedStoreId;
    recDestId=manualStoreId;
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
     opened from the 未定 or 一覧 tab, the default is 未定. */
  lastAddedDestId=null;
  setAddDestination(isOverview(state.settings.selectedStoreId)?"undecided":state.settings.selectedStoreId);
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
  lastKeyboardHeight=0;
  clearAddSheetPin();
  const drawer=$("addDrawer"), fab=$("addItemFab");
  drawer.classList.remove("open","swipe-dragging");
  drawer.style.transform=""; drawer.style.opacity="";
  drawer.setAttribute("aria-hidden","true");
  fab.classList.remove("open");
  fab.textContent="＋";
  fab.setAttribute("aria-expanded","false");
  fab.setAttribute("aria-label","新しい項目を追加");
  if(document.activeElement===$("manualInput")) $("manualInput").blur();
  /* v0.12: the tab already switched immediately on add; closing the
     sheet changes nothing. */
  lastAddedDestId=null;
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
$("basketBar").addEventListener("click",openBasketWindow);
$("sheetClose").addEventListener("click",closeSheet);
$("sheetBackdrop").addEventListener("click",(e)=>{if(e.target.id==="sheetBackdrop")closeSheet();});
$("favToggle").addEventListener("click",()=>{state.settings.showFav=!state.settings.showFav;render();});
$("pastToggle").addEventListener("click",()=>{state.settings.showPast=!state.settings.showPast;render();});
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
  const destId=manualStoreId;
  addItem(name,destId,manualQty,$("manualDeadline").value);
  lastAddedDestId=destId;
  input.value=""; manualQty=1; $("manualQtyNum").textContent="1";
  $("manualDeadline").value=""; syncDeadlineClear();
  showToast(name+"を"+storeById(destId).name+"に追加したよ");
  /* v0.12: switch to the destination tab immediately; the sheet
     stays open. v0.17: keep the cursor in the input after adding
     (reversing v0.13's keyboard-hide) so items can be typed one
     after another without tapping the field again. */
  if(destId!==state.settings.selectedStoreId) selectStore(destId);
  try{ input.focus({preventScroll:true}); }catch(e){ input.focus(); }
});
/* v0.17: deadline cancel button - shown only while a deadline is
   set, clears it so a mistaken date can be removed. */
function syncDeadlineClear(){
  const btn=$("manualDeadlineClear");
  if(btn) btn.hidden=!$("manualDeadline").value;
}
$("manualDeadline").addEventListener("change",syncDeadlineClear);
$("manualDeadline").addEventListener("input",syncDeadlineClear);
$("manualDeadlineClear").addEventListener("click",()=>{
  $("manualDeadline").value=""; syncDeadlineClear();
  showToast("期限を取り消したよ");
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

/* v0.12: keep the add sheet above the on-screen keyboard. The
   visual viewport shrinks when the keyboard opens; expose the covered
   height as --kb so CSS can raise the sheet and the FAB. */
/* v0.16: once the keyboard has lifted the add sheet, hiding the
   keyboard must not drop it back down - it stays where it was,
   just above where the keyboard was. The last keyboard height is
   pinned as an inline bottom until the sheet closes or the
   keyboard opens again. */
let lastKeyboardHeight=0;
function clearAddSheetPin(){
  $("addDrawer").style.bottom="";
  $("addDrawer").style.maxHeight="";
  $("addItemFab").style.bottom="";
}
function syncKeyboardInset(){
  if(window.__otsukaiAndroid){
    document.documentElement.style.setProperty("--kb","0px");
    document.body.classList.remove("keyboard-open");
    clearAddSheetPin();
    positionPeekChar();
    return;
  }
  const vv=window.visualViewport;
  let kb=0;
  if(vv) kb=Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  document.documentElement.style.setProperty("--kb", Math.round(kb)+"px");
  document.body.classList.toggle("keyboard-open", kb>80);
  if(kb>80){
    lastKeyboardHeight=Math.round(kb);
    clearAddSheetPin(); /* CSS keyboard-open rule positions it */
    if(addDrawerOpen){
      const drawer=$("addDrawer");
      if(drawer) drawer.scrollTop=0;
    }
  }else if(addDrawerOpen && lastKeyboardHeight>80){
    /* v0.17: the sheet sat too high and felt cramped, so the pinned
       position is lowered a little and the height cap leaves more
       breathing room at the top. It still does not jump when the
       keyboard hides (v0.16). */
    const pin=Math.min(lastKeyboardHeight, Math.max(80, window.innerHeight-240));
    const lowered=Math.max(66,pin-28);
    $("addDrawer").style.bottom=(lowered+4)+"px";
    /* Keep a height cap too, or the sheet grows upward off the top
       of the screen once the keyboard hides. */
    $("addDrawer").style.maxHeight="calc(100dvh - "+lowered+"px - 84px)";
    $("addItemFab").style.bottom=(lowered+12)+"px";
  }
  positionPeekChar();
}
if(window.visualViewport){
  window.visualViewport.addEventListener("resize",syncKeyboardInset);
  window.visualViewport.addEventListener("scroll",syncKeyboardInset);
}
window.addEventListener("resize",syncKeyboardInset);
$("storeTabs").addEventListener("scroll",()=>positionPeekChar(),{passive:true});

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
  /* v0.16: settings sheet too - handle bar on top, pull down to
     dismiss, but only once its own scroll is back at the top
     (wireSwipeDown hands over from inner scrolling). */
  isOpen:()=>["history","settings","basket"].includes($("sheet").dataset.kind) && !$("sheetBackdrop").hidden,
  close:closeSheet,
  scrollEl:$("sheet"),
});

/* Horizontal swipe: only the current tab's content panel follows
   the finger sideways while dragging, then settles to the adjacent
   tab (or springs back). The tab bar, other tabs, + button and
   register/history buttons stay fixed; the selected-tab indicator
   (peeking character) slides to the new tab on switch.
   v0.14: right-to-left swipes sometimes did nothing because a swipe
   starting on a button/control (cart, quantity, star, chips - most
   of the right side of a row, exactly where a right-to-left swipe
   begins) was ignored. Swipes may now start anywhere in the tab
   content, controls included; the click after a real horizontal
   drag is suppressed so taps still work and nothing fires by
   accident. Vertical scrolling stays native (touch-action:pan-y).
   No opacity fade anywhere, so switching never blinks out. */
(function wireTabSwipe(){
  const content=$("tabContent");
  if(!content) return;
  /* v0.33/v0.34: swiping sideways on the basket frame switches tabs too.
     Both the tab content and the basket follow the finger; the tab
     bar, + button and register/history buttons stay fixed. */
  const basket=$("basketBar");
  const surfaces=basket?[content,basket]:[content];
  let startX=0,startY=0,startT=0,tracking=false,dragging=false,dx=0;
  let suppressClickUntil=0;
  const setShift=(x,animate)=>{
    for(const el of surfaces){
      el.style.transition=animate?"transform .22s ease":"none";
      el.style.transform=x?`translateX(${x}px)`:"";
    }
  };
  const clearShift=()=>{
    for(const el of surfaces){
      el.style.transition=""; el.style.transform="";
    }
  };
  const adjacent=(dir)=>{
    const order=tabOrderIds();
    const idx=order.indexOf(state.settings.selectedStoreId);
    const next=idx+dir;
    return (next<0||next>=order.length)?null:order[next];
  };
  const begin=(x,y,target)=>{
    tracking=false; dragging=false; dx=0;
    if(addDrawerOpen) return;
    if(target.closest("input,select,textarea,a")) return;
    startX=x; startY=y; startT=Date.now(); tracking=true;
  };
  const move=(x,y,prevent)=>{
    if(!tracking) return;
    const moveX=x-startX, moveY=y-startY;
    if(!dragging){
      if(Math.abs(moveX)<10) return;
      if(Math.abs(moveX)<Math.abs(moveY)*1.4){ tracking=false; return; }
      dragging=true;
    }
    prevent();
    /* Resistance at the first/last tab. */
    const dir=moveX<0?1:-1;
    dx=adjacent(dir)?moveX:moveX*0.35;
    setShift(dx,false);
  };
  const finish=()=>{
    if(!tracking) return;
    tracking=false;
    if(!dragging) return;
    dragging=false;
    suppressClickUntil=Date.now()+450;
    const dir=dx<0?1:-1;
    const targetId=adjacent(dir);
    const fast=Math.abs(dx)>36 && Date.now()-startT<350;
    if(targetId && (Math.abs(dx)>64 || fast)){
      /* Slide out, switch, slide in from the other side - transform
         only, never opacity, so the content does not disappear. */
      setShift(dir*-72,true);
      setTimeout(()=>{
        selectStore(targetId);
        setShift(dir*72,false);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          setShift(0,true);
          setTimeout(clearShift,240);
        }));
      },190);
    }else{
      setShift(0,true);
      setTimeout(clearShift,240);
    }
    dx=0;
  };
  for(const el of surfaces){
  el.addEventListener("touchstart",(e)=>{
    if(e.touches.length!==1){ tracking=false; return; }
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
  /* Mouse / pen: same follow-finger drag for desktop checking. */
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
  /* A swipe that started on a control must not also tap it. */
  el.addEventListener("click",(e)=>{
    if(Date.now()<suppressClickUntil){
      e.preventDefault(); e.stopPropagation();
    }
  },true);
  }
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
    /* Index 0 is the fixed 一覧 tab; real stores reorder after it. */
    targetIndex=Math.max(1,centers.filter((c,i)=>i!==originIndex && c<center).length);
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
syncKeyboardInset();
/* Start on the last touched tab (persisted in settings) and show it. */
ensureTabVisible(state.settings.selectedStoreId);
positionPeekChar();
loadPhotos().then(()=>{ render(); ensureTabVisible(state.settings.selectedStoreId); });
/* v0.23: poll while visible; push promptly when back online. */
retryFamilyShareLeave(false);
if(sharing()) syncNow();
setInterval(()=>{ if(sharing() && document.visibilityState==="visible") syncNow(); },5000);
document.addEventListener("visibilitychange",()=>{
  if(sharing() && document.visibilityState==="visible") syncNow();
});
window.addEventListener("online",()=>{ retryFamilyShareLeave(false); if(sharing()) syncNow(); });
if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}
