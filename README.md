AegisATC — Autonomous Autopilot & Control Tower
Simulator
Safety Notice: AegisATC is a research and educational simulation prototype
demonstrating multi-layered autonomous airspace deconfliction and 4D arrival
metering. It is not DO-178C / FAA / EASA flight-certified software and must never
be used for real-world aircraft navigation or air traffic control.
Architecture Overview
1. Layer 1 — Auto-Tower 4D Metering & Critically Damped Dual-ILS Capture (RWY
27L / RWY 27R)
- Balances arrival queues across parallel runways separated by 4.0 NM, enforces
wake-turbulence spacing (6.0 NM behind Heavy jets, 4.8 NM standard), applies
speed and downwind path-stretching control, and clears immediate #1 priority
corridors for MAYDAY aircraft.
2. Layer 2 — Tactical Auto-ATC Deconfliction (CPDLC)
- Continuously evaluates Closest Point of Approach (CPA) across a configurable
60–180s horizon and issues geometry-aware lateral turns and stepped 1,000+ ft
vertical clearances checked against surrounding traffic.
3. Layer 3 — Onboard Autopilot TCAS II Resolution Advisory (RA) & Envelope
Protection
- Executes complementary +2,400 / -2,200 fpm vertical escape maneuvers,
enforces Minimum Safe Altitude (1,800 ft outside ILS glideslope), and caps
airspeed at 250 kts below 10,000 ft (14 CFR § 91.117).
Automated Validation Benchmark (60 Simulated Minutes)
Run locally with Node.js (node verify_benchmark.js):
Stress-Test
Scenario
Simulated
Time
Collisions LoS
Breaches
(<3 NM &
<1,000 ft)
Auto-Deconf
lictions
Safe
Landings /
Handoffs
1. Nominal
Hub Flow
15m 00s 0 0 24 7