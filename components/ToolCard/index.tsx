"use client";

import { ArrowRight, Wrench, Shield, FileText, Braces, Eye, Key, RefreshCw, Calculator, Palette, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { Tilt } from "@/components/Animations";

interface ToolCardProps {
  id: string;
  name: string;
  category: string;
  description: string;
  icon?: string;
  href: string;
}

const iconMap: Record<string, any> = {
  QrCode: Wrench,
  FileText: FileText,
  Braces: Braces,
  Key: Key,
  ShieldAlert: Shield,
  Calculator: Calculator,
  Palette: Palette,
  Type: FileText,
  RefreshCw: RefreshCw,
  Settings: Settings,
  Sparkles: Sparkles,
};

export default function ToolCard({
  id,
  name,
  category,
  description,
  icon,
  href,
}: ToolCardProps) {
  const IconComponent = icon && iconMap[icon] ? iconMap[icon] : Wrench;

  return (
    <Tilt className="h-full rounded-3xl">
      <Link
        href={href}
        className="group relative h-full flex flex-col justify-between p-6 rounded-3xl glass border border-blue-500/10 hover:border-blue-500/30 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-blue-500/5 overflow-hidden bg-white/40 dark:bg-slate-950/10"
        data-hoverable
      >
        {/* Hover Highlight Gradient */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-blue-500/0 via-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="space-y-4">
          {/* Top Panel: Category & Icon */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10">
              {category}
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/5 flex items-center justify-center border border-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-300">
              <IconComponent className="w-4 h-4" />
            </div>
          </div>

          {/* Heading and Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-base leading-tight group-hover:text-blue-500 transition-colors">
              {name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {/* Bottom panel: Action indicator */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-6 group-hover:translate-x-1 transition-transform">
          Open Sandbox <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </Link>
    </Tilt>
  );
}
