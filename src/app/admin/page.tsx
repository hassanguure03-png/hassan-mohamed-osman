import { Suspense } from "react";

import { AdminAuth } from "@/components/admin/admin-auth";
import { Dashboard } from "@/components/admin/dashboard";
import { getSession } from "@/lib/admin/session";
import { listStoredProjects, type StoredProject } from "@/lib/project-store";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="shell py-24 text-lead text-muted-foreground">
          Waa la furayaa…
        </p>
      }
    >
      <Admin />
    </Suspense>
  );
}

async function Admin() {
  const session = await getSession();
  if (session.state !== "admin") {
    return <AdminAuth refusedEmail={session.state === "refused" ? session.email : null} />;
  }

  let projects: StoredProject[] | null = null;
  try {
    projects = await listStoredProjects();
  } catch (error) {
    console.error("Dashboard: could not read the projects", error);
  }
  if (!projects) {
    return (
      <p role="alert" className="shell py-24 text-lead">
        Mashaariicda lama soo akhrin karin. Bogga dib u fur daqiiqad kadib.
      </p>
    );
  }
  return <Dashboard initialProjects={projects} email={session.email} />;
}
