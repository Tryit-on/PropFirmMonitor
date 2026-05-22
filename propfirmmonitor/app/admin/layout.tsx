import { headers } from "next/headers";

function unauthorizedResponse() {
  return new Response("Unauthorized", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="PropFirmMonitor Admin"' },
  });
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const auth = headersList.get("authorization");

  if (!auth || !auth.startsWith("Basic ")) {
    return unauthorizedResponse() as unknown as React.ReactNode;
  }

  const base64 = auth.slice(6);
  const decoded = Buffer.from(base64, "base64").toString("utf-8");
  const [username, password] = decoded.split(":");

  const valid =
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD;

  if (!valid) {
    return unauthorizedResponse() as unknown as React.ReactNode;
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center gap-4">
        <h1 className="text-2xl font-bold">Admin</h1>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <a href="/admin" className="hover:text-foreground">Dashboard</a>
          <a href="/admin/firms" className="hover:text-foreground">Firms</a>
          <a href="/admin/discounts" className="hover:text-foreground">Discounts</a>
          <a href="/admin/payouts" className="hover:text-foreground">Payouts</a>
        </nav>
      </div>
      {children}
    </div>
  );
}
