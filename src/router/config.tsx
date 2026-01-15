
import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import Dashboard from "../pages/dashboard/page";
import AddEntry from "../pages/add-entry/page";
import Auth from "../pages/auth/page";
import Admin from "../pages/admin/page";
import FleetManagement from "../pages/fleet-management/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/auth",
    element: <Auth />,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
  },
  {
    path: "/add-entry",
    element: <AddEntry />,
  },
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "/fleet-management",
    element: <FleetManagement />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
