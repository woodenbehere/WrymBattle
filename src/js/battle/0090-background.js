/* ---------- background ---------- */
function makeBg() {
  const b = bg.getContext('2d');
  let g = b.createLinearGradient(0, 0, 0, 48);
  g.addColorStop(0, '#0f0610');
  g.addColorStop(0.65, '#2c0f16');
  g.addColorStop(1, '#62200f');
  b.fillStyle = g;
  b.fillRect(0, 0, W, 48);
  for (let i = 0; i < 34; i++) {
    b.fillStyle = `rgba(255,170,120,${rnd(0.12, 0.4)})`;
    b.fillRect(rnd(0, W) | 0, rnd(0, 28) | 0, 1, 1);
  }
  const ridge = (col, base, amp, f, ph) => {
    b.fillStyle = col;
    b.beginPath();
    b.moveTo(0, 48);
    for (let x = 0; x <= W; x += 4)
      b.lineTo(x, base - Math.abs(Math.sin(x * f + ph)) * amp * 1.6 - Math.sin(x * f * 3.1 + ph) * amp * 0.4);
    b.lineTo(W, 48);
    b.closePath();
    b.fill();
  };
  ridge('#2a1019', 34, 9, 0.045, 0);
  ridge('#1b0a11', 42, 6, 0.09, 2);
  g = b.createLinearGradient(0, 44, 0, H);
  g.addColorStop(0, '#2e1712');
  g.addColorStop(1, '#100a0b');
  b.fillStyle = g;
  b.fillRect(0, 44, W, H - 44);
  b.fillStyle = '#7a2a12';
  b.fillRect(0, 44, W, 1);
  for (let i = 0; i < 420; i++) {
    const y = rnd(46, H),
      x = rnd(0, W);
    b.fillStyle = Math.random() < 0.5 ? '#3d221b' : '#0b0607';
    b.fillRect(x | 0, y | 0, 1 + (((y - 44) / 34) | 0), 1);
  }
  b.strokeStyle = '#8a2e12';
  for (let k = 0; k < 8; k++) {
    let x = rnd(0, W),
      y = rnd(58, H);
    b.beginPath();
    b.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += rnd(-10, 10);
      y += rnd(2, 6);
      b.lineTo(x, y);
    }
    b.stroke();
  }
}
