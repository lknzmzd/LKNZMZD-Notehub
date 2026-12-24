export function outgoing(note,notes){const ids=new Set(Array.from(note.body.matchAll(/\[\[id:([^\]]+)\]\]/g),m=>m[1]));return notes.filter(n=>n.id!==note.id&&ids.has(n.id))}
export function backlinks(note,notes){return notes.filter(n=>outgoing(n,[note]).length>0)}
export function graph(notes){return {nodes:notes.map(n=>({id:n.id,title:n.title})),edges:notes.flatMap(n=>outgoing(n,notes).map(t=>({from:n.id,to:t.id})))}}
export function notebooks(notes){return [...new Set(notes.map(n=>n.notebook||'').filter(Boolean))].sort((a,b)=>a.localeCompare(b))}
