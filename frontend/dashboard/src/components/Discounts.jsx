import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tag, Plus, Pencil, Trash2, Play, Pause, X, LoaderCircle } from "lucide-react";
import Header from "./Header";
import {
  fetchDiscounts,
  createDiscount,
  updateDiscount,
  changeDiscountStatus,
  deleteDiscount,
  previewDiscount,
} from "../store/slices/discountSlice";

const inputClasses =
  "w-full rounded-lg border border-[#E7DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2A2420] " +
  "placeholder:text-[#A79E8E] outline-none transition " +
  "focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15";
const labelClasses = "block text-xs font-medium text-[#5B564E] mb-1.5";

const STATUS_STYLES = {
  draft: "bg-[#8C8577]/10 text-[#5B564E]",
  scheduled: "bg-[#3E6B8A]/10 text-[#3E6B8A]",
  active: "bg-[#3E7A4E]/10 text-[#3E7A4E]",
  paused: "bg-[#D4AF37]/15 text-[#8A6D1F]",
  ended: "bg-[#8B1E3F]/10 text-[#8B1E3F]",
};

const EMPTY_FORM = {
  name: "", description: "", applies_to: "all", category: "", new_within_days: 30,
  discount_type: "percent", discount_value: "", min_price: "", max_price: "",
  max_discount: "", priority: 0, status: "draft", start_at: "", end_at: "",
};

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
      })
    : "—";

// ISO string -> value for <input type="datetime-local"> in the admin's timezone
const toLocalInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const describeDiscount = (r) =>
  r.discount_type === "percent"
    ? `${Number(r.discount_value)}% off${r.max_discount ? ` (max ${money(r.max_discount)})` : ""}`
    : `${money(r.discount_value)} off`;

const describeScope = (r) => {
  let s = "All products";
  if (r.applies_to === "category") s = `Category: ${r.category}`;
  if (r.applies_to === "new_arrivals") s = `New arrivals (last ${r.new_within_days} days)`;
  if (r.applies_to === "older_products") s = `Products older than ${r.new_within_days} days`;
  const hasMin = r.min_price != null;
  const hasMax = r.max_price != null;
  if (hasMin && hasMax) s += ` · ${money(r.min_price)} to ${money(r.max_price)}`;
  else if (hasMin) s += ` · ${money(r.min_price)} and above`;
  else if (hasMax) s += ` · up to ${money(r.max_price)}`;
  return s;
};

const buildPayload = (f) => ({
  ...f,
  start_at: f.start_at ? new Date(f.start_at).toISOString() : null,
  end_at: f.end_at ? new Date(f.end_at).toISOString() : null,
  category: f.applies_to === "category" ? f.category : null,
  max_discount: f.discount_type === "percent" ? f.max_discount : null,
});

const Discounts = () => {
  const dispatch = useDispatch();
  const { rules, loading, saving } = useSelector((state) => state.discount);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [preview, setPreview] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null, name: "" });

  useEffect(() => {
    dispatch(fetchDiscounts());
  }, [dispatch]);

  // Debounced live preview while the form is open
  useEffect(() => {
    if (!showForm) return;
    const t = setTimeout(() => {
      dispatch(previewDiscount(buildPayload(form)))
        .unwrap()
        .then(setPreview)
        .catch(() => setPreview(null));
    }, 500);
    return () => clearTimeout(t);
  }, [form, showForm, dispatch]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPreview(null);
    setShowForm(true);
  };

  const openEdit = (rule) => {
    setEditingId(rule.id);
    setForm({
      name: rule.name,
      description: rule.description || "",
      applies_to: rule.applies_to,
      category: rule.category || "",
      new_within_days: rule.new_within_days ?? 30,
      discount_type: rule.discount_type,
      discount_value: rule.discount_value,
      min_price: rule.min_price ?? "",
      max_price: rule.max_price ?? "",
      max_discount: rule.max_discount ?? "",
      priority: rule.priority,
      status: rule.status,
      start_at: toLocalInput(rule.start_at),
      end_at: toLocalInput(rule.end_at),
    });
    setPreview(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = buildPayload(form);
    const action = editingId
      ? await dispatch(updateDiscount({ id: editingId, data: payload }))
      : await dispatch(createDiscount(payload));
    if (action.meta.requestStatus === "fulfilled") setShowForm(false);
  };

  return (
    <main className="min-h-screen bg-[#F5F1E8] pl-[10px] md:pl-72 w-full">
      <Header />

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h1
              className="text-2xl text-[#2A2420] flex items-center gap-2"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              <Tag size={22} className="text-[#8B1E3F]" /> Sale &amp; Discount Management
            </h1>
            <p className="text-sm text-[#8C8577] mt-1">
              Create, schedule and pause sales. Prices update on the website automatically.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 rounded-lg bg-[#8B1E3F] hover:bg-[#6E1731]
              text-white text-sm font-medium px-4 py-2.5 transition shrink-0"
          >
            <Plus size={16} /> New Sale
          </button>
        </div>

        {/* List */}
        {loading ? (
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-16 text-center text-sm text-[#8C8577]">
            Loading sales…
          </div>
        ) : rules.length === 0 ? (
          <div className="bg-white border border-[#EFE8DA] rounded-2xl p-16 flex flex-col items-center text-center">
            <Tag size={32} className="text-[#D4AF37] mb-3" />
            <p className="text-sm font-medium text-[#2A2420]">No sales yet</p>
            <p className="text-xs text-[#8C8577] mt-1">Click “New Sale” to create your first offer.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white border border-[#EFE8DA] rounded-2xl shadow-sm px-5 py-5 sm:px-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="text-sm leading-relaxed">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-[#2A2420]">{rule.name}</h3>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${
                          STATUS_STYLES[rule.effective_status]
                        }`}
                      >
                        {rule.effective_status}
                      </span>
                      <span className="text-xs text-[#8C8577]">Priority {rule.priority}</span>
                    </div>
                    {rule.description && <p className="text-[#8C8577] mt-0.5">{rule.description}</p>}
                    <p className="text-[#2A2420] mt-2">
                      <span className="font-semibold">Offer:</span>{" "}
                      <span className="text-[#5B564E]">{describeDiscount(rule)}</span>
                    </p>
                    <p className="text-[#2A2420]">
                      <span className="font-semibold">Applies to:</span>{" "}
                      <span className="text-[#5B564E]">{describeScope(rule)}</span>
                    </p>
                    <p className="text-[#2A2420]">
                      <span className="font-semibold">Runs:</span>{" "}
                      <span className="text-[#5B564E]">
                        {rule.start_at || rule.end_at
                          ? `${formatDateTime(rule.start_at)} → ${formatDateTime(rule.end_at)}`
                          : "Until you pause it"}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {rule.status === "active" ? (
                      <button
                        onClick={() => dispatch(changeDiscountStatus({ id: rule.id, status: "paused" }))}
                        className="flex items-center gap-1 text-xs font-medium text-[#8A6D1F] bg-[#D4AF37]/15
                          hover:bg-[#D4AF37]/25 rounded-md px-3 py-2 transition"
                      >
                        <Pause size={12} /> Pause
                      </button>
                    ) : (
                      <button
                        onClick={() => dispatch(changeDiscountStatus({ id: rule.id, status: "active" }))}
                        className="flex items-center gap-1 text-xs font-medium text-[#3E7A4E] bg-[#3E7A4E]/10
                          hover:bg-[#3E7A4E]/20 rounded-md px-3 py-2 transition"
                      >
                        <Play size={12} /> Activate
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(rule)}
                      className="flex items-center gap-1 text-xs font-medium text-white bg-[#8B1E3F]
                        hover:bg-[#6E1731] rounded-md px-3 py-2 transition"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteConfirm({ open: true, id: rule.id, name: rule.name })}
                      className="flex items-center gap-1 text-xs font-medium text-[#8B1E3F] bg-[#8B1E3F]/10
                        hover:bg-[#8B1E3F]/15 rounded-md px-3 py-2 transition"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / edit form */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-center items-center p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-[#FBF8F3] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-7 relative shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-5 right-5 text-[#5B564E] hover:text-[#8B1E3F] transition"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <h2
              className="text-2xl text-[#2A2420] mb-6"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {editingId ? "Edit Sale" : "New Sale"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={labelClasses}>Sale / campaign name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="e.g. Diwali Grand Sale 2026"
                  className={inputClasses}
                />
              </div>

              <div>
                <label className={labelClasses}>Description (optional)</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  className={`${inputClasses} resize-none`}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Offer applies to</label>
                  <select
                    value={form.applies_to}
                    onChange={(e) => setField("applies_to", e.target.value)}
                    className={inputClasses}
                  >
                    <option value="all">All products</option>
                    <option value="category">A specific category</option>
                    <option value="new_arrivals">New arrivals</option>
                    <option value="older_products">Older products (not new)</option>
                  </select>
                </div>

                {form.applies_to === "category" && (
                  <div>
                    <label className={labelClasses}>Category</label>
                    <input
                      required
                      value={form.category}
                      onChange={(e) => setField("category", e.target.value)}
                      placeholder="e.g. Silk Sarees"
                      className={inputClasses}
                    />
                  </div>
                )}

                {(form.applies_to === "new_arrivals" || form.applies_to === "older_products") && (
                  <div>
                    <label className={labelClasses}>“New” means added in the last (days)</label>
                    <input
                      type="number"
                      min="1"
                      value={form.new_within_days}
                      onChange={(e) => setField("new_within_days", e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Minimum price (₹, optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.min_price}
                    onChange={(e) => setField("min_price", e.target.value)}
                    placeholder="e.g. 2500"
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className={labelClasses}>Maximum price (₹, optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.max_price}
                    onChange={(e) => setField("max_price", e.target.value)}
                    className={inputClasses}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Discount type</label>
                  <select
                    value={form.discount_type}
                    onChange={(e) => setField("discount_type", e.target.value)}
                    className={inputClasses}
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Fixed amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClasses}>
                    Discount value {form.discount_type === "percent" ? "(%)" : "(₹)"}
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.discount_value}
                    onChange={(e) => setField("discount_value", e.target.value)}
                    placeholder={form.discount_type === "percent" ? "e.g. 20" : "e.g. 300"}
                    className={inputClasses}
                  />
                </div>
              </div>

              {form.discount_type === "percent" && (
                <div>
                  <label className={labelClasses}>Maximum discount per product (₹, optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.max_discount}
                    onChange={(e) => setField("max_discount", e.target.value)}
                    placeholder="e.g. 800 — caps the percentage discount"
                    className={inputClasses}
                  />
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Start date &amp; time (optional)</label>
                  <input
                    type="datetime-local"
                    value={form.start_at}
                    onChange={(e) => setField("start_at", e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className={labelClasses}>End date &amp; time (optional)</label>
                  <input
                    type="datetime-local"
                    value={form.end_at}
                    onChange={(e) => setField("end_at", e.target.value)}
                    className={inputClasses}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setField("status", e.target.value)}
                    className={inputClasses}
                  >
                    <option value="draft">Draft (not live)</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                  <p className="text-[11px] text-[#8C8577] mt-1">
                    “Scheduled” and “Ended” are set automatically from the dates.
                  </p>
                </div>
                <div>
                  <label className={labelClasses}>Priority</label>
                  <input
                    type="number"
                    value={form.priority}
                    onChange={(e) => setField("priority", e.target.value)}
                    className={inputClasses}
                  />
                  <p className="text-[11px] text-[#8C8577] mt-1">
                    If two sales match a product, the higher number wins. Sales never stack.
                  </p>
                </div>
              </div>

              {/* Live preview */}
              {preview && (
                <div
                  className={`rounded-lg px-4 py-3 text-sm ${
                    preview.valid
                      ? "bg-[#3E7A4E]/10 text-[#2F5F3C]"
                      : "bg-[#D4AF37]/15 text-[#8A6D1F]"
                  }`}
                >
                  {preview.valid ? (
                    <>
                      <p className="font-medium">
                        This sale applies to {preview.matched} of {preview.total} products.
                      </p>
                      {preview.samples.map((s, i) => (
                        <p key={i} className="text-xs mt-1">
                          {s.name}: {money(s.original_price)} → <b>{money(s.final_price)}</b>
                        </p>
                      ))}
                    </>
                  ) : (
                    <p>{preview.message}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#8B1E3F]
                  hover:bg-[#6E1731] text-white text-sm font-medium py-3 transition
                  disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" /> Saving…
                  </>
                ) : editingId ? (
                  "Save Changes"
                ) : (
                  "Create Sale"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteConfirm.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-lg">
            <h3 className="text-base font-semibold text-[#2A2420]">Delete sale?</h3>
            <p className="text-sm text-[#8C8577] mt-2">
              <span className="font-medium text-[#2A2420]">{deleteConfirm.name}</span> will be removed and
              prices return to normal. To stop it temporarily, use Pause instead.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeleteConfirm({ open: false, id: null, name: "" })}
                className="flex-1 rounded-lg border border-[#E7DFD1] py-2.5 text-sm font-medium text-[#5B564E] hover:bg-[#F5F1E8] transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  dispatch(deleteDiscount(deleteConfirm.id));
                  setDeleteConfirm({ open: false, id: null, name: "" });
                }}
                className="flex-1 rounded-lg bg-[#8B1E3F] py-2.5 text-sm font-medium text-white hover:bg-[#6E1731] transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Discounts;