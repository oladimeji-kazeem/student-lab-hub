import React, { useState } from "react";
import { toast } from "sonner";
import { AppShell, Button, Card, Badge } from "@/components/ui-kit";
import { CodeEditor } from "@/components/CodeEditor";
import { Gate } from "@/components/CodeLab";
import { CloudDriveImportModal } from "@/components/CloudDriveImportModal";
import { downloadFile } from "@/lib/code-export";
import { cn } from "@/lib/utils";

// Curated Academic Java Templates
const JAVA_TEMPLATES = [
  {
    id: "hello",
    name: "1. Hello World & Basic Types",
    desc: "System.out.println, primitive types, arithmetic operations, and formatted output.",
    code: `public class Main {
    public static void main(String[] args) {
        System.out.println("=========================================");
        System.out.println("  Welcome to GardiaLab Java Environment  ");
        System.out.println("=========================================");

        // Primitive data types
        int studentId = 1042;
        double gpa = 3.88;
        char grade = 'A';
        boolean isEnrolled = true;
        String studentName = "Amaka Okafor";

        System.out.println("Student Name : " + studentName);
        System.out.println("Student ID   : " + studentId);
        System.out.printf("Current GPA  : %.2f (Grade %c)%n", gpa, grade);
        System.out.println("Active Status: " + (isEnrolled ? "Enrolled" : "On Leave"));

        // Loop demonstration
        System.out.println("\\nGenerating Sample Matric Numbers:");
        for (int i = 1; i <= 4; i++) {
            System.out.println(" -> 2026/ENG/" + String.format("%04d", i * 125));
        }
    }
}`,
  },
  {
    id: "scanner",
    name: "2. Interactive Scanner Input",
    desc: "Reads user inputs from System.in via java.util.Scanner.",
    stdinDefault: "Chinedu Adebayo\n22\nPetroleum Engineering\n4.25",
    code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.println("--- Student Profile Registration Form ---");
        
        System.out.print("Enter Student Full Name: ");
        String name = scanner.hasNextLine() ? scanner.nextLine() : "Anonymous Student";
        System.out.println(name);

        System.out.print("Enter Age: ");
        int age = scanner.hasNextInt() ? scanner.nextInt() : 20;
        System.out.println(age);

        // Consume remaining newline
        if (scanner.hasNextLine()) scanner.nextLine();

        System.out.print("Enter Department / Course: ");
        String department = scanner.hasNextLine() ? scanner.nextLine() : "Computer Science";
        System.out.println(department);

        System.out.print("Enter Target CGPA: ");
        double targetGpa = scanner.hasNextDouble() ? scanner.nextDouble() : 4.0;
        System.out.println(targetGpa);

        System.out.println("\\n✓ Registration Successful!");
        System.out.println("Summary: " + name + " (" + age + " yrs) | " + department + " | Target: " + targetGpa);

        scanner.close();
    }
}`,
  },
  {
    id: "oop-classes",
    name: "3. OOP: Classes & Encapsulation",
    desc: "Private fields, constructors, getters, setters, and instance methods.",
    code: `public class Main {
    public static void main(String[] args) {
        // Instantiate student objects
        Student s1 = new Student("Babajide Sanwo", "2024/SCI/001", 85.5);
        Student s2 = new Student("Fatima Bello", "2024/SCI/002", 92.0);

        s1.displayRecord();
        s2.displayRecord();

        // Updating record using setter
        System.out.println("Applying grade adjustment to " + s1.getName() + "...");
        s1.setScore(89.0);
        s1.displayRecord();
    }
}

class Student {
    private String name;
    private String matricNumber;
    private double score;

    public Student(String name, String matricNumber, double score) {
        this.name = name;
        this.matricNumber = matricNumber;
        this.score = score;
    }

    public String getName() {
        return name;
    }

    public String getMatricNumber() {
        return matricNumber;
    }

    public double getScore() {
        return score;
    }

    public void setScore(double score) {
        if (score >= 0.0 && score <= 100.0) {
            this.score = score;
        }
    }

    public char calculateGrade() {
        if (score >= 70.0) return 'A';
        if (score >= 60.0) return 'B';
        if (score >= 50.0) return 'C';
        if (score >= 45.0) return 'D';
        return 'F';
    }

    public void displayRecord() {
        System.out.println("----------------------------------------");
        System.out.println("Matric No: " + matricNumber + " | Name: " + name);
        System.out.println("Exam Score: " + score + "% | Final Grade: " + calculateGrade());
    }
}`,
  },
  {
    id: "oop-inheritance",
    name: "4. OOP: Inheritance & Polymorphism",
    desc: "Base classes, inheritance with extends, super constructor, and method overriding.",
    code: `public class Main {
    public static void main(String[] args) {
        // Polymorphic array of university members
        UniversityMember[] members = new UniversityMember[] {
            new StudentMember("Ngozi Eze", "ngozi@uni.edu.ng", "2023/ENG/045", "Electrical Eng."),
            new LecturerMember("Dr. Kazeem Oladi", "olakazeem@gmail.com", "Computer Engineering", "Associate Professor")
        };

        System.out.println("=== UNIVERSITY ROSTER NOTIFICATIONS ===");
        for (UniversityMember member : members) {
            member.sendCampusNotice("Mid-semester exams begin on Monday, 8:00 AM.");
            System.out.println();
        }
    }
}

abstract class UniversityMember {
    protected String name;
    protected String email;

    public UniversityMember(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public abstract void sendCampusNotice(String message);
}

class StudentMember extends UniversityMember {
    private String matricNumber;
    private String major;

    public StudentMember(String name, String email, String matricNumber, String major) {
        super(name, email);
        this.matricNumber = matricNumber;
        this.major = major;
    }

    @Override
    public void sendCampusNotice(String message) {
        System.out.println("[STUDENT PORTAL] Alert to " + name + " (" + matricNumber + " - " + major + ")");
        System.out.println("Email: " + email);
        System.out.println("Notice: " + message);
    }
}

class LecturerMember extends UniversityMember {
    private String department;
    private String title;

    public LecturerMember(String name, String email, String department, String title) {
        super(name, email);
        this.department = department;
        this.title = title;
    }

    @Override
    public void sendCampusNotice(String message) {
        System.out.println("[FACULTY INBOX] Notice for " + title + " " + name + " (" + department + ")");
        System.out.println("Faculty Email: " + email);
        System.out.println("Action Required: " + message);
    }
}`,
  },
  {
    id: "arraylist",
    name: "5. Data Structures: ArrayList",
    desc: "Dynamic lists, adding, sorting, filtering, and iterating using java.util.ArrayList.",
    code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> enrolledCourses = new ArrayList<>();

        // Add courses
        enrolledCourses.add("CSC201 - Java Programming");
        enrolledCourses.add("GSY303 - Gas Technology");
        enrolledCourses.add("STA211 - Probability & Statistics");
        enrolledCourses.add("DSA301 - Data Science Analytics");
        enrolledCourses.add("PET301 - Petroleum Refining");

        System.out.println("Initial Course List (" + enrolledCourses.size() + " courses):");
        for (String c : enrolledCourses) {
            System.out.println(" • " + c);
        }

        // Sorting alphabetically
        Collections.sort(enrolledCourses);
        System.out.println("\\nAlphabetically Sorted Courses:");
        for (int i = 0; i < enrolledCourses.size(); i++) {
            System.out.println(" " + (i + 1) + ". " + enrolledCourses.get(i));
        }

        // Search check
        String searchTarget = "GSY303";
        boolean found = false;
        for (String c : enrolledCourses) {
            if (c.contains(searchTarget)) {
                found = true;
                break;
            }
        }
        System.out.println("\\nContains '" + searchTarget + "'? " + (found ? "YES (Found)" : "NO"));
    }
}`,
  },
  {
    id: "hashmap",
    name: "6. Data Structures: HashMap",
    desc: "Key-value dictionary mappings using java.util.HashMap.",
    code: `import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        // Create a Course -> Enrollment Count Map
        Map<String, Integer> courseEnrollments = new HashMap<>();

        courseEnrollments.put("CSC201", 145);
        courseEnrollments.put("GSY303", 98);
        courseEnrollments.put("PET301", 72);
        courseEnrollments.put("STA211", 210);
        courseEnrollments.put("DSA301", 180);

        System.out.println("--- GardiaLab Course Enrollment Registry ---");
        for (Map.Entry<String, Integer> entry : courseEnrollments.entrySet()) {
            System.out.printf("Course Code: %-8s | Registered Students: %d%n", entry.getKey(), entry.getValue());
        }

        // Lookups
        String target = "GSY303";
        if (courseEnrollments.containsKey(target)) {
            System.out.println("\\nTarget Query: " + target + " has " + courseEnrollments.get(target) + " registered subscribers.");
        }

        // Total students calculation
        int total = 0;
        for (int count : courseEnrollments.values()) {
            total += count;
        }
        System.out.println("Total Active Laboratory Registrations: " + total);
    }
}`,
  },
  {
    id: "algorithms",
    name: "7. Algorithms: Sorting & Binary Search",
    desc: "Classic bubble sort and iterative binary search implementation.",
    code: `public class Main {
    public static void main(String[] args) {
        int[] scores = { 65, 88, 42, 95, 73, 54, 82, 91 };

        System.out.print("Original Array: ");
        printArray(scores);

        // Bubble sort
        bubbleSort(scores);
        System.out.print("Sorted Array  : ");
        printArray(scores);

        // Binary Search
        int target = 82;
        int index = binarySearch(scores, target);
        if (index != -1) {
            System.out.println("Score " + target + " found at sorted index [" + index + "]");
        } else {
            System.out.println("Score " + target + " not found.");
        }
    }

    public static void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
    }

    public static int binarySearch(int[] arr, int target) {
        int low = 0;
        int high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    public static void printArray(int[] arr) {
        System.out.print("[");
        for (int i = 0; i < arr.length; i++) {
            System.out.print(arr[i] + (i < arr.length - 1 ? ", " : ""));
        }
        System.out.println("]");
    }
}`,
  },
  {
    id: "exceptions",
    name: "8. Exception Handling",
    desc: "Robust error handling using try-catch-finally blocks.",
    code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Executing safe division calculations:\\n");

        safeDivision(100, 5);
        safeDivision(50, 0); // Triggers arithmetic exception
        safeDivision(75, 3);

        System.out.println("\\nExecuting array boundary validation:\\n");
        safeArrayAccess(new int[] { 10, 20, 30 }, 5);
    }

    public static void safeDivision(int numerator, int denominator) {
        try {
            System.out.print("Calculating " + numerator + " / " + denominator + " = ");
            int result = numerator / denominator;
            System.out.println(result);
        } catch (ArithmeticException e) {
            System.out.println("FAILED! [Caught ArithmeticException: " + e.getMessage() + "]");
        } finally {
            System.out.println("  ↳ (Operation log recorded)");
        }
    }

    public static void safeArrayAccess(int[] numbers, int index) {
        try {
            System.out.println("Accessing index [" + index + "] in array of size " + numbers.length + "...");
            int val = numbers[index];
            System.out.println("Value = " + val);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("FAILED! [Caught ArrayIndexOutOfBoundsException: index " + index + " out of bounds]");
        }
    }
}`,
  },
];

export function JavaLab() {
  const [selectedTemplateId, setSelectedTemplateId] = useState("hello");
  const [code, setCode] = useState(JAVA_TEMPLATES[0].code);
  const [stdinInput, setStdinInput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<"output" | "stdin" | "cheatsheet">("output");
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);

  // Terminal Execution State
  const [output, setOutput] = useState<string>(
    "☕ Java 21 OpenJDK Lab Ready.\nClick 'Run Code' or press Ctrl+Enter to compile and run your Java program."
  );
  const [execTime, setExecTime] = useState<string | null>(null);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [hasError, setHasError] = useState(false);

  const handleTemplateChange = (templateId: string) => {
    const t = JAVA_TEMPLATES.find((x) => x.id === templateId);
    if (!t) return;
    setSelectedTemplateId(templateId);
    setCode(t.code);
    if (t.stdinDefault) {
      setStdinInput(t.stdinDefault);
    } else {
      setStdinInput("");
    }
    setOutput("Template loaded: " + t.name + "\nClick 'Run Code' to execute.");
    setExecTime(null);
    setExitCode(null);
    setHasError(false);
  };

  const handleRun = async () => {
    if (!code.trim()) {
      toast.error("Please enter Java code to execute.");
      return;
    }

    setIsRunning(true);
    setActiveTab("output");
    setOutput("☕ Compiling Java code with OpenJDK javac...\n");
    setHasError(false);
    setExitCode(null);
    const startTime = performance.now();

    // Determine public class name or fallback to Main
    const match = code.match(/public\s+class\s+([A-Za-z0-9_$]+)/);
    const className = match ? match[1] : "Main";
    const fileName = `${className}.java`;

    try {
      const response = await fetch("https://emkc.org/api/v2/piston/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "java",
          version: "15.0.2",
          files: [
            {
              name: fileName,
              content: code,
            },
          ],
          stdin: stdinInput,
        }),
      });

      const data = await response.json();
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
      setExecTime(`${elapsed}s`);

      if (data.compile && data.compile.code !== 0 && data.compile.stderr) {
        // Compiler error
        setHasError(true);
        setExitCode(data.compile.code);
        setOutput(
          `❌ COMPILATION ERROR (javac):\n----------------------------------------\n${data.compile.stderr}\n${data.compile.stdout || ""}`
        );
        toast.error("Java Compilation Error. Check terminal diagnostics.");
        return;
      }

      const run = data.run;
      if (run) {
        setExitCode(run.code);
        if (run.code !== 0) {
          setHasError(true);
          const errOutput = run.stderr || run.output || "Program exited with non-zero exit code.";
          setOutput(
            `⚠️ RUNTIME EXCEPTION (java):\n----------------------------------------\n${errOutput}\n${run.stdout ? "\n[Output before crash]:\n" + run.stdout : ""}`
          );
          toast.warning(`Java runtime error (Exit code: ${run.code})`);
        } else {
          setHasError(false);
          const stdoutText = run.stdout || "(Program finished with no output to console)";
          setOutput(stdoutText);
          toast.success("Execution completed successfully!");
        }
      } else {
        setOutput(data.message || "Execution completed.");
      }
    } catch (err: any) {
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
      setExecTime(`${elapsed}s`);
      setHasError(true);
      setOutput(
        `⚠️ Network / Cloud Execution Notice:\nCould not reach the execution endpoint (${err?.message || "Network Error"}).\nCheck your internet connectivity or try again.`
      );
      toast.error("Execution failed. Check connection.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownload = () => {
    const match = code.match(/public\s+class\s+([A-Za-z0-9_$]+)/);
    const className = match ? match[1] : "Main";
    downloadFile(`${className}.java`, code, "text/x-java-source;charset=utf-8");
    toast.success(`Downloaded ${className}.java!`);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    toast.success("Java code copied to clipboard!");
  };

  return (
    <AppShell title="Java Programming Lab">
      <Gate env="java">
        {/* Header Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-4 shadow-sm backdrop-blur">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">☕</span>
              <h1 className="font-sans text-base font-bold text-foreground">
                Java Programming Lab (OpenJDK 17/21)
              </h1>
              <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                Browser JDK Runtime
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Write, compile, and execute Java programs in real-time. Full support for OOP, Scanner input, Collections, and Algorithms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              className="px-2.5 py-1.5 text-xs font-semibold"
              onClick={() => setIsDriveModalOpen(true)}
            >
              ☁️ Cloud Drive Import
            </Button>

            <Button
              variant="outline"
              className="px-2.5 py-1.5 text-xs font-semibold"
              onClick={handleCopyCode}
            >
              📋 Copy Code
            </Button>

            <Button
              variant="outline"
              className="px-2.5 py-1.5 text-xs font-semibold"
              onClick={handleDownload}
            >
              📥 Download .java
            </Button>

            <Button
              variant="lime"
              className="px-4 py-1.5 text-xs font-bold shadow-md flex items-center gap-1.5"
              disabled={isRunning}
              onClick={handleRun}
            >
              <span>{isRunning ? "⏳" : "⚡"}</span>
              <span>{isRunning ? "Compiling..." : "Run Code (Ctrl+Enter)"}</span>
            </Button>
          </div>
        </div>

        {/* Main Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Code Editor & Template Selector (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            {/* Template Selector Card */}
            <Card className="p-3 border border-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <span>📚</span> Academic Curriculum Templates:
                </label>
                <button
                  onClick={() => handleTemplateChange("hello")}
                  className="text-[11px] text-teal hover:underline font-semibold"
                >
                  Reset Starter Code
                </button>
              </div>

              <select
                value={selectedTemplateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="mt-2 w-full rounded-lg border border-border bg-background p-2 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-lime"
              >
                {JAVA_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.desc}
                  </option>
                ))}
              </select>
            </Card>

            {/* CodeMirror Java Editor */}
            <Card className="p-0 border border-border overflow-hidden shadow-sm">
              <div className="flex items-center justify-between bg-muted/50 px-3 py-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal">Main.java</span>
                  <span className="text-[10px] text-muted-foreground">| UTF-8</span>
                </div>
                <div className="text-[10px] text-muted-foreground font-mono">
                  Press <strong>Ctrl+Enter</strong> to run
                </div>
              </div>

              <div className="min-h-[440px]">
                <CodeEditor
                  value={code}
                  onChange={setCode}
                  language="java"
                  onRun={handleRun}
                  minHeight="440px"
                  height="440px"
                />
              </div>
            </Card>
          </div>

          {/* Right Column: Terminal Output, Interactive Stdin & Cheat Sheet (5 cols) */}
          <div className="lg:col-span-5 space-y-3 flex flex-col">
            <Card className="flex-1 p-0 border border-border overflow-hidden shadow-sm flex flex-col">
              {/* Tab Header */}
              <div className="flex items-center justify-between bg-muted/50 px-3 py-2 border-b border-border">
                <div className="flex rounded-lg border border-border bg-card p-0.5 text-xs font-semibold">
                  <button
                    onClick={() => setActiveTab("output")}
                    className={cn(
                      "px-2.5 py-1 rounded transition flex items-center gap-1",
                      activeTab === "output"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span>💻</span> Console Output
                  </button>
                  <button
                    onClick={() => setActiveTab("stdin")}
                    className={cn(
                      "px-2.5 py-1 rounded transition flex items-center gap-1",
                      activeTab === "stdin"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span>⌨️</span> Input (stdin)
                    {stdinInput.trim() && (
                      <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab("cheatsheet")}
                    className={cn(
                      "px-2.5 py-1 rounded transition flex items-center gap-1",
                      activeTab === "cheatsheet"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span>📖</span> Syntax Guide
                  </button>
                </div>

                {activeTab === "output" && (
                  <div className="flex items-center gap-2">
                    {execTime && (
                      <span className="text-[10px] font-mono text-muted-foreground">
                        ⏱ {execTime}
                      </span>
                    )}
                    {exitCode !== null && (
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.2 text-[9px] font-bold font-mono",
                          hasError
                            ? "bg-destructive/15 text-destructive"
                            : "bg-success/15 text-success"
                        )}
                      >
                        Exit: {exitCode}
                      </span>
                    )}
                    <button
                      onClick={() => setOutput("")}
                      className="text-[10px] text-muted-foreground hover:text-foreground font-semibold"
                      title="Clear terminal"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {/* Tab 1: Terminal Output */}
              {activeTab === "output" && (
                <div className="flex-1 p-3 bg-editor font-mono text-xs text-editor-foreground overflow-y-auto max-h-[500px] whitespace-pre-wrap leading-relaxed select-text">
                  {output}
                </div>
              )}

              {/* Tab 2: Interactive Stdin */}
              {activeTab === "stdin" && (
                <div className="flex-1 p-3 bg-card space-y-2">
                  <div className="text-xs font-semibold text-foreground flex items-center justify-between">
                    <span>Program Input Stream (System.in):</span>
                    <button
                      onClick={() => setStdinInput("")}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Clear Input
                    </button>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Provide input lines here before clicking <strong>Run Code</strong> if your program uses <code>Scanner(System.in)</code> or <code>BufferedReader</code>.
                  </p>
                  <textarea
                    rows={8}
                    value={stdinInput}
                    onChange={(e) => setStdinInput(e.target.value)}
                    placeholder="Enter input lines here (each line matches a scanner.nextLine() or nextInt() call)..."
                    className="w-full rounded-lg border border-border bg-background p-2.5 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-lime"
                  />
                  <div className="rounded-lg bg-muted/40 p-2 text-[10px] text-muted-foreground">
                    💡 <strong>Example:</strong> For student name and age, type:<br />
                    <code>Chioma Eze</code><br />
                    <code>21</code>
                  </div>
                </div>
              )}

              {/* Tab 3: Java Syntax Cheat Sheet */}
              {activeTab === "cheatsheet" && (
                <div className="flex-1 p-3 bg-card space-y-3 overflow-y-auto max-h-[500px] text-xs">
                  <h4 className="font-bold text-primary">Quick Java Cheat Sheet for Practicals</h4>

                  <div>
                    <strong className="text-teal">1. Output & Formatting:</strong>
                    <pre className="mt-1 rounded bg-muted/50 p-2 font-mono text-[11px]">
                      {`System.out.println("Hello World");
System.out.printf("GPA: %.2f%n", gpa);`}
                    </pre>
                  </div>

                  <div>
                    <strong className="text-teal">2. Interactive Scanner Input:</strong>
                    <pre className="mt-1 rounded bg-muted/50 p-2 font-mono text-[11px]">
                      {`import java.util.Scanner;
Scanner sc = new Scanner(System.in);
String name = sc.nextLine();
int age = sc.nextInt();`}
                    </pre>
                  </div>

                  <div>
                    <strong className="text-teal">3. Dynamic Lists (ArrayList):</strong>
                    <pre className="mt-1 rounded bg-muted/50 p-2 font-mono text-[11px]">
                      {`List<String> list = new ArrayList<>();
list.add("Item");
Collections.sort(list);`}
                    </pre>
                  </div>

                  <div>
                    <strong className="text-teal">4. Key-Value Maps (HashMap):</strong>
                    <pre className="mt-1 rounded bg-muted/50 p-2 font-mono text-[11px]">
                      {`Map<String, Integer> map = new HashMap<>();
map.put("CSC201", 100);
int count = map.get("CSC201");`}
                    </pre>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Cloud Drive Import Modal */}
        <CloudDriveImportModal
          isOpen={isDriveModalOpen}
          onClose={() => setIsDriveModalOpen(false)}
          onImportCode={(importedCode) => {
            setCode(importedCode);
            toast.success("Successfully imported Java code from cloud storage!");
          }}
          targetLab="python"
        />
      </Gate>
    </AppShell>
  );
}

