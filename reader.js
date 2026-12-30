function assistant(demo=false){
 if(!demo&&!['8000','8001'].some(p=>location.origin==='https://10-25-77-60-'+p+'-p.vpn.cumtb.edu.cn:8118'))return alert('请打开学校实验报告页')
 const id='physics-helper-local-v1'
 document.getElementById(id)?.remove()
 const clean=s=>s.replace(/[\s\u200B]+/g,' ').trim()
 const visible=e=>e.getClientRects().length&&e.ownerDocument.defaultView.getComputedStyle(e).visibility==='visible'
 function read(){
 const found=[]
 function scan(doc){
 const base=demo?doc.getElementById('lab'):doc.body
 if(!base)return
 for(const f of base.querySelectorAll('iframe,frame'))if(visible(f)&&f.contentDocument?.body)scan(f.contentDocument)
 const heads=[...base.querySelectorAll('*')].filter(e=>e.childElementCount===0&&e.textContent.replace(/\s/g,'')==='实验目的'&&visible(e))
 let root=base
 if(heads.length===1){
 root=heads[0].closest(".modal-content,[role=dialog],.layui-layer-content,.el-dialog")||heads[0]
 while(root!==base&&!/数据处理|实验分析与拓展|实验数据/.test(root.innerText.replace(/\s/g,'')))root=root.parentElement
 }
 let text='',items=[],nodes=[],pics=0,manual=0
 function walk(e){
 if(e.nodeType===3){text+=e.nodeValue.replace(/\s+/g,' ');return}
 if(e.nodeType!==1||e.id===id||e.matches('script,style,template,noscript,button,iframe,frame,nav,footer,[hidden]'))return
 const css=doc.defaultView.getComputedStyle(e)
 if(css.display==='none'||css.visibility==='hidden')return
 if(e.matches('img,canvas,svg')){if(visible(e)){text+='〔图〕';pics++}return}
 if(e.matches('input,select,textarea,[contenteditable]:not([contenteditable=false])')){
 if(!visible(e)||e.disabled||e.readOnly)return
 const kind=e.isContentEditable?'rich':e.type
 if(!['text','tel','number','textarea','select-one','rich'].includes(kind)){if(['radio','checkbox','file'].includes(kind))manual++;return}
 if(kind==='rich'&&(/上传[^【]{0,45}$/.test(text)||e.closest('.w-e-text-container,.note-editable,.ql-editor,.fr-element')||e.querySelector('img'))){text+='〔附件区〕';manual++;return}
 const key='F'+(items.length+1),cell=e.closest('td,th')
 const item={key,kind}
 if(cell)item.cell=[cell.parentElement.rowIndex+1,cell.cellIndex+1]
 if(kind==='select-one')item.options=Array.from(e.options,o=>clean(o.text))
 items.push(item);nodes.push(e);text+='【'+key+'】';return
 }
 const line=/^(P|DIV|H[1-6]|LI|TR|BR|TABLE|SECTION)$/.test(e.tagName)
 if(line)text+='\n'
 if(e.matches('td,th'))text+=' | '
 for(const child of e.childNodes)walk(child)
 if(line)text+='\n'
 }
 walk(root)
 text=text.split('\n').map(clean).filter(Boolean).join('\n')
 const start=text.search(/实\s*验\s*目\s*的/)
 if(start<0||!/(实验原理|实验步骤|数据处理|实验数据)/.test(text.replace(/\s/g,'')))return
 const prefix=text.slice(0,start)
 const lastHint=text.lastIndexOf('错误')
 if(lastHint>start&&/填.{0,5}正确.{0,5}或.{0,4}$/.test(text.slice(0,lastHint))&&/^.{0,3}\s*【F\d+】\s*$/.test(text.slice(lastHint))){
 const n=(text.slice(0,lastHint).match(/【F\d+】/g)||[]).length
 text=text.slice(0,lastHint+2);items.length=n;nodes.length=n
 }
 const before=(prefix.match(/【F\d+】/g)||[]).length
 items=items.slice(before);nodes=nodes.slice(before)
 text=text.slice(start).replace(/【F(\d+)】/g,(_,n)=>'【F'+(n-before)+'】')
 items.forEach((v,i)=>v.key='F'+(i+1))
 const title=demo?'单摆周期练习模板':(prefix.split('\n').reverse().find(l=>l.includes('模板')&&l.length<75)||[...doc.querySelectorAll('h1,h2,h3,h4,.modal-title')].filter(visible).map(e=>clean(e.innerText)).find(l=>l.includes('模板')&&l.length<75)||'实验报告')
 if(!items.length)return
 let h=2166136261
 for(const c of JSON.stringify([title,text,items]))h=Math.imul(h^c.charCodeAt(0),16777619)
 found.push({sheet:{template:'lab1-'+(h>>>0).toString(16),title,text,items,pics,manual},nodes})
 }
 scan(document)
 if(found.length!==1)throw Error('找到 '+found.length+' 份可识别报告。请仅打开一份，展开实验目的及数据栏目后重试。若仍失败，请发页面截图。')
 return found[0]
 }
 let initial
 try{initial=read()}catch(e){return alert(e.message)}
 const {sheet}=initial
 const host=document.createElement('div');host.id=id
 host.style.cssText='position:fixed;right:12px;top:5vh;width:min(450px,94vw);z-index:2147483647'
 const box=host.attachShadow({mode:'open'})
 document.body.append(host)
 const add=(tag,s,parent=box)=>{const e=document.createElement(tag);e.textContent=s;parent.append(e);return e}
 add('style',':host{all:initial}main{font:14px/1.6 system-ui;background:white;color:#19374a;box-shadow:0 4px 34px #0004;border:1px solid #abd2cd;border-radius:14px;padding:16px;max-height:83vh;overflow:auto}button{background:#086c66;color:white;border:none;padding:8px 12px;border-radius:7px;cursor:pointer;margin:6px 3px}pre,p{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}input{max-width:100%}label{display:block;border-top:1px solid #ddd;padding:5px}strong{color:#9b4219}button:disabled{opacity:.45}')
 const main=add('main',''),close=add('button','关闭',main);close.onclick=()=>host.remove()
 add('b',sheet.title,main)
 add('p',sheet.items.length+' 个空位 · '+sheet.pics+' 个图形 · '+sheet.manual+' 个需手动检查的控件或附件区',main)
 const details=add('details','',main);add('summary','核对题目及空位编号',details);add('pre',sheet.text,details)
 const url=o=>URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}))
 const save=add('button','备用导出题目',main)
 save.onclick=()=>{const a=add('a','');a.href=url(sheet);a.download='题目-'+sheet.template+'.json';a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000)}
 if(demo){const a=document.getElementById('sample');a.hidden=false;a.href=url({template:sheet.template,answers:{F1:'周期',F2:'20',F3:'2',F4:'是'},notes:'仅供练习'})}
 add('p','点击下方按钮选择数据。也可以手动导入答案 JSON。',main)
 const launch=add('button','打开本机 AI 助手',main)
 const connection=add('p','请先双击 start.cmd 并保留运行窗口。',main)
 let win,timer
 const origin='http://127.0.0.1:18761'
 const receive=ev=>{
 if(!host.isConnected){window.removeEventListener('message',receive);return}
 if(ev.source!==win||ev.origin!==origin)return
 if(ev.data==='ready'){clearTimeout(timer);connection.textContent='已连接本机，题目已发送。';win.postMessage({sheet},origin)}
 else if(ev.data?.pack){
 const dt=new DataTransfer()
 dt.items.add(new File([JSON.stringify(ev.data.pack)],'答案.json'))
 file.files=dt.files;file.onchange();main.scrollTop=0
 }
 }
 window.addEventListener('message',receive)
 launch.onclick=()=>{win=window.open(origin+'/','_blank','width=820,height=900');clearTimeout(timer)
 if(!win){connection.textContent='弹窗被阻止，请允许弹窗或使用备用导出。';return}
 connection.textContent='正在连接本机助手…'
 timer=setTimeout(()=>{connection.textContent='未收到助手响应。请在本机解压后双击 start.cmd，保留窗口，再点打开本机 AI 助手。若弹窗隔离，请备用导出题目并在助手首页导入。'},4000)}
 const file=add('input','',main);file.type='file';file.accept='.json'
 const area=add('div','',main)
 const value=e=>clean(e.isContentEditable?e.textContent:e.value)
 file.onchange=async()=>{
 area.replaceChildren()
 try{
 if(!file.files.length)return
 const pack=JSON.parse((await file.files[0].text()).replace(/^\uFEFF/,''))
 if(pack.template!==sheet.template||!pack.answers||Array.isArray(pack.answers)||typeof pack.answers!=='object')throw Error('答案与当前模板不匹配，请用本次导出的题目生成答案。')
 if(Object.keys(pack.answers).some(k=>!sheet.items.some(i=>i.key===k)))throw Error('存在未知编号，未写入。')
 if(pack.notes)add('strong',String(pack.notes),area)
 const choices=[]
 sheet.items.forEach(({key,kind},i)=>{
 const v=pack.answers[key],e=initial.nodes[i],row=add('label','',area)
 const answer=['string','number'].includes(typeof v)?String(v):''
 const start=sheet.text.indexOf('【'+key+'】')
 const cb=add('input','',row);cb.type='checkbox'
 cb.disabled=!answer.trim()||!!value(e)
 if(pack.review?.[key])add("strong",String(pack.review[key]),row)
 cb.checked=!cb.disabled&&!pack.review?.[key]
 add('span',sheet.text.slice(Math.max(0,start-20),start)+'【'+key+'】 '+(answer||'未提供')+(value(e)?'（保留已有值）':''),row)
 choices.push({cb,answer,key,kind})
 })
 const apply=add('button','填写空白项',area),status=add('p','',area)
 apply.onclick=()=>{
 try{
 const live=read()
 if(live.sheet.template!==sheet.template)throw Error('表单已变化，未填写。请重新读题。')
 let count=0,bad=[]
 choices.forEach(({cb,answer,key,kind},i)=>{
 if(!cb.checked)return
 const e=live.nodes[i],w=e.ownerDocument.defaultView
 try{
 if(!e.isConnected||value(e)||e.disabled||e.readOnly||!visible(e)||e.maxLength>=0&&answer.length>e.maxLength)throw Error()
 let target=answer
 if(kind==='select-one'){
 const opts=Array.from(e.options).filter(o=>!o.disabled&&clean(o.text)===answer)
 if(opts.length!==1)throw Error()
 target=opts[0].value
 }
 if(kind==='number'&&!Number.isFinite(Number(answer)))throw Error()
 if(kind==='rich')e.textContent=target
 else Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,target)
 for(const name of ['input','change'])e.dispatchEvent(new w.Event(name,{bubbles:true}))
 if(value(e)!==clean(target))throw Error()
 count++
 }catch{bad.push(key)}
 })
 apply.disabled=true
 status.textContent='写入 '+count+' 项。'+(bad.length?'请核对 '+bad.join('、')+'。':'')+'未提交。请检查网页数值及附件。'
 }catch(err){status.textContent=err.message}
 }
 }catch(err){add('strong',err.message,area)}
 }
}
