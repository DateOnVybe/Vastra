import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { X, Star, PackageCheck, PackageX } from "lucide-react";
import { toggleViewProductModal } from "../store/slices/extraSlice";

export const ViewProductModal = ({ selectedProduct }) => {
  const dispatch = useDispatch();
  const [activeImage, setActiveImage] = useState(0);

  if (!selectedProduct) return null;

  const images = selectedProduct.images || [];
  const inStock = selectedProduct.stock > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-center items-center p-4"
      onClick={() => dispatch(toggleViewProductModal())}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => dispatch(toggleViewProductModal())}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full
            bg-white/90 text-[#5B564E] hover:text-[#8B1E3F] hover:bg-white shadow-sm transition"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Images */}
          <div className="p-5 md:p-6 bg-[#F9F6EF]">
            <div className="w-full aspect-square rounded-xl overflow-hidden border border-[#EFE8DA] bg-white">
              {images[activeImage]?.url ? (
                <img
                  src={images[activeImage].url}
                  alt={selectedProduct.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#A79E8E]">
                  <PackageX size={32} />
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 mt-3 flex-wrap">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition shrink-0
                      ${activeImage === idx ? "border-[#8B1E3F]" : "border-[#EFE8DA] hover:border-[#D4AF37]"}`}
                  >
                    <img
                      src={img?.url}
                      alt={`${selectedProduct.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-6 md:p-7 space-y-4">
            <div>
              <h2
                className="text-2xl text-[#2A2420]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                {selectedProduct.name}
              </h2>
              <p className="text-xs text-[#A79E8E] mt-1 break-all">{selectedProduct.id}</p>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-xl font-semibold text-[#8B1E3F]">
                Rs {Number(selectedProduct.price || 0).toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-sm text-[#2A2420]">
                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                {Number(selectedProduct.ratings || 0).toFixed(1)}
              </span>
              <span
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full
                  ${inStock ? "bg-[#3E7A4E]/10 text-[#3E7A4E]" : "bg-[#8B1E3F]/10 text-[#8B1E3F]"}`}
              >
                {inStock ? <PackageCheck size={12} /> : <PackageX size={12} />}
                {inStock ? `In Stock (${selectedProduct.stock})` : "Out of Stock"}
              </span>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#8C8577] font-medium mb-1">
                Category
              </p>
              <p className="text-sm text-[#2A2420]">
                {selectedProduct.category || "Uncategorized"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#8C8577] font-medium mb-1">
                Description
              </p>
              <p className="text-sm text-[#5B564E] leading-relaxed whitespace-pre-line">
                {selectedProduct.description}
              </p>
            </div>

            {selectedProduct.specifications?.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wide text-[#8C8577] font-medium mb-1.5">
                  Specifications
                </p>
                <ul className="space-y-1">
                  {selectedProduct.specifications.map((spec, idx) => (
                    <li key={idx} className="text-sm text-[#5B564E] flex gap-1.5">
                      <span className="font-medium text-[#2A2420]">{spec.label}:</span>
                      <span>{spec.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedProduct.care?.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wide text-[#8C8577] font-medium mb-1.5">
                  Care Instructions
                </p>
                <ul className="list-disc list-inside space-y-1">
                  {selectedProduct.care.map((c, idx) => (
                    <li key={idx} className="text-sm text-[#5B564E]">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedProduct.created_at && (
              <div>
                <p className="text-xs uppercase tracking-wide text-[#8C8577] font-medium mb-1">
                  Added on
                </p>
                <p className="text-sm text-[#5B564E]">
                  {new Date(selectedProduct.created_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};s