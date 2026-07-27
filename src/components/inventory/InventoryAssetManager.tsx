import React, { useState } from 'react';
import { InventoryItem } from '../../types';
import { PackageCheck, Plus, Minus, AlertTriangle, Trash2, Edit2, X, ShoppingBag } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface InventoryAssetManagerProps {
  inventory: InventoryItem[];
  onRestock: (itemId: string, qty: number, totalCost: number) => void;
  onReduceStock?: (itemId: string, qty: number, reason: string, isSale: boolean, revenue: number) => void;
  onCreateItem?: (newItem: InventoryItem) => void;
  onUpdateItem?: (updatedItem: InventoryItem) => void;
  onDeleteItem?: (id: string) => void;
}

export const InventoryAssetManager: React.FC<InventoryAssetManagerProps> = ({
  inventory,
  onRestock,
  onReduceStock,
  onCreateItem,
  onUpdateItem,
  onDeleteItem
}) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [reduceItem, setReduceItem] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [addQty, setAddQty] = useState<number>(10);
  const [reduceQty, setReduceQty] = useState<number>(1);
  const [reduceReason, setReduceReason] = useState<string>('Penjualan Modul / Barang ke Siswa');
  const [isSale, setIsSale] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<any>('modul');
  const [stockQty, setStockQty] = useState<number>(50);
  const [unit, setUnit] = useState('Pcs');
  const [purchasePrice, setPurchasePrice] = useState<number>(25000);
  const [sellingPrice, setSellingPrice] = useState<number>(45000);

  const openCreateModal = () => {
    setEditingItem(null);
    setCode(`INV-${Math.floor(100 + Math.random() * 900)}`);
    setName('');
    setCategory('modul');
    setStockQty(50);
    setUnit('Pcs');
    setPurchasePrice(25000);
    setSellingPrice(45000);
    setShowAddModal(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setStockQty(item.stockQty);
    setUnit(item.unit);
    setPurchasePrice(item.purchasePrice);
    setSellingPrice(item.sellingPrice);
    setShowAddModal(true);
  };

  const handleExecuteRestock = () => {
    if (!selectedItem) return;
    const cost = addQty * selectedItem.purchasePrice;
    onRestock(selectedItem.id, addQty, cost);
    setSelectedItem(null);
  };

  const handleExecuteReduce = () => {
    if (!reduceItem || !onReduceStock) return;
    const revenue = isSale ? reduceQty * reduceItem.sellingPrice : 0;
    onReduceStock(reduceItem.id, reduceQty, reduceReason, isSale, revenue);
    setReduceItem(null);
    setReduceQty(1);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    if (editingItem) {
      const updated: InventoryItem = {
        ...editingItem,
        code,
        name,
        category,
        stockQty,
        unit,
        purchasePrice,
        sellingPrice,
        totalValue: (stockQty || 0) * (purchasePrice || 0)
      };
      if (onUpdateItem) onUpdateItem(updated);
    } else {
      if (!onCreateItem) return;
      const newItem: InventoryItem = {
        id: `inv-${Date.now()}`,
        code: code || `INV-${Math.floor(100 + Math.random() * 900)}`,
        name,
        category,
        stockQty,
        minStock: 10,
        unit,
        purchasePrice,
        sellingPrice,
        totalValue: (stockQty || 0) * (purchasePrice || 0),
        lastRestockDate: new Date().toISOString().split('T')[0]
      };
      onCreateItem(newItem);
    }

    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-blue-600" />
            Pricelist Modul, Inventaris & Manajemen Aset Lembaga
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pembelian inventaris baru secara otomatis tercatat sebagai pengeluaran Kas Keluar di modul FMS dan menambah aset.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Barang / Modul</span>
        </button>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Kode Barang</th>
              <th className="py-2.5 px-3">Nama Modul / Barang</th>
              <th className="py-2.5 px-3">Kategori</th>
              <th className="py-2.5 px-3">Sisa Stok</th>
              <th className="py-2.5 px-3">Harga Beli Aset</th>
              <th className="py-2.5 px-3">Harga Jual / Modul</th>
              <th className="py-2.5 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inventory.map(item => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="py-3 px-3 font-mono font-bold text-slate-900">{item.code}</td>
                <td className="py-3 px-3 font-bold text-slate-900">{item.name}</td>
                <td className="py-3 px-3 text-slate-600 uppercase font-semibold text-[10px]">{item.category}</td>
                <td className="py-3 px-3">
                  <span className={`font-bold ${item.stockQty <= item.minStock ? 'text-rose-600 flex items-center gap-1' : 'text-slate-900'}`}>
                    {item.stockQty <= item.minStock && <AlertTriangle className="w-3.5 h-3.5" />}
                    {item.stockQty} {item.unit}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-600">Rp {item.purchasePrice.toLocaleString('id-ID')}</td>
                <td className="py-3 px-3 font-bold text-blue-600">
                  {item.sellingPrice > 0 ? `Rp ${item.sellingPrice.toLocaleString('id-ID')}` : 'Internal Use'}
                </td>
                <td className="py-3 px-3 text-right space-x-1.5">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
                    title="Edit Barang"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[11px] rounded-lg shadow-sm cursor-pointer"
                  >
                    Restock
                  </button>
                  {onReduceStock && (
                    <button
                      onClick={() => {
                        setReduceItem(item);
                        setReduceQty(1);
                        setReduceReason(`Penjualan ${item.name} ke Siswa`);
                        setIsSale(item.sellingPrice > 0);
                      }}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-medium text-[11px] rounded-lg shadow-sm cursor-pointer"
                      title="Kurangi stok / Penjualan ke siswa"
                    >
                      Kurangi Stok
                    </button>
                  )}
                  {onDeleteItem && (
                    <button
                      onClick={() => setDeleteTarget(item)}
                      className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                      title="Hapus Barang"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Add Item */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingItem ? 'Edit Barang / Modul Inventaris' : 'Tambah Barang / Modul Inventaris Baru'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Kode Barang</label>
                  <input
                    type="text"
                    placeholder="e.g. MOD-MTK-01"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="modul">Modul Belajar</option>
                    <option value="seragam">Seragam / Merchandise</option>
                    <option value="elektronik">Elektronik / Komputer</option>
                    <option value="atk">ATK Kantor</option>
                    <option value="fasilitas">Fasilitas / Mebel</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Barang / Modul</label>
                <input
                  type="text"
                  placeholder="Contoh: Modul Matematika SD Kelas 5..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Stok Awal</label>
                  <input
                    type="number"
                    value={stockQty}
                    onChange={(e) => setStockQty(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Satuan Unit</label>
                  <input
                    type="text"
                    placeholder="Pcs / Buku / Set"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Harga Beli Aset (Rp)</label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Harga Jual Siswa (Rp)</label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm cursor-pointer"
                >
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Pembelian & Restock Aset Inventaris</h3>
            <p className="text-xs text-slate-500">{selectedItem.name}</p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Jumlah Restock ({selectedItem.unit})</label>
                <input
                  type="number"
                  value={addQty}
                  onChange={(e) => setAddQty(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px]">
                Total Pengeluaran FMS: <strong>Rp {(addQty * selectedItem.purchasePrice).toLocaleString('id-ID')}</strong>. Transaksi ini akan otomatis dicatat ke Kas Keluar.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={handleExecuteRestock}
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg"
                >
                  Beli & Catat Kas Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Kurangi Stok / Penjualan */}
      {reduceItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-amber-600" />
                Kurangi Stok / Penjualan Barang
              </h3>
              <button onClick={() => setReduceItem(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-800">{reduceItem.name} <span className="text-slate-400 font-normal">(Sisa Stok: {reduceItem.stockQty} {reduceItem.unit})</span></p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Jumlah Yang Dikurangi ({reduceItem.unit})</label>
                <input
                  type="number"
                  min={1}
                  max={reduceItem.stockQty}
                  value={reduceQty}
                  onChange={(e) => setReduceQty(Math.max(1, Math.min(reduceItem.stockQty, Number(e.target.value))))}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Alasan / Keperluan</label>
                <input
                  type="text"
                  value={reduceReason}
                  onChange={(e) => setReduceReason(e.target.value)}
                  placeholder="e.g. Pembelian Modul Siswa Budi / Rusak / Dipakai Kelas"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isSaleCheck"
                  checked={isSale}
                  onChange={(e) => setIsSale(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <label htmlFor="isSaleCheck" className="text-xs font-medium text-slate-700">
                  Transaksi Penjualan (Pemasukan Kas Jual Modul)
                </label>
              </div>

              {isSale && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-[11px]">
                  Total Pemasukan Jual: <strong>Rp {(reduceQty * reduceItem.sellingPrice).toLocaleString('id-ID')}</strong> (Harga Jual @ Rp {reduceItem.sellingPrice.toLocaleString('id-ID')}).
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setReduceItem(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={handleExecuteReduce}
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm"
                >
                  Kurangi Stok Sekarang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Inventory Item Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Barang Inventaris / Aset"
        message={`Apakah Anda yakin ingin menghapus barang "${deleteTarget?.name}" (Kode: ${deleteTarget?.itemCode}) dari daftar inventaris?`}
        confirmLabel="Ya, Hapus Barang"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteItem) {
            onDeleteItem(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};
