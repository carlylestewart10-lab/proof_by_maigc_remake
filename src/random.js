// Seeded variation gives the same island and sprites on every reload.
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296);
}

// Repeatable smooth value noise. The same grid can be sampled at different
// scales, without placing scenery or light on a visible lattice.
export function noise(seed) {
  const random = rng(seed);
  const grid = Float32Array.from({length:65536}, () => random()*2-1);
  const at = (x,y) => grid[(x&255)+((y&255)<<8)];
  const fade = t => t*t*(3-2*t);
  return (x,y) => {
    const i=Math.floor(x), j=Math.floor(y);
    const u=fade(x-i), v=fade(y-j);
    return (1-v)*((1-u)*at(i,j)+u*at(i+1,j)) + v*((1-u)*at(i,j+1)+u*at(i+1,j+1));
  };
}
