import { appsThatFit, type StaffApp } from '@kiosk/core';

/**
 * Which set of screens a signed-in person lands on in this app, and which others they may open from there.
 *
 * This app carries more than the owner's screens: it also holds the screens of the jobs listed in `CARRIED`. A person
 * sees the screens of their own job and no others. Someone who runs the shop lands on the Admin screens and can open
 * the job screens their permissions cover; a cashier lands on the till, a clerk on the counter's screens and a stock
 * manager on the Stock screens, and none of them is offered anything else. As everywhere in the staff apps, this reads permissions and never a role's name, and it only decides
 * what to show: the server still refuses whatever a role may not do.
 */

/** The apps whose screens this build holds, the Admin's own first. */
export const CARRIED: readonly StaffApp[] = ['admin', 'cashier', 'grocery', 'stock'];

/** The apps carried beside Admin, for the sign-in to let their people in. */
export const ALSO_CARRIED: readonly StaffApp[] = CARRIED.filter((app) => app !== 'admin');

/**
 * What marks someone as running the shop, as opposed to holding one report: the money reports, the people, or the
 * shop's settings. A stock manager who can read the stock report fits the Admin's entry rule, but is not here to run
 * the shop, and must land on stock.
 */
const RUNS_THE_SHOP: readonly string[] = ['finance.reports.read', 'users.list', 'business.manage_settings'];

/**
 * The one job of someone whose permissions fit more than one set of job screens.
 *
 * A cashier takes payment for counter invoices, so they hold grocery permissions and fit the counter too: selling
 * (`sales.sell`) is what makes the till their job. A clerk may hold a till permission without selling (saving a draft
 * for the till, say): without `sales.sell` the counter is their job, not the till. A clerk who may also edit stock fits
 * Stock as well; the counter is their job, and its own screens already hold the stock work a clerk does.
 */
function jobOf(jobs: readonly StaffApp[], held: readonly string[]): StaffApp | undefined {
  if (jobs.includes('cashier') && held.includes('sales.sell')) return 'cashier';
  if (jobs.includes('grocery')) return 'grocery';
  if (jobs.includes('stock')) return 'stock';
  return jobs[0];
}

export type Home = {
  /** The screens the person lands on. */
  home: StaffApp;
  /** The other carried screens they may switch to. Empty for someone with one job. */
  others: StaffApp[];
};

export function homeFor(permissions: readonly string[]): Home {
  const held = Array.isArray(permissions) ? permissions : [];
  const fits = appsThatFit(held).filter((app) => CARRIED.includes(app));
  const jobs = fits.filter((app) => app !== 'admin');
  const runsShop = fits.includes('admin') && RUNS_THE_SHOP.some((permission) => held.includes(permission));
  if (runsShop) return { home: 'admin', others: jobs };
  const job = jobOf(jobs, held);
  // One job: those screens, and nothing to switch to. The Admin screens are for the people who run the shop.
  if (job) return { home: job, others: [] };
  // Fits only the Admin's entry rule (a viewer with one report): the Admin screens, which show what the role allows.
  return { home: 'admin', others: [] };
}
