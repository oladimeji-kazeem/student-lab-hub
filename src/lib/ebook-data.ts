// Types and Catalog Data for DRM-Protected HTML Ebooks
/* eslint-disable @typescript-eslint/no-explicit-any */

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

            <table class="w-full text-xs border border-border rounded-lg overflow-hidden my-4">
              <thead class="bg-muted text-foreground uppercase tracking-wider font-semibold">
                <tr>
                  <th class="p-2.5 text-left">Component</th>
                  <th class="p-2.5 text-left">Formula</th>
                  <th class="p-2.5 text-left">Critical Temp (°F)</th>
                  <th class="p-2.5 text-left">Critical Pressure (psia)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr>
                  <td class="p-2.5 font-medium">Methane</td>
                  <td class="p-2.5 font-mono">CH4</td>
                  <td class="p-2.5 font-mono">-116.63</td>
                  <td class="p-2.5 font-mono">667.8</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Ethane</td>
                  <td class="p-2.5 font-mono">C2H6</td>
                  <td class="p-2.5 font-mono">90.07</td>
                  <td class="p-2.5 font-mono">706.5</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Propane</td>
                  <td class="p-2.5 font-mono">C3H8</td>
                  <td class="p-2.5 font-mono">206.01</td>
                  <td class="p-2.5 font-mono">616.0</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-medium">Carbon Dioxide</td>
                  <td class="p-2.5 font-mono">CO2</td>
                  <td class="p-2.5 font-mono">87.91</td>
                  <td class="p-2.5 font-mono">1071.0</td>
                </tr>
              </tbody>
            </table>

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

            <h3 class="text-xl font-semibold text-primary mt-6">1.2 Records, Immutability & Sealed Interfaces</h3>
            <p class="leading-relaxed">
              Traditional Java classes required verbose boilerplate: private fields, constructors, getters, <code>equals()</code>, <code>hashCode()</code>, and <code>toString()</code>. Java Records eliminate this boilerplate while guaranteeing shallow immutability:
            </p>

            <pre class="bg-editor text-editor-foreground p-3.5 rounded-xl font-mono text-xs overflow-x-auto my-3">
public record StudentRecord(
    String matricNumber,
    String fullName,
    double cgpa,
    boolean isRegistered
) {
    // Compact constructor with defensive validation
    public StudentRecord {
        if (cgpa < 0.0 || cgpa > 5.0) {
            throw new IllegalArgumentException("CGPA must be between 0.0 and 5.0");
        }
    }
}
            </pre>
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

export function getStoredEbookPurchases(): EbookPurchase[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EBOOK_PURCHASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEbookPurchase(purchase: EbookPurchase): void {
  if (typeof window === "undefined") return;
  const current = getStoredEbookPurchases();
  const updated = [purchase, ...current.filter((p) => p.id !== purchase.id)];
  localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(updated));
}

export function getEbookById(ebookId: string): Ebook | undefined {
  return PUBLISHED_EBOOKS.find((b) => b.id === ebookId);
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
  const book = PUBLISHED_EBOOKS.find((b) => b.id === ebookId);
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
  saveEbookPurchase(purchase);
  return purchase;
}

