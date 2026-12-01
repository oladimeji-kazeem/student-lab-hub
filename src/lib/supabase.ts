import { createClient } from "@supabase/supabase-js";
import {
  NIGERIAN_INSTITUTIONS,
  COURSES_OF_STUDY,
  DEGREE_LEVELS,
  DEPARTMENTS,
  NIGERIAN_STATES,
  NIGERIAN_ORGANIZATIONS,
  type Institution,
  type Course,
  type DegreeLevel,
  type Department,
  type NigeriaState,
  type Organization,
} from "./nigerian-academic-data";

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Fetch Nigerian higher institutions from Supabase with graceful fallback
 */
export async function getInstitutions(): Promise<Institution[]> {
  try {
    const { data, error } = await supabase
      .from("institutions")
      .select("id, name, short_name, category, state")
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((item) => ({
        id: item.id,
        name: item.name,
        shortName: item.short_name ?? "",
        category: item.category,
        state: item.state,
      }));
    }
  } catch (err) {
    console.warn("Supabase institutions fetch error:", err);
  }
  return NIGERIAN_INSTITUTIONS;
}

/**
 * Fetch Departments from Supabase with graceful fallback
 */
export async function getDepartments(): Promise<Department[]> {
  try {
    const { data, error } = await supabase
      .from("departments")
      .select("id, name, faculty")
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("Supabase departments fetch error:", err);
  }
  return DEPARTMENTS;
}

/**
 * Fetch Courses from Supabase with graceful fallback
 */
export async function getCourses(): Promise<Course[]> {
  try {
    const { data, error } = await supabase
      .from("courses")
      .select("id, name, faculty, department_id, department_name")
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((c) => ({
        id: c.id,
        name: c.name,
        faculty: c.faculty,
        departmentId: c.department_id,
        departmentName: c.department_name,
      }));
    }
  } catch (err) {
    console.warn("Supabase courses fetch error:", err);
  }
  return COURSES_OF_STUDY;
}

/**
 * Fetch Degree Levels from Supabase with graceful fallback
 */
export async function getDegreeLevels(): Promise<DegreeLevel[]> {
  try {
    const { data, error } = await supabase
      .from("degrees")
      .select("id, code, name, category")
      .order("category", { ascending: true });

    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("Supabase degrees fetch error:", err);
  }
  return DEGREE_LEVELS;
}

/**
 * Fetch Nigerian States from Supabase with graceful fallback
 */
export async function getStates(): Promise<NigeriaState[]> {
  try {
    const { data, error } = await supabase
      .from("nigeria_states")
      .select("id, name, zone")
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("Supabase states fetch error:", err);
  }
  return NIGERIAN_STATES;
}

/**
 * Fetch Organizations from Supabase with graceful fallback
 */
export async function getOrganizations(): Promise<Organization[]> {
  try {
    const { data, error } = await supabase
      .from("organizations")
      .select("id, name, sector, state, website")
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((d: any) => ({
        id: d.id,
        name: d.name,
        sector: d.sector,
        state: d.state,
        website: d.website,
      }));
    }
  } catch (err) {
    console.warn("Supabase organizations fetch error:", err);
  }
  return NIGERIAN_ORGANIZATIONS;
}

/**
 * CRUD: Upsert Institution to Supabase
 */
export async function upsertInstitution(inst: Institution) {
  try {
    await supabase.from("institutions").upsert({
      id: inst.id,
      name: inst.name,
      short_name: inst.shortName,
      category: inst.category,
      state: inst.state,
    });
  } catch (err) {
    console.warn("Supabase upsertInstitution error:", err);
  }
}

/**
 * CRUD: Delete Institution from Supabase
 */
export async function deleteInstitution(id: string) {
  try {
    await supabase.from("institutions").delete().eq("id", id);
  } catch (err) {
    console.warn("Supabase deleteInstitution error:", err);
  }
}

/**
 * CRUD: Upsert Department to Supabase
 */
export async function upsertDepartment(dept: Department) {
  try {
    await supabase.from("departments").upsert({
      id: dept.id,
      name: dept.name,
      faculty: dept.faculty,
    });
  } catch (err) {
    console.warn("Supabase upsertDepartment error:", err);
  }
}

/**
 * CRUD: Delete Department from Supabase
 */
export async function deleteDepartment(id: string) {
  try {
    await supabase.from("departments").delete().eq("id", id);
  } catch (err) {
    console.warn("Supabase deleteDepartment error:", err);
  }
}

/**
 * CRUD: Upsert Course to Supabase
 */
export async function upsertCourse(course: Course) {
  try {
    await supabase.from("courses").upsert({
      id: course.id,
      name: course.name,
      faculty: course.faculty,
      department_id: course.departmentId,
      department_name: course.departmentName,
    });
  } catch (err) {
    console.warn("Supabase upsertCourse error:", err);
  }
}

/**
 * CRUD: Delete Course from Supabase
 */
export async function deleteCourse(id: string) {
  try {
    await supabase.from("courses").delete().eq("id", id);
  } catch (err) {
    console.warn("Supabase deleteCourse error:", err);
  }
}

/**
 * CRUD: Upsert State to Supabase
 */
export async function upsertState(state: NigeriaState) {
  try {
    await supabase.from("nigeria_states").upsert({
      id: state.id,
      name: state.name,
      zone: state.zone,
    });
  } catch (err) {
    console.warn("Supabase upsertState error:", err);
  }
}

/**
 * CRUD: Delete State from Supabase
 */
export async function deleteState(id: string) {
  try {
    await supabase.from("nigeria_states").delete().eq("id", id);
  } catch (err) {
    console.warn("Supabase deleteState error:", err);
  }
}

/**
 * CRUD: Upsert Organization to Supabase
 */
export async function upsertOrganization(org: Organization) {
  try {
    await supabase.from("organizations").upsert({
      id: org.id,
      name: org.name,
      sector: org.sector,
      state: org.state,
      website: org.website,
    });
  } catch (err) {
    console.warn("Supabase upsertOrganization error:", err);
  }
}

/**
 * CRUD: Delete Organization from Supabase
 */
export async function deleteOrganization(id: string) {
  try {
    await supabase.from("organizations").delete().eq("id", id);
  } catch (err) {
    console.warn("Supabase deleteOrganization error:", err);
  }
}

/**
 * Sync user profile (Students, Lecturers, Non-Academic) to Supabase
 */
export async function syncUserToSupabase(user: {
  id: string;
  name: string;
  email: string;
  accountType?: string;
  institution?: string;
  department?: string;
  course?: string;
  degree?: string;
  currentRole?: string;
  employer?: string;
  stateOfResidence?: string;
  matricNumber?: string;
  approvedCourses?: string[];
  approvedManuals?: string[];
  role: string;
  status: string;
  envs: string[];
  accessUntil?: string;
}) {
  try {
    const { error } = await supabase.from("users").upsert(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        account_type: user.accountType || "student",
        institution: user.institution,
        department: user.department,
        course_of_study: user.course,
        degree_level: user.degree,
        current_role: user.currentRole,
        employer: user.employer,
        state_of_residence: user.stateOfResidence,
        matric_number: user.matricNumber ?? null,
        approved_courses: user.approvedCourses ?? [],
        approved_manuals: user.approvedManuals ?? [],
        role: user.role,
        status: user.status,
        envs: user.envs,
        access_until: user.accessUntil,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) {
      console.warn("Supabase syncUser notice:", error.message);
    }
  } catch (err) {
    console.warn("Supabase syncUser failed:", err);
  }
}

/**
 * Sync submitted payment to Supabase 'payments' table
 */
export async function syncPaymentToSupabase(payment: {
  id: string;
  userId: string;
  plan: string;
  amount: number;
  bank: string;
  reference: string;
  paidOn: string;
  payerName: string;
  note?: string;
  status: string;
  courseCode?: string;
  manualId?: string;
  manualTitle?: string;
  requestedTools?: string[];
  matricNumber?: string;
  approvalScopes?: string[];
}) {
  try {
    const safeRef =
      payment.reference?.trim() ||
      `TX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // Ensure the parent user row exists before inserting payment to prevent foreign key violation
    if (payment.userId) {
      const { data: userExists } = await supabase
        .from("users")
        .select("id")
        .eq("id", payment.userId)
        .maybeSingle();

      if (!userExists) {
        await supabase.from("users").upsert(
          {
            id: payment.userId,
            name: payment.payerName || "Student",
            email: `${payment.userId}@e-lab.ng`,
            role: "user",
            status: "pending",
            account_type: "student",
            matric_number: payment.matricNumber ?? null,
            envs: [],
          },
          { onConflict: "id" },
        );
      }
    }

    const { error } = await supabase.from("payments").upsert(
      {
        id: payment.id,
        user_id: payment.userId,
        plan_id: payment.plan,
        amount: payment.amount,
        bank_name: payment.bank,
        reference: safeRef,
        paid_on: payment.paidOn,
        payer_name: payment.payerName,
        note: payment.note,
        status: payment.status,
        course_code: payment.courseCode ?? null,
        manual_id: payment.manualId ?? null,
        manual_title: payment.manualTitle ?? null,
        requested_tools: payment.requestedTools ?? [],
        matric_number: payment.matricNumber ?? null,
        approval_scopes: payment.approvalScopes ?? [],
        created_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) {
      console.warn("Supabase syncPayment notice:", error.message);
    }
  } catch (err) {
    console.warn("Supabase syncPayment failed:", err);
  }
}

/**
 * Sync Lab Assignment to Supabase 'lab_assignments' table
 */
export async function syncAssignmentToSupabase(asg: {
  id: string;
  title: string;
  courseCode: string;
  institution: string;
  department: string;
  kernel: string;
  instructions: string;
  starterCode: string;
  expectedKeywords: string[];
  expectPlot?: boolean | undefined;
  maxScore: number;
  dueDate: string;
  createdBy: string;
  createdAt: string;
}) {
  try {
    await supabase.from("lab_assignments").upsert(
      {
        id: asg.id,
        title: asg.title,
        course_code: asg.courseCode,
        institution: asg.institution,
        department: asg.department,
        kernel: asg.kernel,
        instructions: asg.instructions,
        starter_code: asg.starterCode,
        expected_keywords: asg.expectedKeywords,
        expect_plot: Boolean(asg.expectPlot),
        max_score: asg.maxScore,
        due_date: asg.dueDate,
        created_by: asg.createdBy,
        created_at: asg.createdAt,
      },
      { onConflict: "id" },
    );
  } catch (err) {
    console.warn("Supabase syncAssignment notice:", err);
  }
}

/**
 * Sync Student Lab Submission / Grade to Supabase 'lab_submissions' table
 */
export async function syncSubmissionToSupabase(sub: {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  institution?: string | undefined;
  department?: string | undefined;
  kernel: string;
  code: string;
  output: string;
  autoScore: number;
  finalScore: number;
  maxScore: number;
  status: string;
  feedback?: string | undefined;
  gradedBy?: string | undefined;
  submittedAt: string;
  gradedAt?: string | undefined;
}) {
  try {
    await supabase.from("lab_submissions").upsert(
      {
        id: sub.id,
        assignment_id: sub.assignmentId,
        assignment_title: sub.assignmentTitle,
        student_id: sub.studentId,
        student_name: sub.studentName,
        student_email: sub.studentEmail,
        institution: sub.institution ?? null,
        department: sub.department ?? null,
        kernel: sub.kernel,
        code: sub.code,
        output: sub.output,
        auto_score: sub.autoScore,
        final_score: sub.finalScore,
        max_score: sub.maxScore,
        status: sub.status,
        feedback: sub.feedback ?? null,
        graded_by: sub.gradedBy ?? null,
        submitted_at: sub.submittedAt,
        graded_at: sub.gradedAt ?? null,
      },
      { onConflict: "id" },
    );
  } catch (err) {
    console.warn("Supabase syncSubmission notice:", err);
  }
}

/**
 * Fetch Lab Assignments from Supabase with graceful fallback
 */
export async function getAssignments(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from("lab_assignments")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map((d: any) => ({
        id: d.id,
        title: d.title,
        courseCode: d.course_code,
        institution: d.institution,
        department: d.department,
        kernel: d.kernel,
        instructions: d.instructions,
        starterCode: d.starter_code,
        expectedKeywords: d.expected_keywords || [],
        expectPlot: d.expect_plot,
        maxScore: d.max_score,
        dueDate: d.due_date,
        createdBy: d.created_by,
        createdAt: d.created_at,
      }));
    }
  } catch (err) {
    console.warn("Supabase assignments fetch error:", err);
  }
  return [];
}

/**
 * Fetch Lab Submissions from Supabase with graceful fallback
 */
export async function getSubmissions(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from("lab_submissions")
      .select("*")
      .order("submitted_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map((d: any) => ({
        id: d.id,
        assignmentId: d.assignment_id,
        assignmentTitle: d.assignment_title,
        studentId: d.student_id,
        studentName: d.student_name,
        studentEmail: d.student_email,
        institution: d.institution,
        department: d.department,
        kernel: d.kernel,
        code: d.code,
        output: d.output,
        plots: [],
        autoScore: d.auto_score,
        autoChecksPassed: [],
        autoChecksFailed: [],
        finalScore: d.final_score,
        maxScore: d.max_score,
        status: d.status,
        feedback: d.feedback,
        gradedBy: d.graded_by,
        submittedAt: d.submitted_at,
        gradedAt: d.graded_at,
      }));
    }
  } catch (err) {
    console.warn("Supabase submissions fetch error:", err);
  }
  return [];
}

/**
 * Fetch Plans from Supabase with graceful fallback
 */
export async function getPlans(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .order("duration_days", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((p: any) => ({
        id: p.id,
        name: p.name,
        days: p.duration_days,
        price: Number(p.price),
        envs: p.envs || [],
        targetAudience:
          p.target_audience ||
          (p.name?.toLowerCase().includes("student")
            ? "student"
            : p.name?.toLowerCase().includes("pro")
              ? "professional"
              : "all"),
      }));
    }
  } catch (err) {
    console.warn("Supabase plans fetch error:", err);
  }
  return [];
}

/**
 * Fetch Portal Settings from Supabase with graceful fallback
 */
export async function getPortalSettings(): Promise<any | null> {
  try {
    const { data, error } = await supabase
      .from("portal_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!error && data) {
      return {
        bankName: data.bank_name,
        accountName: data.account_name,
        accountNumber: data.account_number,
        instructions: data.instructions,
        allowRegistration: data.allow_registration,
        maintenance: data.maintenance_mode,
      };
    }
  } catch (err) {
    console.warn("Supabase portal_settings fetch error:", err);
  }
  return null;
}

/**
 * Fetch Users from Supabase with graceful fallback
 */
export async function getUsersFromSupabase(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        password: "",
        role: u.role || "user",
        status: u.status || "active",
        accountType: u.account_type || "student",
        institution: u.institution,
        department: u.department,
        course: u.course_of_study,
        degree: u.degree_level,
        currentRole: u.current_role,
        employer: u.employer,
        stateOfResidence: u.state_of_residence,
        matricNumber: u.matric_number ?? undefined,
        approvedCourses: u.approved_courses || [],
        approvedManuals: u.approved_manuals || [],
        createdAt: u.created_at,
        accessUntil: u.access_until,
        envs: u.envs || [],
      }));
    }
  } catch (err) {
    console.warn("Supabase users fetch error:", err);
  }
  return [];
}

/**
 * Fetch Payments from Supabase with graceful fallback
 */
export async function getPaymentsFromSupabase(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map((p: any) => ({
        id: p.id,
        userId: p.user_id,
        plan: p.plan_id,
        amount: Number(p.amount),
        bank: p.bank_name,
        reference: p.reference,
        paidOn: p.paid_on,
        payerName: p.payer_name,
        note: p.note,
        status: p.status,
        courseCode: p.course_code ?? undefined,
        manualId: p.manual_id ?? undefined,
        manualTitle: p.manual_title ?? undefined,
        requestedTools: p.requested_tools || [],
        matricNumber: p.matric_number ?? undefined,
        approvalScopes: p.approval_scopes || [],
        createdAt: p.created_at,
        reviewedAt: p.reviewed_at,
        adminNote: p.admin_note,
      }));
    }
  } catch (err) {
    console.warn("Supabase payments fetch error:", err);
  }
  return [];
}

// ==============================================================================
// HTML EBOOKS, CHAPTERS, PURCHASES & 2-DEVICE DRM SYNC
// ==============================================================================

export interface SupabaseEbookChapter {
  id: string;
  title: string;
  order: number;
  readTimeMinutes: number;
  isFreePreview?: boolean;
  htmlContent: string;
}

export interface SupabaseEbook {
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
  chapters: SupabaseEbookChapter[];
  previewChapterId: string;
}

export interface SupabaseEbookPurchase {
  id: string;
  userId: string;
  ebookId: string;
  purchasedAt: string;
  amount: number;
  reference: string;
}

export interface SupabaseUserDevice {
  deviceId: string;
  userId: string;
  deviceName: string;
  deviceType?: "desktop" | "mobile" | "tablet";
  ipAddress?: string;
  registeredAt: string;
  lastActiveAt: string;
}

/**
 * Fetch all published Ebooks and their Chapters from Supabase
 */
export async function getEbooksFromSupabase(): Promise<SupabaseEbook[]> {
  try {
    const { data: ebookRows, error: ebookErr } = await supabase
      .from("ebooks")
      .select("*")
      .order("created_at", { ascending: false });

    if (ebookErr || !ebookRows || ebookRows.length === 0) {
      return [];
    }

    const { data: chapterRows } = await supabase
      .from("ebook_chapters")
      .select("*")
      .order("chapter_order", { ascending: true });

    const chaptersByBook = new Map<string, SupabaseEbookChapter[]>();
    (chapterRows || []).forEach((ch: any) => {
      const list = chaptersByBook.get(ch.ebook_id) || [];
      list.push({
        id: ch.id,
        title: ch.title,
        order: ch.chapter_order,
        readTimeMinutes: ch.read_time_minutes || 15,
        isFreePreview: Boolean(ch.is_free_preview),
        htmlContent: ch.html_content,
      });
      chaptersByBook.set(ch.ebook_id, list);
    });

    return ebookRows.map((b: any) => {
      const chapters = chaptersByBook.get(b.id) || [];
      return {
        id: b.id,
        title: b.title,
        author: b.author,
        authorTitle: b.author_title || "",
        courseCode: b.course_code,
        category: b.category || "Textbooks",
        description: b.description || "",
        coverGradient: b.cover_gradient || "from-emerald-700 to-teal-900",
        coverIcon: b.cover_icon || "📖",
        price: Number(b.price) || 0,
        publishedDate: b.published_date || new Date().toISOString().slice(0, 10),
        totalPages: b.total_pages || 100,
        previewChapterId: b.preview_chapter_id || chapters[0]?.id || "",
        chapters,
      };
    });
  } catch (err) {
    console.warn("Supabase getEbooks error:", err);
    return [];
  }
}

/**
 * Upsert an Ebook and all its Chapters into Supabase
 */
export async function upsertEbookToSupabase(ebook: SupabaseEbook): Promise<boolean> {
  try {
    const { error: bookErr } = await supabase.from("ebooks").upsert(
      {
        id: ebook.id,
        title: ebook.title,
        author: ebook.author,
        author_title: ebook.authorTitle || "",
        course_code: ebook.courseCode,
        category: ebook.category,
        description: ebook.description,
        cover_gradient: ebook.coverGradient,
        cover_icon: ebook.coverIcon,
        price: ebook.price,
        published_date: ebook.publishedDate,
        total_pages: ebook.totalPages,
        preview_chapter_id: ebook.previewChapterId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (bookErr) {
      console.warn("Supabase upsertEbook notice:", bookErr.message);
      return false;
    }

    if (ebook.chapters && ebook.chapters.length > 0) {
      const keepIds = new Set(ebook.chapters.map((ch) => ch.id));
      const { data: existingChapters } = await supabase
        .from("ebook_chapters")
        .select("id")
        .eq("ebook_id", ebook.id);

      const staleIds = (existingChapters || [])
        .map((c: any) => c.id)
        .filter((id: string) => !keepIds.has(id));

      if (staleIds.length > 0) {
        await supabase.from("ebook_chapters").delete().in("id", staleIds);
      }

      const chapterPayloads = ebook.chapters.map((ch, idx) => ({
        id: ch.id,
        ebook_id: ebook.id,
        title: ch.title,
        chapter_order: ch.order || idx + 1,
        read_time_minutes: ch.readTimeMinutes || 15,
        is_free_preview: Boolean(ch.isFreePreview),
        html_content: ch.htmlContent,
        updated_at: new Date().toISOString(),
      }));

      const { error: chErr } = await supabase
        .from("ebook_chapters")
        .upsert(chapterPayloads, { onConflict: "id" });

      if (chErr) {
        console.warn("Supabase upsertEbookChapters notice:", chErr.message);
      }
    }

    return true;
  } catch (err) {
    console.warn("Supabase upsertEbook failed:", err);
    return false;
  }
}

/**
 * Delete an Ebook from Supabase (cascades chapters and purchases)
 */
export async function deleteEbookFromSupabase(ebookId: string): Promise<boolean> {
  try {
    const { error } = await supabase.from("ebooks").delete().eq("id", ebookId);
    if (error) {
      console.warn("Supabase deleteEbook notice:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase deleteEbook failed:", err);
    return false;
  }
}

/**
 * Fetch Ebook Purchases from Supabase (all or filtered by userId)
 */
export async function getEbookPurchasesFromSupabase(
  userId?: string,
): Promise<SupabaseEbookPurchase[]> {
  try {
    let query = supabase
      .from("ebook_purchases")
      .select("*")
      .order("purchased_at", { ascending: false });

    if (userId) {
      query = query.eq("user_id", userId);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((p: any) => ({
      id: p.id,
      userId: p.user_id,
      ebookId: p.ebook_id,
      amount: Number(p.amount) || 0,
      reference: p.reference,
      purchasedAt: p.purchased_at,
    }));
  } catch (err) {
    console.warn("Supabase getEbookPurchases error:", err);
    return [];
  }
}

/**
 * Upsert an Ebook Purchase or Admin Grant to Supabase
 */
export async function upsertEbookPurchaseToSupabase(
  purchase: SupabaseEbookPurchase,
  ebookForEnsure?: SupabaseEbook,
): Promise<boolean> {
  try {
    // Ensure parent ebook exists in DB if provided
    if (ebookForEnsure) {
      const { data: existingBook } = await supabase
        .from("ebooks")
        .select("id")
        .eq("id", ebookForEnsure.id)
        .maybeSingle();

      if (!existingBook) {
        await upsertEbookToSupabase(ebookForEnsure);
      }
    }

    const { error } = await supabase.from("ebook_purchases").upsert(
      {
        id: purchase.id,
        user_id: purchase.userId,
        ebook_id: purchase.ebookId,
        amount: purchase.amount,
        reference: purchase.reference,
        purchased_at: purchase.purchasedAt,
      },
      { onConflict: "user_id,ebook_id" },
    );

    if (error) {
      console.warn("Supabase upsertEbookPurchase notice:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase upsertEbookPurchase failed:", err);
    return false;
  }
}

/**
 * Delete (revoke) an Ebook Purchase from Supabase
 */
export async function deleteEbookPurchaseFromSupabase(purchaseId: string): Promise<boolean> {
  try {
    const { error } = await supabase.from("ebook_purchases").delete().eq("id", purchaseId);
    if (error) {
      console.warn("Supabase deleteEbookPurchase notice:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase deleteEbookPurchase failed:", err);
    return false;
  }
}

/**
 * Fetch Registered User Devices from Supabase (for 2-device DRM enforcement across devices)
 */
export async function getUserDevicesFromSupabase(userId?: string): Promise<SupabaseUserDevice[]> {
  try {
    let query = supabase
      .from("user_devices")
      .select("*")
      .order("registered_at", { ascending: true });

    if (userId) {
      query = query.eq("user_id", userId);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((d: any) => ({
      deviceId: d.device_id,
      userId: d.user_id,
      deviceName: d.device_name,
      deviceType: d.device_type || "desktop",
      ipAddress: d.ip_address ?? undefined,
      registeredAt: d.registered_at,
      lastActiveAt: d.last_active_at,
    }));
  } catch (err) {
    console.warn("Supabase getUserDevices error:", err);
    return [];
  }
}

/**
 * Upsert a Registered User Device into Supabase
 */
export async function upsertUserDeviceToSupabase(device: SupabaseUserDevice): Promise<boolean> {
  try {
    const { error } = await supabase.from("user_devices").upsert(
      {
        id: `${device.userId}_${device.deviceId}`,
        device_id: device.deviceId,
        user_id: device.userId,
        device_name: device.deviceName,
        device_type: device.deviceType || "desktop",
        ip_address: device.ipAddress ?? null,
        registered_at: device.registeredAt,
        last_active_at: device.lastActiveAt,
      },
      { onConflict: "user_id,device_id" },
    );

    if (error) {
      console.warn("Supabase upsertUserDevice notice:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase upsertUserDevice failed:", err);
    return false;
  }
}

/**
 * Deregister a User Device in Supabase
 */
export async function deleteUserDeviceFromSupabase(
  userId: string,
  deviceId: string,
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("user_devices")
      .delete()
      .eq("user_id", userId)
      .eq("device_id", deviceId);

    if (error) {
      console.warn("Supabase deleteUserDevice notice:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase deleteUserDevice failed:", err);
    return false;
  }
}



