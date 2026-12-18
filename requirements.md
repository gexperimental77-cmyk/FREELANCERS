# Product requirements — Ibrar Khan portfolio

## Product goal

Present Ibrar Khan as a Prompt Developer and experienced network and desktop support professional. The page must foreground his complete professional profile and supplied résumé, not narrate rack-installation stages. Keep the 3D network scene as contextual visual storytelling while making its scroll motion smooth.

## Profile and résumé content

- Use the supplied real portrait and identify Ibrar as a Prompt Developer and Network & Desktop Support Engineer, alongside his current Network Technician — ELV Systems role at ALEC in the UAE.
- Include the résumé's five roles: ALEC (May 2026–present); Network Support Engineer at Techno, part-time/freelance (March 2025–April 2026); Founder of Zenithic (freelance web development and IT services, 2025; paused); freelance Computer Hardware & Software Technician (2023–2024); Desktop Support Technician at The Computer Institute / Flystacks Infotech Pvt. Ltd. (February 2022–February 2023).
- Present résumé metrics and evidence: 4+ years of experience, 100+ client accounts, 200+ site visits (typically 15–20 per month); resolving recurring IP/DHCP problems without unplanned hardware replacement; restoring a VLAN outage at zero hardware cost; and a school-site deployment that led to a 20-PC referral.
- Include the complete supplied skills profile: LAN/WAN; switching; VLANs, 802.1Q, port security, STP, EtherChannel; inter-VLAN and static routing, OSPF basics, ACLs, NAT; DHCP/DNS, IPv4/IPv6 and subnetting; ping, tracert, ipconfig and cable testing; Windows installation/recovery, drivers/software, hardware diagnosis/repair, virus removal and peripherals; L1 support, incident monitoring, remote/on-site support and documentation; MS Office, data entry, prompt engineering, basic frontend and chatbot development.
- Include all education/training: CCNA training, Hubnet Institute (Jan–Mar 2025, Grade A); ADCA, FTIC (Apr 2023, Grade A); Desktop Support Training, ITHUB (2022); Prompt Engineering, SkillNova Institute (Apr–Jul 2025); Intermediate (10+2) Commerce, Bihar School Examination Board (2024, 1st Division).
- Include résumé-provided personal details (UAE location, Indian nationality, UAE employment visa), English (fluent), Hindi (native), strengths (root-cause analysis, ownership, client communication, team coordination, fast learning and clear documentation), and interests (chess, new technologies and building tools).
- Make the supplied PDF résumé downloadable. Keep supplied email/phone links functional and link Zenithic only as a user-provided professional project.

## Visual experience and motion

- Retain one continuous Three.js scene as contextual network/data-center imagery; do not make rack installation the textual focus or present the résumé as ten rack-assembly stages.
- Keep Ibrar's portrait, role, ALEC identity and concise professional introduction prominent in the opening view.
- Use the ten scroll highlights for profile, career evidence, skills, current work, achievements, training and professional strengths.
- Smooth scene progress and camera movement when scrolling. Retain reduced-motion support and keep the scene persistent rather than rebuilding or replacing it on each step.
- Use a restrained dark navy technical palette with cyan/blue details and keep all meaningful copy in accessible DOM elements.

## Navigation, assistant and resilience

- Keep working navigation to profile, experience, skills, education/CV, and contact. Add or retain a route to the additional profile details.
- The profile CTA should lead into the profile journey, and the "View full experience" link should jump directly to the career section; it must not jump to a rack-assembly endpoint.
- Retain the guided FAQ assistant, with answers grounded in supplied résumé facts and coverage for experience, skills, achievements, education/training, languages, personal details, strengths/interests, CV and contact. Do not imply a live generative AI service.
- Provide useful content when WebGL is unavailable, respect `prefers-reduced-motion`, use semantic landmarks and keyboard-accessible controls, and keep all résumé sections readable on mobile.
- Keep the site static without adding an unrequested backend. Do not publish unless the user asks.

## Acceptance checks

1. The opening view shows the supplied portrait, name, current role/ALEC identity, concise profile, experience metrics and CV link.
2. All five career roles, key achievements, full skills groups, five education/training entries, personal details, languages, strengths, interests and contact information are present.
3. The continuous Three.js visualization remains contextual; scroll copy and panels describe the career/profile rather than rack-installation steps.
4. Scene motion follows scroll with genuine eased progress and remains usable with reduced motion.
5. Navigation and the full-experience jump target the expected résumé sections; CV, phone, email and supplied Zenithic links work.
6. Assistant responses address the full résumé facts accurately, and the assistant remains a guided FAQ.
7. Desktop and mobile layouts are readable, and fallback copy remains available without WebGL.


## Freelance website-services experience

- Preserve the existing Ibrar portfolio, résumé, guided assistant, and continuous smooth 3D scroll experience. Add a clear CTA near the top of the portfolio that opens a separate freelance-services page; provide a route back to the portfolio.
- Present website design and development services for local businesses, with a self-contained light editorial design system distinct from—but not replacing—the portfolio's dark technical identity. Keep the new page responsive, keyboard-accessible, and readable on mobile.
- Use the supplied price-list PDF as the source for three starting-price packages: Starter (AED 999; 4–5 template pages; 6 months maintenance; typically 5–7 days), Business (AED 2,499; 8–9 custom pages; two business emails; 1 year maintenance; typically 10–14 days), and Premium (AED 4,999; 13–14 pages/features including booking/payment/login options, admin panel and five emails; 1 year maintenance and priority support).
- Explain shared inclusions (first-year domain and hosting, SSL, mobile design, backups/uptime checks, call/WhatsApp contact options, privacy/terms pages), optional add-ons (logo AED 150–400; content/photo editing AED 200–600; extra page AED 50–100; bilingual +30–40%; payment gateway setup AED 300–600), and applicable limits/terms. Prices are starting points; yearly renewals after year one are charged at actual cost, payment provider fees are extra, and maintenance rates after the included period vary by package (Starter AED 50–100/month; Business AED 75–125/month; Premium AED 100–150/month).
- State payment terms as 50% in advance and 50% before launch, with the final scope and quote agreed in writing. Do not use placeholder contact information from the PDF.
- Use the user's provided freelance inquiry contact details exactly: phone `52 592 0598` and email `kumarnavanit890@gmail.com`. Do not invent a phone country code or construct a WhatsApp link without one. The inquiry form uses the user's Formspree endpoint `https://formspree.io/f/xzegarag`, posts the visitor's name, email, optional phone, business type, selected package and project details, and must not be test-submitted during QA.
- Package selection links should preselect the matching package in the inquiry form. Keep Formspree as the only remote form destination; no new backend is requested.

## Freelance-services acceptance checks

1. The top portfolio CTA opens `/freelance.html`; existing assistant controls and portfolio résumé remain intact, and the services page links back to `/`.
2. The separate page renders all three supplied price tiers, inclusions, add-ons, delivery/support notes and payment/renewal terms, and its design adapts to desktop and mobile.
3. Phone and email display exactly as supplied; the phone is clickable without an unconfirmed country prefix; the Formspree action and POST method are present.
4. Selecting each package preselects the equivalent form option, with no test enquiry sent.
5. The Vite production build emits both the portfolio and freelance HTML entry points; route manifest lists both page routes.
6. Existing portfolio animation, profile content and mobile behavior remain intact.


## 3D services-page extension

- Make the separate freelance-services page feel three-dimensional throughout without replacing its readable business information: use an actual WebGL/Three.js hero scene, layered depth/parallax, 3D tilt on package/inclusion/process cards and dimensional form surfaces.
- Keep the scene relevant to small-business websites (a stylized laptop with a sample business-site interface and floating service tiles), preserve the light-green identity, and keep page copy and controls as semantic HTML.
- Animate the hero gently with pointer and scroll input on capable desktop devices; suspend rendering while out of view or the tab is hidden. Respect `prefers-reduced-motion` and touch devices. If WebGL is unavailable, keep the existing workspace photo as a fallback; no key page content may depend on canvas rendering.
- Keep the Formspree endpoint `https://formspree.io/f/xzegarag` as the only form destination. The form submits by normal HTML `POST` and includes visitor name, email, phone, business type, package selection and project description. Keep package cards preselecting their corresponding form package and never submit a test enquiry.
- The user intends to host the site themselves; do not publish or deploy it from Manus.
