import { getCurrentUser } from "@/lib/auth";
import { roleLabel } from "@/lib/utils";
import { FloatingNavClient } from "./FloatingNavClient";

export async function SiteHeader() {
  const user = await getCurrentUser();

  const navUser = user
    ? {
        fullName: user.fullName,
        roleLabelText: roleLabel(user.role),
        panelHref:
          user.role === "ADMIN"
            ? "/admin"
            : user.role === "TEACHER" ||
              user.role === "ADVISOR" ||
              user.role === "SCHOOL_ADMIN"
            ? "/panel"
            : "/dashboard",
      }
    : null;

  return <FloatingNavClient user={navUser} />;
}
