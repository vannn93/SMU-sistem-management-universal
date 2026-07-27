with open('src/lib/firebase.ts', 'r') as f:
    lines = f.readlines()

new_lines = []
skip = False
for line in lines:
    if "attachListener(whatsAppLogsRepository," in line and "gradesRepository" not in line and "whatsAppLogs'" not in line:
        skip = True
        continue
    elif "gradesRepository," in line and skip:
        continue
    elif "attachListener(whatsAppLogsRepository, 'whatsAppLogs', INITIAL_WHATSAPP_LOGS);" in line:
        skip = False
        new_lines.append(line)
    else:
        new_lines.append(line)

with open('src/lib/firebase.ts', 'w') as f:
    f.writelines(new_lines)
print("Done")
