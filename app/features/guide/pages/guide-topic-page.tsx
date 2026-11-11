import "../../../styles/guide.css";

import { data } from "react-router";
import { getGuideTopicData } from "../services/guide-content.server";
import type { Route } from "./+types/guide-topic-page";

// The loader lives in the route module so React Router strips it (and the .server import) from the client bundle.
export function loader({ params }: Route.LoaderArgs) {
  const topic = getGuideTopicData(String(params.slug || ""));
  if (!topic) throw data({ code: "GUIDE_TOPIC_NOT_FOUND" }, { status: 404 });
  return topic;
}

export { default, meta } from "../components/guide-topic-screen";
