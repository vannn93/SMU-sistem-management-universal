with open('src/App.tsx', 'r') as f:
    app_content = f.read()
app_content = app_content.replace('grades={grades || INITIAL_GRADES}', 'grades={appStore.grades || []}')
app_content = app_content.replace('templates={whatsappTemplates || INITIAL_WHATSAPP_TEMPLATES}', 'templates={appStore.whatsappTemplates || []}')
# Since I injected the store extraction, let's fix it by grabbing them directly from `appStore` object
app_content = app_content.replace('grades={grades}', 'grades={appStore.grades}')
app_content = app_content.replace('templates={whatsappTemplates}', 'templates={appStore.whatsappTemplates}')

with open('src/App.tsx', 'w') as f:
    f.write(app_content)

with open('src/stores/useAppStore.ts', 'r') as f:
    store_content = f.read()

store_content = store_content.replace('template.name', 'template.title')

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(store_content)

print("Done")
