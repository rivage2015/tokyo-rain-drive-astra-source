// Public source export: use the contest's custom FoKus model instead of superseded vehicle studies.
import {makeElise as makeOriginalLiora} from '../fokus/liora-original.js?v=63b';
export let eliseLook='original';
export function chooseLook() {}
export function makeElise(){return makeOriginalLiora()}
