#!/usr/bin/env python3
"""
Script pour nettoyer tous les fichiers restants contenant des console statements
"""
import subprocess
import os
import re

def get_files_with_console():
    """Trouver tous les fichiers avec console statements"""
    result = subprocess.run(
        ['git', 'grep', '-l', 'console\\.', '--', 'src/**/*.ts', 'src/**/*.tsx'],
        capture_output=True,
        text=True
    )

    if result.returncode == 0:
        return [f.strip() for f in result.stdout.split('\n') if f.strip()]
    return []

def add_logger_import(filepath):
    """Ajoute l'import du logger si nécessaire"""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Vérifier si le logger est déjà importé
    if 'createModuleLogger' in content:
        return False

    lines = content.split('\n')

    # Trouver la dernière ligne d'import
    last_import_idx = -1
    for i, line in enumerate(lines):
        if line.strip().startswith('import '):
            last_import_idx = i

    if last_import_idx < 0:
        return False

    # Déterminer le nom du module
    filename = os.path.basename(filepath)
    module_name = filename.replace('.tsx', '').replace('.ts', '')

    # Déterminer le chemin relatif vers utils/logger
    parts = filepath.replace('\\', '/').split('/')
    depth = len(parts) - 2  # Exclure 'src' et le nom du fichier
    rel_path = '../' * depth + 'utils/logger'

    # Insérer l'import et l'init du logger
    new_lines = lines[:last_import_idx + 1]
    new_lines.append('')
    new_lines.append(f"import {{ createModuleLogger }} from '{rel_path}';")
    new_lines.append('')
    new_lines.append(f"const log = createModuleLogger('{module_name}');")
    new_lines.extend(lines[last_import_idx + 1:])

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write('\n'.join(new_lines))

    return True

def count_console_statements(filepath):
    """Compte les console statements dans un fichier"""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    return len(re.findall(r'console\.', content))

def main():
    print("=== Batch Console Statement Cleanup ===\n")

    files = get_files_with_console()
    total_files = len(files)

    print(f"Found {total_files} files with console statements\n")

    processed = 0
    success = 0
    failed = 0

    for i, filepath in enumerate(files, 1):
        print(f"[{i}/{total_files}] Processing: {filepath}")

        try:
            # Compter les console statements avant
            count_before = count_console_statements(filepath)

            # Ajouter le logger si nécessaire
            added_logger = add_logger_import(filepath)
            if added_logger:
                print(f"  > Logger import added")
            else:
                print(f"  > Logger already present")

            # Nettoyer les console statements
            subprocess.run(['python', 'clean-all-console-logs.py', filepath],
                         capture_output=True, check=True)
            subprocess.run(['python', 'fix-template-literals.py', filepath],
                         capture_output=True, check=True)

            # Compter les console statements après
            count_after = count_console_statements(filepath)

            if count_after == 0:
                print(f"  OK All {count_before} console statements cleaned")
                success += 1
            else:
                print(f"  WARNING {count_after}/{count_before} console statements remaining (multi-line)")
                success += 1

            processed += 1
        except Exception as e:
            print(f"  ERROR: {e}")
            failed += 1

        print()

    print("=== Summary ===")
    print(f"Total files processed: {processed}")
    print(f"Successfully cleaned: {success}")
    print(f"Failed: {failed}\n")

    # Compter le total restant
    remaining_files = get_files_with_console()
    total_remaining = sum(count_console_statements(f) for f in remaining_files)

    print(f"Remaining console statements: {total_remaining}")

    if total_remaining > 0:
        print("\nFiles with remaining console statements:")
        for f in remaining_files:
            count = count_console_statements(f)
            print(f"  - {f} ({count} statements)")

if __name__ == "__main__":
    main()
