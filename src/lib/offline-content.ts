import { modules } from "@/data/modules";
import { scenariosFor } from "@/data/scenarios";
import { lessonPath, modulePath, quizPath, scenarioPath } from "@/lib/learning-paths";

export type DataConnection = {
  saveData?: boolean;
  effectiveType?: string;
};

/**
 * Pages the service worker stores so a lesson can open after the connection drops.
 * The home page and the module list are included because they lead into those lessons.
 */
export function moduleContentPaths(): readonly string[] {
  const paths = new Set<string>(["/", "/modules"]);

  for (const courseModule of modules) {
    paths.add(modulePath(courseModule.id));
    paths.add(quizPath(courseModule.id));
    paths.add(scenarioPath(courseModule.id));

    for (const lesson of courseModule.lessons) {
      paths.add(lessonPath(courseModule.id, lesson.id));
    }

    for (const scenario of scenariosFor(courseModule.id)) {
      paths.add(scenarioPath(courseModule.id, scenario.id));
    }
  }

  return [...paths];
}

/** True for the routes listed by moduleContentPaths. Keep the service worker check in step with this. */
export function isModuleContentPath(pathname: string): boolean {
  return pathname === "/" || pathname === "/modules" || pathname.startsWith("/modules/");
}

/**
 * Bulk download of every lesson is skipped on a slow link or when the browser's
 * data saver is on. Pages the student opens are still cached one at a time.
 */
export function shouldPrecacheAllModules(connection: DataConnection | undefined): boolean {
  if (!connection) {
    return true;
  }

  if (connection.saveData) {
    return false;
  }

  const type = connection.effectiveType;
  return type !== "slow-2g" && type !== "2g" && type !== "3g";
}
