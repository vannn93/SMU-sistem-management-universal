with open('firestore.rules', 'r') as f:
    content = f.read()

rules = """
    match /grades/{gradeId} {
      allow read, create, update, delete: if isAuthenticated();
    }
    match /whatsappTemplates/{templateId} {
      allow read, create, update, delete: if isAuthenticated();
    }
"""

content = content.replace("  }\n}", rules + "  }\n}")
with open('firestore.rules', 'w') as f:
    f.write(content)
print("Done")
