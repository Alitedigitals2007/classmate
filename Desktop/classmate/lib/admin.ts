export function isAdmin(email: string): boolean {
  const admins = (process.env.APP_ADMIN_EMAILS ?? "admin@lab.ai")
    .split(",")
    .map((e) => e.trim().toLowerCase());
  return admins.includes(email.toLowerCase());
}