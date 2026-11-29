import type { ReactNode } from "react";

import { redirect } from "next/navigation";

import { auth } from "@/auth";

import DashboardLayout from "@/components/dashboard/dashboard-layout";

import { getEffectiveUserPermissions } from "@/lib/auth/permissions";

type DashboardRootLayoutProps = {
  children: ReactNode;
};

export default async function DashboardRootLayout({
  children,
}: DashboardRootLayoutProps) {
  /**
   * Ambil session dari Auth.js.
   *
   * Jika JWT sudah expired, auth() akan mengembalikan null
   * dan pengguna diarahkan kembali ke halaman login.
   */
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  /**
   * Ambil user, role permission, dan custom permission
   * langsung dari database.
   *
   * Custom permission:
   * - ALLOW: menambahkan permission
   * - DENY: menghapus permission
   */
  const { user: currentUser, permissions } = await getEffectiveUserPermissions(
    session.user.id,
  );

  /**
   * User sudah dihapus atau tidak ditemukan.
   */
  if (!currentUser) {
    redirect("/login");
  }

  /**
   * User sudah dinonaktifkan.
   */
  if (!currentUser.isActive) {
    redirect("/login");
  }

  /**
   * User tidak memiliki role.
   */
  if (!currentUser.role) {
    redirect("/login");
  }

  /**
   * Role user sudah dinonaktifkan.
   */
  if (!currentUser.role.isActive) {
    redirect("/login");
  }

  return (
    <DashboardLayout
      userName={currentUser.fullName}
      roleName={currentUser.role.name}
      permissions={permissions}
    >
      {children}
    </DashboardLayout>
  );
}
