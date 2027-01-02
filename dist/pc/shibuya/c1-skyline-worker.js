import {paintSkyline,W,H} from './c1-skyline.js?v=c1-build107';

// One atlas per worker. The caller owns the bitmap once it is transferred.
const canvas=new OffscreenCanvas(W,H);
const work=paintSkyline(canvas,new URL(import.meta.url).searchParams.get("high")==="1");
let step;
do{step=work.next()}while(!step.done);
const bitmap=canvas.transferToImageBitmap();
self.postMessage({bitmap,uv:step.value},[bitmap]);
