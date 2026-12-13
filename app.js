'use strict';
const el = id => document.getElementById(id);
const dateFormat = new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Seoul'});
const iso = value => typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value+'T12:00:00+09:00'));
const dateText = value => dateFormat.format(new Date(value+'T12:00:00+09:00'));
const section = {domestic:'국내',world:'세계'};
const listing = el('news'), status = el('status'), date = el('date');
const cache = new Map();
let days=[], scope='domestic', revision=0;
function message(text,retry=false){status.textContent=text;status.hidden=!text;el('retry').hidden=!retry;}
function add(parent,tag,content,className){const elem=document.createElement(tag);elem.textContent=content;if(className)elem.className=className;parent.append(elem);return elem;}
function external(raw){try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
async function json(path){const response=await fetch(path,{cache:'no-cache'});if(!response.ok)throw new Error('Archive unavailable');return response.json();}
function fragment(){const p=new URLSearchParams(location.hash.slice(1));return [p.get('date'),p.get('scope')];}
function readLocation(){const [d,s]=fragment();if(days.length){date.value=days.includes(d)?d:days[0];scope=Object.hasOwn(section,s)?s:'domestic';}}
function updateLocation(){const p=new URLSearchParams({date:date.value,scope});history.replaceState(null,'','#'+p.toString());}
function appendDetails(storyText,story){
  const parts=Array.isArray(story.detail)?story.detail.filter(s=>typeof s==='string'&&s.trim()).slice(0,3):[];
  if(!parts.length)return;
  const panel=add(storyText,'details','','story-details');
  const toggle=add(panel,'summary','','story-toggle');
  add(toggle,'span','상세 요약 펼치기','show-detail');
  add(toggle,'span','상세 요약 접기','hide-detail');
  const body=add(panel,'div','','story-detail-body');
  for(const part of parts)add(body,'p',part);
  const references=Array.isArray(story.detailSources)?story.detailSources.filter(r=>r&&typeof r.name==='string'&&external(r.url)).slice(0,3):[];
  if(references.length){
    const sources=add(body,'ul','','detail-sources');
    sources.setAttribute('aria-label','추가 출처');
    for(const ref of references){
      const li=add(sources,'li','');
      const a=add(li,'a',ref.name+' ↗','source');
      a.href=external(ref.url);a.target='_blank';a.rel='noopener noreferrer';
    }
  }
}
async function render(){if(!days.length)return;const run=++revision,key=date.value;document.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));listing.replaceChildren();el('period').hidden=true;el('list-title').hidden=true;message('브리핑을 불러오는 중입니다.');
try{let issue=cache.get(key);if(!issue){issue=await json('./editions/'+key+'.json');if(issue.date!==key||!iso(issue.from)||!iso(issue.to)||issue.from>issue.to||!Array.isArray(issue.domestic)||!Array.isArray(issue.world))throw new Error('Invalid edition');cache.set(key,issue);}if(run!==revision)return;
const stories=issue[scope].filter(s=>s && typeof s.title==='string' && typeof s.summary==='string' && external(s.url)).slice(0,10);
el('list-title').textContent=section[scope]+(stories.length===10?' 10대 뉴스':' 주요 뉴스');
el('period').textContent='보도 범위: '+dateText(issue.from)+(issue.from===issue.to?'':' ~ '+dateText(issue.to))+' · 한국시간';
el('list-title').hidden=false;el('period').hidden=false;
if(!stories.length){message('이 목록에 검증된 뉴스가 아직 없습니다.');return;}
if(stories.length<10)message('이 판은 출처를 확인한 '+stories.length+'건을 싣습니다.');else message('');
const group=document.createDocumentFragment();
for(const story of stories){const row=add(group,'li','','news-item');const storyText=add(row,'article','');if(story.category)add(storyText,'span',story.category,'category');add(storyText,'h3',story.title);add(storyText,'p',story.summary);appendDetails(storyText,story);const a=add(storyText,'a',(story.source||'원문 보기')+' ↗','source');a.href=external(story.url);a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',story.title+' 기사 원문 (새 탭)');}
listing.replaceChildren(group);
}catch{if(run===revision)message('이 날짜의 브리핑을 불러오지 못했습니다.',true);}}
async function init(){try{message('브리핑을 불러오는 중입니다.');const result=await json('./archive.json');if(!Array.isArray(result.dates))throw new Error('Invalid dates');days=[...new Set(result.dates.filter(iso))].sort().reverse();if(!days.length){message('아직 발행된 브리핑이 없습니다. 첫 뉴스가 준비되면 이곳에 표시됩니다.');return;}date.replaceChildren();for(const d of days){let o=document.createElement('option');o.value=d;o.textContent=dateText(d);date.append(o);}el('controls').hidden=false;readLocation();await render();}catch{message('아카이브를 불러오지 못했습니다.',true);}}
date.addEventListener('change',()=>{updateLocation();render();});
document.querySelectorAll('[data-scope]').forEach(b=>b.addEventListener('click',()=>{scope=b.dataset.scope;updateLocation();render();}));
window.addEventListener('hashchange',()=>{if(days.length){readLocation();render();}});
el('retry').addEventListener('click',()=>days.length?render():init());
init();
