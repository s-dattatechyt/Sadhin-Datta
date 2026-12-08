import type {
  AchievementItem,
  BlogPost,
  CertificationItem,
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

export const SEED_SITE_SETTINGS: SiteSettings = {
  id: 'global',
  siteName: 'Sadhin Datta',
  personalName: 'Sadhin Datta',
  headline: 'Network Engineer | ISP Infrastructure | Routing & Switching | Network Security',
  intro:
    'Designing resilient carrier-grade routing, GPON access infrastructure, and observable Linux/MikroTik core networks with zero-downtime change discipline.',
  aboutBio:
    'This is an editable sample Network Engineer biography ready to be customized in the Admin CMS. It outlines a practical engineering background across regional ISP core routing, BGP peering policy, MikroTik RouterOS subscriber aggregation, GPON OLT provisioning, and proactive SNMP/flow telemetry.',
  aboutRole: 'Network & ISP Infrastructure Engineer',
  aboutJourney:
    'Started in Tier-2 NOC diagnostics isolating fiber attenuation and PPPoE session drops before progressing into BGP multi-homing design, OSPF area segmentation, and automated configuration auditing.',
  aboutInterests:
    'BGP route security (RPKI/ROA), EVPN/VXLAN fabric automation, FTTH optical power budgeting, and open-source Prometheus/LibreNMS observability.',
  aboutPhilosophy:
    'Predictable topologies beat clever workarounds. Every interface, ASN policy, and firewall rule should be documented, verifiable, and safe for the on-call engineer at 03:00.',
  aboutGoals:
    'Seeking physical/on-site Network Engineer and ISP Infrastructure roles in Dhaka, Bangladesh, as well as remote carrier infrastructure opportunities.',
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
  footerText: 'Sadhin Datta — Network Engineer & ISP Infrastructure Portfolio.',
  seoTitle: 'Sadhin Datta — Network Engineer & ISP Infrastructure Portfolio',
  seoDescription:
    'Network engineering portfolio of Sadhin Datta (Dhaka, Bangladesh) featuring BGP/OSPF routing case studies, MikroTik RouterOS operations, GPON OLT provisioning, and downloadable CV.',
  ogImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
  heroPrimaryCtaLabel: 'Download CV',
  heroSecondaryCtaLabel: 'Explore Projects',
  heroShowPhoto: true,
  sampleModeNotice: '',
};

export const SEED_SECTIONS: PortfolioSection[] = [
  { id: 'sec_hero', key: 'hero', title: 'Hero Overview', subtitle: 'Primary positioning and quick recruiter actions', enabled: true, order: 1, layout: 'split' },
  { id: 'sec_about', key: 'about', title: 'About', subtitle: 'Engineering background, philosophy, and infrastructure focus', enabled: true, order: 2, layout: 'editorial' },
  { id: 'sec_skills', key: 'skills', title: 'Technical Capabilities', subtitle: 'Categorized operational domains and protocol experience', enabled: true, order: 3, layout: 'grid' },
  { id: 'sec_my_skills', key: 'skills', title: 'My Skills', subtitle: 'Here are my main technical skills and how much progress I have made in them.', enabled: true, order: 4, layout: 'cards' },
  { id: 'sec_experience', key: 'experience', title: 'Professional Experience', subtitle: 'Chronological operational timeline and engineering roles', enabled: true, order: 5, layout: 'timeline' },
  { id: 'sec_projects', key: 'projects', title: 'Technical Case Studies', subtitle: 'Sanitized architectures, RouterOS/IOS configs, and troubleshooting workflows', enabled: false, order: 6, layout: 'cards' },
  { id: 'sec_certifications', key: 'certifications', title: 'Professional Certifications', subtitle: 'Industry-recognized credentials in routing, switching, and security', enabled: true, order: 7, layout: 'grid' },
  { id: 'sec_education', key: 'education', title: 'Education', subtitle: 'Academic foundation and relevant coursework', enabled: true, order: 8, layout: 'list' },
  { id: 'sec_achievements', key: 'achievements', title: 'Achievements & Community', subtitle: 'Technical talks, documentation, and operational milestones', enabled: true, order: 9, layout: 'list' },
  { id: 'sec_blog', key: 'blog', title: 'Knowledge Hub', subtitle: 'Field notes on BGP, MikroTik RouterOS, GPON, and NOC troubleshooting', enabled: false, order: 10, layout: 'cards' },
  { id: 'sec_resume', key: 'resume', title: 'Resume / CV', subtitle: 'Recruiter summary and downloadable PDF CV', enabled: true, order: 11, layout: 'banner' },
  { id: 'sec_contact', key: 'contact', title: 'Contact', subtitle: 'Direct recruiter and hiring manager inquiry channel', enabled: true, order: 12, layout: 'split' },
];

export const SEED_SKILLS: SkillItem[] = [
  {
    id: 'sk_cap_networking',
    name: 'Networking',
    category: 'Capability Domain',
    proficiency: 'Production Experience',
    description: 'Enterprise routing, switching, VLAN segmentation, dynamic routing protocols, and encrypted site connectivity.',
    tools: 'Cisco IOS, Routing/Switching, VLANs, OSPF/BGP, Wireshark, VPN (IPSec/SSL)',
    order: 1,
    isSample: false,
  },
  {
    id: 'sk_cap_cybersecurity',
    name: 'Cybersecurity',
    category: 'Capability Domain',
    proficiency: 'Production Experience',
    description: 'Perimeter firewalling, SIEM telemetry, penetration testing, endpoint defense, and identity access controls.',
    tools: 'Firewalls (Palo Alto/Fortinet), SIEM, Penetration Testing, Endpoint Protection, Access Control (IAM)',
    order: 2,
    isSample: false,
  },
  {
    id: 'sk_cap_sysadmin',
    name: 'SysAdmin & Support',
    category: 'Capability Domain',
    proficiency: 'Operational Proficiency',
    description: 'Enterprise server administration, Active Directory governance, Linux operations, hypervisors, and cloud suites.',
    tools: 'Windows Server 2019/2022, Active Directory, Linux (RHEL/Ubuntu), VMware ESXi, Office 365',
    order: 3,
    isSample: false,
  },
  {
    id: 'sk_bar_routing',
    name: 'Routing',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '90% — Multi-homed BGP, OSPFv2/v3, static policy routing, and carrier core path optimization.',
    tools: '90% | blue',
    order: 11,
    isSample: false,
  },
  {
    id: 'sk_bar_switching',
    name: 'Switching',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '80% — Enterprise VLAN trunking, STP/RSTP topology hardening, LACP aggregation, and access security.',
    tools: '80% | red',
    order: 12,
    isSample: false,
  },
  {
    id: 'sk_bar_firewalling',
    name: 'Firewalling',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '90% — Next-generation firewall policy, Palo Alto/Fortinet rulesets, NAT, and perimeter threat mitigation.',
    tools: '90% | yellow',
    order: 13,
    isSample: false,
  },
  {
    id: 'sk_bar_web_proxy',
    name: 'Web Security - Proxy',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '90% — Explicit/transparent web proxy filtering, SSL inspection, URL categorization, and egress policy.',
    tools: '90% | purple',
    order: 14,
    isSample: false,
  },
  {
    id: 'sk_bar_mail_security',
    name: 'Mail Security',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '90% — SPF, DKIM, DMARC enforcement, secure email gateways, and anti-phishing transport defense.',
    tools: '90% | green',
    order: 15,
    isSample: false,
  },
  {
    id: 'sk_bar_email_encryption',
    name: 'E-Mail Encryption',
    category: 'My Skills',
    proficiency: 'Production Experience',
    description: '85% — Enforced TLS mail relays, S/MIME certificates, and confidential payload encryption workflows.',
    tools: '85% | indigo',
    order: 16,
    isSample: false,
  },
  {
    id: 'sk_bar_windows_server',
    name: 'Windows Server',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '70% — Windows Server 2019/2022 roles, Active Directory, Group Policy, DNS, and DHCP management.',
    tools: '70% | blue',
    order: 17,
    isSample: false,
  },
  {
    id: 'sk_bar_linux_server',
    name: 'Linux Server',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '65% — RHEL/Ubuntu server administration, netplan/systemd networking, SSH hardening, and monitoring agents.',
    tools: '65% | blue',
    order: 18,
    isSample: false,
  },
  {
    id: 'sk_bar_load_balancer',
    name: 'Load-Balancer',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '70% — Layer 4/7 service load balancing, health probe failover, and high-availability traffic distribution.',
    tools: '70% | blue',
    order: 19,
    isSample: false,
  },
  {
    id: 'sk_bar_virtualization',
    name: 'Virtualization',
    category: 'My Skills',
    proficiency: 'Operational Proficiency',
    description: '65% — VMware ESXi cluster administration, virtual switching, snapshot lifecycle, and lab environments.',
    tools: '65% | blue',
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
    id: 'proj_bgp_edge',
    slug: 'dual-homed-bgp-isp-edge',
    title: 'Dual-Homed BGP Edge Architecture & RPKI Route Filtering',
    category: 'BGP & Routing',
    overview:
      'Sanitized reference architecture demonstrating dual-upstream eBGP peering, iBGP full-mesh/route-reflection, BFD failover, and strict prefix/RPKI filtering using RFC 5737 documentation space.',
    problemStatement:
      'Single-upstream ISP edges risk complete transit isolation during carrier fiber cuts or route leaks. Unfiltered BGP peers can also propagate accidental bogon or hijacked prefixes.',
    objectives: [
      'Establish active/active dual-transit eBGP peering with deterministic outbound traffic steering via Local Preference.',
      'Enforce strict inbound bogon, IRR/prefix-limit, and RPKI ROA state filtering.',
      'Eliminate slow 180-second BGP hold-timer blackholes using BFD sub-second link detection.',
    ],
    architectureSummary:
      'Two edge routers (AS 64512) peer with Upstream A (AS 64513) and Upstream B (AS 64514) using RFC 5737 documentation transit prefixes (192.0.2.0/30, 198.51.100.0/30) and advertise the core aggregate 203.0.113.0/24 + 2001:db8::/32. An iBGP session syncs full tables with OSPF carrying loopback reachability.',
    diagramType: 'bgp-core',
    coverImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    technologies: ['BGPv4 / MP-BGP', 'OSPFv2', 'BFD', 'RPKI / Routinator', 'MikroTik RouterOS v7', 'FRRouting'],
    implementationSteps: [
      'Configure loopback interfaces (/32 IPv4, /128 IPv6) and advertise only loopbacks and P2P transit links into OSPFv2/v3.',
      'Deploy an out-of-band RPKI-to-RTR validator (Routinator) on a hardened management VLAN.',
      'Apply inbound BGP filters dropping RFC 1918, bogons, prefixes longer than /24, and RPKI Invalid routes.',
      'Configure outbound filters advertising strictly the registered aggregate prefix with conditional blackhole community support.',
    ],
    codeSnippets: [
      {
        title: 'MikroTik RouterOS v7 — Sanitized eBGP Filter & RPKI Policy',
        language: 'routeros',
        code: `/routing/filter/rule
add chain=isp-in-bogon rule="if (dst in 10.0.0.0/8 || dst in 172.16.0.0/12 || dst in 192.168.0.0/16) { reject; }"
add chain=isp-in-rpki rule="if (rpki == invalid) { reject; }"
add chain=isp-transit-in rule="jump isp-in-bogon; jump isp-in-rpki; if (dst-len <= 24) { set bgp-local-pref 150; accept; } else { reject; }"
add chain=isp-transit-out rule="if (dst == 203.0.113.0/24) { accept; } else { reject; }"

/routing/bgp/connection
add name=upstream-a as=64512 local.role=ebgp remote.address=192.0.2.1 remote.as=64513 \\
    input.filter=isp-transit-in output.filter-chain=isp-transit-out use-bfd=yes`,
      },
      {
        title: 'Linux FRRouting — Sanitized Neighbor Verification & BFD',
        language: 'linux',
        code: `router bgp 64512
 bgp router-id 203.0.113.1
 no bgp ebgp-requires-policy
 neighbor 198.51.100.1 remote-as 64514
 neighbor 198.51.100.1 bfd
 !
 address-family ipv4 unicast
  network 203.0.113.0/24
  neighbor 198.51.100.1 prefix-list PL-OUTBOUND-AGG out
 exit-address-family`,
      },
    ],
    troubleshooting:
      'Verified asymmetric return paths using looking-glass traceroutes and BGP community tagging. Confirmed BFD timer convergence under simulated transit link drops inside an EVE-NG lab.',
    resultsAndLessons:
      'Sample lab/reference architecture: decoupling IGP loopbacks from eBGP transit tables keeps the core routing table compact and prevents iBGP flaps during transient access-port events.',
    repoUrl: 'https://github.com',
    docsUrl: '',
    featured: true,
    isPublished: true,
    isSample: true,
    order: 1,
  },
  {
    id: 'proj_gpon_olt',
    slug: 'gpon-olt-ftth-provisioning',
    title: 'GPON OLT Multi-VLAN Provisioning & Optical Budget Standard',
    category: 'OLT / ONU Management',
    overview:
      'Standardized FTTH access provisioning workflow separating management, PPPoE subscriber broadband, and VoIP/IPTV traffic across GPON OLT service ports and ONU templates.',
    problemStatement:
      'Ad-hoc ONU registrations with mismatched DBA profiles and unmonitored optical splitters cause intermittent packet loss, broadcast storms, and slow field dispatch times.',
    objectives: [
      'Isolate OLT management from subscriber traffic using dedicated QinQ / C-VLAN + S-VLAN service ports.',
      'Enforce optical Rx power inspection thresholds (-8 dBm to -26 dBm) before activating subscriber ports.',
      'Apply standardized T-CONT DBA bandwidth profiles per service tier.',
    ],
    architectureSummary:
      'Access OLT uplinks connect via 10G SFP+ LACP trunk into the aggregation switch, mapping PON port subscribers into isolated S-VLANs toward the PPPoE BRAS.',
    diagramType: 'gpon-olt',
    coverImageUrl: '/src/assets/images/fiber_olt_distribution_1796654482958.jpg',
    technologies: ['GPON OLT', '802.1Q / QinQ', 'DBA Profiles', 'OMCI', 'Optical DOM', 'LACP 802.3ad'],
    implementationSteps: [
      'Define line profiles with T-CONT DBA limits and GEM port mappings for Internet and Management.',
      'Create per-PON S-VLAN mapping on the 10G LACP uplink with storm-control and MAC-limit protections.',
      'Validate ONU optical Rx sensitivity (-18 to -24 dBm nominal after 1:32 split) before service cutover.',
    ],
    codeSnippets: [
      {
        title: 'Sanitized OLT Service-Port & Line-Profile Template',
        language: 'cisco',
        code: `! Sanitized GPON DBA & Line Profile Reference
dba-profile add profile-id 10 profile-name "FTTH-100M-ASSURED" type3 assure 10240 max 102400
ont-lineprofile gpon profile-id 10 profile-name "LP-BROADBAND"
  tcont 1 dba-profile-id 10
  gem add 1 eth tcont 1
  gem mapping 1 0 vlan 100
  commit
!
! Verify optical DOM on GPON port before activation
display ont optical-info 0/1 0`,
      },
    ],
    troubleshooting:
      'Isolated high-attenuation drops (> -28 dBm) to dirty SC/APC ferrules and tight bend radius at distribution closures; verified FEC uncorrected frame counters via OLT CLI.',
    resultsAndLessons:
      'Sample reference workflow: enforcing pre-activation optical Rx verification and MAC limits per ONT eliminates most recurring access-layer broadcast and attenuation tickets.',
    repoUrl: '',
    docsUrl: '',
    featured: true,
    isPublished: true,
    isSample: true,
    order: 2,
  },
  {
    id: 'proj_mikrotik_bras',
    slug: 'mikrotik-core-pppoe-bras',
    title: 'MikroTik CCR PPPoE BRAS & Deterministic Subscriber Shaping',
    category: 'MikroTik Configuration',
    overview:
      'High-throughput PPPoE subscriber termination design on MikroTik RouterOS v7 with FreeRADIUS accounting, FastPath optimization, and hardened control-plane firewalling.',
    problemStatement:
      'Misconfigured firewall mangle rules or unprotected DNS/Winbox ports on subscriber concentrators degrade CPU throughput and expose edge infrastructure to amplification attacks.',
    objectives: [
      'Terminate PPPoE sessions with RADIUS-assigned rate limits and framed IPv4/IPv6 pools.',
      'Harden router input chain to permit management strictly from the out-of-band bastion subnet.',
      'Maintain clean MTU/MSS clamping (1492/1452) to prevent PMTU blackholing.',
    ],
    architectureSummary:
      'Redundant CCR BRAS nodes terminate subscriber VLANs over LACP trunks, authenticating against FreeRADIUS while exporting NetFlow/IPFIX telemetry.',
    diagramType: 'mikrotik-edge',
    coverImageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    technologies: ['MikroTik RouterOS v7', 'PPPoE', 'FreeRADIUS', 'IPv6 PD', 'MSS Clamping', 'Firewall Hardening'],
    implementationSteps: [
      'Configure PPPoE server instances per access VLAN with change-tcp-mss=yes and MRU/MTU 1492.',
      'Integrate RADIUS authentication/accounting with encrypted shared secret (<REDACTED>).',
      'Apply strict input-chain ACLs allowing SSH/API/Winbox solely from the NOC management prefix.',
    ],
    codeSnippets: [
      {
        title: 'MikroTik RouterOS — Sanitized PPPoE Profile & Input Hardening',
        language: 'routeros',
        code: `/ppp profile
add name=pppoe-dualstack local-address=203.0.113.254 dns-server=203.0.113.53 \\
    change-tcp-mss=yes use-ipv6=yes dhcpv6-pd-pool=pool-v6-pd

/radius
add service=ppp address=192.0.2.10 secret="<REDACTED>" timeout=2s

/ip firewall filter
add chain=input connection-state=established,related action=accept
add chain=input src-address=192.0.2.0/28 protocol=tcp dst-port=22,8291 action=accept comment="NOC Bastion Only"
add chain=input protocol=udp dst-port=53 action=drop comment="Block Open DNS Resolver"
add chain=input action=drop comment="Default Drop Input"`,
      },
    ],
    troubleshooting:
      'Diagnosed broken HTTPS websites for PPPoE customers by running packet captures confirming ICMP Fragmentation Needed drops; resolved with proper TCP MSS clamping at 1452 bytes.',
    resultsAndLessons:
      'Sample configuration study: isolating management access to a dedicated bastion prefix and disabling unauthenticated services prevents 99% of automated edge router scans.',
    repoUrl: 'https://github.com',
    docsUrl: '',
    featured: true,
    isPublished: true,
    isSample: true,
    order: 3,
  },
  {
    id: 'proj_monitoring_stack',
    slug: 'isp-telemetry-prometheus-librenms',
    title: 'Carrier POP Telemetry with LibreNMS, Prometheus & Oxidized',
    category: 'Network Monitoring',
    overview:
      'Unified observability pipeline combining SNMPv3 polling, BGP peer-state alerting, optical transceiver DOM thresholds, and automated Git-backed router configuration diffs.',
    problemStatement:
      'Reactive customer-reported outages delay fault isolation when optical degradation or BGP prefix drops go unnoticed between manual checks.',
    objectives: [
      'Monitor 100% of core/aggregation interfaces and SFP+ optical Rx/Tx levels via SNMPv3.',
      'Capture automated daily and syslog-triggered config diffs in Git via Oxidized.',
      'Route actionable alerts (link flap, BGP down, high Rx attenuation) to on-call channels.',
    ],
    architectureSummary:
      'A Debian telemetry node on the management VRF runs LibreNMS, Oxidized, and Prometheus + Alertmanager polling routers and OLTs over encrypted SNMPv3.',
    diagramType: 'monitoring-stack',
    coverImageUrl: '',
    technologies: ['LibreNMS', 'Prometheus', 'Grafana', 'Oxidized', 'SNMPv3', 'Syslog-ng'],
    implementationSteps: [
      'Provision read-only SNMPv3 authPriv credentials (<REDACTED>) across routers and switches.',
      'Configure Oxidized source inventory to track RouterOS, Cisco IOS, and Linux FRR configs.',
      'Define Alertmanager rules separating warning thresholds (Rx < -25 dBm) from critical outages.',
    ],
    codeSnippets: [
      {
        title: 'Prometheus Alert Rule — Optical DOM & BGP State',
        language: 'yaml',
        code: `groups:
  - name: isp-core-alerts
    rules:
      - alert: BgpPeerDown
        expr: bgp_peer_state != 6
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "BGP session down on {{ $labels.instance }}"
      - alert: SfpOpticalRxLow
        expr: sfp_rx_power_dbm < -25
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Low optical Rx power on {{ $labels.interface }}"`,
      },
    ],
    troubleshooting:
      'Tuned SNMP polling intervals and bulk-walk max-repetitions to prevent CPU spikes on older access switches during large ARP/MAC table polls.',
    resultsAndLessons:
      'Sample observability blueprint: combining Git config versioning (Oxidized) with optical DOM trend graphs lets engineers correlate traffic drops directly with recent changes or fiber degradation.',
    repoUrl: '',
    docsUrl: '',
    featured: false,
    isPublished: true,
    isSample: true,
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
    certificateAssetUrl: '',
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
    certificateAssetUrl: '',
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
    certificateAssetUrl: '',
    skillsCovered: ['OSPF', 'Static & Policy Routing', 'VPN Tunnels', 'VLANs'],
    order: 3,
    isSample: false,
  },
  {
    id: 'cert_security_plus',
    kind: 'certification',
    name: 'Security+ — CompTIA Security+',
    issuer: 'CompTIA',
    issueDate: '2025',
    expirationDate: '',
    credentialId: 'COMP00112233',
    verificationUrl: '',
    certificateAssetUrl: '',
    skillsCovered: ['Network Security', 'Threat Management', 'IAM', 'Security Operations'],
    order: 4,
    isSample: true,
  },
  {
    id: 'cert_rhcsa',
    kind: 'certification',
    name: 'RHCSA — Red Hat Certified System Administrator',
    issuer: 'Red Hat',
    issueDate: '2025',
    expirationDate: '',
    credentialId: '150-123-456',
    verificationUrl: '',
    certificateAssetUrl: '',
    skillsCovered: ['RHEL Administration', 'Storage & SELinux', 'Systemd', 'Linux Networking'],
    order: 5,
    isSample: true,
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
    id: 'ach_sample_1',
    title: 'Internal NOC Runbook Library & Optical Troubleshooting Standard',
    category: 'Documentation',
    organization: 'Sample Infrastructure Milestone',
    date: '2025',
    description:
      'Authored standardized step-by-step procedures for BGP peer validation, PPPoE MTU verification, and GPON Rx attenuation escalation.',
    linkUrl: '',
    order: 1,
    isSample: true,
  },
  {
    id: 'ach_sample_2',
    title: 'Open-Source EVE-NG ISP Dual-Homed BGP Reference Lab',
    category: 'Community Contribution',
    organization: 'Personal Lab Repository (Sample)',
    date: '2024',
    description:
      'Published sanitized RouterOS v7 and FRRouting configurations using RFC 5737 documentation prefixes for junior engineers practicing BGP filtering.',
    linkUrl: 'https://github.com',
    order: 2,
    isSample: true,
  },
];

export const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post_bgp_flaps',
    slug: 'bgp-route-flap-dampening-troubleshooting',
    title: 'Isolating BGP Session Flaps and Asymmetric Routing in Multi-Homed Edges',
    excerpt:
      'A practical NOC workflow for diagnosing eBGP hold-timer expirations, MTU blackholes on peering VLANs, and unexpected AS-path shifts.',
    content: `When an eBGP session drops intermittently under load while basic ICMP pings continue to succeed, the root cause is often Layer-2 MTU mismatch, Control-Plane Policing (CoPP) rate limits, or asymmetric return paths rather than complete physical link failure.

First, verify TCP-level reachability using Don't-Fragment (DF) bit ping sweeps across the peering subnet (for example, testing 1472-byte payloads for standard 1500-byte Ethernet MTU). If small packets pass while full BGP Update bursts drop, inspect switch trunk MTUs and jumbo-frame alignment across every intermediate L2 hop.

Second, inspect interface optical DOM levels and CRC error counters. Rising pre-FEC errors or borderline Rx power (-26 dBm on 10GBASE-LR) frequently cause micro-burst packet loss that triggers BGP Hold-Timer expiration.

Finally, validate your outbound advertisement policy and inbound Local Preference weights so traffic symmetry aligns with capacity planning.`,
    category: 'BGP & Routing',
    tags: ['BGP', 'Troubleshooting', 'MTU', 'ISP Operations'],
    coverImageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    codeSnippet: `# Verify path MTU toward peer (RFC 5737 doc address)
ping -M do -s 1472 -c 5 192.0.2.1
# Inspect BGP neighbor timers & last reset reason in FRR
vtysh -c "show bgp ipv4 unicast neighbors 192.0.2.1"`,
    codeLanguage: 'bash',
    readingTimeMinutes: 4,
    featured: true,
    isPublished: true,
    isSample: true,
    seoTitle: 'Isolating BGP Session Flaps & Asymmetric Routing',
    seoDescription: 'Step-by-step NOC guide to troubleshooting BGP hold-timer drops, MTU mismatches, and optical DOM degradation.',
    publishedAt: '2026-11-18',
  },
  {
    id: 'post_mikrotik_fasttrack',
    slug: 'mikrotik-fasttrack-queue-tree-architecture',
    title: 'Understanding MikroTik FastTrack and Queue Tree Packet Flow Interactions',
    excerpt:
      'Why enabling FastTrack bypasses Simple Queues and Mangle-based Queue Trees in RouterOS—and how to segment traffic cleanly.',
    content: `In MikroTik RouterOS, FastTrack accelerates established and related IPv4 connections by bypassing the kernel packet-processing path—including connection-tracked firewall filter rules, mangle marking, and Simple Queues.

For ISP subscriber concentrators where deterministic per-user shaping or Queue Tree prioritization is required, leaving an unconditional FastTrack rule active in /ip/firewall/filter will silently bypass QoS policies for established flows.

To combine line-rate forwarding with selective shaping, either place shaping upstream on a dedicated aggregation/BNG stage using hardware-offloaded queues, or match FastTrack strictly to unshaped transit/management interfaces while excluding subscriber PPPoE interfaces.`,
    category: 'MikroTik RouterOS',
    tags: ['MikroTik', 'RouterOS', 'FastTrack', 'QoS'],
    coverImageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    codeSnippet: `/ip/firewall/filter
# Exclude PPPoE subscriber interface list from FastTrack so queues remain enforced
add chain=forward action=fasttrack-connection connection-state=established,related \\
    in-interface-list=!SUBSCRIBER-LAN out-interface-list=!SUBSCRIBER-LAN hw-offload=yes`,
    codeLanguage: 'routeros',
    readingTimeMinutes: 3,
    featured: false,
    isPublished: true,
    isSample: true,
    seoTitle: 'MikroTik FastTrack & Queue Tree Packet Flow Guide',
    seoDescription: 'How FastTrack interacts with Queue Trees and Simple Queues in MikroTik RouterOS v7.',
    publishedAt: '2026-10-29',
  },
  {
    id: 'post_gpon_optical',
    slug: 'gpon-optical-budget-troubleshooting',
    title: 'GPON Optical Link Budget Diagnostics: Separating Splitter Loss from Bad Splices',
    excerpt:
      'Interpreting Class B+/C+ optical margins, ONT Rx sensitivity, and OTDR reflections across multi-stage FTTH distribution networks.',
    content: `Every GPON ODN (Optical Distribution Network) operates within a strict power budget—typically 28 dB for Class B+ and 32 dB for Class C+ optics. Accounting for splitter insertion loss (roughly 17.5 dB for a 1:32 split), fiber attenuation (~0.35 dB/km at 1310nm), and connector pairs (~0.5 dB each) leaves a predictable expected Rx range at the subscriber ONT.

When one ONT reports -29 dBm while neighboring ONTs on the same 1:8 secondary splitter sit cleanly at -20 dBm, the fault is isolated to the individual drop cable, patch cord, or customer splice tray—not the feeder trunk. Conversely, when all ONTs under a single PON port drop simultaneously by 4–6 dB, inspect the primary splitter or OLT SFP module immediately.`,
    category: 'OLT Configuration',
    tags: ['GPON', 'FTTH', 'Optical Budget', 'NOC'],
    coverImageUrl: '/src/assets/images/fiber_olt_distribution_1796654482958.jpg',
    codeSnippet: `# Quick optical budget calculation checklist (Class B+ 28 dB max)
# OLT Tx (+3 dBm) - 1:32 Split (17.5 dB) - 5km Fiber (1.8 dB) - 4 Splices/Conn (2.0 dB)
# Expected ONT Rx = approx -18.3 dBm (Healthy margin)`,
    codeLanguage: 'bash',
    readingTimeMinutes: 3,
    featured: false,
    isPublished: true,
    isSample: true,
    seoTitle: 'GPON Optical Link Budget Diagnostics',
    seoDescription: 'Diagnosing FTTH attenuation, splitter loss, and OLT SFP thresholds in GPON access networks.',
    publishedAt: '2026-10-05',
  },
];

// Honest empty testimonials by default (no fabricated quotes!)
export const SEED_TESTIMONIALS: TestimonialItem[] = [];

export const SEED_CV_VERSIONS: CvVersion[] = [
  {
    id: 'cv_default_template',
    label: 'Standard Network Engineer CV (Auto-Generated Template)',
    fileName: 'network-engineer-cv.pdf',
    fileUrl: '/api/cv/generate-pdf',
    fileSizeBytes: 0,
    isDefault: true,
  },
];

export const SEED_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal_core_rack',
    title: 'Sample Core POP Rack & Fiber Patching',
    category: 'Core & POP Infrastructure',
    caption:
      'Sample infrastructure photo showing structured ODF fiber patching, core routing chassis, and redundant power rails. Replace or edit via Admin CMS.',
    imageUrl: '/src/assets/images/datacenter_rack_infrastructure_1796654476497.jpg',
    isPublished: true,
    isSample: true,
    order: 1,
  },
  {
    id: 'gal_olt_ftth',
    title: 'Sample GPON OLT & Optical Distribution Frame',
    category: 'FTTH & OLT Hardware',
    caption:
      'Sample optical distribution photo highlighting 10G SFP+ uplinks, PON line cards, and clean SC/APC patch cord routing.',
    imageUrl: '/src/assets/images/fiber_olt_distribution_1796654482958.jpg',
    isPublished: true,
    isSample: true,
    order: 2,
  },
  {
    id: 'gal_noc_workbench',
    title: 'Sample NOC Telemetry & Topology Workbench',
    category: 'NOC & Lab Setup',
    caption:
      'Sample NOC engineering desk showing live LibreNMS/Prometheus observability graphs, BGP terminal diagnostics, and EVE-NG topology labs.',
    imageUrl: '/src/assets/images/noc_topology_workbench_1796654475509.jpg',
    isPublished: true,
    isSample: true,
    order: 3,
  },
];
