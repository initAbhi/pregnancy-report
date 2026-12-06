/**
 * Internal / QA orders that must not inflate live revenue or customer stats.
 */
const EXPLICIT_TEST_EMAILS = new Set(
  [
    'developerabhi17@gmail.com',
    'abhisingh6268644194@gmail.com',
    'abhishekh52339544194@gmail.com',
    'sushilsharma064@gmail.com',
    'sushilssharma064@gmail.com',
    'sushilsharma364@gmail.com',
    'deploy-verify@trustexpertz.com',
    'smoke@trustexpertz.com',
    'test@example.com',
  ].map((e) => e.toLowerCase()),
);

const TEST_EMAIL_PATTERNS = [
  /^test[+._-]/i,
  /^smoke[+._-]/i,
  /^deploy-verify@/i,
  /developerabhi/i,
  /sushil.*sharma/i,
  /abhisingh626/i,
  /abhishekh523/i,
];

const TEST_NAME_PATTERNS = [
  /^smoke\b/i,
  /^deploy\s*verify/i,
  /^test\s*buyer/i,
  /^abhi\s*(singh|new)?$/i,
  /sushilkumar/i,
];

export function isTestEmail(email: string | null | undefined): boolean {
  const e = (email || '').trim().toLowerCase();
  if (!e) return false;
  if (EXPLICIT_TEST_EMAILS.has(e)) return true;
  return TEST_EMAIL_PATTERNS.some((re) => re.test(e));
}

export function isTestOrder(row: {
  email?: string | null;
  customer_name?: string | null;
}): boolean {
  if (isTestEmail(row.email)) return true;
  const name = (row.customer_name || '').trim();
  if (!name) return false;
  return TEST_NAME_PATTERNS.some((re) => re.test(name));
}

/** SQL predicate: true when the order is a known test order. */
export const TEST_ORDER_SQL = `(
  LOWER(email) IN (
    'developerabhi17@gmail.com',
    'abhisingh6268644194@gmail.com',
    'abhishekh52339544194@gmail.com',
    'sushilsharma064@gmail.com',
    'sushilssharma064@gmail.com',
    'sushilsharma364@gmail.com',
    'deploy-verify@trustexpertz.com',
    'smoke@trustexpertz.com',
    'test@example.com'
  )
  OR email ILIKE 'test%'
  OR email ILIKE 'smoke%'
  OR email ILIKE 'deploy-verify%'
  OR email ILIKE '%developerabhi%'
  OR email ILIKE '%sushil%sharma%'
  OR email ILIKE '%abhisingh626%'
  OR email ILIKE '%abhishekh523%'
  OR customer_name ILIKE 'Smoke%'
  OR customer_name ILIKE 'Deploy Verify%'
  OR customer_name ILIKE 'Test Buyer%'
  OR customer_name ILIKE 'Abhi Singh'
  OR customer_name ILIKE 'Abhi new'
  OR customer_name ILIKE '%Sushilkumar%'
)`;
