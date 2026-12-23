const t = Math.min((now - start) / duration, 1); //prog from 0 to 1
const r= 30 + maxRadius *t*t; //clear area from growing

createContext.globalCompositeOperation = 'distination-out'; //drawing now erases
softCircle(x, y, r, '0, 0, 0', 0.5);

if (t < 1) requestAnimationFrame(frame);
else removeFog();