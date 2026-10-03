import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, LoaderCircle, ImagePlus, Trash2 } from "lucide-react";
import { createNewProduct } from "../store/slices/productsSlice";
import { toggleCreateProductModal } from "../store/slices/extraSlice";
import SpecificationsEditor from "./SpecificationsEditor";
import CareEditor from "./CareEditor";

const inputClasses =
  "w-full rounded-lg border border-[#E7DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2A2420] " +
  "placeholder:text-[#A79E8E] outline-none transition " +
  "focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15";
const labelClasses = "block text-xs font-medium text-[#5B564E] mb-1.5";

const CATEGORY_OPTIONS = [
  "Silk Sarees",
  "Cotton Sarees",
  // "Banarasi Sarees",
  "Kanjivaram Sarees",
  "Gadwal Sarees",
  "Georgette Sarees",
  "Linen Sarees",
  "Organza Sarees",
  "Designer Sarees",
  "Batik Sarees",
  "Bridal Sarees",
  "Party Wear Sarees",
  "Casual Sarees",
  "Printed Sarees",
  "Handloom Sarees",
  "Jamdani Sarees",
  "Embroidered Sarees",
  "Pochampalli Sarees",
  "Ikat Sarees",
  "Bandhani Sarees",
  "Paithani Sarees",
  "Tissue Sarees",
  "Chinon Sarees",
  "Khadi Sarees",
  "Mysore Silk Sarees",
  "Patola Sarees",
];

const CreateProductModal = () => {
  const { loading } = useSelector((state) => state.product);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Silk Sarees",
    stock: "",
    images: [],
    specifications: [],
    care: [],
  });

  const close = () => dispatch(toggleCreateProductModal());

const handleImageChange = (e) => {
  const newImages = Array.from(e.target.files);

  setFormData((prev) => ({
    ...prev,
    images: [...prev.images, ...newImages],
  }));

  // Allow selecting the same file again
  e.target.value = "";
};

const removeImage = (index) => {
  setFormData((prev) => ({
    ...prev,
    images: prev.images.filter((_, i) => i !== index),
  }));
};

const setMainImage = (index) => {
  setFormData((prev) => {
    const images = [...prev.images];
    const [selectedImage] = images.splice(index, 1);

    return {
      ...prev,
      images: [selectedImage, ...images],
    };
  });
};
  const handleSubmit = (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("stock", formData.stock);
    data.append("specifications", JSON.stringify(formData.specifications));
    data.append("care", JSON.stringify(formData.care));

    formData.images.forEach((img) => data.append("images", img));

    dispatch(createNewProduct(data));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-center items-center p-4"
      onClick={close}
    >
      <div
        className="bg-[#FBF8F3] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-7 relative shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          className="absolute top-5 right-5 text-[#5B564E] hover:text-[#8B1E3F] transition"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <h2
          className="text-2xl text-[#2A2420] mb-6"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Create New Product
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Product name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Royal Maroon Banarasi"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Category</label>
              <input
                type="text"
                required
                list="category-options"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g. Silk Sarees"
                className={inputClasses}
              />
              <datalist id="category-options">
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className={labelClasses}>Price (₹)</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="18990"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Stock quantity</label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                placeholder="25"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Description</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="A masterpiece of Varanasi's ancient looms…"
              className={`${inputClasses} resize-none`}
            />
          </div>

          {/* Images */}
          <div>
            <label className={labelClasses}>Product images</label>
            <label
              htmlFor="product-images"
              className="flex items-center justify-center gap-2 border border-dashed border-[#E7DFD1]
                rounded-lg py-6 text-sm text-[#8C8577] cursor-pointer hover:border-[#8B1E3F]/40 transition"
            >
              <ImagePlus size={18} />
              Click to upload images
            </label>
            <input
              id="product-images"
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            {formData.images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-3">
                {formData.images.map((img, i) => (
                  <div key={i} className="relative">
                    <img
                      src={URL.createObjectURL(img)}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover border border-[#EFE8DA]"
                    />
                       {i === 0 && (
            <span
              className="absolute top-2 left-2 bg-[#8B1E3F] text-white
                text-[10px] font-semibold px-2 py-1 rounded-full"
            >
              Main Image
            </span>
          )}
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#8B1E3F] text-white
                        flex items-center justify-center hover:bg-[#6E1731] transition"
                      aria-label="Remove image"
                    >
                      <Trash2 size={10} />
                    </button>

                              {/* Set as main */}
          {i !== 0 && (
            <button
              type="button"
              onClick={() => setMainImage(i)}
              className="absolute bottom-2 left-2 right-2
                bg-white/90 text-[#2A2420] text-xs font-medium
                py-1.5 rounded-md opacity-0 group-hover:opacity-100
                hover:bg-white transition"
            >
              Set as Main
            </button>
          )}

          {/* Image number */}
          <span
            className="absolute bottom-2 right-2 bg-black/60 text-white
              text-[10px] px-1.5 py-0.5 rounded"
          >
            {i + 1}
          </span>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Specifications */}
          <SpecificationsEditor
            specifications={formData.specifications}
            onChange={(specifications) => setFormData({ ...formData, specifications })}
          />

          {/* Care instructions */}
          <CareEditor
            care={formData.care}
            onChange={(care) => setFormData({ ...formData, care })}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#8B1E3F]
              hover:bg-[#6E1731] text-white text-sm font-medium py-3 transition
              disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Creating…
              </>
            ) : (
              "Add New Product"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProductModal;