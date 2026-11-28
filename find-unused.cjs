const fs = require('fs');

function checkUnused(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log('=== Checking:', filePath, '===');
  
  // Extract all imported identifiers
  const importRegex = /import\s+(?:\{([^}]+)\}|(\w+))\s+from/g;
  let match;
  const imported = [];
  while ((match = importRegex.exec(content)) !== null) {
    if (match[1]) {
      match[1].split(',').forEach(item => {
        const cleaned = item.trim().split(/\s+as\s+/)[0].trim();
        if (cleaned) imported.push(cleaned);
      });
    }
  }

  // Count occurrences after the import block
  const lastImportIndex = content.lastIndexOf('import ');
  const body = content.slice(lastImportIndex);
  
  imported.forEach(id => {
    const regex = new RegExp(`\\b${id}\\b`, 'g');
    const matches = body.match(regex) || [];
    // If it only occurs once (in the import statement itself), it's unused
    if (matches.length <= 1) {
      console.log('UNUSED IMPORT:', id);
    }
  });
}

checkUnused('src/components/Navbar.tsx');
checkUnused('src/views/AdminDashboardView.tsx');
checkUnused('src/views/backoffice/KasirPOSLandscape.tsx');
checkUnused('src/views/backoffice/StockInventoryView.tsx');
