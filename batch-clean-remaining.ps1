# Script PowerShell pour nettoyer tous les console statements restants
# Usage: .\batch-clean-remaining.ps1

Write-Host "=== Batch Console Statement Cleanup ===" -ForegroundColor Cyan
Write-Host ""

# Trouver tous les fichiers avec des console statements
$filesWithConsole = git grep -l "console\." -- "src/**/*.ts" "src/**/*.tsx"

$totalFiles = $filesWithConsole.Count
$processedFiles = 0
$successFiles = 0
$failedFiles = 0

Write-Host "Found $totalFiles files with console statements" -ForegroundColor Yellow
Write-Host ""

foreach ($file in $filesWithConsole) {
    $processedFiles++
    $filename = Split-Path -Leaf $file
    $moduleName = $filename -replace '\.tsx?$', ''

    Write-Host "[$processedFiles/$totalFiles] Processing: $file" -ForegroundColor White

    # Vérifier si le logger est déjà importé
    $hasLogger = Select-String -Path $file -Pattern "createModuleLogger" -Quiet

    if (-not $hasLogger) {
        Write-Host "  → Adding logger import..." -ForegroundColor Gray

        # Lire le contenu du fichier
        $content = Get-Content -Path $file -Raw

        # Trouver la dernière ligne d'import
        $lines = $content -split "`n"
        $lastImportIdx = -1

        for ($i = 0; $i -lt $lines.Count; $i++) {
            if ($lines[$i].Trim() -match "^import ") {
                $lastImportIdx = $i
            }
        }

        if ($lastImportIdx -ge 0) {
            # Déterminer le bon chemin relatif pour le logger
            $depth = ($file -split "/").Count - 2  # nombre de niveaux de profondeur
            $relPath = "../" * $depth + "utils/logger"

            # Insérer l'import et l'initialisation du logger
            $newLines = @()
            $newLines += $lines[0..$lastImportIdx]
            $newLines += ""
            $newLines += "import { createModuleLogger } from '$relPath';"
            $newLines += ""
            $newLines += "const log = createModuleLogger('$moduleName');"

            if ($lastImportIdx + 1 -lt $lines.Count) {
                $newLines += $lines[($lastImportIdx + 1)..($lines.Count - 1)]
            }

            # Écrire le fichier modifié
            $newContent = $newLines -join "`n"
            Set-Content -Path $file -Value $newContent -NoNewline

            Write-Host "  → Logger added" -ForegroundColor Green
        } else {
            Write-Host "  → No imports found, skipping logger add" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  → Logger already present" -ForegroundColor Green
    }

    # Nettoyer les console statements
    Write-Host "  → Cleaning console statements..." -ForegroundColor Gray

    try {
        python clean-all-console-logs.py "$file" 2>&1 | Out-Null
        python fix-template-literals.py "$file" 2>&1 | Out-Null

        # Vérifier s'il reste des console statements
        $remainingConsole = Select-String -Path $file -Pattern "console\." | Measure-Object

        if ($remainingConsole.Count -eq 0) {
            Write-Host "  ✓ All console statements cleaned" -ForegroundColor Green
            $successFiles++
        } else {
            Write-Host "  ⚠ $($remainingConsole.Count) console statements remaining (multi-line)" -ForegroundColor Yellow
            $successFiles++
        }
    } catch {
        Write-Host "  ✗ Error cleaning file: $_" -ForegroundColor Red
        $failedFiles++
    }

    Write-Host ""
}

Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Total files processed: $processedFiles" -ForegroundColor White
Write-Host "Successfully cleaned: $successFiles" -ForegroundColor Green
Write-Host "Failed: $failedFiles" -ForegroundColor Red

# Compter les console statements restants
$remainingTotal = (git grep "console\." -- "src/**/*.ts" "src/**/*.tsx" | Measure-Object).Count
Write-Host ""
Write-Host "Remaining console statements: $remainingTotal" -ForegroundColor Yellow

if ($remainingTotal -gt 0) {
    Write-Host ""
    Write-Host "Files with remaining console statements:" -ForegroundColor Yellow
    git grep -l "console\." -- "src/**/*.ts" "src/**/*.tsx" | ForEach-Object {
        $count = (git grep "console\." "$_" | Measure-Object).Count
        Write-Host "  - $_ ($count statements)" -ForegroundColor Gray
    }
}
