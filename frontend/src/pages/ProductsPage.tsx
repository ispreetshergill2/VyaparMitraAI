import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useLanguage } from "../context/LanguageContext";
import { AnimatePresence, motion } from "framer-motion";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  ShoppingBag,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  addBusinessProduct,
  deleteBusinessProduct,
  getBusinessProducts,
  updateBusinessProduct,
  type BusinessProduct,
} from "../services/businessService";

type ProductForm = Omit<BusinessProduct, "id">;

const emptyForm: ProductForm = {
  name: "",
  description: "",
  category: "",
  type: "Product",
  price: 0,
};

export default function ProductsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [products, setProducts] = useState<BusinessProduct[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProducts = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError("");

    try {
      const data = await getBusinessProducts(user.uid);
      setProducts(data);
    } catch {
      setError(t("productsLoadError"));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(true);
    setError("");
    setMessage("");
  }

  function openEditForm(product: BusinessProduct) {
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      type: product.type,
      price: product.price,
    });
    setEditingId(product.id);
    setFormOpen(true);
    setError("");
    setMessage("");
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const cleanProduct = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        price: Number(form.price),
      };

      if (editingId) {
        await updateBusinessProduct(user.uid, editingId, cleanProduct);
        setMessage(t("productUpdated"));
      } else {
        await addBusinessProduct(user.uid, cleanProduct);
        setMessage(t("productAdded"));
      }

      closeForm();
      await loadProducts();
    } catch {
      setError(t("itemSaveError"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId: string) {
    if (!user) return;

    const confirmed = window.confirm(
      t("itemDeleteConfirm"),
    );

    if (!confirmed) return;

    setDeletingId(productId);
    setError("");

    try {
      await deleteBusinessProduct(user.uid, productId);
      setProducts((current) =>
        current.filter((product) => product.id !== productId),
      );
      setMessage(t("itemDeleted"));
    } catch {
      setError(t("itemDeleteError"));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <motion.section
      className="business-page products-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="products-heading-row">
        <div className="business-page-heading">
          <span className="dashboard-eyebrow">{t("offeringsEyebrow")}</span>
          <h1>{t("productsPageTitle")}</h1>
          <p>
            Everything you offer, organised in one place. MarketMate will use
            this information to create relevant campaigns and content.
          </p>
        </div>

        <button
          className="dashboard-primary-button"
          onClick={openAddForm}
          type="button"
        >
          <Plus size={18} /> Add new
        </button>
      </div>

      {message && <p className="business-success" role="status">{message}</p>}
      {error && <p className="business-error" role="alert">{error}</p>}

      <AnimatePresence>
        {formOpen && (
          <motion.div
            className="product-form-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeForm();
            }}
          >
            <motion.form
              className="product-form glass-panel"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
            >
              <div className="product-form-heading">
                <div>
                  <span className="dashboard-eyebrow">
                    {editingId ? t("updateOffering") : t("newOffering")}
                  </span>
                  <h2>{editingId ? t("editItem") : t("addProductOrService")}</h2>
                </div>
                <button
                  type="button"
                  className="dashboard-icon-button"
                  onClick={closeForm}
                  aria-label={t("closeForm")}
                >
                  <X size={20} />
                </button>
              </div>

              <label className="business-field">
                <span>{t("name")}</span>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder={t("productNamePlaceholder")}
                  required
                />
              </label>

              <div className="business-fields-grid">
                <label className="business-field">
                  <span>{t("type")}</span>
                  <select
                    value={form.type}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        type: event.target.value as ProductForm["type"],
                      })
                    }
                  >
                    <option value="Product">{t("product")}</option>
                    <option value="Service">{t("service")}</option>
                  </select>
                </label>

                <label className="business-field">
                  <span>{t("category")}</span>
                  <input
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    placeholder={t("categoryPlaceholder")}
                    required
                  />
                </label>
              </div>

              <div className="business-fields-grid">
                <label className="business-field">
                  <span>{t("price")} (₹)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        price: Number(event.target.value),
                      })
                    }
                    required
                  />
                </label>
              </div>

              <label className="business-field">
                <span>{t("description")}</span>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder={t("productDescriptionPlaceholder")}
                />
              </label>

              <div className="product-form-actions">
                <button
                  className="dashboard-secondary-button"
                  type="button"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button
                  className="dashboard-primary-button"
                  type="submit"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? t("saving") : editingId ? t("saveChanges") : t("addItem")}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="business-loading">Loading your offerings...</div>
      ) : products.length === 0 ? (
        <motion.div
          className="products-empty glass-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="products-empty-icon"><ShoppingBag size={28} /></span>
          <h2>{t("catalogueStarts")}</h2>
          <p>
            {t("catalogueDescription")}
          </p>
          <button className="dashboard-primary-button" onClick={openAddForm}>
            <Plus size={17} /> {t("addFirstItem")}
          </button>
        </motion.div>
      ) : (
        <div className="products-grid">
          {products.map((product, index) => (
            <motion.article
              className="product-card glass-panel"
              key={product.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <div className="product-card-top">
                <span className="product-card-icon"><Package size={21} /></span>
                <span className="product-type-badge">{product.type}</span>
              </div>

              <span className="product-category">{product.category}</span>
              <h3>{product.name}</h3>
              <p>{product.description || t("noDescription")}</p>

              <div className="product-card-bottom">
                <strong>
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 2,
                  }).format(product.price)}
                </strong>
                <div className="product-card-actions">
                  <button
                    type="button"
                    className="dashboard-icon-button"
                    onClick={() => openEditForm(product)}
                    aria-label={`${t("editProduct")} ${product.name}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="dashboard-icon-button product-delete-button"
                    onClick={() => void handleDelete(product.id)}
                    disabled={deletingId === product.id}
                    aria-label={`${t("deleteProduct")} ${product.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </motion.section>
  );
}
