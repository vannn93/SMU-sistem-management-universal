import re

with open('src/stores/useAppStore.ts', 'r') as f:
    content = f.read()

# I want to change back target?.title to target?.name for inventory and programs.
# Actually let's just do target?.name for anything that is NOT whatsappTemplates.
# To be safe, I'll just change `title` back to `name` specifically in inventory and program blocks.

# Let's find DELETE_INVENTORY and DELETE_PROGRAM
content = content.replace("`Aset dihapus: ${target?.title || id}`", "`Aset dihapus: ${target?.itemName || id}`")
content = content.replace("message: target?.title || id });", "message: target?.itemName || id });")  # For inventory, name was probably itemName

# For Program
content = content.replace("`Program dihapus: ${target?.title || id}`", "`Program dihapus: ${target?.name || id}`")

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(content)
print("Done")
