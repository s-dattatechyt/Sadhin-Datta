import type {
  AchievementItem,
  BlogPost,
  CertificationItem,
  CourseItem,
  CvVersion,
  EducationItem,
  ExperienceItem,
  GalleryItem,
  PortfolioSection,
  ProjectItem,
  SiteSettings,
  SkillItem,
  TestimonialItem,
} from '../types/portfolio';
import {
  DEFAULT_ABOUT_BIO,
  DEFAULT_ABOUT_GOALS,
  DEFAULT_ABOUT_INTERESTS,
  DEFAULT_ABOUT_JOURNEY,
  DEFAULT_ABOUT_PHILOSOPHY,
  DEFAULT_ABOUT_ROLE,
  DEFAULT_HEADLINE,
  DEFAULT_HERO_INTRO,
  UPLOADED_CV_FILE_NAME,
  UPLOADED_CV_LABEL,
  UPLOADED_CV_SIZE_BYTES,
  UPLOADED_CV_URL,
} from '../utils/portfolioLogic';

export const SEED_SITE_SETTINGS: SiteSettings = {
  id: 'global',
  siteName: 'Sadhin Datta',
  personalName: 'Sadhin Datta',
  headline: DEFAULT_HEADLINE,
  intro: DEFAULT_HERO_INTRO,
  aboutBio: DEFAULT_ABOUT_BIO,
  aboutRole: DEFAULT_ABOUT_ROLE,
  aboutJourney: DEFAULT_ABOUT_JOURNEY,
  aboutInterests: DEFAULT_ABOUT_INTERESTS,
  aboutPhilosophy: DEFAULT_ABOUT_PHILOSOPHY,
  aboutGoals: DEFAULT_ABOUT_GOALS,
  location: 'Dhaka, Bangladesh',
  availability: 'Available for On-Site Roles in Dhaka, Bangladesh and Remote Sites',
  profileImageUrl: '/assets/aistudio/midnight_editorial_portrait.jpg',
  logoUrl: '',
  faviconUrl: '',
  primaryColor: '#B06F42',
  secondaryColor: '#131A24',
  fontHeading: 'Plus Jakarta Sans',
  fontBody: 'DM Sans',
  defaultTheme: 'light',
  contactEmail: 'sadhindatta999@gmail.com',
  linkedinUrl: 'https://linkedin.com',
  githubUrl: 'https://github.com',
  websiteUrl: '',
  footerText: 'Sadhin Datta — Network Engineer ISP Infrastructure',
  seoTitle: 'Sadhin Datta — Network Engineer & ISP Infrastructure Portfolio',
  seoDescription:
    'Network engineering portfolio of Sadhin Datta (Dhaka, Bangladesh) featuring IPv4/IPv6 routing & switching, MikroTik RouterOS (MTCNA/MTCRE/MTCIPv6E), GPON OLT diagnostics, and downloadable CV.',
  ogImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
  heroPrimaryCtaLabel: 'Download CV',
  heroSecondaryCtaLabel: 'Explore Projects',
  heroShowPhoto: true,
  sampleModeNotice: '',
};

export const SEED_SECTIONS: PortfolioSection[] = [
  { id: 'sec_hero', key: 'hero', title: 'Hero Overview', subtitle: 'Primary positioning and quick recruiter actions', enabled: true, order: 1, layout: 'split' },
  { id: 'sec_about', key: 'about', title: 'About', subtitle: 'Engineering background, philosophy, and infrastructure focus', enabled: true, order: 2, layout: 'editorial' },
  { id: 'sec_skills', key: 'skills', title: 'Technical Capabilities', subtitle: 'Core basic-to-medium networking domains and day-to-day protocol stack', enabled: true, order: 3, layout: 'grid' },
  { id: 'sec_my_skills', key: 'skills', title: 'My Skills', subtitle: 'Core basic-to-medium networking skills and hands-on operational proficiency.', enabled: true, order: 4, layout: 'cards' },
  { id: 'sec_experience', key: 'experience', title: 'Professional Experience', subtitle: 'Chronological operational timeline and engineering roles', enabled: true, order: 5, layout: 'timeline' },
  { id: 'sec_projects', key: 'projects', title: 'Technical Case Studies', subtitle: 'Sanitized architectures, RouterOS/IOS configs, and troubleshooting workflows', enabled: false, order: 6, layout: 'cards' },
  { id: 'sec_certifications', key: 'certifications', title: 'Professional Certifications', subtitle: 'Industry-recognized credentials in routing, switching, and security', enabled: true, order: 7, layout: 'grid' },
  { id: 'sec_courses', key: 'courses', title: 'Professional Courses', subtitle: 'Structured vendor training, routing labs, and leadership programs', enabled: true, order: 8, layout: 'grid' },
  { id: 'sec_education', key: 'education', title: 'Education', subtitle: 'Academic foundation and relevant coursework', enabled: true, order: 9, layout: 'list' },
  { id: 'sec_achievements', key: 'achievements', title: 'Achievements & Community', subtitle: 'Career progression, vendor milestones, and industry training', enabled: true, order: 10, layout: 'list' },
  { id: 'sec_blog', key: 'blog', title: 'Knowledge Hub', subtitle: 'Practical notes on subnetting, VLANs, MikroTik RouterOS, GPON, and NOC triage', enabled: false, order: 11, layout: 'cards' },
  { id: 'sec_resume', key: 'resume', title: 'Resume / CV', subtitle: 'Recruiter summary and downloadable PDF CV', enabled: true, order: 12, layout: 'banner' },
  { id: 'sec_contact', key: 'contact', title: 'Get in touch', subtitle: 'Looking for a secure network architecture or need IT consultation?', enabled: true, order: 13, layout: 'split' },
];

export const SEED_SKILLS: SkillItem[] = [
  {
    id: 'sk_cap_networking',
    name: 'Core Networking & Switching',
    category: 'Capability Domain',
    proficiency: 'Production Experience',
    description:
      'IPv4/IPv6 CIDR subnetting, IEEE 802.1Q VLAN segmentation, Router-on-a-Stick inter-VLAN routing, RSTP loop prevention, DHCP, DNS, and NAT.',
    tools: 'IPv4/IPv6 Subnetting, 802.1Q VLANs, RSTP, DHCP & DNS, Static & OSPF Routing, NAT/PAT',
    order: 1,
    isSample: false,
  },
  {
    id: 'sk_cap_isp',
    name: 'ISP Operations & MikroTik',
    category: 'Capability Domain',
    proficiency: 'Production Experience',
    description:
      'MikroTik RouterOS v7 configuration, PPPoE broadband termination, TCP MSS clamping, Simple/PCQ bandwidth shaping, dual-WAN failover, and NOC monitoring.',
    tools: 'MikroTik RouterOS v7, PPPoE Server, Simple/PCQ Queues, Ping/Traceroute, LibreNMS',
    order: 2,
    isSample: false,
  },
  {
    id: 'sk_cap_access',
    name: 'Access Fiber, Security & Systems',
    category: 'Capability Domain',
    proficiency: 'Operational Proficiency',
    description:
      'GPON OLT & ONT optical Rx checks, management firewall ACLs, TP-Link Omada SDN switching/WLAN, VIGI surveillance NVR, and Linux networking tools.',
    tools: 'GPON OLT/ONT, Optical Power DOM, Input Firewall ACLs, Omada SDN, VIGI NVR, Linux CLI',
    order: 3,
    isSample: false,
  },
  {
    id: 'sk_bar_subnetting',
    name: 'IPv4 / IPv6 Subnetting & Addressing',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '85% — CIDR allocation (/24, /26, /30), IPv6 SLAAC/DHCPv6 fundamentals, and gateway addressing.',
    tools: '85% | blue',
    order: 11,
    isSample: false,
  },
  {
    id: 'sk_bar_vlan_switching',
    name: 'VLANs & Layer-2 Switching (802.1Q / RSTP)',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '82% — Access and trunk port assignment, inter-VLAN subinterfaces, MAC table checks, and RSTP loop control.',
    tools: '82% | green',
    order: 12,
    isSample: false,
  },
  {
    id: 'sk_bar_routing',
    name: 'Static Routing & Single-Area OSPF',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '78% — Point-to-point /30 transit routes, default gateways, recursive ISP failover, and OSPF Area 0 setup.',
    tools: '78% | blue',
    order: 13,
    isSample: false,
  },
  {
    id: 'sk_bar_mikrotik',
    name: 'MikroTik RouterOS & PPPoE Access',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '84% — PPPoE subscriber termination, IP pools, MTU 1492 / MSS 1452 clamping, Safe Mode, and configuration backups.',
    tools: '84% | red',
    order: 14,
    isSample: false,
  },
  {
    id: 'sk_bar_nat_dhcp',
    name: 'DHCP, DNS & NAT / Port Forwarding',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '85% — DHCP server pools, static leases, masquerade src-NAT, dst-NAT port forwarding, and DNS resolution testing.',
    tools: '85% | yellow',
    order: 15,
    isSample: false,
  },
  {
    id: 'sk_bar_bandwidth',
    name: 'Bandwidth Shaping (Simple Queues / PCQ)',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '80% — Per-subnet speed caps, PCQ fair-share queuing, and excluding shaped interfaces from FastTrack.',
    tools: '80% | purple',
    order: 16,
    isSample: false,
  },
  {
    id: 'sk_bar_gpon',
    name: 'GPON OLT & FTTH Optical Diagnostics',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '76% — Checking ONT optical Rx power (-8 to -26 dBm), isolating splitter vs. drop attenuation, and VLAN service ports.',
    tools: '76% | green',
    order: 17,
    isSample: false,
  },
  {
    id: 'sk_bar_firewall',
    name: 'Router Firewall & Management Hardening',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '75% — Stateful established/related filters, restricting SSH/Winbox to NOC subnets, and blocking open DNS resolvers.',
    tools: '75% | indigo',
    order: 18,
    isSample: false,
  },
  {
    id: 'sk_bar_monitoring',
    name: 'NOC Monitoring & Connectivity Triage',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '78% — ICMP ping sweeps, traceroute/MTR hop checks, ARP/interface error inspection, LibreNMS alerts, and Wireshark.',
    tools: '78% | blue',
    order: 19,
    isSample: false,
  },
  {
    id: 'sk_bar_linux_omada',
    name: 'Linux CLI & TP-Link Omada SDN',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '70% — Ubuntu/Debian iproute2 and dig diagnostics, Omada centralized VLAN/AP management, and VIGI NVR setup.',
    tools: '70% | blue',
    order: 20,
    isSample: false,
  },
];

export const SEED_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp_onesky_noc',
    company: 'One Sky Communications Limited',
    role: 'Support Engineer (Network Operation Center)',
    location: 'Dhaka, Bangladesh',
    startDate: '2025 (July - Present)',
    endDate: '',
    isCurrent: true,
    responsibilities: [
      'Responsible for monitoring network infrastructure, troubleshooting connectivity issues, and ensuring high uptime for enterprise services.',
    ],
    contributions: [],
    achievements: [],
    order: 1,
    isSample: false,
  },
  {
    id: 'exp_onesky_tse',
    company: 'One Sky Communications Limited',
    role: 'Technical Support Engineer',
    location: 'Dhaka, Bangladesh',
    startDate: '2025 (January - June)',
    endDate: '',
    isCurrent: false,
    responsibilities: [
      'Provided advanced technical assistance, resolved complex networking queries, and managed client infrastructure support.',
    ],
    contributions: [],
    achievements: [],
    order: 2,
    isSample: false,
  },
  {
    id: 'exp_onesky_cce',
    company: 'One Sky Communications Limited',
    role: 'Customer Care Executive',
    location: 'Dhaka, Bangladesh',
    startDate: '2024 (October - December)',
    endDate: '',
    isCurrent: false,
    responsibilities: [
      'Delivered customer-centric support for broadband services and handled technical inquiries efficiently.',
    ],
    contributions: [],
    achievements: [],
    order: 3,
    isSample: false,
  },
  {
    id: 'exp_onesky_intern',
    company: 'One Sky Communications Limited',
    role: 'Internship',
    location: 'Dhaka, Bangladesh',
    startDate: '2024 (June - September)',
    endDate: '',
    isCurrent: false,
    responsibilities: [
      'Underwent practical training in ISP operations, network monitoring, and foundational troubleshooting techniques.',
    ],
    contributions: [],
    achievements: [],
    order: 4,
    isSample: false,
  },
];

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj_vlan_intervlan',
    slug: 'office-vlan-intervlan-routing',
    title: '802.1Q VLAN Segmentation & Router-on-a-Stick Inter-VLAN Routing',
    category: 'VLAN & Switching',
    overview:
      'Structured campus and SME switching blueprint isolating Staff LAN (VLAN 10), Guest Wi-Fi (VLAN 20), and Network Management (VLAN 99) over 802.1Q trunks with DHCP pools per VLAN.',
    problemStatement:
      'Keeping employee workstations, guest devices, and switch management interfaces inside a single flat broadcast domain increases broadcast noise and exposes management panels to end users.',
    objectives: [
      'Separate broadcast domains into VLAN 10 (Staff), VLAN 20 (Guest), and VLAN 99 (Management).',
      'Carry tagged VLAN frames from an L2 managed switch to a gateway router over one 802.1Q trunk port.',
      'Enforce firewall rules so Guest Wi-Fi reaches the internet without reaching Staff or Management subnets.',
    ],
    architectureSummary:
      'Access ports assign untagged traffic to individual VLANs on a managed switch (Cisco IOS / TP-Link Omada JetStream), while GigabitEthernet0/1 trunks tagged VLANs 10, 20, and 99 to MikroTik RouterOS VLAN subinterfaces using RFC 5737 documentation prefixes.',
    diagramType: 'mikrotik-edge',
    coverImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    technologies: ['802.1Q VLANs', 'MikroTik RouterOS v7', 'Cisco IOS Switching', 'DHCP Pools', 'RSTP', 'Firewall Filter'],
    implementationSteps: [
      'Create VLANs 10, 20, and 99 on the managed switch and assign end-host ports as untagged access ports.',
      'Configure the router uplink port in 802.1Q trunk mode allowing VLANs 10, 20, and 99.',
      'Add matching VLAN interfaces, gateway IPs, and isolated DHCP server instances on RouterOS.',
      'Apply forward-chain firewall rules blocking traffic between Guest VLAN 20 and internal VLANs 10/99.',
    ],
    codeSnippets: [
      {
        title: 'MikroTik RouterOS v7 — VLAN Subinterfaces & Guest Isolation',
        language: 'routeros',
        code: `/interface vlan
add name=vlan10-staff vlan-id=10 interface=ether2
add name=vlan20-guest vlan-id=20 interface=ether2
add name=vlan99-mgmt  vlan-id=99 interface=ether2

/ip address
add address=192.0.2.1/24 interface=vlan10-staff
add address=198.51.100.1/24 interface=vlan20-guest
add address=203.0.113.1/28 interface=vlan99-mgmt

/ip firewall filter
add chain=forward in-interface=vlan20-guest out-interface=!ether1-wan action=drop \\
    comment="Isolate Guest VLAN from internal LAN and Management"`,
      },
      {
        title: 'Managed Switch — Access & 802.1Q Trunk Port Configuration',
        language: 'cisco',
        code: `vlan 10
 name STAFF_LAN
vlan 20
 name GUEST_WIFI
vlan 99
 name NET_MGMT
!
interface GigabitEthernet0/1
 description Uplink-to-Router
 switchport mode trunk
 switchport trunk allowed vlan 10,20,99
!
interface FastEthernet0/2
 description Staff-Workstation
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast`,
      },
    ],
    troubleshooting:
      'Confirmed trunk tagging alignment with /interface vlan print and switch show interfaces trunk; isolated single-VLAN DHCP failures to missing trunk allowed-vlan entries.',
    resultsAndLessons:
      'Separating access ports from a single trunk uplink keeps cabling minimal while cleanly isolating guest traffic and protecting switch management.',
    repoUrl: '',
    docsUrl: '',
    featured: true,
    isPublished: true,
    isSample: false,
    order: 1,
  },
  {
    id: 'proj_mikrotik_pppoe',
    slug: 'mikrotik-pppoe-pcq-queues',
    title: 'MikroTik PPPoE Access Server, MSS Clamping & Bandwidth Queuing',
    category: 'MikroTik Configuration',
    overview:
      'Practical ISP subscriber access design on MikroTik RouterOS v7 featuring PPPoE authentication, local address pools, MTU 1492 / TCP MSS clamping (1452), PCQ shaping, and management hardening.',
    problemStatement:
      'Untuned PPPoE subscribers often hit silent HTTPS loading stalls caused by 8-byte PPPoE header overhead exceeding standard 1500-byte Ethernet frames, alongside uneven bandwidth contention.',
    objectives: [
      'Deliver per-user PPPoE sessions with dedicated gateway and DNS settings.',
      'Clamp TCP MSS to 1452 bytes automatically so HTTPS websites load reliably over 1492 MTU links.',
      'Exclude subscriber interfaces from FastTrack when Queue Trees or Simple Queues manage fair bandwidth.',
    ],
    architectureSummary:
      'Subscribers connect over an access bridge/VLAN to the RouterOS PPPoE server, receive addresses from an RFC 5737 test pool, pass through input-chain security filters, and share uplink capacity cleanly via Simple/PCQ queues.',
    diagramType: 'mikrotik-edge',
    coverImageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    technologies: ['MikroTik RouterOS v7', 'PPPoE Server', 'MTU / MSS 1452', 'PCQ Queues', 'NAT Masquerade', 'Input Firewall'],
    implementationSteps: [
      'Create a PPPoE profile setting local gateway IP, DNS resolvers, and change-tcp-mss=yes.',
      'Bind the PPPoE service to the subscriber VLAN interface with max-mtu=1492 and max-mru=1492.',
      'Configure PCQ upload/download queue types so active subscribers share bandwidth fairly.',
      'Restrict router SSH and Winbox input access strictly to the NOC management subnet.',
    ],
    codeSnippets: [
      {
        title: 'MikroTik RouterOS v7 — PPPoE Server, MSS & Management ACL',
        language: 'routeros',
        code: `/ip pool
add name=pppoe-pool ranges=198.51.100.10-198.51.100.250

/ppp profile
add name=plan-20m local-address=198.51.100.1 remote-address=pppoe-pool \\
    dns-server=192.0.2.53 rate-limit="20M/20M" change-tcp-mss=yes

/interface pppoe-server server
add service-name=isp-broadband interface=vlan100-subscribers default-profile=plan-20m \\
    max-mtu=1492 max-mru=1492 authentication=pap,chap disabled=no

/ip firewall filter
add chain=input connection-state=established,related action=accept
add chain=input src-address=203.0.113.0/28 protocol=tcp dst-port=22,8291 action=accept comment="Allow NOC"
add chain=input protocol=udp dst-port=53 action=drop comment="Block Open DNS"
add chain=input action=drop`,
      },
    ],
    troubleshooting:
      'Verified HTTPS packet fragmentation with ping -f -l 1464 and DF-bit checks; confirmed change-tcp-mss=yes resolved stalled TLS handshakes and queues matched active subscriber sessions.',
    resultsAndLessons:
      'Setting MTU 1492 with automatic MSS clamping and disabling FastTrack on shaped subscriber lists prevents common broadband browsing issues and keeps speed profiles accurate.',
    repoUrl: '',
    docsUrl: '',
    featured: true,
    isPublished: true,
    isSample: false,
    order: 2,
  },
  {
    id: 'proj_ospf_failover',
    slug: 'single-area-ospf-dual-isp-failover',
    title: 'Single-Area OSPFv2 Routing & Recursive Dual-ISP WAN Failover',
    category: 'Routing & Failover',
    overview:
      'Medium-complexity routing design combining OSPF Area 0 across core/distribution routers with recursive next-hop ISP failover so traffic shifts automatically when an upstream link loses internet reachability.',
    problemStatement:
      'Basic static default routes stay active even when an ISP upstream outage occurs beyond the local fiber converter, causing complete internet blackholes until manually switched.',
    objectives: [
      'Establish deterministic OSPF Area 0 neighbor adjacencies over /30 point-to-point links.',
      'Mark LAN/subscriber bridge interfaces passive so OSPF Hello packets are not broadcast toward users.',
      'Configure primary and backup recursive default routes checking external reachability beyond the local CPE.',
    ],
    architectureSummary:
      'Distribution routers share loopback and LAN subnets over single-area OSPF (0.0.0.0) while the edge gateway verifies Primary ISP health using recursive scope/target-scope static routes to RFC 5737 monitor targets.',
    diagramType: 'bgp-core',
    coverImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    technologies: ['OSPFv2 (Area 0)', 'Static Recursive Routing', 'MikroTik RouterOS v7', 'Dual-WAN Failover', 'Loopback /32'],
    implementationSteps: [
      'Assign unique /32 loopback router IDs and /30 point-to-point subnet addresses between routers.',
      'Enable OSPFv2 backbone instance and add interface templates with point-to-point type on transit links.',
      'Set LAN interfaces as passive=yes inside OSPF so prefixes advertise without forming untrusted neighbors.',
      'Build recursive default routes (distance=1 primary, distance=2 backup) with check-gateway=ping.',
    ],
    codeSnippets: [
      {
        title: 'MikroTik RouterOS v7 — OSPF Area 0 & Recursive WAN Failover',
        language: 'routeros',
        code: `/routing ospf instance
add name=ospf-core router-id=203.0.113.10

/routing ospf area
add name=backbone area-id=0.0.0.0 instance=ospf-core

/routing ospf interface-template
add area=backbone interfaces=ether2-p2p type=ptp
add area=backbone interfaces=vlan10-staff passive=yes

# Recursive Failover Routes (WAN1 primary via 192.0.2.1, WAN2 backup via 198.51.100.1)
/ip route
add dst-address=203.0.113.200/32 gateway=192.0.2.1 scope=10
add dst-address=0.0.0.0/0 gateway=203.0.113.200 target-scope=11 check-gateway=ping distance=1
add dst-address=0.0.0.0/0 gateway=198.51.100.1 distance=2`,
      },
    ],
    troubleshooting:
      'Validated OSPF neighbor state transitions (Init -> 2-Way -> Full) and simulated upstream fiber cuts beyond the local media converter to confirm automatic fallback within check-gateway ping intervals.',
    resultsAndLessons:
      'Keeping Area 0 clean with passive access interfaces and recursive health checks provides resilient multi-link connectivity without complex protocol overhead.',
    repoUrl: '',
    docsUrl: '',
    featured: true,
    isPublished: true,
    isSample: false,
    order: 3,
  },
  {
    id: 'proj_gpon_noc',
    slug: 'gpon-optical-verification-librenms',
    title: 'GPON OLT Optical Verification & LibreNMS NOC Alerting',
    category: 'OLT / ONU Management',
    overview:
      'Standard FTTH operational workflow pairing GPON optical power verification (-8 dBm to -26 dBm) with SNMP interface & transceiver monitoring in LibreNMS for faster outage isolation.',
    problemStatement:
      'Unmonitored optical attenuation and tight bend radii along drop cables cause intermittent packet loss and slow NOC dispatch when engineers lack visibility into ONT Rx levels.',
    objectives: [
      'Standardize GPON Class B+ optical budget calculations across 1:32 splits before ONT activation.',
      'Separate isolated single-drop fiber issues from shared PON-port faults using optical comparison checks.',
      'Poll core switches, OLTs, and RouterOS gateways over read-only SNMPv3 for interface errors and Rx alerts.',
    ],
    architectureSummary:
      'OLT uplinks connect via tagged VLAN trunks to the aggregation switch while a management-VLAN LibreNMS node monitors interface throughput, CRC errors, and optical power metrics.',
    diagramType: 'monitoring-stack',
    coverImageUrl: '/src/assets/images/fiber_olt_distribution_1796654482958.jpg',
    technologies: ['GPON OLT / ONU', 'Optical Power Budget', 'SNMPv3', 'LibreNMS', 'Ping & MTR', 'Syslog'],
    implementationSteps: [
      'Verify OLT Tx optical level (+2 to +5 dBm) and total splitter/connector budget across the distribution leg.',
      'Inspect ONT Rx level via OLT CLI before clearing installation tickets (target -16 dBm to -25 dBm).',
      'Enable read-only SNMPv3 credentials (<REDACTED>) on routers and switches reachable only from the monitoring server.',
      'Configure LibreNMS alert rules on interface down events, rising CRC errors, and low optical Rx thresholds.',
    ],
    codeSnippets: [
      {
        title: 'OLT Optical Verification & SNMPv3 Read-Only Setup',
        language: 'cisco',
        code: `! Sanitized OLT Optical DOM Check
show gpon onu optical-info interface gpon-olt_1/1/1

! Expected healthy Class B+ ONT Rx range: -15 dBm to -25 dBm
! Critical threshold needing splice/connector inspection: < -27 dBm

! MikroTik RouterOS SNMPv3 Read-Only User for LibreNMS
/snmp community set [find default=yes] disabled=yes
/snmp set enabled=yes src-address=203.0.113.50
/snmp user add name=noc-monitor authentication-protocol=SHA1 encryption-protocol=AES \\
    authentication-password="<REDACTED>" encryption-password="<REDACTED>"`,
      },
    ],
    troubleshooting:
      'Compared neighboring ONT Rx levels on the same PON port: single-ONU drops below -28 dBm point to customer patch cords or SC/APC dirty ferrules, whereas simultaneous drops indicate primary feeder or splitter issues.',
    resultsAndLessons:
      'Baseline optical checks and continuous SNMP error monitoring reduce repeat field dispatches and cut mean-time-to-isolate during fiber maintenance.',
    repoUrl: '',
    docsUrl: '',
    featured: false,
    isPublished: true,
    isSample: false,
    order: 4,
  },
];

export const SEED_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert_mtcipv6e',
    kind: 'certification',
    name: 'MTCIPv6E — MikroTik Certified IPv6 Engineer',
    issuer: 'MikroTik',
    issueDate: '2025',
    expirationDate: '',
    credentialId: '0000000000',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/mtcipv6e-logo_dc894bc4.png',
    skillsCovered: ['IPv6 Addressing', 'OSPFv3', 'IPv6 Firewall & Routing'],
    order: 1,
    isSample: false,
  },
  {
    id: 'cert_mtcna',
    kind: 'certification',
    name: 'MTCNA — MikroTik Certified Network Associate',
    issuer: 'MikroTik',
    issueDate: '2025',
    expirationDate: '',
    credentialId: '2511NA5342',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/mtcna-logo_7e8d5411.png',
    skillsCovered: ['RouterOS Routing', 'Firewall & NAT', 'PPPoE', 'Queues & Wireless'],
    order: 2,
    isSample: false,
  },
  {
    id: 'cert_mtcre',
    kind: 'certification',
    name: 'MTCRE — MikroTik Certified Routing Engineer',
    issuer: 'MikroTik',
    issueDate: '2025',
    expirationDate: '',
    credentialId: '2511RE5406',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/mtcre-logo_3c126139.png',
    skillsCovered: ['OSPF', 'Static & Policy Routing', 'VPN Tunnels', 'VLANs'],
    order: 3,
    isSample: false,
  },
  {
    id: 'cert_ocna',
    kind: 'certification',
    name: 'OCNA — Omada Certified Network Administrator (Routing & Switching)',
    issuer: 'TP-Link Omada',
    issueDate: '2025',
    expirationDate: '',
    credentialId: '',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/ocna-rs-badge.png',
    skillsCovered: ['Omada SDN', 'Routing & Switching', 'VLANs', 'Enterprise WLAN'],
    order: 4,
    isSample: false,
  },
  {
    id: 'cert_vcsa',
    kind: 'certification',
    name: 'VCSA — VIGI Certified Security Administrator',
    issuer: 'TP-Link VIGI',
    issueDate: '2025',
    expirationDate: '',
    credentialId: '',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/vigi-vcsa-badge.png',
    skillsCovered: ['Video Surveillance', 'VIGI NVR', 'Security Operations', 'Network Cameras'],
    order: 5,
    isSample: false,
  },
  {
    id: 'cert_apnic_irm',
    kind: 'certification',
    name: 'APNIC — Internet Resource Management Course by APNIC',
    issuer: 'APNIC',
    issueDate: '05/2026',
    expirationDate: '',
    credentialId: '',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/apnic-irm-logo.png',
    skillsCovered: ['IPv4/IPv6 Allocation', 'ASN Policy', 'IRR', 'Internet Resource Management'],
    order: 6,
    isSample: false,
  },
  {
    id: 'cert_aspire_leaders',
    kind: 'certification',
    name: 'Aspire Leaders Program',
    issuer: 'Aspire Institute',
    issueDate: '02/2026 – 04/2026',
    expirationDate: '',
    credentialId: '',
    verificationUrl: '',
    certificateAssetUrl: '/assets/aistudio/image_148ae393.png',
    skillsCovered: ['Technical Leadership', 'Communication', 'Global Cohort Collaboration'],
    order: 7,
    isSample: false,
  },
];

export const SEED_COURSES: CourseItem[] = [
  {
    id: 'course_aspire_leaders',
    title: 'Aspire Leaders Program',
    provider: 'Aspire Institute',
    period: '02/2026 – 04/2026',
    credentialId: '',
    description: 'Professional leadership training focusing on enhancing skills for leadership roles',
    verificationUrl: '',
    order: 1,
    isSample: false,
  },
  {
    id: 'course_mtcre',
    title: 'MikroTik Certified Routing Engineer',
    provider: 'MikroTik',
    period: '11/2025 – Present',
    credentialId: '2511RE5406',
    description: 'Professional training for MikroTik RouterOS to manage static and dynamic routing.',
    verificationUrl: '',
    order: 2,
    isSample: false,
  },
  {
    id: 'course_mtcna',
    title: 'MikroTik Certified Network Associate',
    provider: 'MikroTik',
    period: '11/2025 – Present',
    credentialId: '2511NA5342',
    description:
      'Professional training on MikroTik RouterOS covering network fundamentals, IP addressing, subnetting, routing basics, firewall configuration, NAT, wireless networking, bridging and network management.',
    verificationUrl: '',
    order: 3,
    isSample: false,
  },
  {
    id: 'course_apnic_irm',
    title: 'Internet Resource Management Course',
    provider: 'APNIC',
    period: '05/2026 – 05/2026',
    credentialId: '',
    description:
      'Completed the APNIC Internet Resource Management Course with practical knowledge of IPv4/IPv6 addressing, ASN, IRR, and Internet resource management fundamentals.',
    verificationUrl: '',
    order: 4,
    isSample: false,
  },
];

export const SEED_EDUCATION: EducationItem[] = [
  {
    id: 'edu_uttara_bsc',
    institution: 'Uttara University',
    degree: 'BSc in Computer Science & Engineering',
    department: '',
    period: '2026 - Present',
    coursework: [],
    academicProjects: 'Pursuing advanced studies in Software Engineering and Network Architectures.',
    order: 1,
    isSample: false,
  },
  {
    id: 'edu_barishal_diploma',
    institution: 'Barishal Polytechnic Institute',
    degree: 'Diploma in Computer Science and Technology',
    department: '',
    period: '2021 - 2024',
    coursework: [],
    academicProjects: 'Specialized in Computer Architecture, Networking Fundamentals, and Software Development.',
    order: 2,
    isSample: false,
  },
  {
    id: 'edu_jaldhaka_ssc',
    institution: 'Jaldhaka Government Model Pilot High School',
    degree: 'Secondary Schooling',
    department: '',
    period: 'Year Not Applied',
    coursework: [],
    academicProjects: 'Completed foundational education with a focus on science and core academic disciplines.',
    order: 3,
    isSample: false,
  },
];

export const SEED_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach_noc_progression',
    title: 'Accelerated ISP Progression: Intern to NOC Support Engineer',
    category: 'Career Milestone',
    organization: 'One Sky Communications Limited',
    date: '2024 – 2025',
    description:
      'Progressed across four consecutive roles—from ISP Internship and Customer Care Executive to Technical Support Engineer and Network Operation Center Support Engineer—handling live broadband and enterprise uptime monitoring.',
    linkUrl: '',
    order: 1,
    isSample: false,
  },
  {
    id: 'ach_mikrotik_track',
    title: 'Triple MikroTik Certified Track (MTCNA, MTCRE & MTCIPv6E)',
    category: 'Vendor Certification',
    organization: 'MikroTik',
    date: '2025',
    description:
      'Earned RouterOS foundational networking, static/OSPF dynamic routing, and IPv6 deployment credentials covering subnetting, NAT, PPPoE, firewalling, and dual-stack routing.',
    linkUrl: '',
    order: 2,
    isSample: false,
  },
  {
    id: 'ach_apnic_irm',
    title: 'APNIC Internet Resource Management Certification',
    category: 'Industry Training',
    organization: 'APNIC',
    date: '05/2026',
    description:
      'Completed formal APNIC training on regional IPv4/IPv6 addressing allocation policy, Autonomous System Numbers (ASN), Internet Routing Registry (IRR), and resource governance.',
    linkUrl: '',
    order: 3,
    isSample: false,
  },
  {
    id: 'ach_aspire_cohort',
    title: 'Selected Fellow — Aspire Leaders Program',
    category: 'Leadership',
    organization: 'Aspire Institute',
    date: '04/2026',
    description:
      'Completed the global Aspire Leaders Program focused on structured communication, collaborative problem solving, and technical team leadership.',
    linkUrl: '',
    order: 4,
    isSample: false,
  },
];

export const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post_ipv4_subnetting',
    slug: 'ipv4-subnetting-cidr-practical-guide',
    title: 'IPv4 Subnetting & CIDR Basics: Choosing /24, /26, and /30 Masks Cleanly',
    excerpt:
      'A practical breakdown of network IDs, broadcast addresses, usable host ranges, and why point-to-point router links use /30.',
    content: `Understanding CIDR subnetting is the first step in keeping LANs and ISP point-to-point links conflict-free. Every IPv4 subnet reserves two addresses: the very first address as the Network ID and the very last address as the Broadcast address.

For an office LAN with up to 254 devices, a /24 (255.255.255.0) mask is simple and predictable. When splitting a /24 into smaller departments, a /26 (255.255.255.192) gives four blocks of 64 total addresses (62 usable hosts each): .0–.63, .64–.127, .128–.191, and .192–.255.

For point-to-point links between two routers, assigning an entire /24 wastes 252 IPs. Using a /30 (255.255.255.252) provides exactly 2 usable host addresses (.1 and .2), keeping routing tables tidy and easy to audit.`,
    category: 'Foundations & IP',
    tags: ['IPv4', 'CIDR', 'Subnetting', 'Foundations'],
    coverImageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    codeSnippet: `# Example /26 Subnet Block Breakdown (192.0.2.0/26)
# Network ID:   192.0.2.0
# First Host:   192.0.2.1   (Typical Gateway)
# Last Host:    192.0.2.62
# Broadcast:    192.0.2.63  (Subnet Mask: 255.255.255.192)`,
    codeLanguage: 'bash',
    readingTimeMinutes: 3,
    featured: true,
    isPublished: true,
    isSample: false,
    seoTitle: 'IPv4 Subnetting & CIDR Basics (/24, /26, /30)',
    seoDescription: 'Clear networking guide to calculating IPv4 network IDs, usable hosts, and /30 router links.',
    publishedAt: '2026-11-22',
  },
  {
    id: 'post_vlan_trunking',
    slug: 'vlan-access-trunk-intervlan-routing',
    title: 'Access vs. 802.1Q Trunk Ports: Clean VLAN Segmentation Explained',
    excerpt:
      'How untagged access ports and tagged 802.1Q trunk links separate Staff, Guest, and Management traffic without extra cabling.',
    content: `By default, every port on an unmanaged switch sits in one broadcast domain. Using IEEE 802.1Q VLANs lets a single switch isolate departments safely—for example VLAN 10 for Staff PCs and VLAN 20 for Guest Wi-Fi.

Access ports connect to end devices such as desktops, printers, or IP cameras. The switch accepts normal untagged Ethernet frames and keeps each port locked to its assigned VLAN.

Trunk ports connect switches to routers or other switches. Instead of running separate cables for each VLAN, an 802.1Q trunk adds a small 4-byte VLAN tag header to frames so one uplink cleanly carries multiple subnets to Router-on-a-Stick subinterfaces.`,
    category: 'Switching & VLANs',
    tags: ['VLAN', '802.1Q', 'Switching', 'Omada'],
    coverImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    codeSnippet: `/interface bridge vlan
# Tag trunk port ether1 and untag access ports ether2 (VLAN 10), ether3 (VLAN 20)
add bridge=bridge-lan tagged=bridge-lan,ether1 untagged=ether2 vlan-ids=10
add bridge=bridge-lan tagged=bridge-lan,ether1 untagged=ether3 vlan-ids=20`,
    codeLanguage: 'routeros',
    readingTimeMinutes: 3,
    featured: false,
    isPublished: true,
    isSample: false,
    seoTitle: 'Access vs 802.1Q Trunk Ports Explained',
    seoDescription: 'Practical explanation of untagged access ports, 802.1Q trunk tagging, and inter-VLAN routing.',
    publishedAt: '2026-11-08',
  },
  {
    id: 'post_pppoe_mtu_mss',
    slug: 'pppoe-mtu-1492-tcp-mss-clamping',
    title: 'Why PPPoE Uses MTU 1492 and TCP MSS Clamping (1452) for Smooth Browsing',
    excerpt:
      'Diagnosing why ICMP pings work over PPPoE while HTTPS websites hang—and fixing it cleanly with TCP MSS clamping.',
    content: `Standard Ethernet carries up to 1500 bytes of IP payload. When a broadband subscriber connects via PPPoE, PPPoE adds an 8-byte header (6 bytes PPPoE + 2 bytes PPP Protocol ID), leaving 1492 bytes maximum inside an Ethernet frame.

If a client tries to send a 1500-byte TCP HTTPS segment with the Don't Fragment (DF) bit set and intermediate firewalls block ICMP Fragmentation Needed packets, web pages hang right after TLS negotiation even though small ICMP pings succeed.

Enabling change-tcp-mss=yes in MikroTik /ppp profile rewrites the TCP Maximum Segment Size option during SYN/SYN-ACK handshakes down to 1452 bytes (1492 minus 40 bytes IPv4+TCP headers), keeping HTTPS traffic smooth across the entire access network.`,
    category: 'MikroTik RouterOS',
    tags: ['MikroTik', 'PPPoE', 'MTU', 'TCP MSS'],
    coverImageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    codeSnippet: `/ppp profile
set [find name="default-encryption"] change-tcp-mss=yes
# Check path MTU manually from Linux (1464 data + 28 ICMP/IP = 1492 total)
ping -M do -s 1464 -c 4 192.0.2.1`,
    codeLanguage: 'routeros',
    readingTimeMinutes: 3,
    featured: false,
    isPublished: true,
    isSample: false,
    seoTitle: 'PPPoE MTU 1492 & TCP MSS Clamping Guide',
    seoDescription: 'Fixing PPPoE HTTPS browsing stalls with MTU 1492 and TCP MSS 1452 clamping in RouterOS.',
    publishedAt: '2026-10-21',
  },
  {
    id: 'post_noc_troubleshooting',
    slug: 'noc-step-by-step-connectivity-triage',
    title: 'NOC Connectivity Triage Checklist: Optical Link, ARP, Gateway & DNS',
    excerpt:
      'A repeatable layer-by-layer method to isolate subscriber and office network outages quickly before escalating tickets.',
    content: `When a client reports "internet is slow or disconnected," jumping straight to router reboots wastes time. Working from Layer 1 up to Layer 7 pins down the exact fault within minutes.

1. Physical & Optical (Layer 1): Verify Ethernet link speed/duplex and check GPON ONT optical Rx power (-15 to -25 dBm nominal; anything worse than -27 dBm points to fiber bend or dirty connectors).
2. Switching & ARP (Layer 2): Check whether the client MAC address appears on the expected VLAN and whether ARP resolves the default gateway IP.
3. IP, NAT & Routing (Layer 3): Ping the default gateway first, then a public test hop using traceroute/MTR to spot packet loss or DNS-only issues.
4. Name Resolution (Layer 7): Test dig or nslookup directly against known resolvers if IP pings pass while browser hostnames fail.`,
    category: 'NOC Operations',
    tags: ['NOC', 'Troubleshooting', 'GPON', 'DNS'],
    coverImageUrl: '/src/assets/images/fiber_olt_distribution_1796654482958.jpg',
    codeSnippet: `# Step-by-step Layer 3 & DNS verification
ping -c 4 192.0.2.1
traceroute -n 198.51.100.10
dig +short example.com @203.0.113.53`,
    codeLanguage: 'bash',
    readingTimeMinutes: 3,
    featured: false,
    isPublished: true,
    isSample: false,
    seoTitle: 'NOC Layer-by-Layer Connectivity Troubleshooting Checklist',
    seoDescription: 'Step-by-step NOC triage workflow covering GPON optical power, ARP, traceroute, and DNS.',
    publishedAt: '2026-10-05',
  },
];

// Honest empty testimonials by default (no fabricated quotes!)
export const SEED_TESTIMONIALS: TestimonialItem[] = [];

export const SEED_CV_VERSIONS: CvVersion[] = [
  {
    id: 'cv_default_template',
    label: UPLOADED_CV_LABEL,
    fileName: UPLOADED_CV_FILE_NAME,
    fileUrl: UPLOADED_CV_URL,
    fileSizeBytes: UPLOADED_CV_SIZE_BYTES,
    isDefault: true,
  },
];

export const SEED_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal_core_rack',
    title: 'Structured Core Rack & Fiber Patching',
    category: 'Core & POP Infrastructure',
    caption:
      'Organized ODF fiber patching, core aggregation switching, and dual-feed rack power management for dependable ISP POP uptime.',
    imageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    isPublished: true,
    isSample: false,
    order: 1,
  },
  {
    id: 'gal_olt_ftth',
    title: 'GPON OLT & Optical Distribution Frame',
    category: 'FTTH & OLT Hardware',
    caption:
      'Access OLT optical line cards with 10G SFP+ uplinks, PON distribution ports, and labeled SC/APC patch cord routing.',
    imageUrl: '/src/assets/images/fiber_olt_distribution_1796654482958.jpg',
    isPublished: true,
    isSample: false,
    order: 2,
  },
  {
    id: 'gal_noc_workbench',
    title: 'NOC Monitoring & Topology Workbench',
    category: 'NOC & Lab Setup',
    caption:
      'Network operations desk running real-time link telemetry, RouterOS/CLI verification consoles, and topology test labs.',
    imageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    isPublished: true,
    isSample: false,
    order: 3,
  },
];
