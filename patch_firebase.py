import re

with open('src/lib/firebase.ts', 'r') as f:
    content = f.read()

# Add to AppDataPayload
content = content.replace("whatsAppLogs?: any[];", "whatsAppLogs?: any[];\n  grades?: any[];\n  whatsappTemplates?: any[];")

# Add to subscribeToRealtimeCollections
content = content.replace("attachListener(whatsAppLogsRepository, 'whatsAppLogs', INITIAL_WHATSAPP_LOGS);", 
"attachListener(whatsAppLogsRepository, 'whatsAppLogs', INITIAL_WHATSAPP_LOGS);\n  attachListener(gradesRepository, 'grades', []);\n  attachListener(whatsappTemplatesRepository, 'whatsappTemplates', []);")

# Add to syncDataToFirebase
content = content.replace("if (payload.whatsAppLogs) await whatsAppLogsRepository.seedBatch(payload.whatsAppLogs, userId);",
"if (payload.whatsAppLogs) await whatsAppLogsRepository.seedBatch(payload.whatsAppLogs, userId);\n    if (payload.grades) await gradesRepository.seedBatch(payload.grades, userId);\n    if (payload.whatsappTemplates) await whatsappTemplatesRepository.seedBatch(payload.whatsappTemplates, userId);")

# Add imports
content = content.replace("whatsAppLogsRepository", "whatsAppLogsRepository,\n  gradesRepository,\n  whatsappTemplatesRepository")

with open('src/lib/firebase.ts', 'w') as f:
    f.write(content)
print("Done")
