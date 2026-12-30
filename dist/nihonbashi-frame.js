// Metres. Dimensions from the Agency for Cultural Affairs, property 102/2073.
// Locate the span on the game's Chuo-dori, using the four terminal nodes
// of the two bridge carriageways in inner.bin. These are game coordinates.
export const length=49,width=28,span=21
const mid=(x1,z1,x2,z2)=>[(x1+x2)/2,(z1+z2)/2]
const [sx,sz]=mid(6868.6,-2692.6,6877.1,-2690.9)
const [nx,nz]=mid(6878.4,-2738.2,6887.3,-2736.5)
export const [X,Z]=mid(sx,sz,nx,nz)
const d=Math.hypot(nx-sx,nz-sz)
export const a=(sz-nz)/d,b=(nx-sx)/d
// +u towards Edo Bridge. +v towards Muromachi.
export const map=(u,v,y)=>[X+a*u+b*v,y,Z+b*u-a*v]
export const across=(x,z)=>(x-X)*a+(z-Z)*b
export const along=(x,z)=>(x-X)*b-(z-Z)*a
