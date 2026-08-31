import { UserRole } from "shared";

export type RbacRule = {
  method: string;
  path: string;
  roles: UserRole[];
};

export const publicRoutes = [
  {
    method: "POST",
    path: "/auth/register",
  },
  {
    method: "POST",
    path: "/auth/login",
  },
] as const;

const rbacRule: RbacRule[] = [
  {
    method: "GET",
    path: "/auth/myProfile",
    roles: ["USER", "ADMIN"],
  },
  {
    method: "POST",
    path: "/tasks",
    roles: ["USER", "ADMIN"],
  },
  {
    method: "GET",
    path: "/tasks",
    roles: ["USER", "ADMIN"],
  },
  {
    method: "GET",
    path: "/tasks/:id",
    roles: ["USER", "ADMIN"],
  },
  {
    method: "PATCH",
    path: "/tasks/:id",
    roles: ["USER", "ADMIN"],
  },
  {
    method: "DELETE",
    path: "/tasks/:id",
    roles: ["ADMIN"],
  },
  {
    method: "POST",
    path: "/media/:taskId/attachments",
    roles: ["ADMIN", "USER"],
  },
  {
    method: "GET",
    path: "/media/:taskId/attachments",
    roles: ["ADMIN", "USER"],
  },
  {
    method: "DELETE",
    path: "/media/:id/attachments",
    roles: ["ADMIN", "USER"],
  },
  {
    method: "GET",
    path: "/flow/tasks/:taskId/workflows",
    roles: ["ADMIN", "USER"],
  },
];

function matchpath(pattern: string, actual: string): boolean {
  if (pattern === actual) return true;

  const patternParts = pattern.split("/");
  const actualParts = actual.split("/");

  if (patternParts.length !== actualParts.length) {
    return false;
  }

  return patternParts.every(
    (part, index) => part.startsWith(":") || part === actualParts[index],
  );
}

export function isPublicRoute(method: string, path: string): boolean {
  return publicRoutes.some(
    (route) => route.method === method && matchpath(route.path, path),
  );
}

export function getAllowedRoles(
  method: string,
  path: string,
): UserRole[] | null {
  const rule = rbacRule.find(
    (currentItem) =>
      currentItem.method === method && matchpath(currentItem.path, path),
  );

  return rule?.roles ?? null;
}
