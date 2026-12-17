const $=id=>document.getElementById(id),user='Triba1-Chief'
const projects=[
[user,'Profile','Samuel Kinyua','My GitHub introduction, selected work and professional interests.'],
['Assignments','Java · OCaml · C','Assignments','McGill coursework in algorithms, software design and databases.'],
['Savings-and-Credit-Cooperative-Management-Platform','Java · Spring Boot','SACCO','A savings and credit cooperative management system built with Spring Boot and Thymeleaf.'],
['Code_Demo','Python','Code_Demo','Word puzzles and tests covering all 2,016 pairs of queen positions on a chessboard.'],
['triba1-chief.github.io','HTML · CSS · JavaScript','Portfolio','HTML, CSS and JavaScript for this site, including the interactive map and activity calendar.']]
document.querySelectorAll('details nav a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false))
function select(button){
 document.querySelectorAll('.map button').forEach(b=>b.setAttribute('aria-pressed',b===button))
 const [repo,tag,title,desc]=projects[button.dataset.id]
 $('tag').textContent=tag
 $('title').textContent=title
 $('desc').textContent=desc
 $('visit').href='https://github.com/'+user+'/'+repo
}
document.querySelectorAll('.map button').forEach(b=>b.onclick=()=>select(b))
select(document.querySelector('[data-id="3"]'))
const iso=d=>new Date(d).toISOString().slice(0,10)
const fallback={'0108':1,'0329':1,'0810':1,'0811':1,'0812':1,'0823':2,'0902':1,'0908':1,'0913':1,'0915':3,'0928':1,'1006':4,'1117':1,'1124':1,'1201':1,'1204':1,'1205':1,'1217':4}
function calendar(days,total){
 const grid=$('grid')
 grid.replaceChildren()

 $('summary').textContent=total+' contributions · '+days.filter(d=>d.level>0).length+' active days'
 const range=days[0].date+' — '+days.at(-1).date
 $('day').textContent=range
 grid.onmouseleave=()=>$('day').textContent=range
 for(const d of days){
  const cell=document.createElement('div')
  cell.style.gridRow=new Date(d.date).getUTCDay()+1
  cell.style.backgroundColor=['#202f49','#3865bb','#558fed','#92c4ff','#dcf1ff'][d.level]
  cell.title=d.date+' · '+(d.count==null?(d.level?'Active':'No contributions'):d.count+' contributions')
  cell.onpointerenter=()=>$('day').textContent=cell.title
  grid.append(cell)
 }
 grid.parentElement.scrollLeft=grid.scrollWidth
}
calendar(Array.from({length:365},(_,i)=>{
 const date=iso(Date.UTC(2026,11,17+i-364))
 return {date,level:fallback[date.slice(5).replace('-','')]||0}
}),273)
async function get(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(10000),credentials:'omit'})
 if(!r.ok)throw Error(r.status)
 return r.json()
}
async function refresh(){
 try {
 await get('https://github-contributions-api.jogruber.de/v4/'+user+'?y=last').then(data=>{
  const days=data.contributions.filter(d=>d.date<=iso(Date.now())).sort((a,b)=>a.date.localeCompare(b.date)).slice(-365)
  if(days.length!==365||days.at(-1).date<'2026-12-17'||days.some(d=>!Number.isInteger(d.count)))return
  calendar(days,days.reduce((n,d)=>n+d.count,0))
 })
 } catch { /* Keep dated calendar if offline. */ }
}
$('activity').addEventListener('toggle',()=>{
 if($('activity').open){
 const scroller=$('grid').parentElement
 scroller.scrollLeft=scroller.scrollWidth
 refresh()
 }
})
