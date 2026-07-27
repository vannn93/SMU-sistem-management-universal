with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("grades={INITIAL_GRADES}", "grades={appStore.grades || INITIAL_GRADES}")
content = content.replace("templates={INITIAL_WHATSAPP_TEMPLATES}", "templates={appStore.whatsappTemplates || INITIAL_WHATSAPP_TEMPLATES}")

# Since the store variables might be extracted directly, let's look for how they are extracted
if 'const { ' in content:
    content = content.replace("    waLogs,\n", "    waLogs,\n    grades,\n    whatsappTemplates,\n")

content = content.replace("grades={appStore.grades || INITIAL_GRADES}", "grades={grades || INITIAL_GRADES}")
content = content.replace("templates={appStore.whatsappTemplates || INITIAL_WHATSAPP_TEMPLATES}", "templates={whatsappTemplates || INITIAL_WHATSAPP_TEMPLATES}")

with open('src/App.tsx', 'w') as f:
    f.write(content)
print("Done")
