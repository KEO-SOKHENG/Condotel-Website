import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  adminCreateProperty,
  adminDeleteProperty,
  adminUpdateProperty,
  fetchProperties,
} from '../../services/api';
import type { Property } from '../../types';

const EMPTY_FORM: Omit<Property, 'id'> = {
  type: 'condotel',
  title: '',
  neighborhood: '',
  price: '',
  priceBand: 'under2m',
  meta: '',
  image: '/images/hero-building.jpg',
};

const IMAGE_PRESETS = [
  { label: 'Glass Condotel Tower', value: '/images/hero-building.jpg' },
  { label: 'Skyline Residence', value: '/images/blog-1.jpg' },
  { label: 'Terrace Arch Suite', value: '/images/service-management.jpg' },
  { label: 'Minimalist Bedroom', value: '/images/chevron-2.jpg' },
  { label: 'Oak & Travertine Loft', value: '/images/chevron-3.jpg' },
  { label: 'Aerial Estate', value: '/images/why-aerial.jpg' },
];

export function AdminPropertiesPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Property | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<Omit<Property, 'id'>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    const data = await fetchProperties({ type: 'all', q: search, priceBand: 'all' });
    setItems(data);
  }

  useEffect(() => {
    void load();
  }, [search]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDrawerOpen(true);
  }

  function openEdit(item: Property) {
    setEditing(item);
    setForm({
      type: item.type,
      title: item.title,
      neighborhood: item.neighborhood,
      price: item.price,
      priceBand: item.priceBand,
      meta: item.meta,
      image: item.image,
    });
    setDrawerOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminUpdateProperty(editing.id, form);
      } else {
        await adminCreateProperty(form);
      }
      setDrawerOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await adminDeleteProperty(id);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase">
            Listings Manager
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
            Condotel &amp; Residence Inventory
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_25px_-5px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Residence</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter residences by name or location..."
          className="w-full rounded-xl border border-[#E8E8E3] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#E8E8E3] bg-white shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] transition-all hover:border-[#D5D5CF]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
              <span className="absolute top-3 left-3 rounded-full bg-[#0F172A]/85 px-2.5 py-0.5 font-mono text-[0.7rem] font-medium text-white uppercase">
                {item.type}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="font-mono text-base font-semibold text-[#2563EB]">{item.price}</div>
                <h3 className="mt-1 text-base font-semibold text-[#0F172A]">{item.title}</h3>
                <p className="text-sm text-[#64748B]">{item.neighborhood}</p>
                <p className="mt-2 text-xs text-[#94A3B8]">{item.meta}</p>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-[#E8E8E3] pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E8E8E3] py-2 text-xs font-medium text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E8E8E3] px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E8E8E3] bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                {editing ? 'Edit Residence' : 'Add New Residence'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded-full p-1.5 text-[#64748B] hover:bg-[#F4F4F0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">Category</label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as Property['type'] })
                    }
                    className="w-full rounded-xl border border-[#E8E8E3] px-3 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                  >
                    <option value="condotel">Condotel</option>
                    <option value="buy">Buy</option>
                    <option value="rent">Rent</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">Price Band</label>
                  <select
                    value={form.priceBand}
                    onChange={(e) =>
                      setForm({ ...form, priceBand: e.target.value as Property['priceBand'] })
                    }
                    className="w-full rounded-xl border border-[#E8E8E3] px-3 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                  >
                    <option value="under2m">Under $2M / $6k mo</option>
                    <option value="over2m">$2M+ / $6k+ mo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Skyline Condotel Suite 18B"
                  className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">Location</label>
                  <input
                    type="text"
                    required
                    value={form.neighborhood}
                    onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                    placeholder="Chelsea, NY"
                    className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">Price</label>
                  <input
                    type="text"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="$1,850,000"
                    className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">Highlights / Meta</label>
                <input
                  type="text"
                  value={form.meta}
                  onChange={(e) => setForm({ ...form, meta: e.target.value })}
                  placeholder="2 Bed · Full Hotel Services · 7.8% Projected Yield"
                  className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">Cover Image</label>
                <select
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E8E3] px-3 py-2.5 text-sm outline-none focus:border-[#2563EB]"
                >
                  {IMAGE_PRESETS.map((img) => (
                    <option key={img.value} value={img.value}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="cursor-pointer rounded-full border border-[#E8E8E3] px-5 py-2 text-sm font-medium text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer rounded-full bg-[#2563EB] px-6 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Residence'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
