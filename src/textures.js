import * as THREE from './vendor/three.module.js';

function canvas(width, height) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return [element, element.getContext('2d')];
}

function texture(element) {
  const result = new THREE.CanvasTexture(element);
  result.colorSpace = THREE.SRGBColorSpace;
  result.anisotropy = 4;
  return result;
}

function squiggle(ctx, x, y, width, color = '#222') {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i <= 8; i++) {
    ctx.quadraticCurveTo(x + (i + .25) * width / 8, y + (i % 2 ? -8 : 8), x + (i + .5) * width / 8, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function paperTexture(color, label = 'JOY') {
  const [element, ctx] = canvas(256, 340);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 340);
  ctx.strokeStyle = 'rgba(20,20,20,.7)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 332);
  ctx.fillStyle = 'rgba(0,0,0,.04)';
  for (let i = 0; i < 250; i++) ctx.fillRect(Math.random() * 256, Math.random() * 340, 1, 1);
  squiggle(ctx, 35, 115, 180);
  squiggle(ctx, 35, 154, 145);
  ctx.fillStyle = '#222';
  ctx.font = '18px monospace';
  ctx.fillText(label.toUpperCase(), 24, 295);
  ctx.font = '10px monospace';
  ctx.fillText('ORIGINAL / 2026', 24, 316);
  return texture(element);
}

export function makeFilmStill() {
  const [element, ctx] = canvas(1400, 850);
  const gradient = ctx.createLinearGradient(0, 0, 0, 850);
  gradient.addColorStop(0, '#b9b9b5');
  gradient.addColorStop(.55, '#777975');
  gradient.addColorStop(1, '#c7c7c2');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1400, 850);
  ctx.fillStyle = '#333';
  ctx.fillRect(0, 630, 1400, 220);
  ctx.fillStyle = '#d4d4ce';
  ctx.beginPath(); ctx.moveTo(0, 610); ctx.lineTo(1400, 520); ctx.lineTo(1400, 680); ctx.lineTo(0, 790); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const x = i * 185 - 30;
    ctx.strokeStyle = '#3d3d3a'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(x + 80, 560); ctx.lineTo(x + 95, 100); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#50514c' : '#61625d';
    for (let j = 0; j < 30; j++) {
      ctx.beginPath(); ctx.arc(x + 90 + (Math.random() - .5) * 190, 80 + Math.random() * 260, 25 + Math.random() * 45, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = 900 + i * 125;
    const y = 520 - i * 10;
    ctx.fillStyle = '#b9b9b4'; ctx.fillRect(x, y, 110, 65);
    ctx.fillStyle = '#333'; ctx.fillRect(x + 10, y + 10, 42, 25);
    ctx.beginPath(); ctx.arc(x + 25, y + 67, 14, 0, Math.PI * 2); ctx.arc(x + 88, y + 67, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#20211f';
  ctx.beginPath(); ctx.ellipse(625, 298, 104, 128, -.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b7b6b0';
  ctx.beginPath(); ctx.ellipse(640, 335, 82, 100, -.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(625, 230, 108, Math.PI, Math.PI * 2); ctx.lineTo(730, 340); ctx.lineTo(685, 260); ctx.lineTo(570, 345); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#171816';
  ctx.beginPath(); ctx.arc(600, 338, 7, 0, Math.PI * 2); ctx.arc(670, 330, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#444'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(620, 390); ctx.quadraticCurveTo(645, 402, 666, 382); ctx.stroke();
  ctx.fillStyle = '#deded8'; ctx.beginPath(); ctx.moveTo(470, 490); ctx.quadraticCurveTo(630, 410, 785, 485); ctx.lineTo(870, 850); ctx.lineTo(355, 850); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#353633'; ctx.beginPath(); ctx.moveTo(470, 490); ctx.lineTo(555, 462); ctx.lineTo(520, 850); ctx.lineTo(355, 850); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(710, 462); ctx.lineTo(785, 485); ctx.lineTo(870, 850); ctx.lineTo(740, 850); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(633, 685, 76, 0, Math.PI * 2); ctx.stroke();
  ctx.font = 'italic 34px Georgia'; ctx.fillStyle = '#555'; ctx.fillText('stay curious', 550, 785);
  ctx.globalAlpha = .12;
  for (let i = 0; i < 9000; i++) { ctx.fillStyle = Math.random() > .5 ? '#fff' : '#000'; ctx.fillRect(Math.random() * 1400, Math.random() * 850, 1, 1); }
  return element.toDataURL('image/jpeg', .9);
}

function drawGlasses(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.lineWidth = 18; ctx.strokeStyle = '#d7e0d9';
  ctx.fillStyle = 'rgba(196,242,99,.72)';
  ctx.beginPath(); ctx.ellipse(-155, 0, 140, 92, -.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(155, 0, 140, 92, .12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-15, -10); ctx.quadraticCurveTo(0, -40, 20, -10); ctx.stroke();
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-285, -25); ctx.lineTo(-385, -120); ctx.lineTo(-410, -220); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(285, -25); ctx.lineTo(385, -120); ctx.lineTo(410, -220); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-160, -5, 110, 3.5, 5.8); ctx.stroke();
  ctx.restore();
}

export function makeProjectCanvas(index, title) {
  const [element, ctx] = canvas(1100, 680);
  const palettes = [
    ['#210b0d', '#bd202d', '#ff765d'], ['#09110b', '#c8ef65', '#729d53'],
    ['#e7b9a1', '#ffede0', '#34291f'], ['#bee4e0', '#ff5fb7', '#163f3a'],
    ['#d4d0f3', '#6660cc', '#f5edaa'], ['#b5d8ed', '#294c62', '#f7b9c9'],
  ];
  const p = palettes[index % palettes.length];
  ctx.fillStyle = p[0]; ctx.fillRect(0, 0, 1100, 680);
  if (index === 0) {
    const glow = ctx.createRadialGradient(550, 350, 20, 550, 350, 470); glow.addColorStop(0, p[1]); glow.addColorStop(1, p[0]); ctx.fillStyle = glow; ctx.fillRect(0, 0, 1100, 680);
    ctx.save(); ctx.translate(550, 350); ctx.rotate(-.12);
    ctx.fillStyle = '#ef473d'; ctx.strokeStyle = '#190b09'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-80,-190); ctx.lineTo(-30,-280); ctx.lineTo(5,-205); ctx.lineTo(60,-265); ctx.lineTo(85,-165); ctx.lineTo(155,-120); ctx.lineTo(75,-50); ctx.lineTo(95,150); ctx.lineTo(-40,240); ctx.lineTo(-120,125); ctx.lineTo(-85,-15); ctx.lineTo(-165,-80); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6c44c'; ctx.beginPath(); ctx.moveTo(70,-140); ctx.lineTo(220,-85); ctx.lineTo(80,-35); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6eee0'; ctx.beginPath(); ctx.arc(45,-140,30,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle='#111'; ctx.beginPath();ctx.arc(48,-140,12,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#ffc185'; ctx.lineWidth=12; for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-75+i*24,0);ctx.lineTo(-95+i*28,150);ctx.stroke();}
    ctx.restore();
  } else if (index === 1) {
    const glow = ctx.createRadialGradient(550, 330, 10, 550, 330, 470); glow.addColorStop(0, '#517b37'); glow.addColorStop(1, p[0]); ctx.fillStyle = glow; ctx.fillRect(0,0,1100,680);
    ctx.strokeStyle='#a5b99a'; ctx.lineWidth=4; for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(540,230);ctx.quadraticCurveTo(400+i*30,70,380+i*45,30);ctx.stroke();ctx.fillStyle='#c9d9c0';ctx.beginPath();ctx.ellipse(380+i*45,45,38,16,i*.3,0,Math.PI*2);ctx.fill();}
    drawGlasses(ctx,550,440,1.15);
  } else if (index === 2) {
    ctx.fillStyle=p[1]; ctx.beginPath();ctx.arc(830,160,260,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=p[2]; ctx.fillRect(220,300,620,280); ctx.beginPath();ctx.moveTo(150,310);ctx.lineTo(525,90);ctx.lineTo(900,310);ctx.closePath();ctx.fill();
    ctx.fillStyle=p[0];ctx.fillRect(275,350,130,230);ctx.fillRect(485,350,270,140);ctx.fillStyle=p[1];ctx.fillRect(510,375,220,90);
    ctx.strokeStyle=p[1];ctx.lineWidth=8;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(200+i*90,300);ctx.lineTo(515+i*12,115);ctx.stroke();}
  } else if (index === 3) {
    for(let i=0;i<16;i++){ctx.save();ctx.translate(120+(i%6)*180,100+Math.floor(i/6)*220);ctx.rotate((i%3-.8)*.25);ctx.fillStyle=i%2?p[1]:p[2];ctx.fillRect(-55,-80,110,160);ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.strokeRect(-55,-80,110,160);squiggle(ctx,-35,-10,70,i%2?'#111':p[1]);ctx.restore();}
  } else if (index === 4) {
    ctx.strokeStyle=p[1];ctx.lineWidth=26;for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(550,350,70+i*48,i*.45,i*.45+Math.PI*1.4);ctx.stroke();}
    ctx.fillStyle=p[2];ctx.beginPath();ctx.arc(550,350,95,0,Math.PI*2);ctx.fill();ctx.fillStyle=p[0];ctx.font='bold 60px monospace';ctx.textAlign='center';ctx.fillText('SOFT',550,370);
  } else {
    ctx.fillStyle=p[1];for(let i=0;i<11;i++){ctx.fillRect(i*110,350+Math.sin(i)*70,80,330);}
    ctx.strokeStyle=p[2];ctx.lineWidth=8;for(let i=0;i<25;i++){const x=Math.random()*1100;const y=Math.random()*550;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-40,y+110);ctx.stroke();}
  }
  ctx.globalAlpha=.16;for(let i=0;i<2500;i++){ctx.fillStyle=Math.random()>.5?'#fff':'#000';ctx.fillRect(Math.random()*1100,Math.random()*680,1,1);}ctx.globalAlpha=1;
  ctx.fillStyle=index===2?'#111':'#fff';ctx.font='18px monospace';ctx.textAlign='left';ctx.fillText(`0${index+1} / ${title.toUpperCase()}`,28,38);
  return element;
}

export function projectTexture(index, title) {
  return texture(makeProjectCanvas(index, title));
}

export function playgroundPosterTexture() {
  const [element, ctx] = canvas(700, 850);
  const glow=ctx.createRadialGradient(350,380,30,350,380,450);glow.addColorStop(0,'#a4d75c');glow.addColorStop(.55,'#38552c');glow.addColorStop(1,'#071009');ctx.fillStyle=glow;ctx.fillRect(0,0,700,850);
  ctx.strokeStyle='#b7c8a8';ctx.lineWidth=5;
  for(let i=0;i<10;i++){const x=150+(i%5)*95;const y=180+Math.floor(i/5)*140;ctx.beginPath();ctx.moveTo(350,700);ctx.quadraticCurveTo(x,y+100,x,y);ctx.stroke();ctx.fillStyle='#aebbaa';ctx.beginPath();ctx.ellipse(x,y,70,35,-.2+i*.1,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-50,y);ctx.lineTo(x+50,y);ctx.stroke();}
  ctx.fillStyle='#eaf1df';ctx.font='18px monospace';ctx.fillText('DESKTODO / BUILD 01',30,40);
  return texture(element);
}
