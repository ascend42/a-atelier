// Refuses `npm publish`: only pnpm rewrites the workspace: dependency links
// into real versions. 1.0.5 went out via npm and could not be installed.
const agent = process.env.npm_config_user_agent ?? '';
if (!agent.startsWith('pnpm/')) {
  process.stderr.write(
    'Publish @a-company/atelier with pnpm, not npm:\n' +
      '  pnpm publish --no-git-checks\n' +
      'npm leaves workspace: links in package.json and the package cannot be installed.\n',
  );
  process.exit(1);
}
