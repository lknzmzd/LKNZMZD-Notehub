export function openAttachments(){return new Promise((resolve,reject)=>{const r=indexedDB.open('notehub-files',2);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('files'))r.result.createObjectStore('files',{keyPath:'id'}).createIndex('noteId','noteId');if(!r.result.objectStoreNames.contains('workspace'))r.result.createObjectStore('workspace')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function fileOperation(mode,operation){const db=await openAttachments();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('files',mode);const r=operation(tx.objectStore('files'));tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error||Error('Transaction aborted'));tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
export const listFiles=noteId=>fileOperation('readonly',s=>s.index('noteId').getAll(noteId));
export const putFile=file=>fileOperation('readwrite',s=>s.put(file));
export const removeFile=id=>fileOperation('readwrite',s=>s.delete(id));
export const allFiles=()=>fileOperation('readonly',s=>s.getAll());
export function allowedSize(size){return Number.isFinite(size)&&size>=0&&size<=20*1024*1024}

export async function addFilesAtomic(files){const db=await openAttachments();try{await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Restore aborted'));tx.onerror=()=>reject(tx.error);for(const f of files)tx.objectStore('files').add(f)})}finally{db.close()}}

export function orphanFiles(files,notes){const ids=new Set(notes.map(n=>n.id));return files.filter(f=>!ids.has(f.noteId))}
export async function removeFilesAtomic(ids){const db=await openAttachments();try{await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Cleanup aborted'));tx.onerror=()=>reject(tx.error);for(const id of ids)tx.objectStore('files').delete(id)})}finally{db.close()}}

export async function workspaceTransaction(operation){const db=await openAttachments();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(['workspace','files'],'readwrite');let result;tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error||Error('Workspace transaction aborted'));const store=tx.objectStore('workspace'),r=store.get('notes');r.onsuccess=()=>{try{result=operation(r.result,store,tx.objectStore('files'))}catch(e){tx.abort();reject(e)}}})}finally{db.close()}}
export function migrationChoice(existing,legacy){return existing===undefined?legacy:existing}
export const loadWorkspace=legacy=>workspaceTransaction((existing,store)=>{const chosen=migrationChoice(existing,legacy);if(existing===undefined)store.put(chosen,'notes');return chosen});
export const writeWorkspace=(expected,next,files=[])=>workspaceTransaction((existing,store,attachments)=>{if(JSON.stringify(existing)!==JSON.stringify(expected))throw Error('Workspace changed in another tab; reload before saving');for(const file of files)attachments.add(file);store.put(next,'notes');return next});
export const cleanupWorkspace=ids=>workspaceTransaction((existing,store,files)=>{if(!Array.isArray(existing))throw Error('Workspace unavailable');const owners=new Set(existing.map(n=>n.id));for(const id of ids){const r=files.get(id);r.onsuccess=()=>{if(r.result&&!owners.has(r.result.noteId))files.delete(id)}}});
