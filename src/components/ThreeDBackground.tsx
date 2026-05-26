import React, { useEffect, useRef } from 'react';

interface Milestone {
  pct: number;
  label: string;
}

interface CurveConfig {
  name: string;
  color: string;
  glowColor: string;
  yStartPct: number;
  yEndPct: number;
  freq: number;
  amp: number;
  speed: number;
  phase: number;
  milestones: Milestone[];
}

interface ThreeDBackgroundProps {
  className?: string;
}

export default function ThreeDBackground({ className = "" }: ThreeDBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, targetX: -1000, targetY: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    
    // Check screen size to simplify drawing on mobile for performance
    const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;

    // 3 elegant, flowing curves representing career paths and growth trajectories
    const curves: CurveConfig[] = [
      {
        name: 'Skills & Development',
        color: 'rgba(139, 92, 246, 0.35)', // Purple
        glowColor: 'rgba(139, 92, 246, 0.1)',
        yStartPct: 0.78,
        yEndPct: 0.38,
        freq: 0.0018,
        amp: isMobile ? 15 : 25,
        speed: 0.0006,
        phase: 0,
        milestones: [
          { pct: 0.20, label: 'Skill Set' },
          { pct: 0.55, label: 'Portfolio' },
          { pct: 0.88, label: 'Mastery' }
        ]
      },
      {
        name: 'Career Trajectory',
        color: 'rgba(59, 130, 246, 0.35)', // Blue
        glowColor: 'rgba(59, 130, 246, 0.1)',
        yStartPct: 0.68,
        yEndPct: 0.28,
        freq: 0.0012,
        amp: isMobile ? 20 : 35,
        speed: 0.0004,
        phase: Math.PI / 3,
        milestones: [
          { pct: 0.30, label: 'Resume Built' },
          { pct: 0.62, label: 'Applied' },
          { pct: 0.92, label: 'Interview' }
        ]
      },
      {
        name: 'Professional Growth',
        color: 'rgba(16, 185, 129, 0.25)', // Emerald/Green
        glowColor: 'rgba(16, 185, 129, 0.08)',
        yStartPct: 0.88,
        yEndPct: 0.48,
        freq: 0.0022,
        amp: isMobile ? 10 : 18,
        speed: 0.0008,
        phase: Math.PI / 1.5,
        milestones: [
          { pct: 0.40, label: 'Connect' },
          { pct: 0.75, label: 'Negotiate' },
          { pct: 0.96, label: 'Hired' }
        ]
      }
    ];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = -1000;
      mouseRef.current.targetY = -1000;
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    resizeCanvas();

    let time = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 1.5;

      // Smooth mouse interpolation for spotlight focus
      const mouse = mouseRef.current;
      if (mouse.targetX !== -1000) {
        if (mouse.x === -1000) {
          mouse.x = mouse.targetX;
          mouse.y = mouse.targetY;
        } else {
          mouse.x += (mouse.targetX - mouse.x) * 0.08;
          mouse.y += (mouse.targetY - mouse.y) * 0.08;
        }
      } else {
        mouse.x = -1000;
        mouse.y = -1000;
      }

      const gridSpacing = 60;
      
      // 1. Draw Faint Technical Blueprint Grid Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 0.5;

      // Horizontal lines
      for (let y = 0; y < canvas.height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Vertical lines
      for (let x = 0; x < canvas.width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // 2. Draw Blueprint Grid Coordinates at Intersections (faint design ticks)
      if (!isMobile) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.07)';
        ctx.font = '8px monospace';
        ctx.textAlign = 'left';
        
        for (let x = 120; x < canvas.width - 120; x += 240) {
          for (let y = 120; y < canvas.height - 120; y += 180) {
            // Draw a delicate intersection plus marker
            ctx.beginPath();
            ctx.moveTo(x - 3, y);
            ctx.lineTo(x + 3, y);
            ctx.moveTo(x, y - 3);
            ctx.lineTo(x, y + 3);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
            ctx.stroke();
            
            // Faint coordinate printout
            ctx.fillText(`${x},${y}`, x + 6, y + 3);
          }
        }
      }

      // 3. Draw flowing Career Progression Curves (Bezier trajectories)
      curves.forEach((c) => {
        ctx.beginPath();
        let first = true;
        
        for (let x = 0; x <= canvas.width; x += 8) {
          const xPct = x / canvas.width;
          // Upward slope formula (trends upward as it moves right)
          const yBase = canvas.height * (c.yStartPct - (c.yStartPct - c.yEndPct) * xPct);
          const y = yBase + Math.sin(x * c.freq + c.phase + time * c.speed) * c.amp;
          
          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        // Soft outer glow of curve
        ctx.strokeStyle = c.glowColor;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Sharp path line
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw milestone nodes on the trajectory path
        c.milestones.forEach((m) => {
          const x = canvas.width * m.pct;
          const xPct = m.pct;
          const yBase = canvas.height * (c.yStartPct - (c.yStartPct - c.yEndPct) * xPct);
          const y = yBase + Math.sin(x * c.freq + c.phase + time * c.speed) * c.amp;
          
          // Outer node shell
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = '#060813';
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1.5;
          ctx.fill();
          ctx.stroke();
          
          // Core node dot
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          
          // Milestone text label (formatted like structured drafting blueprints)
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.font = '9px "Inter", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`[ ${m.label.toUpperCase()} ]`, x, y - 10);
        });
      });

      // 4. Interactive Mouse Spotlight Glow
      if (mouse.x !== -1000) {
        ctx.save();
        const spotlightRadius = isMobile ? 160 : 260;
        const gradient = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, spotlightRadius);
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0.08)'); // Very soft blue focus
        gradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.03)'); // Soft violet blend
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, spotlightRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className={`absolute inset-0 pointer-events-none -z-10 bg-[#060813] overflow-hidden ${className}`}>
      {/* Premium Blurred Orbs for Ambient Mesh Gradient */}
      <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#12102e] opacity-40 blur-[130px] animate-[pulse_10s_infinite_alternate]" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-[#052e46] opacity-30 blur-[160px] animate-[pulse_12s_infinite_alternate_2s]" />
      
      {/* Interactive Blueprint Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
    </div>
  );
}


