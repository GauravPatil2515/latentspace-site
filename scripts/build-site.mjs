import { cpSync, mkdtempSync, renameSync, rmSync } from 'node:fs';

// Only the site and two preview images are public. Never publish the book workspace.
const staging = mkdtempSync('.site-build-');
for (const name of ['assets','blogs','css','data','js','index.html','book']) {
  cpSync(name, staging+'/'+name, { recursive: true });
}
rmSync('dist-site',{recursive:true,force:true});
renameSync(staging,'dist-site');
