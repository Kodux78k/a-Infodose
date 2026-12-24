const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../../kard-b/js/46-08-persistence.js'),'utf8');
const namespace=':d56:contextual:%2FiFSw72-k-z4%2Findex-monada-trusted.html',old=namespace.replace('-z4','-z3');
const loc={origin:'https://test.invalid'},url=loc.origin+'/iFSw72-k-z3/apps/universo/monada.html';
const oldData={savedAt:99,list:[{id:'test',url,tabs:{tabs:[{url}]}}]};let reads=0,writes=0;
const map=new Map(),state={booted:true},C={state,namespace,legacyNamespace:'',LS_SESSIONS:'dual_sessions_delta45'+namespace,vault:{readSessions:async()=>null,readSessionsByNamespace:async ns=>{assert.equal(ns,old);reads++;return oldData},readLegacySessions:async()=>null,writeSessions:async()=>{writes++}},stackWrap:{querySelectorAll:()=>[]}};
const w={IFSWCore:C};const localStorage={getItem:k=>map.get(k)??null,setItem(k,v){writes++;map.set(k,v)}};
vm.runInNewContext(src,{window:w,location:loc,URL,localStorage,console,setTimeout,clearTimeout});
(async()=>{const result=await C.readSavedSessions();assert.equal(reads,1);assert.equal(writes,0);assert.equal(state.migratedFromZ3,true);assert.equal(result[0].url,url.replace('-z3','-z4'));assert.equal(result[0].tabs.tabs[0].url,url.replace('-z3','-z4'));assert.equal(oldData.list[0].url,url);console.log('PASS corresponding Z3 snapshot read-only; same-origin Universe URLs migrated; Z3 untouched')})().catch(e=>{console.error(e);process.exitCode=1});
