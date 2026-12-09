import { getRouteApi } from "@tanstack/react-router";
import { contentFor } from "./exams";
const authRoute = getRouteApi("/_authenticated");
export function useExam() { return contentFor(authRoute.useRouteContext().exam); }