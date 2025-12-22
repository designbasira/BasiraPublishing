#!/bin/bash
# Script to clean console.log statements from multiple files

# Array of files to clean
files=(
  "src/components/ProjectManager.tsx"
  "src/components/CreatePostPage.tsx"
  "src/components/ConnectedAccountsPage.tsx"
)

for file in "${files[@]}"; do
  echo "Processing $file..."

  # Check if logger import exists
  if ! grep -q "createModuleLogger" "$file"; then
    echo "  Adding logger import..."

    # Find the last import line
    last_import=$(grep -n "^import" "$file" | tail -1 | cut -d: -f1)

    # Get module name from filename
    module_name=$(basename "$file" .tsx)

    # Insert import and logger initialization after last import
    sed -i "${last_import}a\\
import { createModuleLogger } from '../utils/logger';\\
\\
const log = createModuleLogger('$module_name');\\
" "$file"
  fi

  # Run Python script to clean console statements
  python clean-all-console-logs.py "$file"

  echo "  Done!"
done

echo ""
echo "All files processed!"
