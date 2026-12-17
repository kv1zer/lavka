const goods=[
 ['Молоко','Напитки',45,80],['Хлеб','Выпечка',25,45],['Яблоко','Фрукты',18,35],
 ['Сок','Напитки',55,95],['Сыр','Молочное',100,165],['Круассан','Выпечка',40,75],
 ['Банан','Фрукты',22,42],['Кофе','Напитки',65,135]
]
const types=['Поставка','Продажа','Вывод','Расширение','Автозаказ','Отказ поставщика','Упущенная продажа']
const stages=['Ларёк','Магазин','Сеть'], goals=[15,100], costs=[1500,6500]
function storeAt(id){
 return {id,name:id?'Парковая':'Центральная',cash:id?2500:5000,rev:0,spent:0,out:0,sales:0,
 rule:{on:false,min:5,batch:20}, stock:goods.map((g,i)=>id||i<6?[18,24,16,12,10,14,20,20][i]:0),
 sold:goods.map(()=>0),guest:0,p:0,q:2}
}
function start(){return {day:1,stage:0,shops:[storeAt(0)],seed:4523,seq:0,log:[]}}
function count(s){return s.stage?8:6}
function weight(n){return 10+Math.min(n,30)}
function random(s){s.seed=(1664525*s.seed+1013904223)>>>0;return s.seed/4294967296}
function next(s,b){
 const w=b.sold.slice(0,count(s)).map(weight)
 let r=random(s)*w.reduce((a,v)=>a+v,0)
 b.p=w.findIndex(v=>(r-=v)<0)
 b.q=1+Math.floor(random(s)*3)
 b.guest=(b.guest+1)%6
}
function record(s,b,t,p,q,delta){
 const row={id:++s.seq,day:s.day,b:b.id,t,p,q,delta,before:b.cash,stock:b.stock[p]??null}
 b.cash+=delta
 if(p>=0)b.stock[p]+=q
 if(t===1){b.sales++;b.rev+=delta;b.sold[p]-=q}
 else if(t===2)b.out-=delta
 else b.spent-=delta
 s.log.push(row)
}
function check(ok,msg){if(!ok)throw Error(msg)}
function valid(n,max=999){check(Number.isInteger(n)&&n>=1&&n<=max,'Введите целое число от 1 до '+max)}
function buy(s,b,p,q,auto=false){
 valid(p+1,count(s));valid(q)
 const cost=q*goods[p][2]
 if(cost>b.cash){
  if(auto)return record(s,b,5,p,0,0)
  throw Error('Не хватает '+(cost-b.cash)+' ₽. Партия отменена целиком.')
 }
 record(s,b,auto?4:0,p,q,-cost)
}
function supply(s,b){
 if(b.rule.on)for(let p=0;p<count(s);p++)if(b.stock[p]<=b.rule.min)buy(s,b,p,b.rule.batch,true)
}
function serve(s,b,skip=false){
 const {p,q}=b
 if(skip)record(s,b,6,p,0,0)
 else{
  check(b.stock[p]>=q,'Товара не хватает. Закажите партию или пропустите покупателя.')
  record(s,b,1,p,-q,q*goods[p][3])
  if(b.rule.on&&b.stock[p]<=b.rule.min)buy(s,b,p,b.rule.batch,true)
 }
 next(s,b)
}
function available(b){return Math.max(0,Math.min(b.cash-500,b.rev-b.spent-b.out))}
function withdraw(s,b,n){valid(n,available(b));record(s,b,2,-1,0,-n)}
function expand(s){
 const b=s.shops[0],i=s.stage
 check(i<2&&b.sales>=goals[i]&&b.cash>=costs[i]+500,'Проверьте число продаж и резерв 500 ₽')
 record(s,b,3,-1,0,-costs[i])
 if(i)s.shops.push(storeAt(1))
 s.stage++
}
function simulate(s,n){
 valid(n,100)
 for(let d=0;d<n;d++){
  for(const b of s.shops){
   supply(s,b)
   for(let j=0;j<(s.stage?50:25);j++)serve(s,b,b.stock[b.p]<b.q)
  }
  s.day++
 }
}
function audit(s){
 const a=s.shops.map(b=>storeAt(b.id))
 let i=0
 for(const r of s.log){
  const b=a[r.b]
  if(++i!==r.id||!b||b.cash!==r.before||(b.stock[r.p]??null)!==r.stock)return false
  if(r.t===1){b.rev+=r.delta;b.sales++;if(r.delta!==-r.q*goods[r.p][3])return false}
  else if(r.t===2)b.out-=r.delta
  else {b.spent-=r.delta;if([0,4].includes(r.t)&&-r.delta!==r.q*goods[r.p][2])return false}
  b.cash+=r.delta
  if(r.p>=0)b.stock[r.p]+=r.q
  if(b.cash<0||b.stock[r.p]<0)return false
 }
 return i===s.seq&&a.every((b,j)=>['rev','spent','out','sales','cash','stock'].every(k=>String(b[k])===String(s.shops[j][k])))
}
if(typeof module!=='undefined')module.exports={start,buy,serve,supply,simulate,expand,audit,withdraw,available,weight}
