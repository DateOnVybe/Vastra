import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  LoaderCircle,
  Trash2,
  Plus,
} from "lucide-react";

import { toggleUpdateProductModal } from "../store/slices/extraSlice";
import { updateProduct } from "../store/slices/productsSlice";

import SpecificationsEditor from "./SpecificationsEditor";
import CareEditor from "./CareEditor";

const inputClasses =
  "w-full rounded-lg border border-[#E7DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2A2420] " +
  "placeholder:text-[#A79E8E] outline-none transition " +
  "focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15";

const labelClasses =
  "block text-xs font-medium text-[#5B564E] mb-1.5";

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

const UpdateProductModal = ({ selectedProduct }) => {
  const { loading } = useSelector((state) => state.product);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    images: [],
    specifications: [],
    care: [],
  });

  // Load selected product into form
  useEffect(() => {
    if (selectedProduct) {
      setFormData({
        name: selectedProduct.name || "",
        description: selectedProduct.description || "",
        price: selectedProduct.price || "",
        category: selectedProduct.category || "",
        stock: selectedProduct.stock || "",
        images: selectedProduct.images || [],
        specifications: selectedProduct.specifications || [],
        care: selectedProduct.care || [],
      });
    }
  }, [selectedProduct]);

  // --------------------------------------------------
  // IMAGE HANDLERS
  // --------------------------------------------------

  // Add new images
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...files],
    }));

    // Allows selecting the same file again later
    e.target.value = "";
  };

  // Remove image from current list
  const removeImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // Move selected image to first position
  // First image = main image
  const setMainImage = (index) => {
    if (index === 0) return;

    setFormData((prev) => {
      const images = [...prev.images];

      const [mainImage] = images.splice(index, 1);

      return {
        ...prev,
        images: [mainImage, ...images],
      };
    });
  };

  // Get preview URL for both:
  // 1. Existing Cloudinary image object
  // 2. Newly selected File
  const getImagePreview = (image) => {
    if (image instanceof File) {
      return URL.createObjectURL(image);
    }

    return image?.url || "";
  };

  const close = () => {
    dispatch(toggleUpdateProductModal());
  };

  // --------------------------------------------------
  // SUBMIT
  // --------------------------------------------------

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      name: formData.name,
      description: formData.description,
      price: formData.price,
      category: formData.category,
      stock: formData.stock,
      specifications: formData.specifications,
      care: formData.care,
      images: formData.images,
    };

    console.log("Selected Product:", selectedProduct);
    console.log("Product ID:", selectedProduct?.id);
    console.log("DATA SENT:", data);
    console.log("IMAGES:", data.images);
    console.log("SPECIFICATIONS:", data.specifications);
    console.log("CARE:", data.care);

    dispatch(updateProduct(data, selectedProduct.id));
  };

  if (!selectedProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]
        flex justify-center items-center p-4"
      onClick={close}
    >
      <div
        className="bg-[#FBF8F3] rounded-2xl w-full max-w-2xl
          max-h-[90vh] overflow-y-auto p-6 md:p-7 relative shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={close}
          className="absolute top-5 right-5 text-[#5B564E]
            hover:text-[#8B1E3F] transition"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <h2
          className="text-2xl text-[#2A2420] mb-1"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
          }}
        >
          Update Product
        </h2>

        <p className="text-xs text-[#8C8577] mb-6">
          {selectedProduct.name}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ==================================================
              PRODUCT IMAGES
          ================================================== */}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className={labelClasses}>
                Product images
              </label>

              <span className="text-xs text-[#8C8577]">
                First image = main image
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">

              {/* Existing + new images */}
              {formData.images.map((img, index) => {
                const imageUrl = getImagePreview(img);

                return (
                  <div
                    key={index}
                    className={`relative group rounded-xl overflow-hidden
                      border-2 ${
                        index === 0
                          ? "border-[#8B1E3F]"
                          : "border-[#E7DFD1]"
                      }`}
                  >
                    {/* Image */}
                    <img
                      src={imageUrl}
                      alt={`Product ${index + 1}`}
                      className="w-full h-32 object-cover"
                    />

                    {/* Main Image Badge */}
                    {index === 0 && (
                      <div
                        className="absolute top-2 left-2
                          bg-[#8B1E3F] text-white
                          text-[10px] font-semibold
                          px-2 py-1 rounded-full"
                      >
                        Main Image
                      </div>
                    )}

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2
                        bg-white/90 text-red-600
                        p-1.5 rounded-full shadow
                        hover:bg-white transition"
                      title="Delete image"
                    >
                      <Trash2 size={14} />
                    </button>

                    {/* Set as Main */}
                    {index !== 0 && (
                      <button
                        type="button"
                        onClick={() => setMainImage(index)}
                        className="absolute bottom-2 left-1/2
                          -translate-x-1/2
                          bg-white/95 text-[#8B1E3F]
                          text-[11px] font-medium
                          px-2.5 py-1.5 rounded-full shadow
                          hover:bg-white transition
                          whitespace-nowrap"
                      >
                        Set as Main
                      </button>
                    )}

                    {/* Image number */}
                    <div
                      className="absolute bottom-2 right-2
                        bg-black/60 text-white
                        text-[10px] px-1.5 py-0.5 rounded"
                    >
                      {index + 1}
                    </div>

                    {/* New image indicator */}
                    {img instanceof File && (
                      <div
                        className="absolute top-2 left-1/2
                          -translate-x-1/2
                          bg-white/90 text-[#5B564E]
                          text-[9px] font-medium
                          px-2 py-1 rounded-full"
                      >
                        New
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Add Images */}
              <label
                className="h-32 border-2 border-dashed
                  border-[#D8CFBF] rounded-xl
                  flex flex-col items-center justify-center
                  cursor-pointer hover:border-[#8B1E3F]
                  transition"
              >
                <Plus
                  size={22}
                  className="text-[#8B1E3F] mb-1"
                />

                <span className="text-xs text-[#5B564E]">
                  Add images
                </span>

                <span className="text-[10px] text-[#8C8577] mt-1">
                  Multiple allowed
                </span>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            </div>

            <p className="text-[11px] text-[#8C8577] mt-2">
              You can add, delete, or change the main image.
              The first image will be used as the main product image.
            </p>
          </div>

          {/* ==================================================
              BASIC PRODUCT INFORMATION
          ================================================== */}

          <div className="grid sm:grid-cols-2 gap-4">

            {/* Product name */}
            <div>
              <label className={labelClasses}>
                Product name
              </label>

              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                className={inputClasses}
              />
            </div>

            {/* Category */}
            <div>
              <label className={labelClasses}>
                Category
              </label>

              <input
                type="text"
                required
                list="category-options-edit"
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                  })
                }
                placeholder="e.g. Silk Sarees"
                className={inputClasses}
              />

              <datalist id="category-options-edit">
                {CATEGORY_OPTIONS.map((cat) => (
                  <option
                    key={cat}
                    value={cat}
                  />
                ))}
              </datalist>
            </div>

            {/* Price */}
            <div>
              <label className={labelClasses}>
                Price (₹)
              </label>

              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: e.target.value,
                  })
                }
                className={inputClasses}
              />
            </div>

            {/* Stock */}
            <div>
              <label className={labelClasses}>
                Stock quantity
              </label>

              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    stock: e.target.value,
                  })
                }
                className={inputClasses}
              />
            </div>
          </div>

          {/* ==================================================
              DESCRIPTION
          ================================================== */}

          <div>
            <label className={labelClasses}>
              Description
            </label>

            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              className={`${inputClasses} resize-none`}
            />
          </div>

          {/* ==================================================
              SPECIFICATIONS
          ================================================== */}

          <SpecificationsEditor
            specifications={formData.specifications}
            onChange={(specifications) =>
              setFormData({
                ...formData,
                specifications,
              })
            }
          />

          {/* ==================================================
              CARE INSTRUCTIONS
          ================================================== */}

          <CareEditor
            care={formData.care}
            onChange={(care) =>
              setFormData({
                ...formData,
                care,
              })
            }
          />

          {/* ==================================================
              SUBMIT
          ================================================== */}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center
              gap-2 rounded-lg bg-[#8B1E3F]
              hover:bg-[#6E1731] text-white text-sm
              font-medium py-3 transition
              disabled:opacity-60
              disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
                Updating…
              </>
            ) : (
              "Update Product"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateProductModal;