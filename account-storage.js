// Separate, opt-in account stores. Legacy workspace remains untouched.
export function accountDatabaseName(owner){
  if(typeof owner!=='string'||!owner||owner.length>256)throw Error('Invalid account identifier');
  // Encode the complete identity without truncation to prevent collisions.
  const bytes=new TextEncoder().encode(owner);
  return 'notehub-account-v1-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
export function openAccountDatabase(owner){
  const name=accountDatabaseName(owner);
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(name,1);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains('notes'))db.createObjectStore('notes');
      if(!db.objectStoreNames.contains('files'))db.createObjectStore('files',{keyPath:'id'}).createIndex('noteId','noteId');
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(Error('Account storage upgrade blocked'));
  });
}
export async function accountNotes(owner){
  const db=await openAccountDatabase(owner);
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('notes','readonly'),r=tx.objectStore('notes').get('workspace');
    r.onsuccess=()=>resolve(r.result===undefined?[]:r.result);
    r.onerror=()=>reject(r.error);
  })}finally{db.close()}
}
export async function writeAccountNotes(owner,expected,next){
  if(!Array.isArray(expected)||!Array.isArray(next))throw Error('Invalid account workspace');
  const db=await openAccountDatabase(owner);
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('notes','readwrite'),store=tx.objectStore('notes');
    const r=store.get('workspace');let saved=false;
    r.onsuccess=()=>{
      const current=r.result===undefined?[]:r.result;
      if(JSON.stringify(current)!==JSON.stringify(expected)){tx.abort();return}
      store.put(next,'workspace');saved=true;
    };
    tx.oncomplete=()=>resolve(next);
    tx.onabort=()=>reject(Error(saved?'Account workspace transaction failed':'Account workspace changed in another tab'));
    tx.onerror=()=>reject(tx.error||Error('Account workspace transaction failed'));
  })}finally{db.close()}
}

export async function accountFiles(owner){
 const db=await openAccountDatabase(owner);
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readonly'),r=tx.objectStore('files').getAll();
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 })}finally{db.close()}
}
// Copy-only migration: destination must be empty. Notes and attachments commit together.
export async function copyToAccount(owner,notes,files){
 if(!Array.isArray(notes)||!Array.isArray(files))throw Error('Invalid migration data');
 const noteIds=new Set();
 for(const n of notes){if(!n||typeof n.id!=='string'||!n.id||noteIds.has(n.id))throw Error('Invalid migration note');noteIds.add(n.id)}
 const fileIds=new Set();
 for(const file of files){if(!file||typeof file.id!=='string'||!file.id||fileIds.has(file.id)||!noteIds.has(file.noteId))throw Error('Invalid migration attachment');fileIds.add(file.id)}
 const db=await openAccountDatabase(owner);
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(['notes','files'],'readwrite'),noteStore=tx.objectStore('notes'),fileStore=tx.objectStore('files');
  const current=noteStore.get('workspace'),count=fileStore.count();
  let workspace,attachments;
  const attempt=()=>{
   if(workspace===undefined||attachments===undefined)return;
   if(workspace!==null||attachments!==0){tx.abort();return}
   noteStore.put(notes,'workspace');
   for(const file of files)fileStore.add(file);
  };
  current.onsuccess=()=>{workspace=current.result===undefined?null:current.result;attempt()};
  count.onsuccess=()=>{attachments=count.result;attempt()};
  tx.oncomplete=()=>resolve({notes:notes.length,files:files.length});
  tx.onabort=()=>reject(Error('Account migration refused: destination is not empty or transaction failed'));
  tx.onerror=()=>reject(tx.error||Error('Account migration failed'));
 })}finally{db.close()}
}

export async function accountFileOperation(owner,mode,operation){
 const db=await openAccountDatabase(owner);
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('files',mode),request=operation(tx.objectStore('files'));
  tx.oncomplete=()=>resolve(request.result);
  tx.onabort=()=>reject(tx.error||Error('Account attachment transaction aborted'));
  tx.onerror=()=>reject(tx.error||Error('Account attachment transaction failed'));
 })}finally{db.close()}
}
export const accountListFiles=(owner,noteId)=>accountFileOperation(owner,'readonly',store=>store.index('noteId').getAll(noteId));
export const accountPutFile=(owner,file)=>accountFileOperation(owner,'readwrite',store=>store.put(file));
export const accountRemoveFile=(owner,id)=>accountFileOperation(owner,'readwrite',store=>store.delete(id));
// Note and attachment writes are committed together with an optimistic workspace check.
export async function writeAccountWorkspace(owner,expected,next,files=[]){
 if(!Array.isArray(expected)||!Array.isArray(next)||!Array.isArray(files))throw Error('Invalid account workspace update');
 const db=await openAccountDatabase(owner);
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(['notes','files'],'readwrite'),notes=tx.objectStore('notes'),attachments=tx.objectStore('files');
  const read=notes.get('workspace');let conflict=false;
  read.onsuccess=()=>{
   const current=read.result===undefined?[]:read.result;
   if(JSON.stringify(current)!==JSON.stringify(expected)){conflict=true;tx.abort();return}
   for(const file of files)attachments.add(file);
   notes.put(next,'workspace');
  };
  tx.oncomplete=()=>resolve(next);
  tx.onabort=()=>reject(Error(conflict?'Account workspace changed in another tab':'Account workspace transaction failed'));
  tx.onerror=()=>reject(tx.error||Error('Account workspace transaction failed'));
 })}finally{db.close()}
}
