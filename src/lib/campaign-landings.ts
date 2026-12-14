const campaignLandings = new Set(["/kashmir-new-year-gulmarg"]);

export function isCampaignLanding(pathname: string) {
  for (const path of campaignLandings) {
    if (pathname === path || pathname.startsWith(`${path}/`)) return true;
  }
  return false;
}
