export function normalizeUsername(u: string) {
  return u.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
}
export function kidEmail(username: string) {
  return `${normalizeUsername(username)}@kids.noorsteps.app`;
}
export function kidPassword(pin: string) {
  return `noor-${pin}-kid`;
}
