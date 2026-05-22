import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function requireAdminAuth() {
  const headersList = await headers();
  const auth = headersList.get("authorization");

  if (!auth || !auth.startsWith("Basic ")) {
    return false;
  }

  const base64 = auth.slice(6);
  const decoded = Buffer.from(base64, "base64").toString("utf-8");
  const [username, password] = decoded.split(":");

  return (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  );
}
