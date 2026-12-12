import fs from 'fs';
import path from 'path';

const pnpmDir = 'D:/per/Freetools/node_modules/.pnpm';
const nodeModulesDir = 'D:/per/Freetools/node_modules';

const folders = fs.readdirSync(pnpmDir, { withFileTypes: true });
let restored = 0;

for (const f of folders) {
  if (!f.isDirectory()) continue;
  const subNodeModules = path.join(pnpmDir, f.name, 'node_modules');
  if (fs.existsSync(subNodeModules)) {
    const pkgs = fs.readdirSync(subNodeModules, { withFileTypes: true });
    for (const pkg of pkgs) {
      if (pkg.name.startsWith('.')) continue;

      if (pkg.name.startsWith('@')) {
        const scopeDir = path.join(subNodeModules, pkg.name);
        const targetScopeDir = path.join(nodeModulesDir, pkg.name);
        if (!fs.existsSync(targetScopeDir)) {
          fs.mkdirSync(targetScopeDir, { recursive: true });
        }
        for (const subPkg of fs.readdirSync(scopeDir, { withFileTypes: true })) {
          const target = path.join(targetScopeDir, subPkg.name);
          const source = path.join(scopeDir, subPkg.name);

          let isGood = false;
          try {
            if (fs.existsSync(path.join(target, 'package.json'))) isGood = true;
          } catch {}

          if (!isGood) {
            try {
              if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
              fs.symlinkSync(source, target, 'junction');
              restored++;
            } catch {}
          }
        }
      } else {
        const target = path.join(nodeModulesDir, pkg.name);
        const source = path.join(subNodeModules, pkg.name);

        let isGood = false;
        try {
          if (fs.existsSync(path.join(target, 'package.json'))) isGood = true;
        } catch {}

        if (!isGood) {
          try {
            if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
            fs.symlinkSync(source, target, 'junction');
            restored++;
          } catch {}
        }
      }
    }
  }
}

console.log(`Successfully restored ${restored} missing/corrupted packages in node_modules!`);
