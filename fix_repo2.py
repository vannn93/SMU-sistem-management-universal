import re

with open('src/repositories/baseRepository.ts', 'r') as f:
    content = f.read()

# I will find the update method and slice the string to end there
match = re.search(r'public async update\(item: T, userId = \'system\'\): Promise<T> \{.*?\n  \}', content, re.DOTALL)
if match:
    new_content = content[:match.end()] + """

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

  public async hardDelete(id: string): Promise<void> {
    try {
      const docRef = this.getDocRef(id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${this.collectionName}/${id}`);
    }
  }

  public async seedBatch(items: T[], userId = 'system'): Promise<void> {
    if (!items || items.length === 0) return;

    try {
      const MAX_BATCH_SIZE = 500;
      let currentBatch = writeBatch(db);
      let operationCount = 0;

      for (const item of items) {
        if (operationCount >= MAX_BATCH_SIZE) {
          await currentBatch.commit();
          currentBatch = writeBatch(db);
          operationCount = 0;
        }

        const docId = String(item.id);
        const docRef = this.getDocRef(docId);
        
        const docData = {
          ...item,
          updatedAt: new Date().toISOString(),
          updatedBy: userId
        };
        
        currentBatch.set(docRef, this.cleanPayload(docData), { merge: true });
        operationCount++;
      }

      if (operationCount > 0) {
        await currentBatch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.BATCH_WRITE, this.collectionName);
    }
  }
}
"""
    with open('src/repositories/baseRepository.ts', 'w') as f:
        f.write(new_content)
    print("Done")
else:
    print("Match not found")
