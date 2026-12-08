"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Check, Download } from "lucide-react";

type ShaderPreset = "aurora-mesh" | "cyber-grid" | "liquid-chrome" | "noir-grain";

const VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

function hexToVec3(hex: string): string {
  const clean = hex.replace("#", "");
  const r = (parseInt(clean.slice(0, 2), 16) / 255).toFixed(3);
  const g = (parseInt(clean.slice(2, 4), 16) / 255).toFixed(3);
  const b = (parseInt(clean.slice(4, 6), 16) / 255).toFixed(3);
  return `vec3(${r}, ${g}, ${b})`;
}

function buildFragmentShader(preset: ShaderPreset, primary: string, secondary: string, speed: number): string {
  const header = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform float u_time;
uniform vec2 u_resolution;
const vec3 C_PRIMARY = ${hexToVec3(primary)};
const vec3 C_SECONDARY = ${hexToVec3(secondary)};
const vec3 C_BG = vec3(0.02, 0.03, 0.09);
const float SPEED = ${speed.toFixed(2)};
`;
  const bodies: Record<ShaderPreset, string> = {
    "aurora-mesh": `float wave(vec2 uv, float freq, float phase){return sin(uv.x*freq+u_time*SPEED+phase)*0.5+0.5;}
void main(){vec2 uv=v_uv;float a=wave(uv+vec2(0.0,uv.y*1.4),4.2,0.0);float b=wave(uv.yx+vec2(uv.x*1.1,0.0),5.5,2.1);float r=smoothstep(0.15,0.92,a*b);fragColor=vec4(mix(C_BG,mix(C_PRIMARY,C_SECONDARY,uv.x),r*0.85),1.0);}`,
    "cyber-grid": `void main(){vec2 uv=(v_uv-0.5)*2.0;uv.x*=u_resolution.x/max(1.0,u_resolution.y);float h=abs(uv.y)+0.12;vec2 p=vec2(uv.x/h,1.0/h+u_time*SPEED*1.6);vec2 g=abs(fract(p-0.5)-0.5)/fwidth(p);float l=1.0-min(min(g.x,g.y),1.0);float glow=smoothstep(0.0,0.8,0.22/h);fragColor=vec4(C_BG+C_PRIMARY*l*glow+C_SECONDARY*glow*0.25,1.0);}`,
    "liquid-chrome": `void main(){vec2 uv=v_uv*2.0-1.0;float t=u_time*SPEED*0.8;for(int i=1;i<4;i++){float fi=float(i);uv.x+=0.35/fi*sin(fi*2.5*uv.y+t);uv.y+=0.35/fi*cos(fi*2.2*uv.x-t);}float s=0.5+0.5*sin(uv.x+uv.y);fragColor=vec4(mix(C_BG,mix(C_PRIMARY,C_SECONDARY,s),0.78),1.0);}`,
    "noir-grain": `float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float d=length(v_uv-vec2(0.5));float spot=smoothstep(0.75,0.05,d);float gr=(hash(v_uv*u_resolution+fract(u_time*SPEED)*100.0)-0.5)*0.06;fragColor=vec4(max(mix(C_BG,C_PRIMARY*0.6+C_SECONDARY*0.2,spot*0.55)+gr,0.0),1.0);}`,
  };
  return header + bodies[preset];
}

export default function ShaderBackdropTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preset, setPreset] = useState<ShaderPreset>("aurora-mesh");
  const [primary, setPrimary] = useState("#6366f1");
  const [secondary, setSecondary] = useState("#ec4899");
  const [speed, setSpeed] = useState(1.0);
  const [copied, setCopied] = useState(false);

  const fragCode = useMemo(
    () => buildFragmentShader(preset, primary, secondary, speed),
    [preset, primary, secondary, speed]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2");
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, fragCode);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    let raf = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (ms: number) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(gl.getUniformLocation(prog, "u_time"), reduced ? 0 : ms * 0.001);
      gl.uniform2f(gl.getUniformLocation(prog, "u_resolution"), canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [fragCode]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        {(["aurora-mesh", "cyber-grid", "liquid-chrome", "noir-grain"] as ShaderPreset[]).map((p) => (
          <button
            key={p}
            onClick={() => setPreset(p)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              preset === p ? "bg-blue-600 text-white" : "glass hover:bg-white/10"
            }`}
          >
            {p}
          </button>
        ))}
        <div className="flex items-center gap-2 ml-auto">
          <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="w-8 h-8 rounded cursor-pointer bg-transparent" title="Primary color" />
          <input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} className="w-8 h-8 rounded cursor-pointer bg-transparent" title="Secondary color" />
          <input type="range" min={0.2} max={3} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-24 accent-blue-500" title="Speed" />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={320}
        className="w-full h-56 rounded-2xl border border-white/10 bg-black"
      />

      <div className="flex flex-wrap gap-2">
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(fragCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied GLSL" : "Copy GLSL Fragment Shader"}
        </button>
        <button
          onClick={() => {
            const blob = new Blob([fragCode], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${preset}.frag`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="px-3.5 py-2 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
        >
          <Download className="w-3.5 h-3.5" /> Download .frag
        </button>
      </div>
    </div>
  );
}
