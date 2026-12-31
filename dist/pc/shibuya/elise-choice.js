// Keep the last accepted body completely separate from this styling study.
import {makeElise as study} from '../fokus/liora-v3.js?v=liora84';

const key='rain.elise.look';
export let eliseLook='158';
try { if(localStorage.getItem(key)==='157')eliseLook='157' } catch {}
export function chooseLook(look){
  if(!['157','158'].includes(look))return;
  eliseLook=look;
  try{localStorage.setItem(key,look)}catch{} // Private sessions still switch in memory.
}
export function makeElise(look=eliseLook){
  return study();
}
