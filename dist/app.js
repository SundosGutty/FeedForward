const STORAGE_KEY = "feedforward-v1";
const VIDEO_FORMATS = new Set(["Reel", "TikTok", "Short"]);
const samplePosts = [
  {url:"",topic:"Booking workaround",hook:"The booking mistake that can make the same hotel cost more",format:"Carousel",reach:155053,nonFollower:89.7,saves:6300,shares:4700,follows:634,videoLength:null,avgWatch:null},
  {url:"",topic:"Choose the right Greek island",hook:"Which Greek island actually fits your travel style?",format:"Carousel",reach:154590,nonFollower:90.9,saves:4400,shares:2900,follows:438,videoLength:null,avgWatch:null},
  {url:"",topic:"Why travel makes us happier",hook:"Why are we happier while traveling?",format:"Carousel",reach:6124,nonFollower:27.5,saves:24,shares:19,follows:0,videoLength:null,avgWatch:null},
  {url:"",topic:"Primark shopping",hook:"The Primark finds worth suitcase space",format:"Reel",reach:78000,nonFollower:null,saves:null,shares:592,follows:82,videoLength:null,avgWatch:null}
];
const travelInspiration = [
  {id:"VwHhRIZqMcI",creator:"Fly With Haifa",title:"Travel Tips | نصائح للسفر",lesson:"Notice how broad advice becomes a clear, useful explainer instead of a generic travel montage."},
  {id:"8VT7aRfOa4I",creator:"Ibn Hattuta Travels",title:"شو بتعمل ١٠ دولار في مقدونيا؟",lesson:"A destination becomes a simple budget challenge—with a built-in question viewers want answered."},
  {id:"w7lcyQdtmeo",creator:"Mariam Bachat",title:"٦ نصائح مهمة وقت السفر",lesson:"A fast checklist proves practical value can work in a short, vertical format too."}
];
let state = normalizeState(loadState());
const postList=document.querySelector("#post-list"),postTemplate=document.querySelector("#post-template"),message=document.querySelector("#form-message"),resultsSection=document.querySelector("#results");

function blankPost(){return{url:"",topic:"",hook:"",format:"Reel",reach:null,nonFollower:null,saves:null,shares:null,follows:null,videoLength:null,avgWatch:null}}
function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))}catch{return null}}
function normalizeState(saved){const fallback={niche:"",audience:"",platform:"Instagram",posts:[blankPost(),blankPost(),blankPost()]};if(!saved||!Array.isArray(saved.posts))return fallback;const posts=saved.posts.map(post=>{const normalized={...blankPost(),...post,url:post.url||"",topic:post.topic||"",hook:post.hook||""},source=inferPostSource(normalized.url);if(source?.format)normalized.format=source.format;return normalized}),detected=posts.map(post=>inferPostSource(post.url)).find(Boolean);return{...fallback,...saved,platform:detected?.platform||saved.platform||fallback.platform,posts}}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function safeUrl(value){try{const url=new URL(String(value||"").trim());return ["http:","https:"].includes(url.protocol)?url.href:null}catch{return null}}
function inferPostSource(value){const href=safeUrl(value);if(!href)return null;const url=new URL(href),host=url.hostname.replace(/^www\./,"").toLowerCase(),path=url.pathname.toLowerCase();if(host.includes("instagram.com"))return{platform:"Instagram",format:path.includes("/reel/")?"Reel":null};if(host.includes("tiktok.com"))return{platform:"TikTok",format:"TikTok"};if(host.includes("youtube.com")||host==="youtu.be")return{platform:"YouTube Shorts",format:path.includes("/shorts/")?"Short":null};return null}
function postTitle(post,index=0){return String(post.topic||"").trim()||`Linked ${post.format||"post"} ${String(index+1).padStart(2,"0")}`}
function validPost(post){return Boolean((safeUrl(post.url)||String(post.topic||"").trim())&&numericValue(post.reach)>0)}
function numericValue(value){if(value===""||value===null||typeof value==="undefined")return null;const n=Number(value);return Number.isFinite(n)?n:null}
function rate(numerator,denominator){return numerator!==null&&denominator>0?numerator/denominator:null}
function derived(post){const saves=numericValue(post.saves),shares=numericValue(post.shares),follows=numericValue(post.follows),reach=numericValue(post.reach);const completeUtility=saves!==null&&shares!==null?saves+shares:null,knownActions=saves===null&&shares===null?null:(saves??0)+(shares??0);return{utility:rate(completeUtility,reach),knownActions:rate(knownActions,reach),utilityPartial:(saves===null)!==(shares===null),follow:rate(follows,reach),watch:rate(numericValue(post.avgWatch),numericValue(post.videoLength))}}
function formatPercent(value,digits=1){return value===null||!Number.isFinite(value)?"—":`${(value*100).toFixed(digits)}%`}
function formatNumber(value){return value===null||!Number.isFinite(Number(value))?"—":new Intl.NumberFormat("en-US",{maximumFractionDigits:1}).format(Number(value))}
function median(values){const valid=values.filter(v=>v!==null&&Number.isFinite(v)).sort((a,b)=>a-b);if(!valid.length)return null;const mid=Math.floor(valid.length/2);return valid.length%2?valid[mid]:(valid[mid-1]+valid[mid])/2}

function renderPosts(){
  postList.innerHTML="";
  state.posts.forEach((post,index)=>{
    const node=postTemplate.content.firstElementChild.cloneNode(true);node.dataset.index=String(index);
    node.querySelector(".post-number").textContent=`POST ${String(index+1).padStart(2,"0")}`;
    node.querySelector(".remove-post").hidden=state.posts.length<=3;
    node.querySelectorAll("[data-field]").forEach(input=>{const key=input.dataset.field;input.value=post[key]??"";input.addEventListener("input",()=>updatePost(index,key,input.value,false));input.addEventListener("change",()=>updatePost(index,key,input.value,true));if(key==="url")input.addEventListener("blur",()=>updatePost(index,key,input.value,true))});
    const source=safeUrl(post.url),openLink=node.querySelector(".post-open-link");if(source){openLink.href=source;openLink.hidden=false}
    node.querySelector(".optional-context").open=!source&&Boolean(String(post.topic||"").trim());
    const isVideo=VIDEO_FORMATS.has(post.format);node.dataset.format=isVideo?"video":"nonvideo";
    if(!isVideo)node.querySelectorAll(".video-field input").forEach(input=>input.value="");
    updateCardRates(node,post);
    node.querySelector(".remove-post").addEventListener("click",()=>{state.posts.splice(index,1);saveState();renderPosts()});
    postList.appendChild(node);
  });
  updateCount();
}
function updatePost(index,key,rawValue,commit=false){
  const nums=new Set(["reach","nonFollower","saves","shares","follows","videoLength","avgWatch"]);state.posts[index][key]=nums.has(key)?numericValue(rawValue):rawValue;
  if(key==="url"&&commit){const source=inferPostSource(rawValue);if(source){state.platform=source.platform;if(source.format)state.posts[index].format=source.format;syncContext()}saveState();renderPosts();return}
  if(key==="format"&&!VIDEO_FORMATS.has(rawValue)){state.posts[index].videoLength=null;state.posts[index].avgWatch=null;renderPosts()}else{const card=postList.querySelector(`[data-index="${index}"]`);if(card)updateCardRates(card,state.posts[index])}
  saveState();updateCount();
}
function updateCardRates(card,post){
  const rates=derived(post);card.querySelector('[data-rate="utility"]').textContent=rates.utilityPartial?`Known actions ≥${formatPercent(rates.knownActions)}`:`Utility ${formatPercent(rates.utility)}`;card.querySelector('[data-rate="follow"]').textContent=`Follow rate ${formatPercent(rates.follow,2)}`;card.querySelector('[data-rate="watch"]').textContent=`Watch ratio ${formatPercent(rates.watch)}`;
  const health=card.querySelector(".post-health");if(!(safeUrl(post.url)||String(post.topic||"").trim()))health.textContent="Waiting for link";else if(!post.reach)health.textContent="Add reach to compare";else if(rates.utility!==null&&rates.utility>=.05)health.textContent="Strong utility signal";else if(rates.follow!==null&&rates.follow>=.0025)health.textContent="Converts attention";else health.textContent="Ready to compare";
}
function updateCount(){const ready=state.posts.filter(validPost).length;document.querySelector("#post-count").textContent=`${ready} ${ready===1?"POST":"POSTS"} READY`}
function showMessage(text){message.textContent=text;message.hidden=false;message.scrollIntoView({behavior:"smooth",block:"center"})}
function clearMessage(){message.hidden=true;message.textContent=""}
function validate(){
  const invalidLink=state.posts.find(post=>String(post.url||"").trim()&&!safeUrl(post.url));if(invalidLink)return"One of the post links is incomplete. Paste the full Instagram, TikTok or YouTube URL.";
  const valid=state.posts.filter(validPost);if(valid.length<3)return"Add at least three post links with reach/views. If a post is not public, add its topic instead.";
  for(const [index,post] of valid.entries()){const title=postTitle(post,index);if(post.nonFollower!==null&&(post.nonFollower<0||post.nonFollower>100))return`Non-follower percentage for “${title}” must be between 0 and 100.`;if(post.avgWatch!==null&&post.videoLength===null)return`Add the video length for “${title}” or leave average watch time blank.`;if(post.avgWatch!==null&&post.videoLength!==null&&post.avgWatch>post.videoLength)return`Average watch time for “${title}” cannot be longer than the video.`}return null;
}
function loadSample(){state={niche:"Practical Arabic travel",audience:"MENA travelers who want honest choices, useful routes and smarter spending",platform:"Instagram",posts:structuredClone(samplePosts)};syncContext();renderPosts();saveState();clearMessage();document.querySelector("#analyzer").scrollIntoView({behavior:"smooth"})}
function syncContext(){document.querySelector("#niche").value=state.niche||"";document.querySelector("#audience").value=state.audience||"";document.querySelector("#platform").value=state.platform||"Instagram"}
function findHookPattern(post){const text=`${post.hook||""} ${post.topic||""}`.toLowerCase();if(/\b\d+\b|\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/.test(text))return"numbered list";if(/mistake|avoid|wrong|before|don't|dont|warning|cost more/.test(text))return"mistake prevention";if(/which|choose|versus| vs |right .* for|fits?/.test(text))return"decision guide";if(/why|how/.test(text))return"explanation";if(/i |my |me |wish|regret/.test(text))return"personal proof";return"direct promise"}

function analyzePosts(posts){
  const enriched=posts.map((post,index)=>({...post,displayTitle:postTitle(post,index),rates:derived(post),pattern:findHookPattern(post)}));
  const utilityPosts=enriched.filter(p=>p.rates.utility!==null),followPosts=enriched.filter(p=>p.rates.follow!==null),discoveryPosts=enriched.filter(p=>p.nonFollower!==null),watchPosts=enriched.filter(p=>p.rates.watch!==null);
  const topUtility=[...utilityPosts].sort((a,b)=>b.rates.utility-a.rates.utility)[0]||enriched[0];
  const topFollow=[...followPosts].sort((a,b)=>b.rates.follow-a.rates.follow)[0]||topUtility;
  const topReach=[...enriched].sort((a,b)=>b.reach-a.reach)[0];
  const weakest=[...utilityPosts].sort((a,b)=>a.rates.utility-b.rates.utility)[0]||[...enriched].sort((a,b)=>a.reach-b.reach)[0];
  const medians={utility:median(utilityPosts.map(p=>p.rates.utility)),follow:median(followPosts.map(p=>p.rates.follow)),discovery:median(discoveryPosts.map(p=>p.nonFollower/100)),watch:median(watchPosts.map(p=>p.rates.watch))};
  const highDiscoveryLowFollow=medians.discovery!==null&&medians.discovery>=.7&&medians.follow!==null&&medians.follow<.003,lowUtility=medians.utility!==null&&medians.utility<.02;
  const diagnosis=highDiscoveryLowFollow?{title:"Discovery isn’t the problem. Conversion is.",summary:`A median ${formatPercent(medians.discovery)} of views came from non-followers, but the median follow rate was ${formatPercent(medians.follow,2)}. The next ideas should make the recurring reason to follow impossible to miss.`}:lowUtility?{title:"People are seeing the content, but not keeping it.",summary:`The median save + share rate was ${formatPercent(medians.utility)}. Your next tests should create future usefulness: a decision, checklist, comparison or clear recommendation.`}:{title:`${topUtility.displayTitle} is your clearest repeatable signal.`,summary:`It produced a ${formatPercent(topUtility.rates.utility)} utility rate${topUtility.rates.follow!==null?` and ${formatPercent(topUtility.rates.follow,2)} follow rate`:""}. The first experiment scales the behavior behind that result—not merely the same topic.`};
  return{enriched,topUtility,topFollow,topReach,weakest,medians,diagnosis};
}
function isTravelSample(a){return a.enriched.some(p=>/booking workaround/i.test(p.topic||""))&&a.enriched.some(p=>/primark/i.test(p.topic||""))}
function cleanTopic(topic){return String(topic||"").replace(/^(why|how|the)\s+/i,"").replace(/[?.!]$/,"")}
function target(value,floor,uplift=1.12,cap=.12){if(value===null)return floor;return Math.min(cap,Math.max(floor,value*uplift))}

function createExperiments(a){
  if(isTravelSample(a))return[
    {label:"Scale a winner",title:"Scale decision-led utility",insight:"Two practical carousels reached roughly 155K views and produced thousands of saves, shares and follows. The repeatable behavior is helping people make a choice—not simply posting another destination.",hook:"Before you book [destination], use this 30-second decision check.",storyboard:["Name the expensive or confusing decision","Show two recognizable options","Compare them by traveler type, budget or trade-off","Give a clear verdict","End with a save-and-follow promise"],cta:"Save this before booking—and follow for practical Arabic travel decisions, not generic inspiration.",metric:"Utility rate + non-follower share",baseline:"7.1% utility on the Booking carousel",success:"Utility above 5% and non-follower share above 70%"},
    {label:"Extend a signal",title:"Turn shopping reach into a series",insight:"The Primark Reel reached 78K views, earned 592 shares and drove 82 follows. Expand the shopping signal into a recognizable series rather than repeating the same store.",hook:"If every Spain trip starts at Zara, here are four Spanish brands worth leaving suitcase space for.",storyboard:["Open with a Zara or Madrid shopping visual","Reveal one brand per relatable shopping need","Show personal purchase proof","Add one honest verdict per item","Close by naming the next episode"],cta:"Send this to your shopping partner—and follow for the next Spain find.",metric:"Share rate + follow rate",baseline:"0.76% shares and 0.11% follows on the Primark Reel",success:"Beat both Primark baselines after 5K reach or seven days"},
    {label:"Fix a leak",title:"Reframe emotion as a decision",insight:"The travel-happiness carousel stayed mostly inside the existing audience, earned only 43 saves + shares and drove zero follows. Keep the emotional truth, but attach it to a practical decision.",hook:"Five signs you need a reset trip—and how to plan one without overspending.",storyboard:["Open with the emotional recognition","Turn each feeling into a concrete sign","Add one affordable planning action","Show a simple budget or timing choice","End with a checklist worth saving"],cta:"Save this for the week you realize you need a reset—and follow for the practical plan.",metric:"Non-follower share + utility rate",baseline:"27.5% non-followers and 0.7% utility",success:"Non-follower share above 70% and utility above 3%"}
  ];
  const niche=state.niche.trim()||"your niche",audience=state.audience.trim()||"your audience",best=cleanTopic(a.topUtility.displayTitle),weak=cleanTopic(a.weakest.displayTitle),utilityTarget=target(a.medians.utility,.03),followTarget=target(a.medians.follow,.0015,1.15,.03),discoveryTarget=target(a.medians.discovery,.6,1.08,.85);
  return[
    {label:"Scale a winner",title:`Turn “${best}” into a repeatable series`,insight:`${a.topUtility.displayTitle} delivered the strongest known utility rate at ${formatPercent(a.topUtility.rates.utility)}. Preserve the job the post did for people, then move it to a fresh example.`,hook:`Before you choose ${best}, use this quick decision check.`,storyboard:["State the decision or cost immediately","Show one concrete proof point","Organize the answer into three beats","Give a clear recommendation",`Promise the next useful ${niche} decision`],cta:`Save this for later and follow for more ${niche} decisions made simpler.`,metric:"Save + share rate",baseline:`${formatPercent(a.medians.utility)} median utility rate`,success:`Utility rate above ${formatPercent(utilityTarget)} after 5K reach or seven days`},
    {label:"Fix a leak",title:"Make the reason to follow visible",insight:`${a.topReach.displayTitle} brought the largest reach${a.topReach.rates.follow!==null?` but converted ${formatPercent(a.topReach.rates.follow,2)} into follows`:""}. Keep the discovery angle and add a specific recurring promise for ${audience}.`,hook:a.topReach.hook||`The ${niche} advice I wish someone had given me sooner.`,storyboard:["Keep the strongest visual or claim in second one","Deliver one useful answer without a long introduction","Show personal proof","Name who the advice is for","Close with the exact series people will get by following"],cta:`Follow for the next ${niche} experiment—tested with real performance data.`,metric:"Follow rate",baseline:`${formatPercent(a.medians.follow,2)} median follow rate`,success:`Follow rate above ${formatPercent(followTarget,2)} after 5K reach or seven days`},
    {label:"Test a contrast",title:`Reframe “${weak}” as a useful decision`,insight:`${a.weakest.displayTitle} produced the weakest combined signal in this set. Test whether a concrete choice or mistake-prevention frame travels further than the original ${a.weakest.pattern} frame.`,hook:`The ${weak} mistake most people notice too late.`,storyboard:["Name the mistake before showing context","Explain why it matters","Give two options or a short checklist","Add one honest trade-off","End with the decision in one sentence"],cta:"Save the checklist and send it to the person making this decision with you.",metric:"Non-follower share",baseline:a.weakest.nonFollower!==null?`${a.weakest.nonFollower.toFixed(1)}% on the original post`:`${formatPercent(a.medians.discovery)} median non-follower share`,success:`Non-follower share above ${formatPercent(discoveryTarget)} after 5K reach or seven days`}
  ];
}

function escapeHtml(value){return String(value??"").replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[c])}
function renderInspiration(a){
  const grid=document.querySelector("#inspiration-grid"),summary=document.querySelector("#inspiration-summary"),niche=state.niche.trim()||"your niche",isTravel=isTravelSample(a)||/travel|trip|tourism|hotel|destination|سفر|رحلات|سياحة/i.test(niche);
  if(isTravel){
    summary.textContent="Three real Arabic and MENA travel references selected for utility, smart spending and short-form pacing.";
    grid.innerHTML=travelInspiration.map(item=>`<article class="inspiration-card"><div class="inspiration-video"><iframe src="https://www.youtube-nocookie.com/embed/${item.id}" title="${escapeHtml(item.title)} by ${escapeHtml(item.creator)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="inspiration-card-body"><span class="mono">${escapeHtml(item.creator)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.lesson)}</p><a href="https://www.youtube.com/watch?v=${item.id}" target="_blank" rel="noreferrer">Watch on YouTube ↗</a></div></article>`).join("");
    return;
  }
  summary.textContent=`Three creator-search trails shaped around ${niche}. Use them to study hooks, pacing and formats—not to copy ideas.`;
  const searches=[
    {icon:"01",label:"UTILITY",title:`Useful ${niche} explainers`,query:`${niche} creator tips explained`,lesson:"Look for the clearest promise and how quickly the creator proves it."},
    {icon:"02",label:"HOOKS",title:`High-retention ${niche} Shorts`,query:`${niche} shorts creator`,lesson:"Compare the first three seconds, visual reset points and ending loops."},
    {icon:"03",label:"CONTRAST",title:`${niche} mistakes and comparisons`,query:`${niche} mistakes comparison creator`,lesson:"Study how a choice, tension or common mistake gives the video a reason to exist."}
  ];
  grid.innerHTML=searches.map(item=>`<article class="inspiration-card inspiration-search"><div class="search-glyph">${item.icon}</div><div class="inspiration-card-body"><span class="mono">${item.label}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.lesson)}</p><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(item.query)}" target="_blank" rel="noreferrer">Find creator videos ↗</a></div></article>`).join("");
}
function renderResults(a,experiments){
  document.querySelector("#diagnosis-title").textContent=a.diagnosis.title;document.querySelector("#diagnosis-summary").textContent=a.diagnosis.summary;
  const evidence=[
    {label:"Strongest signal",number:a.topUtility.rates.utility!==null?formatPercent(a.topUtility.rates.utility):formatNumber(a.topUtility.reach),title:a.topUtility.displayTitle,url:safeUrl(a.topUtility.url),body:`The best known utility signal in this set. Its ${a.topUtility.pattern} framing gives the first experiment a credible starting point.`,why:`${formatNumber(a.topUtility.reach)} reach; ${formatPercent(a.topUtility.rates.utility)} utility; ${formatPercent(a.topUtility.rates.follow,2)} follow rate.`},
    {label:"Biggest reach",number:formatNumber(a.topReach.reach),title:a.topReach.displayTitle,url:safeUrl(a.topReach.url),body:"Reach shows what travels. Conversion metrics show whether the attention created a reason to return.",why:`${a.topReach.nonFollower!==null?`${a.topReach.nonFollower.toFixed(1)}% non-followers; `:""}${formatPercent(a.topReach.rates.follow,2)} follow rate.`},
    {label:"Clearest contrast",number:a.weakest.rates.utility!==null?formatPercent(a.weakest.rates.utility):formatNumber(a.weakest.reach),title:a.weakest.displayTitle,url:safeUrl(a.weakest.url),body:"A weaker result is useful evidence. It gives the third experiment a framing to challenge—not a post to hide.",why:`${formatNumber(a.weakest.reach)} reach; ${formatPercent(a.weakest.rates.utility)} utility; ${a.weakest.nonFollower!==null?`${a.weakest.nonFollower.toFixed(1)}% non-followers`:"non-follower share unknown"}.`}
  ];
  document.querySelector("#evidence-grid").innerHTML=evidence.map(item=>`<article class="evidence-card"><span class="mono">${item.label}</span><div class="evidence-number">${item.number}</div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.body)}</p>${item.url?`<a class="evidence-source" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">Open source post ↗</a>`:""}<details><summary>Show me why</summary><p>${escapeHtml(item.why)}</p></details></article>`).join("");
  document.querySelector("#experiment-list").innerHTML=experiments.map((e,i)=>`<article class="experiment-card"><div class="experiment-rank"><span>${escapeHtml(e.label)}</span><strong>0${i+1}</strong></div><div class="experiment-body"><div class="experiment-title-row"><div><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.insight)}</p></div><button class="copy-button" data-copy="${i}">Copy experiment</button></div><div class="experiment-grid"><div class="experiment-block full"><span>Hook to test</span><p>${escapeHtml(e.hook)}</p></div><div class="experiment-block"><span>Storyboard</span><ol>${e.storyboard.map(s=>`<li>${escapeHtml(s)}</li>`).join("")}</ol></div><div class="experiment-block"><span>CTA</span><p>${escapeHtml(e.cta)}</p></div><div class="validation-strip"><div><span>Primary metric</span><strong>${escapeHtml(e.metric)}</strong></div><div><span>Baseline</span><strong>${escapeHtml(e.baseline)}</strong></div><div><span>It worked if…</span><strong>${escapeHtml(e.success)}</strong></div></div></div></div></article>`).join("");
  document.querySelectorAll("[data-copy]").forEach(button=>button.addEventListener("click",async()=>{const e=experiments[Number(button.dataset.copy)],text=`${e.title}\n\nInsight: ${e.insight}\nHook: ${e.hook}\nStoryboard:\n${e.storyboard.map((s,i)=>`${i+1}. ${s}`).join("\n")}\nCTA: ${e.cta}\nMetric: ${e.metric}\nBaseline: ${e.baseline}\nIt worked if: ${e.success}`;try{await navigator.clipboard.writeText(text);button.textContent="Copied ✓";setTimeout(()=>button.textContent="Copy experiment",1800)}catch{button.textContent="Select + copy"}}));
  renderInspiration(a);
}
function runAnalysis(){clearMessage();state.niche=document.querySelector("#niche").value.trim();state.audience=document.querySelector("#audience").value.trim();state.platform=document.querySelector("#platform").value;const error=validate();if(error){showMessage(error);return}saveState();const posts=state.posts.filter(validPost),analysis=analyzePosts(posts),experiments=createExperiments(analysis);renderResults(analysis,experiments);resultsSection.hidden=false;document.querySelectorAll("[data-progress]").forEach(item=>item.classList.add("active"));setTimeout(()=>resultsSection.scrollIntoView({behavior:"smooth",block:"start"}),100)}

document.querySelector("#add-post").addEventListener("click",()=>{if(state.posts.length>=10){showMessage("FeedForward compares up to ten posts in this MVP.");return}state.posts.push(blankPost());saveState();renderPosts()});
document.querySelector("#analyze-button").addEventListener("click",runAnalysis);
document.querySelector("#edit-data").addEventListener("click",()=>document.querySelector("#analyzer").scrollIntoView({behavior:"smooth"}));
document.querySelectorAll('[data-action="sample"]').forEach(button=>button.addEventListener("click",loadSample));
document.querySelector('[data-action="start"]').addEventListener("click",()=>document.querySelector("#analyzer").scrollIntoView({behavior:"smooth"}));
for(const id of["niche","audience","platform"]){document.querySelector(`#${id}`).addEventListener("input",e=>{state[id]=e.target.value;saveState()});document.querySelector(`#${id}`).addEventListener("change",e=>{state[id]=e.target.value;saveState()})}
const signalCards=[...document.querySelectorAll("[data-signal-card]")];
let signalShuffleLocked=false;
function promoteSignalCard(card){if(signalShuffleLocked)return;const front=signalCards.find(item=>item.classList.contains("pos-front")),back=signalCards.find(item=>item.classList.contains("pos-back")),partner=card===front?back:front;if(!partner)return;signalShuffleLocked=true;const themes=["signal-lime","signal-violet","signal-white"],cardTheme=themes.find(theme=>card.classList.contains(theme)),partnerTheme=themes.find(theme=>partner.classList.contains(theme)),cardContent=card.innerHTML;card.innerHTML=partner.innerHTML;partner.innerHTML=cardContent;if(cardTheme&&partnerTheme){card.classList.replace(cardTheme,partnerTheme);partner.classList.replace(partnerTheme,cardTheme)}card.animate([{opacity:.72},{opacity:1}],{duration:330,easing:"ease-out"});partner.animate([{opacity:.72},{opacity:1}],{duration:330,easing:"ease-out"});setTimeout(()=>{signalShuffleLocked=false},360)}
signalCards.forEach(card=>{card.addEventListener("pointerenter",()=>promoteSignalCard(card));card.addEventListener("focus",()=>promoteSignalCard(card));card.addEventListener("click",()=>promoteSignalCard(card))});
syncContext();renderPosts();
