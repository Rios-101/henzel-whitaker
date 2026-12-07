import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { createAdmin, hasAdmin, hashPassword } from '../src/lib/auth';
import { db } from '../src/lib/store';
import { credentialsSchema } from '../src/lib/content-schema';

// Operator-only account bootstrap / recovery. Never expose this script as a route.
// Load .env.local via tsx's --env-file option or set DATABASE_PATH in the process.
const reset = process.argv.includes('--reset');
const rl = createInterface({ input: stdin, output: stdout });
try {
  if (hasAdmin() && !reset)
    throw new Error(
      'An administrator already exists. Use npm run admin:create -- --reset for account recovery.',
    );
  const email = await rl.question('Administrator email: ');
  stdout.write('Password (at least 12 characters; input is hidden): ');
  // Muting readline output avoids exposing passwords in a shared terminal.
  const output = stdout.write.bind(stdout);
  stdout.write = (() => true) as typeof stdout.write;
  let password: string;
  try {
    password = await rl.question('');
  } finally {
    stdout.write = output;
    stdout.write('\n');
  }
  const credentials = credentialsSchema.parse({
    email: email.trim().toLowerCase(),
    password,
  });
  if (reset) {
    const hash = await hashPassword(credentials.password);
    const result = db()
      .prepare('UPDATE admins SET password_hash=? WHERE email=?')
      .run(hash, credentials.email);
    if (!result.changes)
      throw new Error('No administrator matches that email.');
    db().exec('DELETE FROM sessions');
  } else await createAdmin(credentials.email, credentials.password);
  console.log(
    reset
      ? 'Password reset. Existing sessions have been revoked.'
      : 'Administrator created. Sign in at /admin.',
  );
} catch (error) {
  console.error(
    error instanceof Error ? error.message : 'Account setup failed.',
  );
  process.exitCode = 1;
} finally {
  rl.close();
}
