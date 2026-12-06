const {addonBuilder,serveHTTP}=require("stremio-addon-sdk");
const {CATEGORIES,cleanText,makePoster,searchArchive,getItem,pickPlayableFile,makeDownloadUrl}=require("./archive");
const catalogs=Object.entries(CATEGORIES).map(([id,c])=>({type:"movie",id,name:c.name,extra:[{name:"search",isRequired:false}]}));
const manifest={id:"community.internet-archive.browser",version:"1.0.0",name:"Internet Archive",description:"Search, browse and play publicly accessible video items from the Internet Archive.",logo:"https://archive.org/images/glogo.png",resources:["catalog","meta","stream"],types:["movie"],idPrefixes:["ia:"],catalogs,behaviorHints:{configurable:false,configurationRequired:false}};
const builder=new addonBuilder(manifest);
builder.defineCatalogHandler(async({id,extra={}})=>{try{return await searchArchive({catalogId:id,search:extra.search||"",skip:extra.skip||0});}catch(e){console.error("Catalog error:",e.message);return {metas:[],cacheMaxAge:30};}});
builder.defineMetaHandler(async({id})=>{try{
 const identifier=String(id||"").replace(/^ia:/,"");const item=await getItem(identifier);if(!item)return {meta:null};
 const md=item.metadata||{},subjects=Array.isArray(md.subject)?md.subject:(md.subject?[md.subject]:[]);
 const meta={id:`ia:${identifier}`,type:"movie",name:cleanText(md.title)||identifier,poster:makePoster(identifier),posterShape:"poster",
 description:[cleanText(md.description),md.creator?`Creator: ${cleanText(md.creator)}`:"",md.date?`Date: ${cleanText(md.date)}`:"",md.licenseurl?`Rights information: ${cleanText(md.licenseurl)}`:"","Source: Internet Archive. Availability and reuse rights are determined by the individual item's record."].filter(Boolean).join("\n\n").slice(0,7000),
 releaseInfo:cleanText(md.year||md.date).slice(0,4)||undefined,genres:subjects.slice(0,12).map(cleanText).filter(Boolean),runtime:md.runtime?cleanText(md.runtime):undefined,behaviorHints:{defaultVideoId:`ia:${identifier}`}};
 return {meta,cacheMaxAge:3600};
 }catch(e){console.error("Metadata error:",e.message);return {meta:null};}});
builder.defineStreamHandler(async({id})=>{try{
 const identifier=String(id||"").replace(/^ia:/,"");const item=await getItem(identifier);if(!item)return {streams:[]};
 const file=pickPlayableFile(item.files);if(!file)return {streams:[]};const filename=cleanText(file.name);
 return {streams:[{name:"Internet Archive",title:`${filename} · ${cleanText(file.format)||"Video"}`,url:makeDownloadUrl(identifier,filename),behaviorHints:{notWebReady:false}}],cacheMaxAge:3600};
 }catch(e){console.error("Stream error:",e.message);return {streams:[]};}});
const port=Number(process.env.PORT)||7000;serveHTTP(builder.getInterface(),{port});console.log(`Internet Archive Stremio addon listening on port ${port}`);
