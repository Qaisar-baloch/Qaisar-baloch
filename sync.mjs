import fs from 'node:fs/promises'
const start = '<!-- projects:start -->', end = '<!-- projects:end -->'
const readme = await fs.readFile('README.md','utf8')
if (readme.indexOf(start)<0 || readme.indexOf(end)<=readme.indexOf(start)) throw Error('Missing markers')
const rows = new Map()
for(let page=1;;page++){
  const res=await fetch('https://api.github.com/users/Qaisar-baloch/repos?type=owner&sort=pushed&per_page=100&page='+page)
  if(!res.ok) throw Error('GitHub '+res.status)
  const batch=await res.json()
  for(const r of batch){
    if(r.private || !/^[a-zA-Z0-9._-]+$/.test(r.name)) continue
    const label=r.archived?'Archived':r.fork?'Fork':r.language||'Source'
    rows.set(r.name,'- ['+r.name+'](https://github.com/Qaisar-baloch/'+r.name+') · '+label)
  }
  if(batch.length<100) break
}
if(!rows.size) throw Error('Empty response')
await fs.writeFile('README.md',readme.split(start)[0]+start+'\n\n'+[...rows.values()].join('\n')+'\n\n'+end+readme.split(end)[1])
