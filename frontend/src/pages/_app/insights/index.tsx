import InsightsHistory from "@/components/InsightsHistory";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/insights/")({
  beforeLoad: () => {
    if (!localStorage.getItem("token")) {
      throw redirect({
        to: "/sign-in",
      });
    }
  },
  component: Insights,
});

export function Insights() {
  return <InsightsHistory />;
}
