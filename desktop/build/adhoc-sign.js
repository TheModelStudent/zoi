/* electron-builder afterPack hook: ad-hoc sign the .app.
   Apple Silicon Macs refuse to run code with no signature at all, and
   electron-builder skips signing when there's no Developer ID. An ad-hoc
   signature makes the app launchable; a downloaded copy still needs a
   one-time "Open Anyway" (see README) until it's signed + notarized with
   an Apple Developer ID. */
const { execFileSync } = require('child_process');
const path = require('path');

exports.default = async function adhocSign(context){
  if (context.electronPlatformName !== 'darwin') return;
  const app = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', app], { stdio: 'inherit' });
  console.log('  • ad-hoc signed', path.basename(app));
};
