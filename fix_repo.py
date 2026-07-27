import re

with open('src/repositories/baseRepository.ts', 'r') as f:
    content = f.read()

update_code = """
  public async update(item: T, userId = 'system'): Promise<T> {
    const docId = String(item.id);
    const now = new Date().toISOString();

    try {
      const docRef = this.getDocRef(docId);
      const updatedDoc: T = {
        ...item,
        version: (item.version || 1) + 1,
        updatedAt: now,
        updatedBy: userId
      };

      await setDoc(docRef, this.cleanPayload(updatedDoc), { merge: true });
      return updatedDoc;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${this.collectionName}/${docId}`);
    }
  }
"""

# Replace the update method
content = re.sub(r'public async update\(item: T, userId = \'system\'\): Promise<T> \{[\s\S]*?\}\s*catch\s*\(error\)\s*\{\s*handleFirestoreError[^\}]+\}\s*\}', update_code.strip(), content)

# Now fix softDelete and restore to avoid getDoc
softDelete_code = """
  public async softDelete(id: string, userId = 'system'): Promise<void> {
    const now = new Date().toISOString();
    try {
      const docRef = this.getDocRef(id);
      await setDoc(docRef, {
        deleted: true,
        deletedAt: now,
        deletedBy: userId,
        updatedAt: now,
        updatedBy: userId
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${this.collectionName}/${id}`);
    }
  }
"""
content = re.sub(r'public async softDelete\(id: string, userId = \'system\'\): Promise<void> \{[\s\S]*?\}\s*catch\s*\(error\)\s*\{\s*handleFirestoreError[^\}]+\}\s*\}', softDelete_code.strip(), content)


restore_code = """
  public async restore(id: string, userId = 'system'): Promise<void> {
    const now = new Date().toISOString();
    try {
      const docRef = this.getDocRef(id);
      await setDoc(docRef, {
        deleted: false,
        deletedAt: null,
        deletedBy: null,
        updatedAt: now,
        updatedBy: userId
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${this.collectionName}/${id}`);
    }
  }
"""
content = re.sub(r'public async restore\(id: string, userId = \'system\'\): Promise<void> \{[\s\S]*?\}\s*catch\s*\(error\)\s*\{\s*handleFirestoreError[^\}]+\}\s*\}', restore_code.strip(), content)


with open('src/repositories/baseRepository.ts', 'w') as f:
    f.write(content)
print("Done")
