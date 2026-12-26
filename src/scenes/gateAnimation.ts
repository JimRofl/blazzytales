// Coordinates refer to the two 2560 x 1440 paintings. The game only uploads
// the animated portion of the scene, while the film uses the same timeline.
export const gateBounds = { x: 620, y: 368, width: 1320, height: 752 };
export const gateDuration = 6;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

function lift(t: number): number {
  const u = clamp((t - 0.55) / 4.12);
  const ramp = 0.105;
  const v = Math.min(u, 1 - u);
  const distance = (v < ramp ? v * v / (2 * ramp) : v - ramp / 2) / (1 - ramp);
  const travel = u < 0.5 ? distance : 1 - distance;
  const rumble = Math.sin(Math.PI * u) * (0.8 * Math.sin(34*t) + 0.4 * Math.cos(53*t));
  return 510 * travel + rumble + 4 * (smooth((t - 0.31) / 0.08) - smooth((t - 0.39) / 0.19));
}

// Hold the two carved guardians in front of the gate, including the horns.
function aperture(c: CanvasRenderingContext2D): void {
  c.beginPath();
  c.moveTo(653,405); c.lineTo(1907,405); c.lineTo(1907,744);
  c.lineTo(1888,765); c.lineTo(1890,747); c.lineTo(1880,763);
  c.lineTo(1867,758); c.lineTo(1854,772); c.lineTo(1843,766);
  c.lineTo(1845,781); c.lineTo(1817,805); c.lineTo(1812,821);
  c.lineTo(1819,834); c.lineTo(1826,826); c.lineTo(1838,821);
  c.lineTo(1852,817); c.lineTo(1864,821); c.lineTo(1843,881);
  c.quadraticCurveTo(1833,925,1879,961); c.lineTo(1871,978);
  c.lineTo(707,978); c.lineTo(700,958); c.quadraticCurveTo(745,915,715,864);
  c.lineTo(698,823); c.lineTo(711,817); c.lineTo(735,825);
  c.lineTo(749,836); c.lineTo(757,819); c.lineTo(752,807);
  c.lineTo(728,785); c.lineTo(727,773); c.lineTo(719,779);
  c.lineTo(703,762); c.lineTo(697,764); c.lineTo(689,749);
  c.lineTo(690,768); c.lineTo(674,760); c.lineTo(654,738);
  c.closePath(); c.clip();
}

// Repeat the stone trim behind the statues so their silhouettes never ride up.
export function prepareGate(c: CanvasRenderingContext2D, closed: CanvasImageSource): void {
  c.drawImage(closed, 0, 0);
  for (const x of [653,1843]) {
    c.drawImage(closed,x,477,64,182,x,741,64,182);
    c.drawImage(closed,x,477,64,58,x,923,64,58);
  }
  for (const [x,w] of [[717,42],[1810,33]]) {
    c.drawImage(closed,x,590,w,150,x,740,w,117);
    c.drawImage(closed,x===717?782:1742,856,w,123,x,856,w,123);
  }
}

function sand(c: CanvasRenderingContext2D, t: number): void {
  const g = 1040; // half the acceleration in pixels/s²
  let seed = 74191;
  const random = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  const jets = [744,814,981,1001,1172,1434,1559,1573,1713,1835];
  for (let i=0;i<jets.length;i++) {
    const x = jets[i], strength = 0.38 + 0.6 * random();
    const phase = random()*6;
    const start = 0.34 + random()*0.56;
    const stop = 4.12 + random()*0.66;
    // A translucent core connects the fine grains. Sample flow at emission time.
    for(let k=0;k<2;k++) {
      c.lineWidth=k===0?7:2;
      c.strokeStyle=k===0?'#dab075':'#ffe0a0';
      for(let y=408;y<976;y+=12){
        const age=Math.sqrt((y-406)/g);
        const born=t-age;
        const flow=smooth((born-start)/.16)*smooth((stop-born)/.38)
          + .65*smooth((born-4.67)/.04)*smooth((4.9-born)/.2);
        if(flow<=0) continue;
        const dx=(a:number)=>x+Math.sin((t-a)*7+phase)*2+Math.sin(phase+a*4)*a*8;
        c.globalAlpha=flow*strength*(k === 0 ? .115 : .29)*(1-.84*age)*(.76+.24*Math.sin(born*12+phase));
        c.beginPath();c.moveTo(dx(age),y);c.lineTo(dx(Math.sqrt((y+6)/g)),y+12);c.stroke();
      }
    }
    const rate = 180 + 175 * strength;

    for(let j=0;j<rate;j++) {
      const a = (t + j/rate) % 1;
      const birth = t-a;
      const spread = random() + random() - 1;
      const size = 0.75 + 1.75*random();
      const velocity = 20 + random()*90;
      const tone = random();
      const opacity = random();
      const flutter = Math.sin(birth*7+phase);
      const flow = smooth((birth-start)/0.14)*smooth((stop-birth)/0.36)*(0.72+0.28*flutter)
        + 0.85*smooth((birth-4.67)/0.04)*smooth((4.94-birth)/0.22);
      if(flow<=0) continue;
      const y = 407 + velocity*a + g*a*a;
      if(y>977) continue;
      const px = x + flutter*2 + spread*(4+22*a*a) + Math.sin(phase+a*4)*a*8;
      c.globalAlpha = flow * strength * (0.25+opacity*0.67) * smooth((y-406)/22);
      c.fillStyle = tone<0.29 ? '#926537' : tone<0.72 ? '#dbb677' : '#ffedb5';
      c.fillRect(px,y,size,size + a*7);
    }
    // Dust blooms where the falling grains reach the sill.
    for(let j=0;j<12;j++) {
      const a=(t+j/12)%1, born=t-a;
      const px=x+(random()-.5)*(34+120*a), py=978-a*(12+random()*41);
      const radius=9+42*a;
      const alpha=smooth((born-start-.61)/.28)*smooth((stop+.74-born)/.22);
      if(alpha<=0)continue;
      const cloud=c.createRadialGradient(px,py,0,px,py,radius);
      cloud.addColorStop(0,'#edc78c');cloud.addColorStop(1,'rgba(199,152,94,0)');
      c.globalAlpha=0.12*alpha*strength*Math.sin(Math.PI*a);
      c.fillStyle=cloud;c.fillRect(px-radius,py-radius,radius*2,radius*2);
    }
  }
}

export function drawGate(c: CanvasRenderingContext2D, t: number, closed: CanvasImageSource,
  open: CanvasImageSource, slab: CanvasImageSource): void {
  c.save();
  c.drawImage(t<0.75?closed:open,0,0);
  if(t<=0.29 || t>=5.96){c.restore();return;}
  if(t<0.75) {
    c.globalAlpha=smooth((t-.29)/.46);c.drawImage(open,0,0);c.globalAlpha=1;
  }
  const dy=lift(t);
  c.save();
  aperture(c);
  const edge=979-dy;
  const shade=c.createLinearGradient(0,edge,0,edge+156);
  shade.addColorStop(0,'rgba(5,3,2,0.94)');shade.addColorStop(1,'rgba(5,3,2,0)');
  c.globalAlpha=smooth(dy/45)*smooth((510-dy)/68);
  c.fillStyle=shade;c.fillRect(650,edge,1260,156);
  c.globalAlpha=smooth((510-dy)/22);
  if(t<.75){
    c.drawImage(closed,652,404,1256,575,652,404-dy,1256,575);
    c.globalAlpha=smooth((t-.3)/.45);
  }
  c.drawImage(slab,652,404,1256,575,652,404-dy,1256,575);
  c.globalAlpha=smooth(dy/24);
  c.drawImage(open,652,469,1256,39,652,edge,1256,39);
  const shadow=c.createLinearGradient(0,404,0,488);
  shadow.addColorStop(0,'rgba(13,7,1,0.72)');shadow.addColorStop(1,'rgba(13,7,1,0)');
  c.fillStyle=shadow;c.globalAlpha=smooth(dy/32)*smooth((510-dy)/46);
  c.fillRect(652,404,1256,84);
  c.restore();
  sand(c,t);
  c.restore();
}
