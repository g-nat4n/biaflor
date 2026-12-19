import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getCustomerSession } from "@/lib/customer-auth";

export async function GET() {
  const [customer, admin] = await Promise.all([
    getCustomerSession(),
    getAdminSession(),
  ]);

  if (!customer) {
    return NextResponse.json({ authenticated: false, isAdmin: Boolean(admin) }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    isAdmin: Boolean(admin),
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      emailVerified: customer.emailVerified,
    },
  });
}
