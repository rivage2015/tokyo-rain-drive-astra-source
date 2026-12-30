import {shiba} from './shiba-steel.js'
import {towerInFrame} from './tower-hud.js'

export function tokyoInFrame(cam,s,depth,w,h){
 return towerInFrame(cam,s,shiba.y,depth?1450:cam.far,depth,w,h)
}
