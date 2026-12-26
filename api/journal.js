import {get,put} from '@vercel/blob'
import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto'
const path='journal/2027.json', cookie='__Host-journal'
const safe=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)}
const validDate=d=>typeof d==='string'&&/^2027-\d\d-\d\dT\d\d:\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'Z'))&&new Date(d+'Z').toISOString().slice(0,16)===d
function valid(t){
 return t&&typeof t==='object'&&validDate(t.time)&&['EURUSD','GBPUSD','XAUUSD','XAGUSD','GER40'].includes(t.market)&&
 ['London','New York','Overlap','Asia','Other'].includes(t.session)&&['Long','Short'].includes(t.side)&&
 Number.isFinite(t.risk)&&t.risk>0&&t.risk<=100&&[null,true,false].includes(t.rules)&&
 (t.r===null?!t.exit:Number.isFinite(t.r)&&Math.abs(t.r)<=10000&&validDate(t.exit)&&t.exit>=t.time)&&
 ['setup','tags','plan','review','mistake','version','entry','stop','target'].every(k=>typeof t[k]==='string'&&t[k].length<=(['plan','review','mistake'].includes(k)?1800:180))&&
 Array.isArray(t.images)&&t.images.length<=12&&t.images.every(x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x))&&typeof t.publish==='boolean'&&(!t.publish||t.r!==null)
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const fail=(n,error)=>res.status(n).json({error})
 const key=process.env.JOURNAL_OWNER_KEY
 if(!key||key.length<32)return fail(503,'Owner configuration missing')
 const sign=x=>createHmac('sha256',key).update('journal-v1:'+x).digest('hex')
 const [expires,mac]=(req.cookies?.[cookie]||'').split('.')
 const owner=Number(expires)>Date.now()&&safe(sign(expires),mac)
 const setCookie=(value,age)=>res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age)
 const post=req.method==='POST'
 if(post&&(!req.headers['content-type']?.startsWith('application/json')||req.headers['x-journal']!=='1'||req.headers.origin!=='https://'+req.headers.host))return fail(403,'Invalid origin')
 if(!post&&req.method!=='GET')return fail(405,'Unsupported method')
 const b=post?req.body||{}:{}
 if(b.action==='login'){
  if(typeof b.key!=='string'||!safe(b.key,key))return fail(401,'Invalid access key')
  const until=String(Date.now()+604800000)
  setCookie(until+'.'+sign(until),604800);return res.json({ok:true})
 }
 if(b.action==='logout'){setCookie('',0);return res.json({ok:true})}
 if(post&&!owner)return fail(401,'Please sign in again')
 const opts={access:'private',...(process.env.BLOB_READ_WRITE_TOKEN?{token:process.env.BLOB_READ_WRITE_TOKEN}:{})}
 try{
  if(b.action==='image'){
   if(typeof b.data!=='string'||!b.data.startsWith('data:image/jpeg;base64,')||b.data.length>3500000)return fail(400,'Invalid chart')
   const data=Buffer.from(b.data.split(',')[1],'base64')
   if(data[0]!==255||data[1]!==216)return fail(400,'Invalid JPEG')
   const id=randomUUID()
   await put('charts/'+id+'.jpg',data,{...opts,contentType:'image/jpeg',addRandomSuffix:false})
   return res.json({id})
  }
  const doc=await get(path,{...opts,useCache:false})
  const state=doc?await new Response(doc.stream).json():{revision:0,rows:[]}
  const rows=owner?state.rows:state.rows.filter(t=>t.publish&&t.r!==null)
  if(!post){
   const image=req.query?.image
   if(image){
    if(!rows.some(t=>t.images.includes(image)))return fail(404,'Unknown chart')
    const pic=await get('charts/'+image+'.jpg',opts)
    if(!pic)return fail(404,'Missing chart')
    res.setHeader('Content-Type','image/jpeg')
    return res.end(Buffer.from(await new Response(pic.stream).arrayBuffer()))
   }
   return res.json({owner,rows,...(owner?{revision:state.revision}:{})})
  }
  if(b.revision!==state.revision)return fail(409,'Journal changed. Reload before editing.')
  const index=rows.findIndex(t=>t.id===b.id)
  if(b.id&&index<0)return fail(404,'Unknown trade')
  if(b.action==='remove'&&index>=0)rows.splice(index,1)
  else if(b.action==='save'&&valid(b.trade)){
   const t={id:b.id||randomUUID()}
   for(const k of ['time','exit','market','session','side','risk','rules','r','setup','tags','plan','review','mistake','version','entry','stop','target','images','publish'])t[k]=b.trade[k]
   if(index<0)rows.push(t);else rows[index]=t
  }else return fail(400,'Check dates, risk and trade fields')
  state.revision++
  const body=JSON.stringify(state)
  if(Buffer.byteLength(body)>3500000)return fail(413,'Journal size limit')
  await put(path,body,{...opts,addRandomSuffix:false,contentType:'application/json',allowOverwrite:!!doc,...(doc?{ifMatch:doc.blob.etag}:{})})
  return res.json({owner,...state})
 }catch(e){if(e.name==='BlobPreconditionFailedError')return fail(409,'Journal changed. Reload first.')
 console.error('Journal storage',e.name);return fail(503,'Storage unavailable. Please retry.')}
}
