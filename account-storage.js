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
