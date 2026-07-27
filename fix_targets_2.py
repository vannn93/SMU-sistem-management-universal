import re

with open('src/stores/useAppStore.ts', 'r') as f:
    content = f.read()

# Fix inventory
content = content.replace(
    "`Aset inventaris dihapus: ${target?.title || id}`",
    "`Aset inventaris dihapus: ${target?.itemName || id}`"
)

# Fix program
content = content.replace(
    "`Program kursus dihapus: ${target?.title || id}`",
    "`Program kursus dihapus: ${target?.name || id}`"
)
content = content.replace(
    "useToastStore.getState().addToast({ type: 'warning', title: 'Program Dihapus', message: target?.itemName || id });",
    "useToastStore.getState().addToast({ type: 'warning', title: 'Program Dihapus', message: target?.name || id });"
)

# Fix template
content = content.replace(
    "useToastStore.getState().addToast({ type: 'warning', title: 'Template Dihapus', message: target?.itemName || id });",
    "useToastStore.getState().addToast({ type: 'warning', title: 'Template Dihapus', message: target?.title || id });"
)

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(content)

print("Done")
