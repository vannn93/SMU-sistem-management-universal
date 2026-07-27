with open('src/repositories/index.ts', 'r') as f:
    content = f.read()

if 'gradesRepository' not in content:
    content = content.replace("WhatsAppLog \n}", "WhatsAppLog,\n  StudentGrade,\n  WhatsAppTemplate\n}")
    content += "\nexport const gradesRepository = new BaseRepository<StudentGrade>('grades');"
    content += "\nexport const whatsappTemplatesRepository = new BaseRepository<WhatsAppTemplate>('whatsappTemplates');"
    with open('src/repositories/index.ts', 'w') as f:
        f.write(content)
print("Done")
