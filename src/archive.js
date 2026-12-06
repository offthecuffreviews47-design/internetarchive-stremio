const IA = "https://archive.org";
const PAGE_SIZE = 24;
const SEARCH_FIELDS = ["identifier","title","creator","date","year","description","subject","mediatype","collection","licenseurl","downloads"];
const CATEGORIES = {
 "ia-featured": {name:"Popular on Internet Archive",query:"mediatype:movies",sort:"downloads desc"},
 "ia-movies": {name:"Movies",query:"mediatype:movies AND (subject:film OR subject:cinema OR subject:movie)",sort:"downloads desc"},
 "ia-tv": {name:"Television",query:'mediatype:movies AND (subject:television OR subject:"TV programs" OR subject:television programs)',sort:"downloads desc"},
 "ia-animation": {name:"Animation & Cartoons",query:"mediatype:movies AND (subject:animation OR subject:cartoons)",sort:"downloads desc"},
 "ia-documentaries": {name:"Documentaries",query:"mediatype:movies AND (subject:documentary OR subject:documentaries)",sort:"downloads desc"},
 "ia-horror": {name:"Horror",query:'mediatype:movies AND (subject:horror OR subject:"horror films")',sort:"downloads desc"},
 "ia-scifi": {name:"Science Fiction",query:'mediatype:movies AND (subject:"science fiction" OR subject:scifi)',sort:"downloads desc"},
 "ia-classics": {name:"Classic Film",query:'mediatype:movies AND (subject:"silent films" OR subject:"classic films" OR subject:"film noir")',sort:"downloads desc"}
};
function cleanText(v){if(Array.isArray(v))return v.map(cleanText).filter(Boolean).join(", ");if(v==null)return "";return String(v).replace(/\s+/g," ").trim();}
function makePoster(id){return id?`${IA}/services/img/${encodeURIComponent(id)}`:undefined;}
function toMeta(doc){
 const id=cleanText(doc.identifier);if(!id)return null;
 const subjects=Array.isArray(doc.subject)?doc.subject:(doc.subject?[doc.subject]:[]);
 return {id:`ia:${id}`,type:"movie",name:cleanText(doc.title)||id,poster:makePoster(id),posterShape:"poster",
 description:[cleanText(doc.description),doc.creator?`Creator: ${cleanText(doc.creator)}`:"",doc.date||doc.year?`Date: ${cleanText(doc.date||doc.year)}`:"",subjects.length?`Subjects: ${subjects.slice(0,8).map(cleanText).join(", ")}`:"",doc.licenseurl?`Rights information: ${cleanText(doc.licenseurl)}`:""].filter(Boolean).join("\n\n").slice(0,5000),
 releaseInfo:cleanText(doc.year||doc.date).slice(0,4)||undefined,genres:subjects.slice(0,8).map(cleanText).filter(Boolean),behaviorHints:{defaultVideoId:`ia:${id}`}};
}
async function requestJson(url){
 const r=await fetch(url,{headers:{"User-Agent":"InternetArchiveStremioAddon/1.0 (personal media discovery)"},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw new Error(`Internet Archive returned HTTP ${r.status}`);return r.json();
}
async function searchArchive({search="",catalogId="ia-featured",skip=0}={}){
 const category=CATEGORIES[catalogId]||CATEGORIES["ia-featured"];
 const term=cleanText(search).slice(0,180).replace(/["\\]/g," ");
 const q=term?`mediatype:movies AND (title:"${term}" OR description:"${term}" OR subject:"${term}")`:category.query;
 const p=new URLSearchParams({q,rows:String(PAGE_SIZE),start:String(Math.max(0,Number(skip)||0)),output:"json","sort[]":category.sort});
 for(const f of SEARCH_FIELDS)p.append("fl[]",f);
 const data=await requestJson(`${IA}/advancedsearch.php?${p.toString()}`);
 return {metas:(data?.response?.docs||[]).map(toMeta).filter(Boolean),cacheMaxAge:300};
}
async function getItem(id){
 if(!id||!/^[a-zA-Z0-9._-]{1,200}$/.test(id))return null;
 const d=await requestJson(`${IA}/metadata/${encodeURIComponent(id)}`);
 return d&&d.metadata&&Array.isArray(d.files)?d:null;
}
function isPlayableFile(f){
 if(!f||f.private==="true"||f.private===true||f.source==="metadata")return false;
 const n=cleanText(f.name).toLowerCase(),fmt=cleanText(f.format).toLowerCase();
 return /\.(mp4|m4v|webm|ogv)$/.test(n)||["mpeg4","h.264","h264","webm","ogg video"].includes(fmt);
}
function pickPlayableFile(files=[]){
 const score=f=>{const n=cleanText(f.name).toLowerCase(),fmt=cleanText(f.format).toLowerCase();if(n.endsWith("_512kb.mp4"))return 100;if(n.endsWith(".mp4")&&(fmt.includes("mpeg4")||fmt.includes("h.264")))return 90;if(n.endsWith(".mp4"))return 85;if(n.endsWith(".webm"))return 70;if(n.endsWith(".m4v"))return 65;if(n.endsWith(".ogv"))return 50;return 10;};
 return files.filter(isPlayableFile).sort((a,b)=>score(b)-score(a))[0]||null;
}
function makeDownloadUrl(id,name){return `${IA}/download/${encodeURIComponent(id)}/${name.split("/").map(encodeURIComponent).join("/")}`;}
module.exports={CATEGORIES,PAGE_SIZE,cleanText,makePoster,toMeta,searchArchive,getItem,pickPlayableFile,makeDownloadUrl};
