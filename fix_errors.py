import re
with open('src/services/firestoreError.ts', 'r') as f:
    err_content = f.read()

if 'BATCH_WRITE = "batch_write"' not in err_content:
    err_content = err_content.replace('LIST = "list",', 'LIST = "list",\n  BATCH_WRITE = "batch_write",')
    with open('src/services/firestoreError.ts', 'w') as f:
        f.write(err_content)

with open('src/stores/useAppStore.ts', 'r') as f:
    store_content = f.read()

store_content = store_content.replace('template?.name', 'template?.title')
store_content = store_content.replace('template.name', 'template.title')

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(store_content)
print("Done")
