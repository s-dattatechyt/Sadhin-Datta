export type LabCategory =
  | 'Foundations'
  | 'Switching & VLANs'
  | 'Routing & NAT'
  | 'ISP / MikroTik';

export interface LabNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
}

export interface LabLink {
  from: string;
  to: string;
  label: string;
}

export interface LabStep {
  title: string;
  detail: string;
}

export interface BeginnerNetworkingLab {
  id: string;
  number: string;
  title: string;
  category: LabCategory;
  difficulty: 'Beginner' | 'Medium';
  estimatedMinutes: number;
  goal: string;
  plainEnglishSummary: string;
  topologyNodes: LabNode[];
  topologyLinks: LabLink[];
  steps: LabStep[];
  cliPlatform: string;
  cliCommands: string;
  expectedOutput: string;
  supportsSubnetCalculator?: boolean;
}

export const BEGINNER_NETWORKING_LABS: BeginnerNetworkingLab[] = [
  {
    id: 'lab-ipv4-subnetting',
    number: 'LAB 01',
    title: 'IPv4 Subnetting & CIDR Basics',
    category: 'Foundations',
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    goal: 'Understand how a CIDR prefix (/24, /26, /30) splits an IPv4 network into Network ID, usable host IPs, and Broadcast address.',
    plainEnglishSummary:
      'Think of an IP address like a street address: the subnet mask tells devices which part identifies the neighborhood (Network ID) and which part identifies individual houses (Usable Hosts).',
    topologyNodes: [
      { id: 'gw', label: 'Gateway Router', sublabel: '192.0.2.1 /26', x: 95, y: 80 },
      { id: 'sw', label: 'Office Switch', sublabel: 'Broadcast Domain', x: 240, y: 80 },
      { id: 'pc1', label: 'Host A', sublabel: '192.0.2.10', x: 165, y: 185 },
      { id: 'pc2', label: 'Host B', sublabel: '192.0.2.62', x: 315, y: 185 },
    ],
    topologyLinks: [
      { from: 'gw', to: 'sw', label: 'Gateway' },
      { from: 'sw', to: 'pc1', label: 'Host #9' },
      { from: 'sw', to: 'pc2', label: 'Last Host' },
    ],
    steps: [
      {
        title: 'Pick a prefix length',
        detail: 'Use /24 for a typical LAN (254 hosts), /26 for a 62-host department, or /30 for a 2-host router link.',
      },
      {
        title: 'Reserve the first and last IP',
        detail: 'The very first IP (.0 in /24) is the Network ID and the very last IP (.255 in /24) is Broadcast—hosts never use them.',
      },
      {
        title: 'Verify host reachability',
        detail: 'Assign two hosts inside the usable range with the exact same subnet mask and test connectivity with ping.',
      },
    ],
    cliPlatform: 'RouterOS / Linux Verification',
    cliCommands: `# Assign Gateway IP inside 192.0.2.0/26 subnet
/ip address add address=192.0.2.1/26 interface=ether2

# Verify subnet mask and network calculation
/ip address print where interface=ether2`,
    expectedOutput: `Flags: D - DYNAMIC
Columns: ADDRESS, NETWORK, INTERFACE
# ADDRESS        NETWORK    INTERFACE
0 192.0.2.1/26   192.0.2.0  ether2`,
    supportsSubnetCalculator: true,
  },
  {
    id: 'lab-vlan-switching',
    number: 'LAB 02',
    title: 'Switch VLAN Segmentation & 802.1Q Trunking',
    category: 'Switching & VLANs',
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    goal: 'Separate Staff PCs (VLAN 10) and Guest PCs (VLAN 20) on a single Layer-2 switch and carry both VLANs over one trunk cable.',
    plainEnglishSummary:
      'VLANs let one physical switch act like two isolated virtual switches. Access ports belong to one VLAN only, while a Trunk port carries tagged traffic for multiple VLANs to the router.',
    topologyNodes: [
      { id: 'rtr', label: 'Gateway Router', sublabel: 'VLAN 10 & 20', x: 240, y: 45 },
      { id: 'sw', label: 'Access Switch', sublabel: '802.1Q Bridge', x: 240, y: 125 },
      { id: 'staff', label: 'Staff PC', sublabel: 'Access VLAN 10', x: 115, y: 205 },
      { id: 'guest', label: 'Guest PC', sublabel: 'Access VLAN 20', x: 365, y: 205 },
    ],
    topologyLinks: [
      { from: 'rtr', to: 'sw', label: 'Trunk (10,20)' },
      { from: 'sw', to: 'staff', label: 'Untagged 10' },
      { from: 'sw', to: 'guest', label: 'Untagged 20' },
    ],
    steps: [
      {
        title: 'Create VLAN 10 and VLAN 20',
        detail: 'Define named VLANs in the switch database so frames can be tagged cleanly.',
      },
      {
        title: 'Assign Access ports to end devices',
        detail: 'Place Staff PC port in VLAN 10 and Guest PC port in VLAN 20 so their broadcast traffic stays separated.',
      },
      {
        title: 'Configure the uplink Trunk port',
        detail: 'Set the port facing the router to 802.1Q trunk mode allowing VLANs 10 and 20.',
      },
    ],
    cliPlatform: 'Cisco IOS Switch Lab',
    cliCommands: `configure terminal
vlan 10
 name STAFF_LAN
vlan 20
 name GUEST_WIFI
interface FastEthernet0/1
 switchport mode access
 switchport access vlan 10
interface FastEthernet0/2
 switchport mode access
 switchport access vlan 20
interface GigabitEthernet0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20
end`,
    expectedOutput: `Switch# show vlan brief
10   STAFF_LAN   active   Fa0/1
20   GUEST_WIFI  active   Fa0/2`,
  },
  {
    id: 'lab-static-routing',
    number: 'LAB 03',
    title: 'Two-Router Static Routing & Packet Hop Flow',
    category: 'Routing & NAT',
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    goal: 'Teach Router-1 and Router-2 how to reach each other’s remote LAN across a /30 point-to-point transit link.',
    plainEnglishSummary:
      'Routers automatically know only the networks plugged directly into their ports. To reach a remote LAN behind another router, add a static route pointing to the neighbor’s next-hop IP.',
    topologyNodes: [
      { id: 'lanA', label: 'Branch A LAN', sublabel: '192.0.2.0/24', x: 75, y: 125 },
      { id: 'r1', label: 'Router-1', sublabel: '.1 / 198.51.100.1', x: 185, y: 75 },
      { id: 'r2', label: 'Router-2', sublabel: '198.51.100.2 / .1', x: 295, y: 75 },
      { id: 'lanB', label: 'Branch B LAN', sublabel: '203.0.113.0/24', x: 405, y: 125 },
    ],
    topologyLinks: [
      { from: 'lanA', to: 'r1', label: 'GW .1' },
      { from: 'r1', to: 'r2', label: '198.51.100.0/30' },
      { from: 'r2', to: 'lanB', label: 'GW .1' },
    ],
    steps: [
      {
        title: 'Configure the point-to-point /30 link',
        detail: 'Assign 198.51.100.1/30 on Router-1 and 198.51.100.2/30 on Router-2 and confirm they ping directly.',
      },
      {
        title: 'Add forward route on Router-1',
        detail: 'Point destination 203.0.113.0/24 toward next-hop 198.51.100.2.',
      },
      {
        title: 'Add return route on Router-2',
        detail: 'Routing is two-way: point 192.0.2.0/24 back to 198.51.100.1 so ping replies return.',
      },
    ],
    cliPlatform: 'MikroTik RouterOS Static Route',
    cliCommands: `# On Router-1: reach Branch B via Router-2
/ip route add dst-address=203.0.113.0/24 gateway=198.51.100.2

# On Router-2: return path to Branch A via Router-1
/ip route add dst-address=192.0.2.0/24 gateway=198.51.100.1`,
    expectedOutput: `[admin@Router-1] > ping 203.0.113.10 count=3
  SEQ HOST           SIZE TTL TIME
    0 203.0.113.10     56  63 1ms
    1 203.0.113.10     56  63 1ms
    2 203.0.113.10     56  63 1ms`,
  },
  {
    id: 'lab-mikrotik-dhcp-nat',
    number: 'LAB 04',
    title: 'MikroTik DHCP Server & Masquerade NAT Gateway',
    category: 'ISP / MikroTik',
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    goal: 'Turn a clean MikroTik router into a working home/ISP CPE gateway with automatic client IP assignment and internet NAT.',
    plainEnglishSummary:
      'Most client devices expect automatic IP addresses via DHCP and need Source NAT (masquerade) so private LAN traffic shares the router’s single WAN IP cleanly.',
    topologyNodes: [
      { id: 'isp', label: 'ISP Uplink', sublabel: 'WAN (ether1)', x: 85, y: 110 },
      { id: 'mt', label: 'MikroTik CPE', sublabel: 'DHCP + SrcNAT', x: 240, y: 110 },
      { id: 'client', label: 'Client Laptop', sublabel: 'Auto IP via DHCP', x: 395, y: 110 },
    ],
    topologyLinks: [
      { from: 'isp', to: 'mt', label: 'DHCP Client' },
      { from: 'mt', to: 'client', label: '192.0.2.10-254' },
    ],
    steps: [
      {
        title: 'Request WAN IP on ether1',
        detail: 'Enable a DHCP client on ether1 to receive uplink IP, default gateway, and DNS from the ISP.',
      },
      {
        title: 'Assign LAN Gateway & DHCP Pool',
        detail: 'Give bridge-lan 192.0.2.1/24 and create a DHCP pool (.10–.254) so laptops get gateway and DNS automatically.',
      },
      {
        title: 'Enable Masquerade NAT rule',
        detail: 'Add one srcnat masquerade rule for out-interface=ether1 so LAN hosts can reach external servers.',
      },
    ],
    cliPlatform: 'MikroTik RouterOS v7',
    cliCommands: `# 1. Receive WAN IP automatically
/ip dhcp-client add interface=ether1 disabled=no

# 2. Set LAN Gateway & DHCP Pool
/ip address add address=192.0.2.1/24 interface=bridge-lan
/ip pool add name=lan-pool ranges=192.0.2.10-192.0.2.254
/ip dhcp-server add name=lan-dhcp interface=bridge-lan address-pool=lan-pool disabled=no
/ip dhcp-server network add address=192.0.2.0/24 gateway=192.0.2.1 dns-server=192.0.2.1

# 3. Enable Outbound Internet NAT
/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade`,
    expectedOutput: `[admin@CPE-Lab] > /ip dhcp-server lease print
# ADDRESS       MAC-ADDRESS        STATUS
0 192.0.2.254   00:00:5E:00:53:10  bound`,
  },
  {
    id: 'lab-ospf-single-area',
    number: 'LAB 05',
    title: 'Single-Area OSPFv2 Adjacency (Area 0) Between Two Routers',
    category: 'Routing & NAT',
    difficulty: 'Medium',
    estimatedMinutes: 30,
    goal: 'Replace manual static routes with automatic Single-Area OSPF route exchange across a point-to-point link.',
    plainEnglishSummary:
      'Instead of typing static routes every time a new office LAN is added, OSPF lets neighboring routers share connected subnets automatically inside Area 0 while keeping user-facing ports passive.',
    topologyNodes: [
      { id: 'lan1', label: 'LAN-1 Passive', sublabel: '192.0.2.0/24', x: 75, y: 125 },
      { id: 'r1', label: 'Router-1', sublabel: 'RID 203.0.113.1', x: 185, y: 75 },
      { id: 'r2', label: 'Router-2', sublabel: 'RID 203.0.113.2', x: 295, y: 75 },
      { id: 'lan2', label: 'LAN-2 Passive', sublabel: '203.0.113.0/25', x: 405, y: 125 },
    ],
    topologyLinks: [
      { from: 'lan1', to: 'r1', label: 'Passive' },
      { from: 'r1', to: 'r2', label: 'Area 0 /30' },
      { from: 'r2', to: 'lan2', label: 'Passive' },
    ],
    steps: [
      {
        title: 'Create OSPF instance & Backbone Area 0',
        detail: 'Assign a stable /32 Router ID on each router and enable the default 0.0.0.0 backbone area.',
      },
      {
        title: 'Add point-to-point transit template',
        detail: 'Set the /30 interconnect interface to type=ptp so OSPF reaches Full state quickly without DR/BDR delay.',
      },
      {
        title: 'Mark LAN interfaces passive',
        detail: 'Add LAN subnets with passive=yes so OSPF advertises them without sending unnecessary Hello frames to client PCs.',
      },
    ],
    cliPlatform: 'MikroTik RouterOS v7 OSPF',
    cliCommands: `# On Router-1
/routing ospf instance add name=ospf-v2 router-id=203.0.113.1
/routing ospf area add name=backbone area-id=0.0.0.0 instance=ospf-v2
/routing ospf interface-template
add area=backbone interfaces=ether1-ptp type=ptp
add area=backbone interfaces=bridge-lan1 passive=yes`,
    expectedOutput: `[admin@Router-1] > /routing ospf neighbor print
INSTANCE   ADDRESS       ROUTER-ID     STATE  INTERFACE
0 ospf-v2  198.51.100.2  203.0.113.2   Full   ether1-ptp`,
  },
  {
    id: 'lab-pppoe-mss-acl',
    number: 'LAB 06',
    title: 'PPPoE Subscriber Gateway, MSS Clamping & NOC ACL',
    category: 'ISP / MikroTik',
    difficulty: 'Medium',
    estimatedMinutes: 30,
    goal: 'Deploy an ISP-style PPPoE server with MTU 1492 / TCP MSS 1452 clamping and lock router management strictly to the NOC prefix.',
    plainEnglishSummary:
      'Broadband PPPoE adds an 8-byte header to packets. Clamping TCP MSS avoids broken HTTPS loads, while input firewall rules keep Winbox and SSH open only for trusted NOC technicians.',
    topologyNodes: [
      { id: 'noc', label: 'NOC Bastion', sublabel: '203.0.113.0/28', x: 85, y: 70 },
      { id: 'bras', label: 'RouterOS BRAS', sublabel: 'PPPoE + Input ACL', x: 240, y: 110 },
      { id: 'onu', label: 'FTTH ONT/Router', sublabel: 'MTU 1492 PPPoE', x: 395, y: 110 },
    ],
    topologyLinks: [
      { from: 'noc', to: 'bras', label: 'Winbox/SSH Allowed' },
      { from: 'bras', to: 'onu', label: '198.51.100.10-250' },
    ],
    steps: [
      {
        title: 'Create PPP profile with change-tcp-mss=yes',
        detail: 'Assign local gateway IP, remote subscriber pool, and automatic MSS clamping.',
      },
      {
        title: 'Enable PPPoE server with 1492 MTU/MRU',
        detail: 'Bind the PPPoE service to the access VLAN interface using PAP/CHAP authentication.',
      },
      {
        title: 'Harden the input firewall chain',
        detail: 'Accept established/related and NOC subnet management ports, then drop public DNS and wildcard input.',
      },
    ],
    cliPlatform: 'MikroTik RouterOS v7 BRAS Lab',
    cliCommands: `/ip pool add name=pppoe-pool ranges=198.51.100.10-198.51.100.250
/ppp profile add name=broadband local-address=198.51.100.1 \\
    remote-address=pppoe-pool change-tcp-mss=yes
/interface pppoe-server server add service-name=ftth-pppoe \\
    interface=vlan100 max-mtu=1492 max-mru=1492 default-profile=broadband disabled=no

/ip firewall filter
add chain=input connection-state=established,related action=accept
add chain=input src-address=203.0.113.0/28 protocol=tcp dst-port=22,8291 action=accept
add chain=input action=drop`,
    expectedOutput: `[admin@BRAS-Lab] > /ppp active print
# NAME       SERVICE  CALLER-ID          ADDRESS
0 user-ftth  pppoe    00:00:5E:00:53:22  198.51.100.249`,
  },
];
