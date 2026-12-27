export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method!=='GET')return res.status(405).json({error:'Read only'})
 const id=req.query?.image
 if(id&&(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)))return res.status(400).end()
 try{
  const data=await fetch('https://shved-trade-journal.vercel.app/api/journal?feed=1'+(id?'&image='+id:''),{redirect:'error',signal:AbortSignal.timeout(12000)})
  if(!data.ok)return res.status(data.status===404?404:502).json({error:'Journal unavailable'})
  if(id){
   if(!data.headers.get('content-type')?.startsWith('image/jpeg'))return res.status(502).end()
   res.setHeader('Content-Type','image/jpeg')
   return res.end(Buffer.from(await data.arrayBuffer()))
  }
  const feed=await data.json()
  if(feed.owner!==false||!Array.isArray(feed.rows))throw Error()
  return res.json({owner:false,rows:feed.rows.filter(t=>t.publish===true&&Number.isFinite(t.r))})
 }catch{return res.status(502).json({error:'Journal unavailable'})}
}
