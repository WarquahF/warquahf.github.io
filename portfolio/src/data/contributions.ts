export type Day = { date: string; count: number; level: number };

const user = 'WarquahF';
const level = (n: number) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : n <= 7 ? 3 : 4);

export async function getContributions(): Promise<{ total: number; weeks: Day[][] }> {
  const token = import.meta.env.GH_CONTRIB_TOKEN;
  try {
    if (token) {
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          query: `{ user(login:"${user}"){ contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`,
        }),
      });
      const json: any = await res.json();
      const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
      if (cal) {
        return {
          total: cal.totalContributions,
          weeks: cal.weeks.map((w: any) =>
            w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount, level: level(d.contributionCount) }))
          ),
        };
      }
    }
    const response = await fetch(`https://github.com/users/${user}/contributions`);
    if (!response.ok) throw new Error('unavailable');
    const markup = await response.text();
    const counts = new Map<string, number>();
    for (const hit of markup.matchAll(/for="(contribution-day-component-[^"]+)"[^>]*>\s*(\d+|No) contribution/g))
      counts.set(hit[1], hit[2] === 'No' ? 0 : Number(hit[2]));
    const columns = new Map<number, { row: number; day: Day }[]>();
    for (const hit of markup.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="(contribution-day-component-(\d+)-(\d+))"\s+data-level="(\d)"/g)) {
      const column = Number(hit[4]);
      columns.set(column, [
        ...(columns.get(column) ?? []),
        { row: Number(hit[3]), day: { date: hit[1], count: counts.get(hit[2]) ?? 0, level: Number(hit[5]) } },
      ]);
    }
    const weeks = [...columns.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, days]) => days.sort((a, b) => a.row - b.row).map((i) => i.day));
    const countMatch = markup.match(/js-contribution-activity-description[^>]*>\s*([\d,]+)/);
    const total = countMatch ? Number(countMatch[1].replace(/,/g, '')) : weeks.flat().reduce((s, d) => s + d.count, 0);
    return { total, weeks };
  } catch {
    return { total: 0, weeks: [] };
  }
}
