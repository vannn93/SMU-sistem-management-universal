with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("    inventory,\n", "    inventory,\n    grades,\n    whatsappTemplates,\n")

with open('src/App.tsx', 'w') as f:
    f.write(content)
print("Done")
