/** Seeded, lost-sales retail simulator. No remote data, AI calls or live systems. */
import { economicOrderQuantity } from './vendor/stockpyl-eoq.mjs';

export const STORES = [
  { id: 'HKC', name: 'Hong Kong Central', short: 'Central', city: 'Hong Kong', weight: 1.35, x: 745, y: 230 },
  { id: 'KLN', name: 'Kowloon', short: 'Kowloon', city: 'Hong Kong', weight: 1.1, x: 722, y: 360 },
  { id: 'SHA', name: 'Shanghai', short: 'Shanghai', city: 'Mainland China', weight: 1.55, x: 845, y: 115 },
  { id: 'TYO', name: 'Tokyo', short: 'Tokyo', city: 'Japan', weight: 1.65, x: 1060, y: 195 },
  { id: 'SEL', name: 'Seoul', short: 'Seoul', city: 'South Korea', weight: 1.1, x: 998, y: 93 },
  { id: 'SIN', name: 'Singapore', short: 'Singapore', city: 'Singapore', weight: 1.2, x: 890, y: 445 },
];
export const PRODUCTS = [
  { id:'PO-001',name:'The signature polo',category:'Polos',color:'#ad4c39',shape:'polo',rate:4.6,price:890,cost:285,cv:.25 },
  { id:'SH-002',name:'Oxford cotton shirt',category:'Shirting',color:'#8a9caa',shape:'shirt',rate:3.7,price:1190,cost:395,cv:.31 },
  { id:'KN-003',name:'Cable-knit sweater',category:'Knitwear',color:'#d3c3a3',shape:'sweater',rate:3.1,price:1690,cost:545,cv:.42 },
  { id:'TR-004',name:'The tailored chino',category:'Trousers',color:'#ac9674',shape:'pants',rate:3.6,price:1290,cost:420,cv:.22 },
  { id:'JK-005',name:'Quilted field jacket',category:'Outerwear',color:'#5c6268',shape:'jacket',rate:2.5,price:2990,cost:970,cv:.65 },
  { id:'AC-006',name:'Canvas weekend tote',category:'Accessories',color:'#bba988',shape:'bag',rate:2.1,price:1490,cost:465,cv:.53 },
  { id:'PO-007',name:'Long-sleeve rugby',category:'Polos',color:'#425e7a',shape:'polo',rate:2.3,price:1390,cost:440,cv:.38 },
  { id:'KN-008',name:'Merino wool cardigan',category:'Knitwear',color:'#73544d',shape:'sweater',rate:1.8,price:1990,cost:645,cv:.59 },
  { id:'SH-009',name:'Linen resort shirt',category:'Shirting',color:'#b9a58e',shape:'shirt',rate:1.9,price:1390,cost:435,cv:.72 },
  { id:'TR-010',name:'Pleated cotton trouser',category:'Trousers',color:'#7f8793',shape:'pants',rate:2.2,price:1590,cost:525,cv:.33 },
  { id:'JK-011',name:'The city raincoat',category:'Outerwear',color:'#a48868',shape:'jacket',rate:1.3,price:3490,cost:1120,cv:.85 },
  { id:'AC-012',name:'Cotton twill cap',category:'Accessories',color:'#9a493e',shape:'cap',rate:2.7,price:490,cost:145,cv:.46 },
];
export const DEFAULTS = { uplift:45, delay:7, service:95, seed:2026, horizon:60 };
export function rng(seed) { let s=seed>>>0; return () => {s+=0x6D2B79F5; let t=s; t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}; }
export function normal(random) { return Math.sqrt(-2*Math.log(Math.max(1e-9,random())))*Math.cos(2*Math.PI*random()); }
export function zForService(service) { const table={85:1.036,90:1.282,95:1.645,97:1.881,99:2.326};return table[service]??1.645; }
export function makeDemand(config) {
  const random=rng(config.seed), demand=[];
  for(let d=0;d<=config.horizon;d++) {
    demand[d]=PRODUCTS.map(p=>STORES.map(s=> {
      const promo=d>=12&&d<32?1+config.uplift/100:1;
      const weekly=1+.18*Math.sin((d+2)*Math.PI*2/7);
      return d===0?0:Math.max(0,Math.round(p.rate*s.weight*promo*weekly+normal(random)*p.rate*s.weight*p.cv));
    }));
  }
  return demand;
}
const pack = q => Math.max(0,Math.ceil(q/6)*6);
export function runPolicy(config, demand, policy) {
  const init=rng(config.seed+77), records=[];
  const lanes=PRODUCTS.flatMap((p,pi)=>STORES.map((s,si)=>({pi,si,stock:Math.round(p.rate*s.weight*(8+init()*6)),pipeline:[]})));
  let totalDemand=0,totalSold=0,totalLost=0,totalHolding=0,totalOrders=0,totalOrderCost=0;
  for(let day=0;day<=config.horizon;day++) {
    const events=[],items=[]; let dailyDemand=0,dailySold=0,dailyLost=0;
    for(const lane of lanes) {
      const p=PRODUCTS[lane.pi],s=STORES[lane.si];
      for(const order of lane.pipeline.filter(o=>o.due===day)) { lane.stock+=order.qty;events.push({type:'arrival',store:s.id,sku:p.id,qty:order.qty,placed:order.placed,due:day}); }
      lane.pipeline=lane.pipeline.filter(o=>o.due>day);
      const requested=demand[day][lane.pi][lane.si], sold=Math.min(lane.stock,requested),lost=requested-sold;
      lane.stock-=sold; dailyDemand+=requested;dailySold+=sold;dailyLost+=lost;
      const recent=[]; for(let k=Math.max(1,day-6);k<=day;k++)recent.push(demand[k][lane.pi][lane.si]);
      // Adaptive planner observes prior realised demand; it has no future demand access.
      const mu=policy==='adaptive'&&recent.length?recent.reduce((a,b)=>a+b,0)/recent.length:p.rate*s.weight;
      const knownDelay=policy==='adaptive'&&day>=21&&day<41?config.delay:0;
      const planningLead=5+knownDelay;
      const sigma=p.rate*s.weight*p.cv;
      const safety=zForService(policy==='adaptive'?config.service:90)*sigma*Math.sqrt(planningLead);
      const rop=mu*planningLead+safety;
      const position=lane.stock+lane.pipeline.reduce((sum,o)=>sum+o.qty,0);
      const eoq=economicOrderQuantity(38,p.cost*.24/365,Math.max(.01,mu)).quantity;
      if(day>0 && ((policy==='adaptive'&&position<=rop)||(policy==='baseline'&&day%7===0))) {
        const target=policy==='adaptive'?rop+eoq:mu*(5+7)+safety;
        const qty=pack(target-position);
        if(qty>0) {
          const actualLead=5+(day>=18&&day<38?config.delay:0);
          lane.pipeline.push({qty,due:day+actualLead,placed:day});
          totalOrders++;totalOrderCost+=38;
          events.push({type:'order',store:s.id,sku:p.id,qty,placed:day,due:day+actualLead});
        }
      }
      if(day>0)totalHolding+=lane.stock*p.cost*.24/365;
      items.push({sku:p.id,store:s.id,stock:lane.stock,inbound:lane.pipeline.reduce((sum,o)=>sum+o.qty,0),demand:requested,sold,lost,mu,rop,safety,eoq,position:lane.stock+lane.pipeline.reduce((sum,o)=>sum+o.qty,0),pipeline:lane.pipeline.map(o=>({...o}))});
    }
    totalDemand+=dailyDemand;totalSold+=dailySold;totalLost+=dailyLost;
    records.push({day,items,events,dailyDemand,dailySold,dailyLost,totalDemand,totalSold,totalLost,totalHolding,totalOrderCost,totalOrders,
      stock:items.reduce((sum,i)=>sum+i.stock,0),inbound:items.reduce((sum,i)=>sum+i.inbound,0),
      fillRate:totalDemand?100*totalSold/totalDemand:100,
      stockValue:items.reduce((sum,i)=>sum+i.stock*PRODUCTS.find(p=>p.id===i.sku).cost,0),
      lostMargin:items.reduce((sum,i)=>sum+i.lost*(PRODUCTS.find(p=>p.id===i.sku).price-PRODUCTS.find(p=>p.id===i.sku).cost),0),
    });
  }
  let margin=0;for(const row of records){margin+=row.lostMargin;row.cumulativeLostMargin=margin;row.totalCost=row.totalHolding+row.totalOrderCost+margin;}
  return records;
}
export function simulate(input={}) {
  const config={...DEFAULTS,...input};
  if(!Number.isFinite(config.uplift)||config.uplift<0||config.uplift>150)throw Error('Invalid demand uplift');
  if(!Number.isInteger(config.delay)||config.delay<0||config.delay>21)throw Error('Invalid delay');
  if(![85,90,95,97,99].includes(config.service))throw Error('Invalid service target');
  if(!Number.isInteger(config.horizon)||config.horizon<1||config.horizon>120)throw Error('Invalid horizon');
  const demand=makeDemand(config);
  return {config,demand,baseline:runPolicy(config,demand,'baseline'),adaptive:runPolicy(config,demand,'adaptive')};
}
export function aggregateProducts(record) {
  const rows=PRODUCTS.map(p=> {
    const items=record.items.filter(i=>i.sku===p.id);const sum=k=>items.reduce((a,i)=>a+i[k],0);
    const stock=sum('stock'),mu=sum('mu');
    return {...p,stock,inbound:sum('inbound'),mu,cover:mu?stock/mu:0,rop:sum('rop'),safety:sum('safety'),eoq:sum('eoq'),lost:sum('lost'),value:stock*p.cost,importance:p.rate*p.price*STORES.reduce((a,s)=>a+s.weight,0),xyz:p.cv<.35?'X':p.cv<.65?'Y':'Z'};
  }).sort((a,b)=>b.importance-a.importance);
  let cumulative=0;const total=rows.reduce((s,p)=>s+p.importance,0);
  for(const row of rows){row.abc=cumulative<.8?'A':cumulative<.95?'B':'C';cumulative+=row.importance/total;row.share=row.importance/total;}
  return rows;
}
