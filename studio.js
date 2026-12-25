export function stats(notes){const active=notes.filter(n=>!n.archived);return [active.length,active.filter(n=>n.favorite).length,new Set(active.map(n=>n.notebook).filter(Boolean)).size]}
export function sortNotes(notes,mode){return [...notes].sort((a,b)=>mode==='title'?a.title.localeCompare(b.title):mode==='oldest'?a.updated.localeCompare(b.updated):b.updated.localeCompare(a.updated))}
export function wordStats(body){const words=body.trim()?body.trim().split(/\s+/).length:0;return {words,characters:body.length,minutes:Math.ceil(words/220)}}
export function formatSelection(text,mode){const formats={heading:['# ',''],bold:['**','**'],italic:['*','*'],task:['- [ ] ',''],code:['`','`']};const [a,b]=formats[mode]||['',''];return a+(text||'text')+b}
