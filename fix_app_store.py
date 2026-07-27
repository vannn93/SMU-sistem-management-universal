with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('appStore.grades', 'grades')
content = content.replace('appStore.whatsappTemplates', 'whatsappTemplates')

with open('src/App.tsx', 'w') as f:
    f.write(content)

with open('src/services/firestoreError.ts', 'r') as f:
    err_content = f.read()
    
if 'BATCH_WRITE' not in err_content:
    err_content = err_content.replace('LIST = "list",', 'LIST = "list",\n  BATCH_WRITE = "batch_write",')
    with open('src/services/firestoreError.ts', 'w') as f:
        f.write(err_content)

with open('src/stores/useAppStore.ts', 'r') as f:
    store_content = f.read()

store_content = store_content.replace('template.name', 'template.title')

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(store_content)

print("Done")
