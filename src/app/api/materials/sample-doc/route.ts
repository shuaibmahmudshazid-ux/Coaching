import { NextRequest, NextResponse } from 'next/server';

const SHEETS: Record<string, { title: string; body: string }> = {
  vectors: {
    title: "Sakib's Physicsphere — Vector Calculus & Relative Velocity Formula Sheet",
    body: `SAKIB'S PHYSICSPHERE — CONCEPT-FIRST PHYSICS SHEET
Topic: HSC Physics 1st Paper — Chapter 2 (Vectors & Relative Motion)

1. Resultant of Two Vectors P & Q at angle α:
   R = √(P² + Q² + 2PQ cosα)
   tanθ = (Q sinα) / (P + Q cosα)

2. Dot (Scalar) Product & Perpendicular Condition:
   A · B = AB cosθ = A_x B_x + A_y B_y + A_z B_z
   If A ⊥ B, then A · B = 0.

3. Cross (Vector) Product & Parallelogram Area:
   |A × B| = AB sinθ
   Area of parallelogram = |A × B|; Area of triangle = ½ |A × B|

4. River-Boat Crossing (Boat velocity v, River velocity u):
   - Shortest Time: steer perpendicular to bank (θ = 90°), t_min = d / v
   - Shortest Path (zero drift, v > u): cosα = -u / v, v_res = √(v² - u²)
`,
  },
  circuits: {
    title: "Sakib's Physicsphere — SSC Circuit Reduction & Power Practice Sheet",
    body: `SAKIB'S PHYSICSPHERE — SSC PHYSICS PRACTICE SHEET
Topic: Current Electricity & Electrical Power

1. Ohm's Law: V = IR
2. Series Resistance: R_s = R₁ + R₂ + ... + R_n (same current)
3. Parallel Resistance: 1/R_p = 1/R₁ + 1/R₂ + ... + 1/R_n (same voltage)
4. Electrical Power: P = VI = I²R = V²/R
5. Commercial Energy: 1 kWh = 3.6 × 10⁶ Joules

Sample Practice Problems:
Q1. Three 6 Ω resistors are connected in parallel across a 12 V battery. Find total current.
Q2. A 60 W bulb runs 5 hours daily for 30 days. Calculate energy consumed in kWh.
`,
  },
  mechanics: {
    title: "Sakib's Physicsphere — HSC Rotational Mechanics CQ & MCQ Bank",
    body: `SAKIB'S PHYSICSPHERE — ENROLLED COURSE MATERIAL
Topic: HSC Physics 1st Paper — Chapter 4 (Newtonian Mechanics)

1. Conservation of Linear Momentum: Σ p_initial = Σ p_final
2. Banking of Roads (frictionless): tanθ = v² / (rg)
3. Moment of Inertia:
   - Thin Ring: I = MR²
   - Uniform Disc: I = ½ MR²
   - Solid Sphere: I = 2/5 MR²
4. Parallel Axis Theorem: I = I_cm + Md²
5. Torque & Angular Momentum: τ = Iα = dL/dt, L = Iω
`,
  },
  admission: {
    title: "Sakib's Physicsphere — Admission Physics High-Yield Mechanics Sheet",
    body: `SAKIB'S PHYSICSPHERE — ADMISSION PHYSICS LECTURE SHEET
Topic: BUET & Varsity A-Unit Mechanics Shortcuts

1. Projectile Range & Max Height Identity:
   H / R = (1/4) tanθ
   For H = R: tanθ = 4 ⇒ θ ≈ 75.96°

2. Elastic Head-On Collision (equal masses): velocities exchange completely.
3. Rolling Acceleration on Inclined Plane:
   a = (g sinθ) / (1 + I / MR²)
`,
  },
};

export async function GET(request: NextRequest) {
  const topic = request.nextUrl.searchParams.get('topic') || 'vectors';
  const doc = SHEETS[topic] || SHEETS.vectors;

  return new NextResponse(doc.body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `inline; filename="physicsphere-${topic}.txt"`,
    },
  });
}
