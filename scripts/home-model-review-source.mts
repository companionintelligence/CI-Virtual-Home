// In-memory evaluation of the isolated model adapter. No JS or site is emitted.
import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { ROOT } from './portal-lib.mts';
export const MODEL_REVIEW_MODULES=new Set(['assets/home-model-geometry.ts','assets/home-sculta.ts','assets/home-sculta-data.ts','assets/featured-surfaces.ts','assets/site-build.ts','assets/site-planting.ts','assets/viewer.ts']);
export function modelReviewSource(relative:string){
  if(!MODEL_REVIEW_MODULES.has(relative))throw new Error('Not an isolated model review module');
  return stripTypeScriptTypes(fs.readFileSync(path.join(ROOT,relative),'utf8'),{mode:'strip'});
}
if(process.argv[1]&&path.resolve(process.argv[1])===import.meta.filename){
  if(!process.argv[2])throw new Error('Pass a model-review module path');
  process.stdout.write(modelReviewSource(process.argv[2]));
}
