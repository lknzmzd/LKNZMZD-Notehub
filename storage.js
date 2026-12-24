export function openAttachments(){return new Promise((resolve,reject)=>{const r=indexedDB.open('notehub-files',1);r.onupgradeneeded=()=>{r.result.createObjectStore('files',{keyPath:'id'}).createIndex('noteId','noteId')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function fileOperation(mode,operation){const db=await openAttachments();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('files',mode);const r=operation(tx.objectStore('files'));tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error||Error('Transaction aborted'));tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
export const listFiles=noteId=>fileOperation('readonly',s=>s.index('noteId').getAll(noteId));
export const putFile=file=>fileOperation('readwrite',s=>s.put(file));
export const removeFile=id=>fileOperation('readwrite',s=>s.delete(id));
export const allFiles=()=>fileOperation('readonly',s=>s.getAll());
export function allowedSize(size){return Number.isFinite(size)&&size>=0&&size<=20*1024*1024}

export async function addFilesAtomic(files){const db=await openAttachments();try{await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Restore aborted'));tx.onerror=()=>reject(tx.error);for(const f of files)tx.objectStore('files').add(f)})}finally{db.close()}}
