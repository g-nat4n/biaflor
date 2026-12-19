export type CustomerMeResponse = {
  ok: boolean;
  status: number;
  data: {
    authenticated?: boolean;
    isAdmin?: boolean;
    customer?: {
      id?: string;
      name?: string;
      email?: string;
      emailVerified?: boolean;
    };
  } | null;
};

let pending: Promise<CustomerMeResponse> | null = null;

export function fetchCustomerMe() {
  if (!pending) {
    pending = fetch("/api/customer/me")
      .then(async (response) => ({
        ok: response.ok,
        status: response.status,
        data: (await response.json().catch(() => null)) as CustomerMeResponse["data"],
      }))
      .catch((error) => {
        pending = null;
        throw error;
      });
  }
  return pending;
}

export function clearCustomerMeCache() {
  pending = null;
}

if (typeof window !== "undefined") {
  window.addEventListener("biaflor:auth", clearCustomerMeCache);
}
