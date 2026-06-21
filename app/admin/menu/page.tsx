"use client";

import { useState, useEffect } from "react";
import { ChefHat, Plus, Edit2, Trash2, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { MenuItem } from "@/lib/db";

export default function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form Fields State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<MenuItem["category"]>("starters");
  const [weight, setWeight] = useState("");
  const [calories, setCalories] = useState("");
  const [serves, setServes] = useState("1");
  const [isVeg, setIsVeg] = useState(true);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const fetchMenu = async () => {
    try {
      const res = await fetch("/api/menu");
      if (res.ok) {
        const data = await res.json();
        setMenuItems(data || []);
      }
    } catch (err) {
      console.error("Failed to load menu items:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setName("");
    setPrice("");
    setCategory("starters");
    setWeight("300g");
    setCalories("250");
    setServes("1");
    setIsVeg(true);
    setDescription("");
    setImageUrl("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80");
    setIsModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setPrice(item.price.toString());
    setCategory(item.category);
    setWeight(item.weight);
    setCalories(item.calories.toString());
    setServes(item.serves.toString());
    setIsVeg(item.isVeg);
    setDescription(item.description);
    setImageUrl(item.image);
    setIsModalOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;

    try {
      const res = await fetch(`/api/menu?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setMenuItems((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete menu item:", err);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    const updatedStatus = !item.available;
    try {
      const res = await fetch("/api/menu", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, available: updatedStatus }),
      });

      if (res.ok) {
        setMenuItems((prev) =>
          prev.map((m) => (m.id === item.id ? { ...m, available: updatedStatus } : m))
        );
      }
    } catch (err) {
      console.error("Failed to toggle availability:", err);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !category) return;

    setFormLoading(true);
    const itemPayload = {
      name,
      price: parseFloat(price),
      category,
      weight,
      calories: parseInt(calories) || 0,
      serves: parseInt(serves) || 1,
      isVeg,
      description,
      image: imageUrl,
    };

    try {
      if (editingItem) {
        // Edit Item
        const res = await fetch("/api/menu", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...itemPayload, id: editingItem.id }),
        });

        if (res.ok) {
          const data = await res.json();
          setMenuItems((prev) => prev.map((m) => (m.id === editingItem.id ? data : m)));
          setIsModalOpen(false);
        }
      } else {
        // Add Item
        const res = await fetch("/api/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(itemPayload),
        });

        if (res.ok) {
          const data = await res.json();
          setMenuItems((prev) => [...prev, data]);
          setIsModalOpen(false);
        }
      }
    } catch (err) {
      console.error("Failed to save menu item:", err);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Inventory Manager</span>
          <h1 className="text-2xl font-black text-white mt-1">Menu Management</h1>
          <p className="text-xs text-stone-500 mt-0.5">Manage details, pricing, and active status of dhaba dishes.</p>
        </div>
        <button
          onClick={openAddModal}
          className="rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs px-4 py-2.5 shadow-lg shadow-orange-500/10 flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" /> Add Menu Item
        </button>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
          <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Syncing Inventory catalog...</span>
        </div>
      ) : (
        <div className="w-full max-w-full rounded-3xl border border-stone-900 bg-stone-900/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-stone-900 text-xs">
              <thead className="bg-stone-950/60 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">Item Info</th>
                  <th scope="col" className="px-6 py-4 text-left">Category</th>
                  <th scope="col" className="px-6 py-4 text-left">Price</th>
                  <th scope="col" className="px-6 py-4 text-left">Serving / Cal</th>
                  <th scope="col" className="px-6 py-4 text-center">Status</th>
                  <th scope="col" className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-900 bg-stone-900/10 text-stone-300">
                {menuItems.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-900/15">
                    {/* Item Info details */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img
                          className="h-10 w-10 rounded-lg object-cover shrink-0 bg-stone-900"
                          src={item.image}
                          alt={item.name}
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-2.5 w-2.5 rounded border text-[5px] font-extrabold flex items-center justify-center shrink-0 ${
                                item.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                              }`}
                            >
                              ●
                            </span>
                            <span className="font-bold text-stone-200">{item.name}</span>
                          </div>
                          <span className="text-[10px] text-stone-500 font-semibold">{item.weight}</span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4 whitespace-nowrap capitalize font-medium text-stone-400">
                      {item.category}
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-orange-400">
                      ₹{item.price}
                    </td>

                    {/* Serving size / Calories */}
                    <td className="px-6 py-4 whitespace-nowrap text-stone-400">
                      Serves {item.serves} • {item.calories} Cal
                    </td>

                    {/* Available checkbox toggle */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleToggleAvailability(item)}
                        className={`inline-flex items-center gap-1 text-[10px] font-bold rounded-full px-2.5 py-0.5 border ${
                          item.available
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}
                      >
                        {item.available ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Available
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" /> Sold Out
                          </>
                        )}
                      </button>
                    </td>

                    {/* Edit/Delete triggers */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-stone-500 hover:text-orange-400 hover:bg-stone-950 rounded-lg transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-stone-500 hover:text-red-500 hover:bg-stone-950 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CRUD Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg rounded-3xl border border-stone-850 bg-stone-900 p-6 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-stone-850 pb-3">
              <h3 className="text-sm font-bold text-stone-200 uppercase tracking-widest flex items-center gap-1.5">
                <ChefHat className="h-5 w-5 text-orange-400" />
                {editingItem ? "Edit Menu Item" : "Add Menu Item"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-stone-500 hover:text-stone-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                {/* Dish Name */}
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Dish Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  >
                    <option value="starters">Starters</option>
                    <option value="biryani">Biryani</option>
                    <option value="curries">Curries</option>
                    <option value="tandoori">Tandoori</option>
                    <option value="beverages">Beverages</option>
                    <option value="desserts">Desserts</option>
                  </select>
                </div>

                {/* Weight */}
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Weight (e.g. 450g / 350ml)
                  </label>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* Calories */}
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Calories
                  </label>
                  <input
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* Servings */}
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Serves (People)
                  </label>
                  <input
                    type="number"
                    value={serves}
                    onChange={(e) => setServes(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* Veg Option toggle */}
                <div className="flex flex-col justify-end">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Dietary Classification
                  </label>
                  <div className="flex gap-2 py-1">
                    <button
                      type="button"
                      onClick={() => setIsVeg(true)}
                      className={`flex-1 rounded-xl py-1.5 font-bold border transition-colors ${
                        isVeg
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : "bg-stone-950 border-transparent text-stone-500"
                      }`}
                    >
                      Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsVeg(false)}
                      className={`flex-1 rounded-xl py-1.5 font-bold border transition-colors ${
                        !isVeg
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-stone-950 border-transparent text-stone-500"
                      }`}
                    >
                      Non-Veg
                    </button>
                  </div>
                </div>

                {/* Image URL */}
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Food Image URL
                  </label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Submit panel */}
              <div className="pt-3 border-t border-stone-850 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-stone-800 hover:bg-stone-950 font-bold px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold px-5 py-2 shadow-lg shadow-orange-500/10 flex items-center gap-1.5"
                >
                  {formLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Dish</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
