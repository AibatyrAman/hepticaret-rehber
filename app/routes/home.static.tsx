import { Navigate } from "react-router";

/** Static demo: "/" has no server redirect, so send the browser to the guide. */
export default function Home() {
  return <Navigate to="/rehber" replace />;
}
