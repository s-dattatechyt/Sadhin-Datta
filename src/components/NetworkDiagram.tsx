import React, { useEffect, useState } from 'react';

type DiagramKind = 'bgp-core' | 'gpon-olt' | 'mikrotik-edge' | 'monitoring-stack' | 'security-dmz';

interface NodeSpec {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
  detail: string;
}

const DIAGRAMS: Record<
  DiagramKind,
  { title: string; subtitle: string; nodes: NodeSpec[]; links: [string, string, string][] }
> = {
  'bgp-core': {
    title: 'Dual-Homed eBGP / iBGP Core Schematic',
    subtitle: 'RFC 5737 & RFC 6996 documentation address space',
    nodes: [
      { id: 'up1', label: 'Transit A', role: 'AS 64513', x: 95, y: 55, detail: 'eBGP Peer 192.0.2.1/30 · RPKI Validated' },
      { id: 'up2', label: 'Transit B', role: 'AS 64514', x: 385, y: 55, detail: 'eBGP Peer 198.51.100.1/30 · BFD Enabled' },
      { id: 'edge1', label: 'Edge-R1', role: 'AS 64512', x: 130, y: 155, detail: 'Core Border Router · Loopback 203.0.113.1/32' },
      { id: 'edge2', label: 'Edge-R2', role: 'AS 64512', x: 350, y: 155, detail: 'Core Border Router · Loopback 203.0.113.2/32' },
      { id: 'bras', label: 'BRAS / Agg', role: 'OSPF Area 0', x: 240, y: 245, detail: 'Subscriber Aggregate 203.0.113.0/24 & 2001:db8::/32' },
    ],
    links: [
      ['up1', 'edge1', 'eBGP + BFD'],
      ['up2', 'edge2', 'eBGP + BFD'],
      ['edge1', 'edge2', 'iBGP Mesh'],
      ['edge1', 'bras', '10G LACP'],
      ['edge2', 'bras', '10G LACP'],
    ],
  },
  'gpon-olt': {
    title: 'GPON OLT Access & Optical Distribution Schematic',
    subtitle: 'Class B+ / C+ optical link architecture',
    nodes: [
      { id: 'bras', label: 'PPPoE BRAS', role: 'S-VLAN 100', x: 110, y: 65, detail: 'LACP 2x10G Trunk · RADIUS Accounting' },
      { id: 'agg', label: 'Agg Switch', role: 'QinQ Core', x: 360, y: 65, detail: 'Storm Control + Management Isolation VLAN' },
      { id: 'olt', label: 'GPON OLT', role: 'PON 0/1..16', x: 240, y: 155, detail: 'DBA Profiles · Tx +3.5 dBm Nominal' },
      { id: 'split', label: '1:32 Splitter', role: 'ODN (-17.5dB)', x: 130, y: 245, detail: 'SC/APC Passive Optical Distribution' },
      { id: 'ont', label: 'Subscriber ONT', role: 'Rx -19 dBm', x: 350, y: 245, detail: 'OMCI Service Template · C-VLAN 100' },
    ],
    links: [
      ['bras', 'agg', '10G SFP+'],
      ['agg', 'olt', 'LACP Trunk'],
      ['olt', 'split', '1490nm / 1310nm'],
      ['split', 'ont', 'Drop Fiber'],
    ],
  },
  'mikrotik-edge': {
    title: 'MikroTik CCR PPPoE BRAS & Bastion Isolation',
    subtitle: 'Control-plane hardening & subscriber routing',
    nodes: [
      { id: 'noc', label: 'NOC Bastion', role: '192.0.2.0/28', x: 95, y: 60, detail: 'Authorized SSH / Winbox / API Management' },
      { id: 'rad', label: 'FreeRADIUS', role: '192.0.2.10', x: 385, y: 60, detail: 'Auth + CoA + Interim Accounting' },
      { id: 'ccr', label: 'CCR BRAS', role: 'RouterOS v7', x: 240, y: 155, detail: 'MTU 1492 / MSS 1452 · IPv6 PD Pool' },
      { id: 'vlan', label: 'Access VLANs', role: '802.1Q', x: 240, y: 245, detail: 'Isolated Subscriber L2 Broadcast Domains' },
    ],
    links: [
      ['noc', 'ccr', 'Mgmt ACL'],
      ['rad', 'ccr', 'RADIUS/UDP'],
      ['ccr', 'vlan', 'PPPoE Sessions'],
    ],
  },
  'monitoring-stack': {
    title: 'Carrier POP Telemetry & Oxidized Pipeline',
    subtitle: 'Read-only SNMPv3 polling & Git config diffs',
    nodes: [
      { id: 'core', label: 'Core & Edge', role: 'Routers', x: 110, y: 65, detail: 'BGP Exporter + SNMPv3 authPriv' },
      { id: 'olt', label: 'OLT Chassis', role: 'Optical DOM', x: 360, y: 65, detail: 'PON Interface Rx/Tx Telemetry' },
      { id: 'prom', label: 'Prometheus', role: 'Metrics + Alerts', x: 120, y: 225, detail: 'Threshold Alerting for BGP & Rx Power' },
      { id: 'ox', label: 'Oxidized', role: 'Config Backup', x: 360, y: 225, detail: 'Automated Daily Git Config Versioning' },
    ],
    links: [
      ['core', 'prom', 'SNMP / Metrics'],
      ['olt', 'prom', 'Optical DOM'],
      ['core', 'ox', 'SSH Diffs'],
      ['olt', 'ox', 'CLI Snapshot'],
    ],
  },
  'security-dmz': {
    title: 'Control-Plane Policing & RTBH Security Boundary',
    subtitle: 'Edge filtering & anti-spoofing architecture',
    nodes: [
      { id: 'wan', label: 'External Peers', role: 'Untrusted', x: 100, y: 65, detail: 'BCP38 uRPF + Bogon Drop Filters' },
      { id: 'rtbh', label: 'RTBH Trigger', role: 'Community', x: 380, y: 65, detail: 'Blackhole /32 Victim Route Signaling' },
      { id: 'copp', label: 'Edge CoPP', role: 'Rate Limiter', x: 240, y: 155, detail: 'Protects BGP/OSPF CPU Queues' },
      { id: 'core', label: 'Internal Core', role: 'Mgmt VRF', x: 240, y: 245, detail: 'Out-of-Band Bastion & Logging' },
    ],
    links: [
      ['wan', 'copp', 'uRPF Strict'],
      ['rtbh', 'copp', 'BGP FlowSpec/RTBH'],
      ['copp', 'core', 'Clean Transit'],
    ],
  },
};

export function NetworkDiagram({
  kind = 'bgp-core',
  compact = false,
}: {
  kind?: DiagramKind;
  compact?: boolean;
}) {
  const spec = DIAGRAMS[kind] || DIAGRAMS['bgp-core'];
  const [selectedId, setSelectedId] = useState<string>(spec.nodes[0]?.id || '');

  useEffect(() => {
    setSelectedId(spec.nodes[0]?.id || '');
  }, [kind, spec.nodes]);

  const selectedNode = spec.nodes.find((n) => n.id === selectedId) || spec.nodes[0];

  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

  return (
    <div className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-3 border-b border-[#EAE0D5] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#131A24] dark:text-slate-100">{spec.title}</p>
          {!compact && (
            <p className="text-[11px] text-[#6B5E53] dark:text-slate-400">{spec.subtitle}</p>
          )}
        </div>
        <span className="text-[11px] font-mono text-[#B06F42] dark:text-[#DC9666] shrink-0">
          Interactive Node View
        </span>
      </div>

      <div className="p-3 bg-[#FAF7F2] dark:bg-slate-950/60">
        <svg
          viewBox="0 0 480 295"
          className="w-full h-auto"
          role="img"
          aria-label={spec.title}
        >
          {/* Subtle technical grid */}
          <defs>
            <pattern id={`grid-${kind}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="currentColor"
                className="text-[#E6DACB]/75 dark:text-slate-800/70"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="480" height="295" fill={`url(#grid-${kind})`} />

          {/* Links */}
          {spec.links.map(([fromId, toId, linkLabel], idx) => {
            const from = nodeMap.get(fromId);
            const to = nodeMap.get(toId);
            if (!from || !to) return null;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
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
                  x={midX - 34}
                  y={midY - 9}
                  width="68"
                  height="16"
                  rx="3"
                  className="fill-white dark:fill-slate-900 stroke-[#DFD2C3] dark:stroke-slate-700"
                  strokeWidth="0.75"
                />
                <text
                  x={midX}
                  y={midY + 2}
                  textAnchor="middle"
                  className="fill-[#4D4740] dark:fill-slate-300 text-[9px] font-mono"
                >
                  {linkLabel}
                </text>
              </g>
            );
          })}

          {/* Interactive Nodes */}
          {spec.nodes.map((node) => {
            const active = node.id === selectedNode?.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${node.label} (${node.role})`}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="-64"
                  y="-24"
                  width="128"
                  height="48"
                  rx="8"
                  className={
                    active
                      ? 'fill-[#131A24] stroke-[#B06F42] dark:fill-[#B06F42] dark:stroke-[#DC9666]'
                      : 'fill-white dark:fill-slate-900 stroke-[#D6C7B7] dark:stroke-slate-700 hover:stroke-[#B06F42]'
                  }
                  strokeWidth={active ? '1.75' : '1.2'}
                />
                <text
                  x="0"
                  y="-3"
                  textAnchor="middle"
                  className={
                    active
                      ? 'fill-[#FAF7F2] text-[11px] font-semibold'
                      : 'fill-[#131A24] dark:fill-slate-100 text-[11px] font-semibold'
                  }
                >
                  {node.label}
                </text>
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  className={
                    active
                      ? 'fill-[#EBD8C3] dark:fill-[#FAF7F2] text-[9.5px] font-mono'
                      : 'fill-[#6B5E53] dark:fill-slate-400 text-[9.5px] font-mono'
                  }
                >
                  {node.role}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedNode && (
        <div className="px-4 py-2.5 border-t border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#131A24] dark:text-slate-100">
            {selectedNode.label}
          </span>
          <span className="font-mono text-[#4D4740] dark:text-slate-300">
            {selectedNode.detail}
          </span>
        </div>
      )}
    </div>
  );
}
