import "server-only";
import { getTimeZoneSetting } from "./repo/state";

export interface CurrentUser {
  id: number;
  timeZone: string;
}

/**
 * Single entry point for "who is using the app". Every user-table access goes through here
 * so Auth.js can replace the body later (read the session, return its user id).
 */
export async function getCurrentUser(): Promise<CurrentUser> {
  return { id: 1, timeZone: (await getTimeZoneSetting()) ?? process.env.JARD_TZ ?? "Europe/Istanbul" };
}
