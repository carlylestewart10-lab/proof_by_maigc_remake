// Small, integer-only drawing helpers. All coordinates refer to source pixels.

export function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  return g;
}

// x = 0 is the horizontal centre. y = 0 is the bottom of the sprite.
export function sprite(w, h, paint) {
  const ctx = surface(w, h);
  const box = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x) + Math.floor(w / 2), Math.round(y) + h, Math.round(width), Math.round(height));
  };
  const dot = (x, y, c) => box(x, y, 1, 1, c);
  function line(x, y, u, v, c, width = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))));
    for (let i = 0; i <= n; i++) box(x + (u-x)*i/n, y + (v-y)*i/n, width, width, c);
  }
  function oval(x, y, a, b, c) {
    b = Math.round(b);
    for (let i = -b; i <= b; i++) {
      const r = Math.floor(a * Math.sqrt(1 - (i/(b+.3))**2));
      box(x-r, y+i, 2*r+1, 1, c);
    }
  }
  function poly(pts, c) {
    const ys = pts.filter((_,i) => i%2);
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
        const a = pts[i+1], b = pts[j+1];
        if ((a <= y) !== (b <= y)) xs.push(pts[i]+(pts[j]-pts[i])*(y-a)/(b-a));
      }
      xs.sort((a,b) => a-b);
      for (let i=0; i<xs.length; i+=2) box(Math.round(xs[i]), y, Math.round(xs[i+1])-Math.round(xs[i])+1, 1, c);
    }
  }
  function stamp(img, x, y) {
    ctx.drawImage(img, Math.round(x)+(w>>1)-(img.width>>1), Math.round(y)+h-img.height);
  }
  paint({box, dot, oval, line, poly, stamp, ctx});
  return ctx.canvas;
}

export function pixels(rows, palette) {
  return sprite(Math.max(...rows.map(r => r.length)), rows.length, ({dot}) => {
    const mid = Math.floor(Math.max(...rows.map(r => r.length))/2);
    rows.forEach((r,y) => [...r].forEach((c,x) => {
      if (palette[c]) dot(x-mid, y-rows.length, palette[c]);
    }));
  });
}
