import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

const CANVAS_COLORS = {
  projectile: { bg: '#1a1a2e', ball: '#e94560', trail: '#0f3460', ground: '#16213e', accent: '#533483', text: '#eee' },
  force: { bg: '#0d1117', object: '#58a6ff', force: '#f85149', surface: '#30363d', arrow: '#f0883e', text: '#c9d1d9' },
  circuit: { bg: '#161b22', wire: '#8b949e', component: '#58a6ff', current: '#3fb950', battery: '#d29922', text: '#c9d1d9' },
  wave: { bg: '#0d1117', wave1: '#79c0ff', wave2: '#f778ba', axis: '#484f58', label: '#c9d1d9', text: '#c9d1d9' },
  spring: { bg: '#1a1a2e', spring: '#00d2ff', mass: '#ff6b6b', anchor: '#4ecdc4', text: '#eee' }
};

function ProjectileCanvas({ animate, params = {} }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  const { angle = 45, velocity = 50, g = 9.8 } = params;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const colors = CANVAS_COLORS.projectile;

    const v0x = velocity * Math.cos((angle * Math.PI) / 180);
    const v0y = velocity * Math.sin((angle * Math.PI) / 180);
    const totalTime = (2 * v0y) / g;
    const maxH = (v0y * v0y) / (2 * g);
    const range = v0x * totalTime;

    const scaleX = (W - 80) / Math.max(range, 1);
    const scaleY = (H - 80) / Math.max(maxH, 1);
    const scale = Math.min(scaleX, scaleY, 3);

    const ox = 50;
    const oy = H - 40;

    let trail = [];

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = colors.ground;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox - 10, oy);
      ctx.lineTo(W - 10, oy);
      ctx.stroke();

      ctx.fillStyle = colors.text;
      ctx.font = '10px Inter';
      ctx.fillText('Ground Level', ox, oy + 15);

      if (t > 0) {
        ctx.strokeStyle = colors.trail;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        trail.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.setLineDash([]);

        trail.forEach((p, i) => {
          if (i % 3 === 0) {
            ctx.fillStyle = colors.accent;
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        });
      }

      const cx = ox + v0x * t * scale;
      const cy = oy - (v0y * t - 0.5 * g * t * t) * scale;

      if (cy <= oy) {
        ctx.fillStyle = colors.ball;
        ctx.shadowColor = colors.ball;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = colors.text;
        ctx.font = 'bold 10px Inter';
        ctx.fillText(`(${(v0x * t).toFixed(1)}m, ${((v0y * t - 0.5 * g * t * t)).toFixed(1)}m)`, cx + 12, cy - 8);
      }

      const velY = v0y - g * t;
      const speed = Math.sqrt(v0x * v0x + velY * velY);
      ctx.fillStyle = colors.text;
      ctx.font = '11px Inter';
      ctx.fillText(`t = ${t.toFixed(2)}s`, W - 100, 25);
      ctx.fillText(`v = ${speed.toFixed(1)} m/s`, W - 100, 42);
      ctx.fillText(`h = ${Math.max(0, v0y * t - 0.5 * g * t * t).toFixed(1)}m`, W - 100, 59);

      if (animate && t < totalTime && cy <= oy) {
        trail.push({ x: cx, y: cy });
        timeRef.current += 0.03;
        animRef.current = requestAnimationFrame(() => draw(timeRef.current));
      }
    };

    timeRef.current = 0;
    trail = [];
    draw(0);

    if (animate) {
      animRef.current = requestAnimationFrame(() => draw(timeRef.current));
    }

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [animate, angle, velocity, g]);

  return <canvas ref={canvasRef} width={400} height={200} className="w-full h-48 rounded-xl" />;
}

function ForceCanvas({ animate, params = {} }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  const { mass = 10, force = 20, friction = 0.3, angle = 0 } = params;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const colors = CANVAS_COLORS.force;

    let offset = 0;
    const gravForce = mass * 9.8;
    const normalForce = gravForce * Math.cos((angle * Math.PI) / 180);
    const frictionForce = friction * normalForce;
    const netForce = force - frictionForce;
    const accel = netForce / mass;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, W, H);

      const groundY = H - 50;
      ctx.fillStyle = colors.surface;
      ctx.fillRect(0, groundY, W, 50);

      ctx.strokeStyle = '#484f58';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      const boxW = 60;
      const boxH = 50;
      const boxX = W / 2 - boxW / 2 + offset;
      const boxY = groundY - boxH;

      ctx.fillStyle = colors.object;
      ctx.shadowColor = colors.object;
      ctx.shadowBlur = 10;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.shadowBlur = 0;

      ctx.fillStyle = colors.text;
      ctx.font = 'bold 12px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`${mass}kg`, boxX + boxW / 2, boxY + boxH / 2 + 4);

      const arrowLen = Math.min(Math.abs(force) * 1.5, 80);
      if (force > 0) {
        ctx.strokeStyle = colors.force;
        ctx.fillStyle = colors.force;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(boxX + boxW + 5, boxY + boxH / 2);
        ctx.lineTo(boxX + boxW + 5 + arrowLen, boxY + boxH / 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(boxX + boxW + 5 + arrowLen, boxY + boxH / 2);
        ctx.lineTo(boxX + boxW + arrowLen - 5, boxY + boxH / 2 - 8);
        ctx.lineTo(boxX + boxW + arrowLen - 5, boxY + boxH / 2 + 8);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = colors.text;
        ctx.font = '10px Inter';
        ctx.fillText(`F=${force}N`, boxX + boxW + arrowLen / 2 + 5, boxY + boxH / 2 - 12);
      }

      const gravArrowLen = Math.min(gravForce * 0.8, 60);
      ctx.strokeStyle = '#3fb950';
      ctx.fillStyle = '#3fb950';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX + boxW / 2, boxY + boxH + 5);
      ctx.lineTo(boxX + boxW / 2, boxY + boxH + 5 + gravArrowLen);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(boxX + boxW / 2, boxY + boxH + 5 + gravArrowLen);
      ctx.lineTo(boxX + boxW / 2 - 6, boxY + boxH + gravArrowLen - 3);
      ctx.lineTo(boxX + boxW / 2 + 6, boxY + boxH + gravArrowLen - 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.text;
      ctx.font = '9px Inter';
      ctx.fillText(`W=${gravForce.toFixed(1)}N`, boxX + boxW / 2 + 30, boxY + boxH + gravArrowLen / 2 + 15);

      ctx.fillStyle = colors.text;
      ctx.font = '11px Inter';
      ctx.textAlign = 'left';
      ctx.fillText(`Net Force: ${netForce.toFixed(1)}N`, 10, 25);
      ctx.fillText(`Acceleration: ${accel.toFixed(2)} m/s²`, 10, 42);
      ctx.fillText(`Friction: ${frictionForce.toFixed(1)}N`, 10, 59);

      if (animate) {
        offset += accel * 0.15;
        if (boxX + boxW > W + 20) offset = 0;
        animRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
    if (animate) animRef.current = requestAnimationFrame(draw);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [animate, mass, force, friction, angle]);

  return <canvas ref={canvasRef} width={400} height={200} className="w-full h-48 rounded-xl" />;
}

function CircuitCanvas({ animate, params = {} }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const phaseRef = useRef(0);

  const { voltage = 12, resistance = 4 } = params;
  const current = voltage / resistance;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const colors = CANVAS_COLORS.circuit;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2;
      const r = 70;

      ctx.strokeStyle = colors.wire;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.rect(cx - r, cy - r / 2, r * 2, r);
      ctx.stroke();

      ctx.fillStyle = colors.battery;
      ctx.shadowColor = colors.battery;
      ctx.shadowBlur = 8;
      ctx.fillRect(cx - r - 5, cy - 15, 10, 30);
      ctx.shadowBlur = 0;
      ctx.fillStyle = colors.text;
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`${voltage}V`, cx - r - 5, cy + 30);

      ctx.fillStyle = colors.component;
      ctx.shadowColor = colors.component;
      ctx.shadowBlur = 8;
      ctx.fillRect(cx + r - 8, cy - 20, 16, 40);
      ctx.shadowBlur = 0;
      ctx.fillStyle = colors.text;
      ctx.fillText(`${resistance}Ω`, cx + r, cy + 35);

      if (animate) {
        const dotCount = 8;
        const perimeter = 2 * (r * 2 + r);
        for (let i = 0; i < dotCount; i++) {
          const pos = ((phaseRef.current + i * (perimeter / dotCount)) % perimeter);
          let dx, dy;

          if (pos < r * 2) {
            dx = cx - r + pos;
            dy = cy - r / 2;
          } else if (pos < r * 2 + r) {
            dx = cx + r;
            dy = cy - r / 2 + (pos - r * 2);
          } else if (pos < r * 4 + r) {
            dx = cx + r - (pos - r * 2 - r);
            dy = cy + r / 2;
          } else {
            dx = cx - r;
            dy = cy + r / 2 - (pos - r * 4 - r);
          }

          ctx.fillStyle = colors.current;
          ctx.shadowColor = colors.current;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(dx, dy, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        phaseRef.current += 2;
        animRef.current = requestAnimationFrame(draw);
      }

      ctx.fillStyle = colors.text;
      ctx.font = '11px Inter';
      ctx.textAlign = 'left';
      ctx.fillText(`I = V/R = ${voltage}/${resistance} = ${current.toFixed(2)}A`, 10, 25);
      ctx.fillText(`P = VI = ${(voltage * current).toFixed(2)}W`, 10, 42);
      ctx.fillText(`V = IR = ${current.toFixed(2)}×${resistance} = ${(current * resistance).toFixed(2)}V`, 10, 59);
    };

    draw();
    if (animate) animRef.current = requestAnimationFrame(draw);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [animate, voltage, resistance, current]);

  return <canvas ref={canvasRef} width={400} height={200} className="w-full h-48 rounded-xl" />;
}

function WaveCanvas({ animate, params = {} }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const phaseRef = useRef(0);

  const { frequency = 2, amplitude = 40, wavelength = 100 } = params;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const colors = CANVAS_COLORS.wave;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, W, H);

      const cy = H / 2;

      ctx.strokeStyle = colors.axis;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(W, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = colors.wave1;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x < W; x++) {
        const y = cy + amplitude * Math.sin((2 * Math.PI * x) / wavelength - phaseRef.current);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = colors.wave2;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      for (let x = 0; x < W; x++) {
        const y = cy + (amplitude * 0.6) * Math.sin((2 * Math.PI * x) / (wavelength * 1.5) - phaseRef.current * 0.8);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = colors.label;
      ctx.font = '10px Inter';
      ctx.fillText(`A = ${amplitude}px`, 10, 25);
      ctx.fillText(`λ = ${wavelength}px`, 10, 42);
      ctx.fillText(`f = ${frequency}Hz`, 10, 59);
      ctx.fillText(`T = ${(1 / frequency).toFixed(2)}s`, 10, 76);

      ctx.fillStyle = colors.wave1;
      ctx.beginPath();
      ctx.arc(W / 2, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      if (animate) {
        phaseRef.current += 0.05;
        animRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
    if (animate) animRef.current = requestAnimationFrame(draw);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [animate, frequency, amplitude, wavelength]);

  return <canvas ref={canvasRef} width={400} height={200} className="w-full h-48 rounded-xl" />;
}

function SpringCanvas({ animate, params = {} }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  const { k = 50, mass = 2, damping = 0.1 } = params;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const colors = CANVAS_COLORS.spring;

    const omega = Math.sqrt(k / mass);
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, W, H);

      const anchorX = 50;
      const anchorY = H / 2;
      const equilibriumX = W / 2;
      const displacement = 60 * Math.cos(omega * t) * Math.exp(-damping * t);
      const massX = equilibriumX + displacement;

      ctx.fillStyle = colors.anchor;
      ctx.fillRect(anchorX - 5, anchorY - 40, 10, 80);

      ctx.strokeStyle = colors.spring;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const segments = 12;
      const segLen = (massX - anchorX - 10) / segments;
      let sx = anchorX + 10;
      ctx.moveTo(sx, anchorY);
      for (let i = 0; i < segments; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        ctx.lineTo(sx + segLen * 0.5, anchorY + dir * 15);
        sx += segLen;
        ctx.lineTo(sx, anchorY);
      }
      ctx.stroke();

      const massSize = 15 + mass * 3;
      ctx.fillStyle = colors.mass;
      ctx.shadowColor = colors.mass;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(massX, anchorY, massSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`${mass}kg`, massX, anchorY + 4);

      ctx.strokeStyle = '#484f58';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(equilibriumX, anchorY - 60);
      ctx.lineTo(equilibriumX, anchorY + 60);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#8b949e';
      ctx.font = '9px Inter';
      ctx.fillText('eq', equilibriumX, anchorY - 65);

      ctx.fillStyle = colors.text;
      ctx.font = '11px Inter';
      ctx.textAlign = 'left';
      ctx.fillText(`x = ${displacement.toFixed(1)} units`, 10, 25);
      ctx.fillText(`ω = √(k/m) = ${omega.toFixed(2)} rad/s`, 10, 42);
      ctx.fillText(`F = -kx = ${(-k * displacement / 50).toFixed(1)}N`, 10, 59);

      if (animate) {
        timeRef.current += 0.05;
        animRef.current = requestAnimationFrame(() => draw(timeRef.current));
      }
    };

    timeRef.current = 0;
    draw(0);
    if (animate) animRef.current = requestAnimationFrame(() => draw(timeRef.current));

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [animate, k, mass, damping]);

  return <canvas ref={canvasRef} width={400} height={200} className="w-full h-48 rounded-xl" />;
}

const CANVAS_MAP = {
  projectile: ProjectileCanvas,
  force: ForceCanvas,
  circuit: CircuitCanvas,
  wave: WaveCanvas,
  spring: SpringCanvas
};

export default function PhysicsCanvas({ type = 'projectile', params = {}, animate = true }) {
  const CanvasComponent = CANVAS_MAP[type] || ProjectileCanvas;
  const [isPlaying, setIsPlaying] = useState(animate);

  const handleToggle = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative rounded-2xl overflow-hidden border border-white/20 shadow-lg"
    >
      <CanvasComponent animate={isPlaying} params={params} />
      <button
        onClick={handleToggle}
        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white text-sm hover:bg-black/60 transition-colors"
      >
        {isPlaying ? '⏸' : '▶'}
      </button>
      <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-black/40 backdrop-blur-sm">
        <span className="text-[10px] text-white/80 font-medium capitalize">{type} Simulation</span>
      </div>
    </motion.div>
  );
}
