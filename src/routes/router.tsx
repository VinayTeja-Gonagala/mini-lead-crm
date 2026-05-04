import { Link, createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { LeadsListPage } from "@/features/leads/pages/LeadsListPage";
import { LeadDetailPage } from "@/features/leads/pages/LeadDetailPage";
import { LeadEditPage } from "@/features/leads/pages/LeadEditPage";
import { LeadCreatePage } from "@/features/leads/pages/LeadCreatePage";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <Navigate to="/leads" replace /> },
      { path: "/leads", element: <LeadsListPage /> },
      { path: "/leads/new", element: <LeadCreatePage /> },
      { path: "/leads/:id", element: <LeadDetailPage /> },
      { path: "/leads/:id/edit", element: <LeadEditPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

function NotFound() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-lg font-semibold text-slate-900">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/leads"
        className="mt-4 inline-block text-sm font-medium text-brand-700 underline"
      >
        Back to leads
      </Link>
    </div>
  );
}

function RouteError() {
  return (
    <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <h1 className="text-base font-semibold text-red-800">Something went wrong</h1>
      <p className="mt-1 text-sm text-red-700">An unexpected error occurred.</p>
    </div>
  );
}
