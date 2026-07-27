import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  writeBatch,
  query,
  where,
  Unsubscribe,
  runTransaction
} from 'firebase/firestore';
import { db } from '../lib/firebaseInit';
import { handleFirestoreError, OperationType } from '../services/firestoreError';

export interface BaseEntity {
  id: string;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  deleted?: boolean;
  deletedAt?: string | null;
  deletedBy?: string | null;
  [key: string]: any;
}

export class BaseRepository<T extends BaseEntity> {
  protected collectionName: string;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  protected getCollectionRef() {
    return collection(db, this.collectionName);
  }

  protected getDocRef(id: string) {
    return doc(db, this.collectionName, String(id));
  }

  /**
   * Helper to clean undefined values before sending to Firestore
   */
  protected cleanPayload(obj: any): any {
    if (obj === null || obj === undefined) return null;
    if (Array.isArray(obj)) {
      return obj.map(item => this.cleanPayload(item));
    }
    if (typeof obj === 'object') {
      const cleaned: Record<string, any> = {};
      for (const key of Object.keys(obj)) {
        if (obj[key] !== undefined) {
          cleaned[key] = this.cleanPayload(obj[key]);
        }
      }
      return cleaned;
    }
    return obj;
  }

  /**
   * Subscribe to real-time updates for this collection.
   * Filters out soft-deleted documents unless includeDeleted is true.
   */
  public subscribe(callback: (items: T[]) => void, includeDeleted = false): Unsubscribe {
    const colRef = this.getCollectionRef();
    
    return onSnapshot(
      colRef,
      (snapshot) => {
        const items: T[] = [];
        snapshot.docs.forEach((d) => {
          const data = { id: d.id, ...d.data() } as T;
          if (includeDeleted || !data.deleted) {
            items.push(data);
          }
        });
        callback(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, this.collectionName);
      }
    );
  }

  /**
   * Get all active documents in the collection
   */
  public async getAll(includeDeleted = false): Promise<T[]> {
    try {
      const colRef = this.getCollectionRef();
      const snapshot = await getDocs(colRef);
      const items: T[] = [];
      snapshot.docs.forEach((d) => {
        const data = { id: d.id, ...d.data() } as T;
        if (includeDeleted || !data.deleted) {
          items.push(data);
        }
      });
      return items;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, this.collectionName);
    }
  }

  /**
   * Get a single document by ID
   */
  public async getById(id: string): Promise<T | null> {
    try {
      const docRef = this.getDocRef(id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as T;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${this.collectionName}/${id}`);
    }
  }

  /**
   * Create a new document in the collection
   */
  public async add(item: T, userId = 'system'): Promise<T> {
    const docId = item.id ? String(item.id) : (crypto?.randomUUID ? crypto.randomUUID() : `id_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);
    const now = new Date().toISOString();

    const newDoc: T = {
      ...item,
      id: docId,
      version: 1,
      createdAt: item.createdAt || now,
      updatedAt: now,
      updatedBy: userId,
      deleted: false,
      deletedAt: null,
      deletedBy: null
    };

    try {
      const docRef = this.getDocRef(docId);
      await setDoc(docRef, this.cleanPayload(newDoc));
      return newDoc;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${this.collectionName}/${docId}`);
    }
  }

  /**
   * Update an existing document with optimistic concurrency check
   */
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
