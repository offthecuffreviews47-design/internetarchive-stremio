const test=require("node:test");
const assert=require("node:assert/strict");
const {toMeta,pickPlayableFile,makeDownloadUrl}=require("../src/archive");
test("maps Archive documents to Stremio metadata",()=>{const m=toMeta({identifier:"sample-film",title:"Sample Film",year:"1932"});assert.equal(m.id,"ia:sample-film");assert.equal(m.type,"movie");assert.equal(m.name,"Sample Film");assert.match(m.poster,/sample-film/);});
test("prefers web-ready MP4 files",()=>{const f=pickPlayableFile([{name:"source.mkv",format:"Matroska"},{name:"movie_512kb.mp4",format:"MPEG4"},{name:"movie.ogv",format:"Ogg Video"}]);assert.equal(f.name,"movie_512kb.mp4");});
test("skips private and non-video files",()=>{assert.equal(pickPlayableFile([{name:"private.mp4",format:"MPEG4",private:"true"},{name:"metadata.xml",format:"Metadata"}]),null);});
test("encodes download URL path segments",()=>{assert.equal(makeDownloadUrl("my-item","folder/my video.mp4"),"https://archive.org/download/my-item/folder/my%20video.mp4");});
