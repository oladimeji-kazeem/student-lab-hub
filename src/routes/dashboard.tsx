import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Card, Badge, Button } from "@/components/ui-kit";
import { useCurrentUser, useStore, hasAccess } from "@/lib/store";
import { cn } from "@/lib/utils";
import { LabAssessmentModule } from "@/components/admin/LabAssessmentModule";
import { INITIAL_RESOURCES, hasManualAccess } from "@/lib/resources-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — GardiaLab" },
      {
        name: "description",
        content: "Your GardiaLab overview: access status, payments and labs.",
      },
      { property: "og:title", content: "Dashboard — GardiaLab" },
      { property: "og:description", content: "Manage your coding lab access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const user = useCurrentUser();
  const payments = useStore((s) => s.payments);
  const assignments = useStore((s) => s.assignments);
  const submissions = useStore((s) => s.submissions);

  if (!user)
    return (
      <AppShell title="Overview">
        <div />
      </AppShell>
    );

  const mine = payments.filter((p) => p.userId === user.id);
  const ok = hasAccess(user);
  const daysLeft = user.accessUntil
    ? Math.max(0, Math.ceil((new Date(user.accessUntil).getTime() - Date.now()) / 864e5))
    : 0;

  const labs = [
    {
      to: "/lab/notebook" as const,
      env: "notebook" as const,
      name: "Interactive Notebook",
      desc: "Jupyter-style notebook for Python & R with .ipynb exports",
    },
    {
      to: "/lab/python" as const,
      env: "python" as const,
      name: "Python Lab",
      desc: "Python 3 in the browser",
    },
    {
      to: "/lab/java" as const,
      env: "java" as const,
      name: "Java Programming Lab",
      desc: "Compile & execute Java 17/21 with OOP, Scanner, Collections & algorithms",
    },
    { to: "/lab/r" as const, env: "r" as const, name: "R Lab", desc: "R runtime for statistics" },
    {
      to: "/lab/sql" as const,
      env: "sql" as const,
      name: "SQL Server Lab",
      desc: "Relational database queries & T-SQL practice",
    },
    {
      to: "/lab/powerbi" as const,
      env: "powerbi" as const,
      name: "Power BI & Analytics Lab",
      desc: "Interactive dashboards, downloadable datasets & DAX briefs",
    },
    {
      to: "/lab/vscode" as const,
      env: "vscode" as const,
      name: "VS Code",
      desc: "Full online editor",
    },
  ];

  return (
    <AppShell title={`Hello, ${user.name.split(" ")[0]}`}>
      {/* Top Status Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card>
          <div className="text-xs font-semibold uppercase text-muted-foreground">User Status</div>
          <div className="mt-2">
            <Badge v={user.status} />
          </div>
        </Card>
        <Card>
          <div className="text-xs font-semibold uppercase text-muted-foreground">Account Type</div>
          <div className="mt-2">
            <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-xs font-bold text-teal capitalize">
              {user.accountType === "lecturer"
                ? "👨‍🏫 Lecturer"
                : user.accountType === "non-academic"
                  ? "💼 Non-Academic"
                  : "🎓 Student"}
            </span>
          </div>
        </Card>
        <Card>
          <div className="text-xs font-semibold uppercase text-muted-foreground">Lab Access</div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-primary">
            {ok ? `${daysLeft} days` : "None"}
          </div>
        </Card>
        <Card>
          <div className="text-xs font-semibold uppercase text-muted-foreground">
            Payments Logged
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-primary">{mine.length}</div>
        </Card>
      </div>

      {/* User Profile Card (Dynamic by Category) */}
      <Card className="mt-5 border-border bg-card/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-teal">
              {user.accountType === "student"
                ? "Student Academic Profile"
                : user.accountType === "lecturer"
                  ? "Lecturer Academic Affiliation"
                  : "Professional Profile"}
            </div>
            <h3 className="mt-1 text-lg font-bold text-primary">
              {user.accountType === "non-academic"
                ? user.currentRole || "Professional Practitioner"
                : user.institution || "Nigerian Higher Institution"}
            </h3>
            {user.employer && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Organization / Employer: <b className="text-foreground">{user.employer}</b>
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {user.department && (
              <span className="rounded-lg bg-teal/15 px-3 py-1 text-xs font-semibold text-teal">
                🏛 Dept. of {user.department}
              </span>
            )}
            {user.course && (
              <span className="rounded-lg bg-lime/20 px-3 py-1 text-xs font-semibold text-primary">
                📚 {user.course}
              </span>
            )}
            {user.degree && (
              <span className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                🎓 {user.degree}
              </span>
            )}
            {user.currentRole && user.accountType === "lecturer" && (
              <span className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                🏷 {user.currentRole}
              </span>
            )}
            {user.stateOfResidence && (
              <span className="rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                📍 {user.stateOfResidence} State
              </span>
            )}
          </div>
        </div>
      </Card>

      {!ok && (
        <Card className="mt-5 border-lime bg-accent">
          <h3 className="font-bold text-primary">Activate your environment</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {mine.some((p) => p.status === "pending")
              ? "Your bank payment is awaiting admin review."
              : "Pay your subscription fee by bank transfer, then log the reference for instant review."}
          </p>
          <Link to="/payment">
            <Button className="mt-3">Go to payments</Button>
          </Link>
        </Card>
      )}

      {/* User's Approved Courses, Practical Manuals & Tools */}
      <Card className="mt-6 border-teal/40 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-teal flex items-center gap-1.5">
              <span>🎯</span> Course Approvals & Laboratory Materials
            </div>
            <h3 className="mt-0.5 text-base font-bold text-primary">
              Your Enrolled Courses & Approved Practical Manuals
            </h3>
          </div>
          <Link to="/resources">
            <Button variant="outline" className="text-xs py-1 px-3 border-teal/40 text-teal hover:bg-teal/10">
              Browse All Manuals ➔
            </Button>
          </Link>
        </div>

        {/* 1. Approved Courses */}
        <div className="mt-3.5 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Approved Courses / Subjects:
          </div>
          <div className="flex flex-wrap gap-2">
            {[...(user.approvedCourses || []), ...(user.course ? [user.course] : [])].length > 0 ? (
              Array.from(new Set([...(user.approvedCourses || []), ...(user.course ? [user.course] : [])])).map((c, i) => (
                <span
                  key={i}
                  className="rounded-lg bg-teal/15 border border-teal/30 px-3 py-1 text-xs font-bold text-teal flex items-center gap-1.5"
                >
                  <span>✓</span> {c}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground italic">
                No individual course approval recorded. Submit payment with your course code (e.g. GSY303 - Gas Technology).
              </span>
            )}
          </div>
        </div>

        {/* 2. Unlocked Practical Manuals that cater for these courses */}
        <div className="mt-4 pt-3.5 border-t border-border/60">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center justify-between">
            <span>Available Practical Lab Manuals (Multi-Course Matched):</span>
            <span className="text-[11px] text-teal font-medium">
              A manual caters for multiple courses
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {INITIAL_RESOURCES.filter((r) => r.category === "Lab Manuals").map((res) => {
              const unlocked = hasManualAccess(user, res);
              return (
                <div
                  key={res.id}
                  className={cn(
                    "rounded-xl border p-3 flex flex-col justify-between text-xs transition",
                    unlocked
                      ? "border-teal/30 bg-card hover:border-teal"
                      : "border-border/50 bg-muted/20 opacity-75",
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {res.fileSize}
                      </span>
                      {unlocked ? (
                        <span className="rounded-full bg-success/15 px-2 py-0.2 text-[10px] font-bold text-success flex items-center gap-1">
                          <span>✓</span> Unlocked
                        </span>
                      ) : (
                        <span className="rounded-full bg-warning/20 px-2 py-0.2 text-[10px] font-bold text-warning flex items-center gap-1">
                          <span>🔒</span> Approval Needed
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-foreground line-clamp-1">{res.title}</div>
                    <div className="text-[10px] text-teal font-semibold mt-1">
                      Caters for: {(res.applicableCourses || [res.course]).join(", ")}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between gap-2">
                    {unlocked ? (
                      <>
                        <Link to="/resources">
                          <Button variant="outline" className="text-[11px] py-1 px-2">
                            👁️ Read Manual
                          </Button>
                        </Link>
                        <a href={res.downloadUrl} target="_blank" rel="noreferrer">
                          <Button variant="lime" className="text-[11px] py-1 px-2 font-bold">
                            📥 PDF
                          </Button>
                        </a>
                      </>
                    ) : (
                      <Link to="/payment" className="w-full">
                        <Button variant="outline" className="w-full text-[11px] py-1 px-2 text-teal border-teal/40 hover:bg-teal/10">
                          Request Approval
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal/30 bg-teal/5 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-2xl">
            📚
          </div>
          <div>
            <h3 className="font-bold text-foreground">
              Academic Library & Cloud Materials (Google Drive & OneDrive)
            </h3>
            <p className="text-xs text-muted-foreground">
              Read practical lab manuals, course textbooks, and connect cloud datasets into Python, R, and SQL.
            </p>
          </div>
        </div>
        <Link to="/resources">
          <Button variant="lime" className="px-3.5 py-1.5 text-xs font-bold shadow-sm">
            Open Library ➔
          </Button>
        </Link>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-bold text-primary">Your labs</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {labs.map((l) => {
          const can = hasAccess(user, l.env);
          return (
            <Card key={l.to}>
              <div className="h-1.5 w-10 rounded-full bg-brand" />
              <h3 className="mt-3 font-bold text-primary">{l.name}</h3>
              <p className="text-sm text-muted-foreground">{l.desc}</p>
              {can ? (
                <Link to={l.to}>
                  <Button variant="lime" className="mt-4">
                    Launch
                  </Button>
                </Link>
              ) : (
                <Button disabled variant="outline" className="mt-4">
                  Locked
                </Button>
              )}
            </Card>
          );
        })}
      </div>

      {/* Lecturer / Admin Assessment & Gradebook Console */}
      {(user.accountType === "lecturer" || user.role === "admin") && (
        <div className="mt-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-primary">
                👨‍🏫 Lecturer Lab Assessment & Student Gradebook
              </h2>
              <p className="text-xs text-muted-foreground">
                Create course practicals, inspect student code & auto-grader checks, award marks, and export `.csv` mark sheets.
              </p>
            </div>
          </div>
          <LabAssessmentModule />
        </div>
      )}

      {/* Student Course Practicals & Gradebook */}
      {user.accountType !== "lecturer" && (
        <div className="mt-10 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-primary">
              🎓 Assigned Course Lab Practicals & My Grades
            </h2>
            <p className="text-xs text-muted-foreground">
              Attempt your department's coding practicals in the Interactive Notebook or Python/R Lab to receive automated & lecturer grading.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {assignments.map((asg) => {
              const mySub = submissions.find(
                (s) => s.assignmentId === asg.id && s.studentId === user.id,
              );
              return (
                <Card key={asg.id} className="flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-primary px-2 py-0.5 font-mono text-xs font-bold text-primary-foreground">
                        {asg.courseCode}
                      </span>
                      <span className="rounded bg-teal/15 px-2 py-0.5 font-mono text-xs font-bold text-teal uppercase">
                        {asg.kernel}
                      </span>
                    </div>
                    <h3 className="mt-2 font-bold text-primary text-sm">{asg.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-3">
                      {asg.instructions}
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-border pt-2.5 text-xs">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>Max: {asg.maxScore} Marks</span>
                      <span>Due: {asg.dueDate}</span>
                    </div>

                    {mySub ? (
                      <div className="rounded-xl bg-success/10 border border-success/30 p-2.5 space-y-1">
                        <div className="flex items-center justify-between font-bold text-success">
                          <span>
                            {mySub.status === "graded" ? "✓ Lecturer Graded" : "📤 Submitted"}
                          </span>
                          <span className="font-mono">
                            {mySub.finalScore} / {mySub.maxScore}
                          </span>
                        </div>
                        {mySub.feedback && (
                          <p className="text-[11px] text-foreground leading-snug">
                            "{mySub.feedback}"
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="text-[11px] text-muted-foreground italic">
                        Not yet submitted
                      </div>
                    )}

                    <Link
                      to="/lab/notebook"
                      search={{ kernel: asg.kernel }}
                      className="block"
                    >
                      <Button variant="outline" className="w-full py-1.5 text-xs font-semibold">
                        {mySub ? "Re-open in Lab →" : "Attempt Practical in Lab →"}
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </AppShell>
  );
}
