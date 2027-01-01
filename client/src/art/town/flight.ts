import type { SurfaceLight } from './surfaceLight';
import { lamp } from './lamp';
// The terminal artwork uses a 544 × 132 grid, with runway 09 at y=28.
// Alternate the training pass with a scheduled service at stand 02.
// Join the runway's quadratic speed curve at the same position and velocity.
const start = -0.75;
const end = Math.sqrt(1 + 103 / 12) - 1;
const hold = 7;

function taxiLeg(from: number, to: number, speed: number) {
  const duration = (2 * Math.abs(to - from)) / speed;
  return {
    duration,
    at(seconds: number) {
      // Parameter runs from the runway towards the stand on both legs.
      const u = Math.max(0, Math.min(1, seconds / duration));
      const progress = u * (2 - u);
      const bend = progress * progress * (3 - 2 * progress);
      return {
        x: from + (to - from) * progress,
        offset: 22 * bend,
        slope: (22 * 6 * progress * (1 - progress)) / (to - from),
      };
    },
  };
}

const arrival = taxiLeg(272 + 24 * start - 12 * start ** 2, 311, 24 - 24 * start);
const departure = taxiLeg(375, 311, 24 + 24 * end);
// The cached apron gets its paint marks from the same curve as the aircraft.
export function standApproaches() {
  return [arrival, departure].map((leg) =>
    Array.from({ length: 48 }, (_, i) => leg.at(leg.duration * (1 - Math.sqrt(1 - i / 47)))),
  );
}

const stopTime = arrival.duration + hold + departure.duration;
const extra = stopTime - (end - start);
export function flight(t: number, [cx, bottom, w, h]: readonly number[], width: number) {
  const scale = w / 544;
  // Route units measure the airport grid, not the aircraft. Keep the
  // 46-unit wingspan within the service apron on both taxi curves.
  const aircraftScale = Math.min(scale, (h / 132) * 12 / 23);
  const left = cx - w / 2;
  const speed = 96;
  const inbound = (left / scale + 100 + 92) / speed;
  const outbound = ((width - left) / scale + 100 - 452) / speed;
  const cycle = inbound + 6 + outbound;
  const loop = (t + 3) % (2 * cycle + extra);
  const service = loop >= cycle;
  let phase = loop - (service ? cycle : 0) - inbound - 3;
  if (service && phase >= start) {
    const elapsed = phase - start;
    if (elapsed < stopTime) {
      const parked = elapsed >= arrival.duration && elapsed < arrival.duration + hold;
      const pose = elapsed < arrival.duration ? arrival.at(elapsed) : departure.at(stopTime - elapsed);
      return {
        x: left + pose.x * scale,
        y: bottom - ((104 - pose.offset) * h) / 132,
        angle: Math.atan((pose.slope * h) / (132 * scale)),
        height: 0,
        scale: aircraftScale,
        serviceTime: parked ? elapsed - arrival.duration : -1,
      };
    }
    phase -= extra;
  }
  const u = Math.max(-3, Math.min(3, phase));
  const x = 272 + 24 * u + 12 * u * Math.abs(u) + speed * (phase - u);
  const approach = Math.max(0, -x);
  const distance = Math.max(0, Math.abs(x - 272) - 180);
  const height = Math.min(1, distance / 430);
  // Align with the threshold before touchdown. The shadow meets the wheels.
  const bend = (approach * approach) / (1100 + approach);
  return {
    x: left + x * scale,
    y: bottom - (104 * h) / 132 + bend * scale * 0.6,
    angle: -Math.atan(0.6 * (1 - (1100 / (1100 + approach)) ** 2)),
    height,
    scale: aircraftScale,
    serviceTime: -1,
  };
}

// Bound the airborne silhouette on both axes, including the 18% altitude enlargement.
// Keep the original ground scale so service carts still line up with the parked aircraft.
export function flightScale(scale: number, height: number, zoom: number, width: number, depth: number) {
  const span = Math.min(width * .16, depth * .23, 150);
  const airborne = Math.min(scale, span / (90 * 1.18 * zoom));
  const blend = height * height * (3 - 2 * height);
  return scale + (airborne - scale) * blend;
}

// Use the very same pose for labels and painting. The shadow is on the
// ground and may cross a label, but the wings and fuselage must stay clear.
export function jetBounds(pose:ReturnType<typeof flight>, zoom:number, pitch:number, width:number, depth:number) {
  const size=flightScale(pose.scale,pose.height,zoom,width,depth)*(1+pose.height*.18)*zoom;
  const cos=Math.abs(Math.cos(pose.angle)), sin=Math.abs(Math.sin(pose.angle));
  const dx=(39*cos+24*sin)*size, dy=(39*sin+24*cos)*size*pitch;
  return {x:pose.x*zoom-dx,y:pose.y*zoom*pitch-dy,width:2*dx,height:2*dy};
}

export function fly(c: CanvasRenderingContext2D, t: number, airport: readonly number[], width: number, night = 0,
  pose=flight(t,airport,width),light?:SurfaceLight) {
  const { x, y, angle, scale, height, serviceTime } = pose;
  const view = c.getTransform();
  const margin = 96 * scale * view.a;
  const px = x * view.a + view.e,
    py = y * view.d + view.f;
  if (px < -margin || px > c.canvas.width + margin || py < -margin || py > c.canvas.height + margin) return;
  const size = flightScale(scale, height, view.a, c.canvas.width, c.canvas.height);
  jet(c, x, y, angle, size, height, serviceTime, t, night,light);
}

// A single fill avoids double-darkening the wing roots and tail.
function jetShade(c:CanvasRenderingContext2D){
  c.beginPath();
  c.moveTo(-35,0);
  for(const d of [-1,1]){
    c.save();c.scale(1,d);
    c.moveTo(-35,0);c.lineTo(-37,10);c.lineTo(-33,10);c.lineTo(-23,4);
    c.lineTo(-8,4);c.lineTo(-20,22);c.lineTo(-15,21);
    c.lineTo(-1,12);c.lineTo(1,12);c.lineTo(1,10);c.lineTo(11,5);
    c.lineTo(21,5);c.quadraticCurveTo(34,5,34,0);c.closePath();
    c.restore();
  }
  c.fill();
}

export function jet(c:CanvasRenderingContext2D,x:number,y:number,angle:number,scale:number,height:number,serviceTime=-1,t=0,night=0,light?:SurfaceLight,parked=false){
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.save();
  const reach=6+height*38;
  const power=light?.power??1;
  c.translate(light?light.x*reach*power:2+23*height,2+height*42+(light?.y??0)*power*reach);
  c.rotate(angle);
  c.fillStyle='#122139';
  c.globalAlpha*=(.24+.24*power)*(1-height*.76);
  jetShade(c);
  c.restore();

  if(light?.wet && height<.15){
    c.save();
    c.globalAlpha*=.25*(1-height/.15);
    c.translate(0,5);
    c.rotate(angle);
    c.fillStyle='#b8e4f9';jetShade(c);
    c.restore();
  }
  if(!parked && serviceTime<0 && night>.01 && height<.24){
    c.save();c.rotate(angle);
    c.globalCompositeOperation='screen';
    c.globalAlpha*=night*(1-height/.24);
    const beam=c.createLinearGradient(28,0,66,0);
    beam.addColorStop(0,'#fffada96');beam.addColorStop(1,'#c7f5ff00');
    c.fillStyle=beam;
    c.beginPath();c.moveTo(28,-1);c.lineTo(66,-10);c.lineTo(66,10);c.lineTo(28,1);c.fill();
    c.restore();
  }
  c.rotate(angle);
  c.scale(1 + height * 0.18, 1 + height * 0.18);
  const ink = '#233752';
  function panel(color: string, ...points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.8;
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    panel('#b5cddb', -8, 4, -19, 21, -15, 21, 11, 4);
    panel('#eefaff', -5, 4, -16, 20, -14, 20, 10, 4);
    panel('#519bb3', -19, 21, -21, 23, -15, 21, -13, 19);
    for(const j of [0,4]) panel('#8eaabc',-9-j,9+j,-11-j,12+j,-8-j,12+j,-5-j,9+j);
    panel('#257cb4', -34, 1, -37, 10, -33, 10, -22, 2);
    panel('#207dab', -9, 8, 0, 8, 1, 12, -9, 12, -12, 10);
    c.fillStyle = '#93e4eb';
    c.fillRect(-8, 9, 7, 1);
    c.fillStyle = ink;
    c.fillRect(-1, 9, 2, 3);
    c.beginPath();
    c.ellipse(.4,10,1.3,2,0,0,Math.PI*2);
    c.fill();
    c.strokeStyle='#e2ffff';
    c.lineWidth=.55;
    c.stroke();
    c.fillStyle='#92adbc';
    c.fillRect(0,9.5,.7,1);
    c.fillStyle = side < 0 ? '#ff5550' : '#5dffa8';
    c.fillRect(-17, 16, 4, 2);
    lamp(c,-15,17,!parked && t%1.2<.12?11:6,night,side<0?'rose':'mint');
    if (!parked && t % 1.2 < 0.12) {
      c.fillStyle = '#ffffd3';
      c.fillRect(-16, 16, 2, 2);
    }
    c.restore();
  }
  const skin=c.createLinearGradient(0,-5,0,5);
  skin.addColorStop(0,'#83adc7');
  skin.addColorStop(.35,'#ffffff');
  skin.addColorStop(.7,'#e1f3ff');
  skin.addColorStop(1,'#789ab7');
  c.beginPath();
  c.moveTo(-35,0);
  c.quadraticCurveTo(-26,-5,-16,-5);
  c.lineTo(21,-5);
  c.bezierCurveTo(39,-5,39,5,21,5);
  c.lineTo(-16,5);
  c.quadraticCurveTo(-26,5,-35,0);
  c.fillStyle=skin;
  c.fill();
  c.strokeStyle=ink;
  c.lineWidth=.8;
  c.stroke();
  panel('#146c95',-35,0,-38,-2,-26,-1,-20,0,-29,1);
  c.fillStyle = '#aac2d4';
  c.fillRect(-19, 2, 40, 2);
  c.fillStyle = '#167cb6';
  c.fillRect(-20, -1, 43, 2);
  for (let i = -16; i <= 20; i += 4) {
    c.fillStyle = ink;
    c.fillRect(i, -3, 2, 1.5);
    c.fillRect(i, 2, 2, 1.5);
  }
  panel('#286283', 24, -3, 28, -2, 30, 0, 28, 2, 24, 3, 26, 0);
  if (serviceTime >= 0) {
    // Deploy the boarding stairs only while the aircraft is stationary.
    const reach = Math.min(1, serviceTime / 0.8, (hold - serviceTime) / 0.8);
    c.fillStyle = ink;
    c.fillRect(15, 1, 4, 4);
    c.fillRect(14, 5, 6, 11 * reach);
    for (let i = 0; i < 5; i++) {
      if (reach * 5 < i + 1) break;
      c.fillStyle = i % 2 ? '#f6bc52' : '#fff3d4';
      c.fillRect(15, 5 + 2 * i, 4, 1.5);
    }
    if (reach === 1) {
      const walk = (serviceTime - 0.8) / (hold - 1.6);
      c.fillStyle = '#283248';
      c.fillRect(15, 5 + walk * 9, 4, 4);
      c.fillStyle = '#f59d57';
      c.fillRect(16, 5 + walk * 9, 2, 2);
    }
  }
  if(night>.02){
    lamp(c,30,0,11,night,'ice');
    lamp(c,-35,0,8,night,'ice');
    if(!parked)lamp(c,-4,0,9,night*(.5+.5*Math.cos(t*6)),'rose');
    c.fillStyle='#fff4a8';
    c.globalAlpha=night;
    for(let i=-16;i<=20;i+=4)for(const y of [-3,2])c.fillRect(i,y,2,1.5);
    c.globalAlpha=1;
  }
  panel('#ec5944', -35, 0, -29, -2, -18, 0, -29, 2);
  c.restore();
}
