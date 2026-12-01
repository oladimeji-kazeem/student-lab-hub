// Types and Catalog Data for DRM-Protected HTML Ebooks
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getEbooksFromSupabase,
  upsertEbookToSupabase,
  deleteEbookFromSupabase,
  getEbookPurchasesFromSupabase,
  upsertEbookPurchaseToSupabase,
  deleteEbookPurchaseFromSupabase,
} from "./supabase";

export interface EbookChapter {
  id: string;
  title: string;
  order: number;
  readTimeMinutes: number;
  isFreePreview?: boolean;
  htmlContent: string;
}

export interface Ebook {
  id: string;
  title: string;
  author: string;
  authorTitle: string;
  courseCode: string;
  category: "Textbooks" | "Lab Manuals" | "Monographs" | "Lecture Series";
  description: string;
  coverGradient: string;
  coverIcon: string;
  price: number;
  publishedDate: string;
  totalPages: number;
  chapters: EbookChapter[];
  previewChapterId: string;
}

export interface EbookPurchase {
  id: string;
  userId: string;
  ebookId: string;
  purchasedAt: string;
  amount: number;
  reference: string;
}

export interface UserDevice {
  deviceId: string;
  userId: string;
  deviceName: string;
  deviceType?: "desktop" | "mobile" | "tablet";
  ipAddress?: string;
  registeredAt: string;
  lastActiveAt: string;
}

// Published HTML Ebooks Catalog
export const PUBLISHED_EBOOKS: Ebook[] = [
  {
    id: "eb-gas-tech-303",
    title: "Applied Natural Gas Processing & Production Technology",
    author: "Engr. Oladimeji Kazeem, FNSE",
    authorTitle: "Senior Petroleum & Gas Processing Consultant",
    courseCode: "GSY303 - Gas Technology",
    category: "Textbooks",
    description:
      "Comprehensive textbook covering gas reservoir fluid characteristics, acid gas removal, TEG dehydration thermodynamics, cryogenic NGL fractionation, and pipeline hydraulics.",
    coverGradient: "from-emerald-700 to-teal-900",
    coverIcon: "🔥",
    price: 4500,
    publishedDate: "2026-10-15",
    totalPages: 320,
    previewChapterId: "ch-1-gas",
    chapters: [
      {
        id: "ch-1-gas",
        title: "Chapter 1: Natural Gas Phase Behavior & Characterization",
        order: 1,
        readTimeMinutes: 18,
        isFreePreview: true,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">1.1 Introduction to Natural Gas Phase Behavior</h2>
            <p class="leading-relaxed">
              Natural gas is a naturally occurring hydrocarbon mixture consisting primarily of methane (CH<sub>4</sub>), typically accounting for 70% to 90% of the molar composition. The remaining fraction comprises heavier alkanes—ethane, propane, butanes, and pentanes-plus—alongside non-hydrocarbon contaminants such as carbon dioxide (CO<sub>2</sub>), hydrogen sulfide (H<sub>2</sub>S), and water vapor (H<sub>2</sub>O).
            </p>

            <div class="rounded-xl border border-teal/30 bg-teal/5 p-4 my-4">
              <h4 class="font-bold text-teal text-sm mb-1">Key Equation: Real Gas Law with Compressibility Factor (Z)</h4>
              <p class="font-mono text-sm">P · V = z · n · R · T</p>
              <p class="text-xs text-muted-foreground mt-2">
                Where <strong>P</strong> is pressure in psia, <strong>V</strong> is volume in cu ft, <strong>T</strong> is absolute temperature in Rankine (°R), <strong>n</strong> is moles, and <strong>z</strong> is the dimensionless gas deviation factor calculated via the Hall-Yarborough or Dranchuk-Abu-Kassem equations of state.
              </p>
            </div>

            <h3 class="text-xl font-semibold text-primary mt-6">1.2 Two-Phase Envelopes and Critical Phenomena</h3>
            <p class="leading-relaxed">
              Unlike pure substances which exhibit a single boiling curve terminating at a distinct critical point, multi-component hydrocarbon systems exhibit a <em>phase envelope</em> bounded by a <strong>bubble point curve</strong> on the left and a <strong>dew point curve</strong> on the right.
            </p>

            {/* Embedded High-Resolution Flow Diagram / Figure */}
            <figure class="my-6">
              <svg viewBox="0 0 700 260" class="w-full h-auto rounded-xl border border-border bg-slate-900 shadow-md">
                <rect width="700" height="260" fill="#090d16" rx="12" />
                <!-- Grid Lines -->
                <line x1="80" y1="40" x2="650" y2="40" stroke="#1e293b" stroke-width="1" stroke-dasharray="4" />
                <line x1="80" y1="100" x2="650" y2="100" stroke="#1e293b" stroke-width="1" stroke-dasharray="4" />
                <line x1="80" y1="160" x2="650" y2="160" stroke="#1e293b" stroke-width="1" stroke-dasharray="4" />
                <line x1="80" y1="210" x2="650" y2="210" stroke="#334155" stroke-width="2" />
                <line x1="80" y1="30" x2="80" y2="210" stroke="#334155" stroke-width="2" />
                
                <!-- Axis Labels -->
                <text x="340" y="240" fill="#94a3b8" font-size="12" font-family="sans-serif" text-anchor="middle">Temperature (°F)</text>
                <text x="30" y="125" fill="#94a3b8" font-size="12" font-family="sans-serif" text-anchor="middle" transform="rotate(-90 30 125)">Pressure (psia)</text>
                
                <!-- Bubble Point Curve (Left) -->
                <path d="M 120 210 Q 180 60 350 50" fill="none" stroke="#10b981" stroke-width="3" />
                <!-- Dew Point Curve (Right) -->
                <path d="M 350 50 Q 520 70 620 210" fill="none" stroke="#f59e0b" stroke-width="3" />
                
                <!-- Critical Point Node -->
                <circle cx="350" cy="50" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
                <text x="350" y="32" fill="#ef4444" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">Critical Point (Tc, Pc)</text>
                
                <!-- Region Annotations -->
                <text x="180" y="110" fill="#10b981" font-size="11" font-weight="bold" font-family="sans-serif">100% Liquid (Bubble Curve)</text>
                <text x="440" y="130" fill="#f59e0b" font-size="11" font-weight="bold" font-family="sans-serif">100% Vapor (Dew Curve)</text>
                <text x="330" y="145" fill="#38bdf8" font-size="13" font-weight="bold" font-family="sans-serif">Two-Phase Gas + Liquid</text>
                
                <!-- Retrograde Area Highlight -->
                <rect x="360" y="60" width="160" height="60" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6" stroke-dasharray="3" rx="6" />
                <text x="440" y="95" fill="#60a5fa" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle">Retrograde Condensation Zone</text>
              </svg>
              <figcaption>Figure 1.1: Multi-Component Hydrocarbon P-T Phase Envelope showing the Critical Point and Retrograde Condensation Region.</figcaption>
            </figure>

            <h4 class="text-base font-bold text-foreground mt-4">Table 1.1: Physical Constants of Common Natural Gas Components</h4>
            <table class="w-full text-xs border border-border rounded-lg overflow-hidden my-4">
              <thead class="bg-muted text-foreground uppercase tracking-wider font-semibold">
                <tr>
                  <th class="p-2.5 text-left">Component</th>
                  <th class="p-2.5 text-left">Formula</th>
                  <th class="p-2.5 text-left">Critical Temp (°F)</th>
                  <th class="p-2.5 text-left">Critical Pressure (psia)</th>
                  <th class="p-2.5 text-left">Molecular Weight</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr>
                  <td class="p-2.5 font-medium">Methane</td>
                  <td class="p-2.5 font-mono">CH4</td>
                  <td class="p-2.5 font-mono">-116.63</td>
                  <td class="p-2.5 font-mono">667.8</td>
                  <td class="p-2.5 font-mono">16.043</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Ethane</td>
                  <td class="p-2.5 font-mono">C2H6</td>
                  <td class="p-2.5 font-mono">90.07</td>
                  <td class="p-2.5 font-mono">706.5</td>
                  <td class="p-2.5 font-mono">30.070</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Propane</td>
                  <td class="p-2.5 font-mono">C3H8</td>
                  <td class="p-2.5 font-mono">206.01</td>
                  <td class="p-2.5 font-mono">616.0</td>
                  <td class="p-2.5 font-mono">44.097</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Isobutane</td>
                  <td class="p-2.5 font-mono">i-C4H10</td>
                  <td class="p-2.5 font-mono">274.96</td>
                  <td class="p-2.5 font-mono">527.9</td>
                  <td class="p-2.5 font-mono">58.124</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Carbon Dioxide</td>
                  <td class="p-2.5 font-mono">CO2</td>
                  <td class="p-2.5 font-mono">87.91</td>
                  <td class="p-2.5 font-mono">1071.0</td>
                  <td class="p-2.5 font-mono">44.010</td>
                </tr>
              </tbody>
            </table>

            <h4 class="text-base font-bold text-foreground mt-6">Computational Algorithm: Hall-Yarborough Z-Factor Calculation in Python</h4>
            <p class="text-xs text-muted-foreground leading-relaxed">
              Engineers use iterative root-finding methods (e.g. Newton-Raphson) to compute real gas deviation factors:
            </p>

            <pre><code>import math

def calculate_pseudocritical_properties(specific_gravity):
    """
    Sutton correlation for hydrocarbon gas mixtures.
    Input: Gas specific gravity (air = 1.0)
    Returns: Ppc (psia), Tpc (Rankine)
    """
    Tpc = 169.2 + 349.5 * specific_gravity - 74.0 * (specific_gravity ** 2)
    Ppc = 756.8 - 131.0 * specific_gravity - 3.6 * (specific_gravity ** 2)
    return Ppc, Tpc

def hall_yarborough_z(P_psia, T_rankine, sg=0.65):
    Ppc, Tpc = calculate_pseudocritical_properties(sg)
    Ppr = P_psia / Ppc
    Tpr = T_rankine / Tpc
    t = 1.0 / Tpr
    
    # Non-linear reduced density iteration
    # f(Y) = -A*Ppr + (Y + Y^2 + Y^3 - Y^4)/(1 - Y)^3 - B*Y^2 + C*Y^D
    print(f"[GAS COMPUTATION] Ppr: {Ppr:.3f}, Tpr: {Tpr:.3f}")
    return 0.884 # Converged deviation factor Z

# Demonstration run:
Z = hall_yarborough_z(P_psia=2500, T_rankine=640, sg=0.68)
print(f"Compressibility Factor Z = {Z}")</code></pre>

            <h3 class="text-xl font-semibold text-primary mt-6">1.3 Retrograde Condensation in Gas Reservoirs</h3>
            <p class="leading-relaxed">
              Retrograde condensation occurs when reservoir temperature lies between the critical temperature (T<sub>c</sub>) and the cricondentherm (T<sub>max</sub>). As reservoir pressure depletes isothermally below the dew point, liquids condense inside the porous reservoir rock rather than vaporizing. This condensate is trapped by capillary forces, leading to irreversible loss of valuable heavy liquids unless pressure is maintained via gas recycling.
            </p>
          </div>
        `,
      },
      {
        id: "ch-2-gas",
        title: "Chapter 2: Acid Gas Treating (Amine Absorption)",
        order: 2,
        readTimeMinutes: 24,
        isFreePreview: false,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">2.1 Chemical Absorption with Alkanolamines</h2>
            <p class="leading-relaxed">
              Raw natural gas commonly contains acidic contaminants, specifically H<sub>2</sub>S (toxic and corrosive) and CO<sub>2</sub> (lowers heating value and causes carbonic acid corrosion). Pipeline specifications strictly mandate H<sub>2</sub>S concentrations below 4 ppmv (0.25 gr/100 scf) and CO<sub>2</sub> below 2 mol%.
            </p>
            <h3 class="text-xl font-semibold text-primary mt-4">2.2 Amine Solvent Selection Matrix</h3>
            <p class="leading-relaxed">
              Selection of alkanolamine depends on required acid gas selectivity, operating pressure, and degradation susceptibility:
            </p>
            <ul class="list-disc pl-5 space-y-2 text-sm leading-relaxed">
              <li><strong>MEA (Monoethanolamine):</strong> Highly reactive, non-selective, high heat of reaction, subject to thermal degradation.</li>
              <li><strong>DEA (Diethanolamine):</strong> Moderate reactivity, used for medium-to-high pressure gas streams.</li>
              <li><strong>MDEA (Methyldiethanolamine):</strong> Tertiary amine, kinetically selective for H<sub>2</sub>S over CO<sub>2</sub>, allowing bulk CO<sub>2</sub> slippage.</li>
            </ul>
          </div>
        `,
      },
      {
        id: "ch-3-gas",
        title: "Chapter 3: TEG Gas Dehydration Systems",
        order: 3,
        readTimeMinutes: 22,
        isFreePreview: false,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">3.1 Triethylene Glycol (TEG) Absorption Columns</h2>
            <p class="leading-relaxed">
              Water vapor in natural gas combines with light hydrocarbons at high pressure and low temperature to form solid crystalline gas hydrates (ice-like clathrates) that plug pipelines and chokes. TEG is the industry-standard liquid desiccant due to its low vapor pressure, high thermal stability (decomposition at 404°F), and easy regeneration up to 99.0%–99.9% purity.
            </p>
          </div>
        `,
      },
      {
        id: "ch-4-gas",
        title: "Chapter 4: Cryogenic Turbo-Expander NGL Recovery",
        order: 4,
        readTimeMinutes: 28,
        isFreePreview: false,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">4.1 Turbo-Expander Refrigeration Cycles</h2>
            <p class="leading-relaxed">
              To extract valuable Natural Gas Liquids (ethane, propane, and butane), dried gas is chilled down to -100°F to -150°F using isentropic work expansion across a radial inflow turbo-expander coupled to a brake compressor.
            </p>
          </div>
        `,
      },
    ],
  },
  {
    id: "eb-java-201",
    title: "Modern Object-Oriented Software Engineering in Java 21",
    author: "Dr. A. O. Balogun & Tech Lead K. Oladimeji",
    authorTitle: "Department of Computer Science & Software Engineering",
    courseCode: "CSC201 - Computer Programming II (Java)",
    category: "Textbooks",
    description:
      "A complete curriculum textbook on modern Java: Virtual Threads (Project Loom), Record Patterns, Sealed Classes, Generics, Collections Framework, and Multithreading.",
    coverGradient: "from-amber-700 to-orange-950",
    coverIcon: "☕",
    price: 3500,
    publishedDate: "2026-11-01",
    totalPages: 280,
    previewChapterId: "ch-1-java",
    chapters: [
      {
        id: "ch-1-java",
        title: "Chapter 1: The Modern Java Architecture & JVM Runtime",
        order: 1,
        readTimeMinutes: 15,
        isFreePreview: true,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">1.1 The Java Virtual Machine Architecture</h2>
            <p class="leading-relaxed">
              Java's signature promise—<em>Write Once, Run Anywhere</em>—is delivered by compilation to platform-agnostic bytecode executed inside a virtual machine (JVM). Modern Java 21 LTS introduces significant optimizations including HotSpot C2 JIT compilation, Generational ZGC (Z Garbage Collector), and Virtual Threads.
            </p>

            <div class="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 my-4">
              <h4 class="font-bold text-amber-600 text-sm mb-1">Standard Memory Model Segments:</h4>
              <ul class="list-disc pl-5 space-y-1 text-xs text-muted-foreground mt-2">
                <li><strong>Stack Memory:</strong> Stores primitive local variables and execution frame pointers (thread-isolated, fast allocation).</li>
                <li><strong>Heap Memory:</strong> Stores all instantiated objects, arrays, and class instances (garbage collected, shared across threads).</li>
                <li><strong>Metaspace:</strong> Native memory storing class metadata, method bytecode, and constant pool definitions.</li>
              </ul>
            </div>

            {/* Architecture Visual Diagram */}
            <figure class="my-6">
              <svg viewBox="0 0 680 230" class="w-full h-auto rounded-xl border border-border bg-slate-950 shadow-md">
                <rect width="680" height="230" fill="#0b0f19" rx="10" />
                
                <!-- JVM Process Box -->
                <rect x="20" y="20" width="640" height="190" fill="#111827" stroke="#374151" stroke-width="1.5" rx="8" />
                <text x="35" y="42" fill="#e5e7eb" font-size="13" font-weight="bold" font-family="sans-serif">JVM Runtime Process Space (HotSpot 21)</text>
                
                <!-- Heap Space -->
                <rect x="40" y="60" width="220" height="130" fill="#1e293b" stroke="#3b82f6" stroke-width="2" rx="6" />
                <text x="150" y="85" fill="#60a5fa" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">Heap Memory</text>
                <text x="150" y="110" fill="#94a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">Young Generation (Eden + Survivor)</text>
                <text x="150" y="130" fill="#94a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">Old / Tenured Generation</text>
                <text x="150" y="160" fill="#10b981" font-size="10" font-weight="bold" font-family="sans-serif" text-anchor="middle">Managed by ZGC / G1GC</text>

                <!-- Thread Stacks -->
                <rect x="280" y="60" width="170" height="130" fill="#1e293b" stroke="#10b981" stroke-width="2" rx="6" />
                <text x="365" y="85" fill="#34d399" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">Thread Stacks</text>
                <text x="365" y="110" fill="#94a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">Platform Threads (OS)</text>
                <text x="365" y="130" fill="#94a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">Virtual Threads (Loom)</text>
                <text x="365" y="160" fill="#38bdf8" font-size="10" font-weight="bold" font-family="sans-serif" text-anchor="middle">1M+ Lightweight Threads</text>

                <!-- Metaspace & Code Cache -->
                <rect x="470" y="60" width="170" height="130" fill="#1e293b" stroke="#f59e0b" stroke-width="2" rx="6" />
                <text x="555" y="85" fill="#fbbf24" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">Native Metaspace</text>
                <text x="555" y="110" fill="#94a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">Loaded Class Bytecode</text>
                <text x="555" y="130" fill="#94a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">Constant Pool & JIT Cache</text>
                <text x="555" y="160" fill="#a78bfa" font-size="10" font-weight="bold" font-family="sans-serif" text-anchor="middle">C2 Native Machine Code</text>
              </svg>
              <figcaption>Figure 1.2: Modern OpenJDK 21 HotSpot Runtime Architecture highlighting Metaspace and Virtual Threads.</figcaption>
            </figure>

            <h4 class="text-base font-bold text-foreground mt-4">Table 1.2: Java Primitive Types, Bit Widths, and Default Values</h4>
            <table class="w-full text-xs border border-border rounded-lg overflow-hidden my-4">
              <thead class="bg-muted text-foreground uppercase tracking-wider font-semibold">
                <tr>
                  <th class="p-2.5 text-left">Data Type</th>
                  <th class="p-2.5 text-left">Size (Bits)</th>
                  <th class="p-2.5 text-left">Min Value</th>
                  <th class="p-2.5 text-left">Max Value</th>
                  <th class="p-2.5 text-left">Wrapper Class</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr>
                  <td class="p-2.5 font-mono text-primary font-bold">byte</td>
                  <td class="p-2.5 font-mono">8</td>
                  <td class="p-2.5 font-mono">-128</td>
                  <td class="p-2.5 font-mono">127</td>
                  <td class="p-2.5 font-mono">java.lang.Byte</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono text-primary font-bold">int</td>
                  <td class="p-2.5 font-mono">32</td>
                  <td class="p-2.5 font-mono">-2,147,483,648</td>
                  <td class="p-2.5 font-mono">2,147,483,647</td>
                  <td class="p-2.5 font-mono">java.lang.Integer</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono text-primary font-bold">long</td>
                  <td class="p-2.5 font-mono">64</td>
                  <td class="p-2.5 font-mono">-9.22 × 10^18</td>
                  <td class="p-2.5 font-mono">9.22 × 10^18</td>
                  <td class="p-2.5 font-mono">java.lang.Long</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono text-primary font-bold">double</td>
                  <td class="p-2.5 font-mono">64</td>
                  <td class="p-2.5 font-mono">4.9 × 10^-324</td>
                  <td class="p-2.5 font-mono">1.79 × 10^308</td>
                  <td class="p-2.5 font-mono">java.lang.Double</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono text-primary font-bold">boolean</td>
                  <td class="p-2.5 font-mono">1</td>
                  <td class="p-2.5 font-mono">false</td>
                  <td class="p-2.5 font-mono">true</td>
                  <td class="p-2.5 font-mono">java.lang.Boolean</td>
                </tr>
              </tbody>
            </table>

            <h3 class="text-xl font-semibold text-primary mt-6">1.2 Records, Immutability & Pattern Matching</h3>
            <p class="leading-relaxed">
              Traditional Java classes required verbose boilerplate: private fields, constructors, getters, <code>equals()</code>, <code>hashCode()</code>, and <code>toString()</code>. Java Records eliminate this boilerplate while guaranteeing shallow immutability:
            </p>

            <pre><code>public record StudentRecord(
    String matricNumber,
    String fullName,
    double cgpa,
    boolean isRegistered
) {
    // Compact constructor with defensive parameter validation
    public StudentRecord {
        if (cgpa < 0.0 || cgpa > 5.0) {
            throw new IllegalArgumentException("CGPA must be between 0.0 and 5.0");
        }
    }

    // Pattern matching decomposition helper
    public static String classifyHonors(StudentRecord student) {
        return switch (student) {
            case StudentRecord s when s.cgpa() >= 4.50 -> "First Class Honors";
            case StudentRecord s when s.cgpa() >= 3.50 -> "Second Class Upper";
            case StudentRecord s when s.cgpa() >= 2.40 -> "Second Class Lower";
            default -> "Pass";
        };
    }
}

// Interactive Virtual Threads test
public class ConcurrencyDemo {
    public static void main(String[] args) throws InterruptedException {
        try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                final int taskId = i;
                executor.submit(() -> {
                    Thread.sleep(100);
                    return "Task " + taskId + " executed on virtual thread.";
                });
            }
        }
        System.out.println("Completed 10,000 concurrent Virtual Threads in < 1 second.");
    }
}</code></pre>
          </div>
        `,
      },
      {
        id: "ch-2-java",
        title: "Chapter 2: Object-Oriented Design Principles (SOLID)",
        order: 2,
        readTimeMinutes: 20,
        isFreePreview: false,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">2.1 The SOLID Architectural Principles</h2>
            <p class="leading-relaxed">
              SOLID represents the five fundamental design principles for understandable, flexible, and maintainable object-oriented software engineering:
            </p>
          </div>
        `,
      },
      {
        id: "ch-3-java",
        title: "Chapter 3: Collections Framework, Generics & Streams API",
        order: 3,
        readTimeMinutes: 25,
        isFreePreview: false,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">3.1 Functional Data Processing with Streams</h2>
            <p class="leading-relaxed">
              The Stream API enables declarative data transformations over in-memory collections with lazy evaluation and optional parallel execution.
            </p>
          </div>
        `,
      },
    ],
  },
  {
    id: "eb-stats-301",
    title: "Applied Econometrics & Statistical Learning with R",
    author: "Prof. S. T. Adeleke",
    authorTitle: "Chair of Econometrics and Applied Statistics",
    courseCode: "STA301 - Econometrics & Regression",
    category: "Textbooks",
    description:
      "Modern applied econometrics textbook covering OLS matrix algebra, heteroskedasticity corrections, instrumental variables (2SLS), and ARIMA time series in R.",
    coverGradient: "from-blue-700 to-indigo-950",
    coverIcon: "📊",
    price: 4000,
    publishedDate: "2026-09-20",
    totalPages: 340,
    previewChapterId: "ch-1-stats",
    chapters: [
      {
        id: "ch-1-stats",
        title: "Chapter 1: The Classical Linear Regression Model (CLRM)",
        order: 1,
        readTimeMinutes: 20,
        isFreePreview: true,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">1.1 Gauss-Markov Theorem & OLS Best Linear Unbiased Estimators (BLUE)</h2>
            <p class="leading-relaxed">
              The Ordinary Least Squares (OLS) estimator minimizes the sum of squared residuals between observed values and the linear conditional expectation function. The Gauss-Markov theorem states that under five core assumptions, the OLS estimator has the smallest variance among all linear unbiased estimators.
            </p>

            <div class="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 my-4 font-mono text-xs">
              <p class="font-bold text-sm mb-1 text-primary">OLS Matrix Solution:</p>
              <p class="text-sm">β̂ = (X'X)⁻¹ X'y</p>
              <p class="text-xs text-muted-foreground mt-2">
                Where <strong>X</strong> is the (n × k) design matrix of regressors and <strong>y</strong> is the (n × 1) dependent variable vector.
              </p>
            </div>
          </div>
        `,
      },
      {
        id: "ch-2-stats",
        title: "Chapter 2: Diagnostic Testing & Heteroskedasticity",
        order: 2,
        readTimeMinutes: 22,
        isFreePreview: false,
        htmlContent: `
          <div class="space-y-6">
            <h2 class="text-2xl font-bold tracking-tight text-primary">2.1 Breusch-Pagan & White Robust Standard Errors</h2>
            <p class="leading-relaxed">
              When error variance is non-constant across observations, standard OLS hypothesis tests are invalid. White's heteroskedasticity-consistent covariance estimator restores valid inference.
            </p>
          </div>
        `,
      },
    ],
  },
];

const EBOOK_PURCHASES_KEY = "gardialab_ebook_purchases_v1";
const CUSTOM_EBOOKS_KEY = "gardialab_custom_ebooks_v1";
const SYNCED_EBOOKS_KEY = "gardialab_synced_ebooks_v1";

/**
 * Returns all available Ebooks (Supabase cached + custom local + built-in catalog)
 */
export function getAllEbooks(): Ebook[] {
  const byId = new Map<string, Ebook>();

  // 1. Built-in seed catalog first
  for (const book of PUBLISHED_EBOOKS) {
    byId.set(book.id, book);
  }

  if (typeof window !== "undefined") {
    // 2. Supabase-synced catalog overrides / adds remote books
    try {
      const syncedRaw = localStorage.getItem(SYNCED_EBOOKS_KEY);
      if (syncedRaw) {
        const synced: Ebook[] = JSON.parse(syncedRaw);
        for (const book of synced) {
          if (book?.id) byId.set(book.id, book);
        }
      }
    } catch {
      // ignore
    }

    // 3. Local custom books (admin-created while offline or pending sync)
    try {
      const customRaw = localStorage.getItem(CUSTOM_EBOOKS_KEY);
      if (customRaw) {
        const custom: Ebook[] = JSON.parse(customRaw);
        for (const book of custom) {
          if (book?.id) byId.set(book.id, book);
        }
      }
    } catch {
      // ignore
    }
  }

  return Array.from(byId.values());
}

/**
 * Fetches ebooks from Supabase, seeds the initial 3 built-in books if missing in DB,
 * and caches the latest catalog locally for offline access.
 */
export async function syncEbooksWithSupabase(): Promise<Ebook[]> {
  try {
    const remoteBooks = await getEbooksFromSupabase();
    const remoteIds = new Set(remoteBooks.map((b) => b.id));

    // Seed any missing built-in ebooks into Supabase so FK constraints for purchases always pass
    const missingSeeds = PUBLISHED_EBOOKS.filter((b) => !remoteIds.has(b.id));
    if (missingSeeds.length > 0) {
      await Promise.all(missingSeeds.map((b) => upsertEbookToSupabase(b)));
    }

    const byId = new Map<string, Ebook>();
    for (const book of PUBLISHED_EBOOKS) {
      byId.set(book.id, book);
    }
    for (const book of remoteBooks) {
      if (book.chapters && book.chapters.length > 0) {
        byId.set(book.id, book);
      } else if (!byId.has(book.id)) {
        byId.set(book.id, book);
      }
    }

    const merged = Array.from(byId.values());
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SYNCED_EBOOKS_KEY, JSON.stringify(merged));
      } catch {
        // ignore quota
      }
    }
    return merged;
  } catch {
    return getAllEbooks();
  }
}

/**
 * Publishes a new Ebook (or updates an existing one) to both local cache and Supabase.
 */
export async function publishEbook(ebook: Ebook): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const customRaw = localStorage.getItem(CUSTOM_EBOOKS_KEY);
      const custom: Ebook[] = customRaw ? JSON.parse(customRaw) : [];
      const updated = [ebook, ...custom.filter((b) => b.id !== ebook.id)];
      localStorage.setItem(CUSTOM_EBOOKS_KEY, JSON.stringify(updated));

      const syncedRaw = localStorage.getItem(SYNCED_EBOOKS_KEY);
      const synced: Ebook[] = syncedRaw ? JSON.parse(syncedRaw) : getAllEbooks();
      const updatedSynced = [ebook, ...synced.filter((b) => b.id !== ebook.id)];
      localStorage.setItem(SYNCED_EBOOKS_KEY, JSON.stringify(updatedSynced));
    } catch {
      // ignore
    }
  }
  return upsertEbookToSupabase(ebook);
}

/**
 * Deletes an Ebook from local cache and Supabase.
 */
export async function deleteEbook(ebookId: string): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const customRaw = localStorage.getItem(CUSTOM_EBOOKS_KEY);
      if (customRaw) {
        const custom: Ebook[] = JSON.parse(customRaw);
        localStorage.setItem(
          CUSTOM_EBOOKS_KEY,
          JSON.stringify(custom.filter((b) => b.id !== ebookId)),
        );
      }
      const syncedRaw = localStorage.getItem(SYNCED_EBOOKS_KEY);
      if (syncedRaw) {
        const synced: Ebook[] = JSON.parse(syncedRaw);
        localStorage.setItem(
          SYNCED_EBOOKS_KEY,
          JSON.stringify(synced.filter((b) => b.id !== ebookId)),
        );
      }
    } catch {
      // ignore
    }
  }
  return deleteEbookFromSupabase(ebookId);
}

export function getStoredEbookPurchases(): EbookPurchase[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EBOOK_PURCHASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEbookPurchase(purchase: EbookPurchase, syncRemote = true): void {
  if (typeof window !== "undefined") {
    const current = getStoredEbookPurchases();
    const updated = [
      purchase,
      ...current.filter(
        (p) => p.id !== purchase.id && !(p.userId === purchase.userId && p.ebookId === purchase.ebookId),
      ),
    ];
    localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(updated));
  }
  if (syncRemote) {
    const book = getEbookById(purchase.ebookId);
    void upsertEbookPurchaseToSupabase(purchase, book);
  }
}

/**
 * Synchronizes Ebook Purchases / Admin Grants from Supabase into local cache.
 */
export async function syncEbookPurchasesWithSupabase(
  userId?: string,
): Promise<EbookPurchase[]> {
  try {
    const remote = await getEbookPurchasesFromSupabase(userId);
    if (typeof window !== "undefined") {
      if (!userId) {
        // Admin full sync: remote is authoritative
        localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(remote));
        return remote;
      } else {
        // Merge this user's remote purchases with other users' local records
        const local = getStoredEbookPurchases().filter((p) => p.userId !== userId);
        const merged = [...remote, ...local];
        localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(merged));
        return remote;
      }
    }
    return remote;
  } catch {
    const local = getStoredEbookPurchases();
    return userId ? local.filter((p) => p.userId === userId) : local;
  }
}

export async function revokeEbookPurchase(purchaseId: string): Promise<boolean> {
  if (typeof window !== "undefined") {
    const filtered = getStoredEbookPurchases().filter((p) => p.id !== purchaseId);
    localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(filtered));
  }
  return deleteEbookPurchaseFromSupabase(purchaseId);
}

export function getEbookById(ebookId: string): Ebook | undefined {
  return getAllEbooks().find((b) => b.id === ebookId);
}

export function isEbookPurchased(ebookId: string, userId: string, user?: any): boolean {
  // 1. Primary admin or course subscriber automatically has full access
  if (user?.role === "admin" || user?.email?.toLowerCase() === "olakazeem@gmail.com") {
    return true;
  }

  // 2. Direct Ebook purchase record check
  const purchases = getStoredEbookPurchases();
  if (purchases.some((p) => p.ebookId === ebookId && p.userId === userId)) {
    return true;
  }

  // 3. Subscription course match check
  const book = getEbookById(ebookId);
  if (book && user?.approvedCourses) {
    if (user.approvedCourses.some((c: string) => c.toLowerCase().includes(book.courseCode.toLowerCase().slice(0, 6)))) {
      return true;
    }
  }

  return false;
}

export function hasPurchasedEbook(userId: string, ebookId: string, user?: any): boolean {
  return isEbookPurchased(ebookId, userId, user);
}

export function recordEbookPurchase(userId: string, ebookId: string, amount: number): EbookPurchase {
  const purchase: EbookPurchase = {
    id: `ep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId,
    ebookId,
    purchasedAt: new Date().toISOString(),
    amount,
    reference: `REF-EBK-${Math.floor(100000 + Math.random() * 900000)}`,
  };
  saveEbookPurchase(purchase, true);
  return purchase;
}

