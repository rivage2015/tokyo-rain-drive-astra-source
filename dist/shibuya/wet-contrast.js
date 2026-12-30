// Final driving profile. The glint factor applies only to light above the
// highlight threshold, not to the underlying wet surface or the rain itself.
export const wetReflection=Object.freeze({building:.51,glint:.10,film:.83,distortion:.75,peak:.42})
export function tuneStreet(s){
 return !!(s.rain&&!s.road?.tunnel&&!s.visit&&(!s.sight||s.streetWalk))
}
export function wetSpotCut(r,g,b){
 const strength=.2126*r+.7152*g+.0722*b
 return strength>68?(1-wetReflection.glint)*(1-68/strength):0
}
export function wetCityCut(r,g,b){
 const spot=wetSpotCut(r,g,b)
 return spot+(1-spot)*(1-wetReflection.building)
}
// Software renderers store display bytes. Retain bright sources, suppress
// the dim wash from the sky. Signed noise is anchored to the road.
export function wetGain(peak,pool,wave,distance){
 const light=Math.min(1,Math.max(0,(peak-39)/77))
 const near=Math.min(1,Math.max(0,(42-distance)/31))
 return .78+light*(.12+near*(.085*pool+.045*wave))
}
// WebGL works in linear light. Use the existing film and grit samples;
// no extra mirror pass or screen-space noise.
export const wetFilmGLSL=`
const float facadeDamping=${1-wetReflection.building};
const float glintDamping=${1-wetReflection.glint};
const float filmBlend=${wetReflection.film};
const float warpDamping=${wetReflection.distortion};
const float peakDamping=${wetReflection.peak};
float wetFlashGain(vec3 rgb,float mask){
 float strength=dot(rgb,vec3(.2126,.7152,.0722));
 float sparkle=1.-.057/max(.057,strength);
 return 1.-glintDamping*mask*sparkle;
}
// Measure highlights before attenuating the city so projected lamps keep
// their own intensity and the highlight threshold does not shift.
vec3 wetBalance(vec3 refl,vec3 facade,float facadeCut,float roadMask,float calm){
 float peak=max(refl.r,max(refl.g,refl.b));
 float peakGain=1.-calm*peakDamping*smoothstep(.025,.24,peak);
 refl*=peakGain;
 float spotGain=wetFlashGain(refl,roadMask);
 refl-=facade*(facadeCut*peakGain);
 return refl*spotGain;
}
vec3 wetFilm(vec3 rgb,float mask,float film,float grit,float nearWeight){
 float peak=max(rgb.r,max(rgb.g,rgb.b));
 float lit=smoothstep(.007,.096,peak);
 float energy=mix(.64,.885,lit)+lit*nearWeight*(.16*(film-.5)+.105*(grit-.5));
 return rgb*mix(1.,.86*energy,mask);
}
`
