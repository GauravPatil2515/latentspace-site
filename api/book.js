const { readFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { put,get } = require('@vercel/blob');
const filename = 'LatentSpace-ML-Roadmap-2027.pdf';
const recent = new Map();

// A short burst limit per warm function. Keep addresses out of request URLs and logs.
function throttled(req) {
  const now = Date.now();
  const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  for (const [key,item] of recent) if (item.end <= now) recent.delete(key);
  if (!recent.has(ip)) recent.set(ip,{n:0,end:now+60000});
  return ++recent.get(ip).n > 12;
}

module.exports = async function book(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  const fail = (status,error) => {
    res.statusCode = status;
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify({error}));
  };
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return fail(405,'Submit your email on the book page.');
  }
  if (req.headers['sec-fetch-site'] === 'cross-site' ||
      !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return fail(403,'Use the book form.');
  if (throttled(req)) return fail(429,'Please wait one minute before trying again.');
  if (+req.headers['content-length'] > 1024) return fail(413,'Form too large.');
  const body = req.body;
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const [user,domain] = email.split('@');
  if (body?.website || email.length > 254 || user.length > 64 || !domain ||
      !/^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(email))
    return fail(400,'Enter a valid email address.');
  try {
    let file;
    const id = createHash('sha256').update(email).digest('hex');
    const record = JSON.stringify({email,book:'ml-2027',lastRequestedAt:new Date().toISOString()});
    if (!process.env.VERCEL && req.localSave) {
      file = await readFile(process.cwd()+'/latentspace-ml-roadmap-2027/exports/'+filename);
      await req.localSave(id,record);
    }
    else {
      if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Storage unavailable');
      const edition = await get('editions/'+filename,{access:'private'});
      if (!edition?.stream) throw new Error('Edition missing');
      file = Buffer.from(await new Response(edition.stream).arrayBuffer());
      if (!file.subarray(0,5).equals(Buffer.from('%PDF-'))) throw new Error('Invalid PDF');
      await put('ml-2027/'+id+'.json',record,{
        access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json'
      });
    }
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition','attachment; filename="'+filename+'"');
    res.setHeader('Content-Length',file.length);
    res.end(file);
  } catch {
    fail(503,'The download is temporarily unavailable. Please try again later.');
  }
};
