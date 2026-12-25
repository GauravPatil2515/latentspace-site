import { list,get,put } from '@vercel/blob';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const name = 'LatentSpace-ML-Roadmap-2027.pdf';
const action = process.argv[2];
if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Run with the LatentSpace private store environment.');
if (action === 'upload') {
  const file = await readFile('latentspace-ml-roadmap-2027/exports/'+name);
  const result = await put('editions/'+name,file,{access:'private',allowOverwrite:true,addRandomSuffix:false,contentType:'application/pdf'});
  console.log('Stored private edition:',result.pathname);
} else if (action === 'export') {
  const dir=join(homedir(),'.latentspace');
  await mkdir(dir,{recursive:true,mode:0o700});
  const target=join(dir,'roadmap-'+Date.now()+'.csv');
  const rows=['email,book,lastRequestedAt'];
  let cursor;
  do {
    const page=await list({prefix:'ml-2027/',cursor});
    for(const blob of page.blobs){
      const result=await get(blob.pathname,{access:'private'});
      if(!result?.stream) throw new Error('Could not read the private record.');
      const {email,book,lastRequestedAt}=await new Response(result.stream).json();
      rows.push([email,book,lastRequestedAt].map(value=>{
        const clean=String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""');
        return '"'+clean+'"';
      }).join(','));
    }
    cursor=page.cursor;
  } while(cursor);
  await writeFile(target,rows.join('\r\n')+'\r\n',{flag:'wx',mode:0o600});
  console.log(rows.length-1,'records saved to',target);
} else throw new Error('Choose upload or export.');
