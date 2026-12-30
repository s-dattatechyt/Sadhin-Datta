import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Layers,
  Terminal,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  BEGINNER_NETWORKING_LABS,
  type BeginnerNetworkingLab,
  type LabCategory,
} from '../data/networkingLabs';
import { calculateSubnetLabInfo } from '../utils/portfolioLogic';

const LAB_CATEGORIES: ('All' | LabCategory)[] = [
  'All',
  'Foundations',
  'Switching & VLANs',
  'Routing & NAT',
  'ISP / MikroTik',
];

const SUBNET_PRESETS = [
  { label: 'LAN /24 (254 hosts)', ip: '192.0.2.1', cidr: 24 },
  { label: 'Dept /26 (62 hosts)', ip: '192.0.2.45', cidr: 26 },
  { label: 'Mgmt /28 (14 hosts)', ip: '203.0.113.19', cidr: 28 },
  { label: 'Link /30 (2 hosts)', ip: '198.51.100.5', cidr: 30 },
];

function InteractiveSubnetCalculator() {
  const [ipInput, setIpInput] = useState('192.0.2.45');
  const [cidrInput, setCidrInput] = useState(26);

  const result = useMemo(
    () => calculateSubnetLabInfo(ipInput, cidrInput),
    [ipInput, cidrInput]
  );

  return (
    <div className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B06F42] dark:text-[#DC9666]">
            Interactive Practice Sandbox
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-[#131A24] dark:text-white">
            Beginner IPv4 Subnet &amp; CIDR Calculator
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUBNET_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setIpInput(preset.ip);
                setCidrInput(preset.cidr);
              }}
              className="px-2.5 py-1 text-[11px] font-medium rounded-full border border-[#DFD2C3] dark:border-slate-700 text-[#4D4740] dark:text-slate-300 hover:border-[#B06F42] hover:text-[#131A24] dark:hover:text-white transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
        <div className="sm:col-span-6">
          <label
            htmlFor="lab-subnet-ip"
            className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
          >
            Host IPv4 Address (RFC 5737 Lab Space)
          </label>
          <input
            id="lab-subnet-ip"
            type="text"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-[#FAF7F2]/60 dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
          />
        </div>
        <div className="sm:col-span-6">
          <label
            htmlFor="lab-subnet-cidr"
            className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
          >
            CIDR Prefix Length: <span className="font-mono text-[#B06F42] dark:text-[#DC9666]">/{cidrInput}</span>
          </label>
          <select
            id="lab-subnet-cidr"
            value={cidrInput}
            onChange={(e) => setCidrInput(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-[#FAF7F2]/60 dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
          >
            {Array.from({ length: 17 }, (_, i) => i + 16).map((prefix) => (
              <option key={prefix} value={prefix}>
                /{prefix}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!result ? (
        <p className="mt-4 text-xs font-medium text-red-600 dark:text-red-400">
          Enter a valid IPv4 address (four octets from 0 to 255, e.g. 192.0.2.45).
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Network ID', value: result.networkAddress },
            { label: 'Subnet Mask', value: result.subnetMask },
            { label: 'First Usable Host', value: result.firstUsableHost },
            { label: 'Last Usable Host', value: result.lastUsableHost },
            { label: 'Broadcast / Hosts', value: `${result.broadcastAddress} (${result.usableHosts})` },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2] dark:bg-slate-950/70 p-3 ${
                idx === 4 ? 'col-span-2 sm:col-span-3 lg:col-span-1' : ''
              }`}
            >
              <p className="text-[11px] font-medium text-[#6B5E53] dark:text-slate-400">
                {item.label}
              </p>
              <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#131A24] dark:text-slate-100 break-all">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BeginnerLabDiagram({ lab }: { lab: BeginnerNetworkingLab }) {
  const [selectedNodeId, setSelectedNodeId] = useState(lab.topologyNodes[0]?.id || '');
  const nodeMap = new Map(lab.topologyNodes.map((n) => [n.id, n]));
  const activeNode = lab.topologyNodes.find((n) => n.id === selectedNodeId) || lab.topologyNodes[0];

  return (
    <div className="rounded-xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2] dark:bg-slate-950 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#131A24] dark:text-slate-100">
          Interactive Lab Topology
        </span>
        <span className="text-[11px] font-mono text-[#B06F42] dark:text-[#DC9666]">
          Click node to inspect
        </span>
      </div>
      <div className="p-2.5">
        <svg viewBox="0 0 480 245" className="w-full h-auto" role="img" aria-label={`${lab.title} topology`}>
          {lab.topologyLinks.map((lnk, idx) => {
            const from = nodeMap.get(lnk.from);
            const to = nodeMap.get(lnk.to);
            if (!from || !to) return null;
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;
            return (
              <g key={idx}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="currentColor"
                  className="text-[#C8B9A6] dark:text-slate-700"
                  strokeWidth="1.75"
                  strokeDasharray="4 3"
                />
                <rect
                  x={mx - 36}
                  y={my - 9}
                  width="72"
                  height="16"
                  rx="4"
                  className="fill-white dark:fill-slate-900 stroke-[#DFD2C3] dark:stroke-slate-700"
                  strokeWidth="0.75"
                />
                <text
                  x={mx}
                  y={my + 2}
                  textAnchor="middle"
                  className="fill-[#4D4740] dark:fill-slate-300 text-[8.5px] font-mono"
                >
                  {lnk.label}
                </text>
              </g>
            );
          })}

          {lab.topologyNodes.map((node) => {
            const isSelected = node.id === activeNode?.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNodeId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNodeId(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${node.label}: ${node.sublabel}`}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="-58"
                  y="-22"
                  width="116"
                  height="44"
                  rx="8"
                  className={
                    isSelected
                      ? 'fill-[#131A24] stroke-[#B06F42] dark:fill-[#B06F42] dark:stroke-[#DC9666]'
                      : 'fill-white dark:fill-slate-900 stroke-[#D6C7B7] dark:stroke-slate-700 hover:stroke-[#B06F42]'
                  }
                  strokeWidth={isSelected ? '1.75' : '1.2'}
                />
                <text
                  x="0"
                  y="-3"
                  textAnchor="middle"
                  className={
                    isSelected
                      ? 'fill-[#FAF7F2] text-[10.5px] font-semibold'
                      : 'fill-[#131A24] dark:fill-slate-100 text-[10.5px] font-semibold'
                  }
                >
                  {node.label}
                </text>
                <text
                  x="0"
                  y="12"
                  textAnchor="middle"
                  className={
                    isSelected
                      ? 'fill-[#EBD8C3] text-[9px] font-mono'
                      : 'fill-[#6B5E53] dark:fill-slate-400 text-[9px] font-mono'
                  }
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {activeNode && (
        <div className="px-3.5 py-2 border-t border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-xs">
          <span className="font-semibold text-[#131A24] dark:text-slate-100">{activeNode.label}</span>
          <span className="font-mono text-[#4D4740] dark:text-slate-300">{activeNode.sublabel}</span>
        </div>
      )}
    </div>
  );
}

function LabModelCard({ lab }: { lab: BeginnerNetworkingLab }) {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const doneCount = lab.steps.filter((_, idx) => completedSteps[idx]).length;

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lab.cliCommands);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="min-w-0 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-[#131A24] text-[#FAF7F2] dark:bg-[#B06F42] font-mono font-semibold">
            {lab.number}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#F5EAE0] dark:bg-slate-800 text-[#9A5B32] dark:text-[#DC9666] font-medium">
            {lab.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-[#6B5E53] dark:text-slate-400">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {lab.estimatedMinutes} min
          </span>
        </div>
        <span className="text-xs font-medium text-[#6B5E53] dark:text-slate-400">
          {lab.category}
        </span>
      </div>

      <div>
        <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#131A24] dark:text-white">
          {lab.title}
        </h2>
        <p className="mt-2 text-sm font-medium text-[#2A2622] dark:text-slate-200 leading-relaxed">
          {lab.goal}
        </p>
        <p className="mt-2 text-xs sm:text-sm text-[#5E564E] dark:text-slate-400 leading-relaxed">
          {lab.plainEnglishSummary}
        </p>
      </div>

      <BeginnerLabDiagram lab={lab} />

      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B5E53] dark:text-slate-400">
            Guided Lab Checklist
          </h3>
          <span className="text-xs font-mono text-[#B06F42] dark:text-[#DC9666]">
            {doneCount}/{lab.steps.length} done
          </span>
        </div>
        <div className="space-y-2">
          {lab.steps.map((step, idx) => {
            const checked = Boolean(completedSteps[idx]);
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => toggleStep(idx)}
                aria-pressed={checked}
                className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border transition-colors ${
                  checked
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                    : 'border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2]/60 dark:bg-slate-950/60 hover:border-[#D4BFA8]'
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-4 h-4 text-[#9E8F81] dark:text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  <span className="block text-xs font-semibold text-[#131A24] dark:text-slate-100">
                    {idx + 1}. {step.title}
                  </span>
                  <span className="block mt-0.5 text-xs text-[#5E564E] dark:text-slate-400 leading-relaxed">
                    {step.detail}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 max-w-full rounded-xl border border-[#263142] bg-[#131A24] text-[#FAF7F2] overflow-hidden mt-auto">
        <div className="px-3.5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-[#DC9666]">
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            {lab.cliPlatform}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy CLI'}</span>
          </button>
        </div>
        <pre className="w-full max-w-full p-3.5 text-[11px] sm:text-xs font-mono leading-relaxed overflow-x-auto text-[#EAE0D5]">
          <code className="block w-max min-w-full">{lab.cliCommands}</code>
        </pre>
        <div className="px-3.5 py-2.5 border-t border-white/10 bg-black/25 min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#BDB3A8] mb-1">
            Expected Verification Output
          </p>
          <pre className="w-full max-w-full text-[11px] font-mono text-emerald-300 overflow-x-auto">
            <code className="block w-max min-w-full">{lab.expectedOutput}</code>
          </pre>
        </div>
      </div>
    </article>
  );
}

export function NetworkingLabsPage() {
  const { viewOptions, navigate } = usePortfolio();
  const pageConfig = viewOptions.pages.labs;
  const [category, setCategory] = useState<'All' | LabCategory>('All');

  const filteredLabs = useMemo(() => {
    if (category === 'All') return BEGINNER_NETWORKING_LABS;
    return BEGINNER_NETWORKING_LABS.filter((lab) => lab.category === category);
  }, [category]);

  if (!pageConfig.enabled) {
    return (
      <main className="py-20">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-10">
          <h1 className="font-editorial text-2xl font-bold text-[#131A24] dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-sm text-[#5E564E] dark:text-slate-400">
            This page is currently hidden in Global View &amp; Page Options.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors"
          >
            Return to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="py-12 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl">
          <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B06F42] dark:text-[#DC9666] mb-2">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Basic to Medium Interactive Modules</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#131A24] dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-base text-[#4D4740] dark:text-slate-300 leading-relaxed">
            {pageConfig.subtitle}
          </p>
        </div>

        <InteractiveSubnetCalculator />

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Networking lab topics">
          {LAB_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#131A24] text-[#FAF7F2] dark:bg-[#B06F42] dark:text-white'
                    : 'bg-white dark:bg-slate-900 border border-[#DFD2C3] dark:border-slate-800 text-[#4D4740] dark:text-slate-300 hover:bg-[#F3ECE2] dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div
          className={`grid gap-6 ${
            pageConfig.layout === 'grid-1' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
          }`}
        >
          {filteredLabs.map((lab) => (
            <LabModelCard key={lab.id} lab={lab} />
          ))}
        </div>
      </div>
    </main>
  );
}
