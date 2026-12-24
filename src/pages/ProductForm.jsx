import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button, Input, Select, Card } from "../components/ui";
import useInventory from "../hooks/useInventory";
import { getProductById } from "../data/productService";
import { required, positiveNumber, wholeNumber } from "../utils/validators";
import { CATEGORIES } from "../data/categories";
import "../styles/inventory.css";

const INVENTORY_PATH = "/inventory";

const CATEGORY_OPTIONS = [{ value: "", label: "Choose a category" }, ...CATEGORIES];

const EMPTY_FORM = {
  name: "",
  category: "",
  price: "",
  quantity: "",
  threshold: "",
};

// Each field's id, so Save can move the cursor to the first one with an error.
const FIELD_IDS = {
  name: "pf-name",
  category: "pf-category",
  price: "pf-price",
  quantity: "pf-quantity",
  threshold: "pf-threshold",
};

// Turns a saved product into the text values the inputs need.
function toFormValues(product) {
  return {
    name: product.name,
    category: product.category,
    price: String(product.price),
    quantity: String(product.quantity),
    threshold: String(product.threshold),
  };
}

// One form for both Add and Edit.
//   /inventory/new          -> Add product
//   /inventory/:id/edit     -> Edit product (the id comes from the address)
export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const { addProduct, updateProduct } = useInventory();

  // In edit mode, load the saved product once to fill the fields.
  const [existing] = useState(() => (isEdit ? getProductById(Number(id)) : null));
  const [form, setForm] = useState(() => (existing ? toFormValues(existing) : EMPTY_FORM));
  // Each key holds an error message, or "" for no error.
  const [errors, setErrors] = useState({});

  // Returns an onChange handler for one field.
  // It also clears that field's error when the user starts typing again.
  const update = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  function goBack() {
    navigate(INVENTORY_PATH);
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Each validator returns an error message, or "" when the value is fine.
    const newErrors = {
      name: required(form.name, "Product name"),
      category: required(form.category, "Category"),
      price: positiveNumber(form.price),
      quantity: wholeNumber(form.quantity),
      threshold: wholeNumber(form.threshold),
    };
    setErrors(newErrors);

    // If a field has an error, stop and put the cursor in the first such field,
    // so a keyboard user does not have to tab back up to find it.
    const firstBad = Object.keys(newErrors).find((key) => newErrors[key] !== "");
    if (firstBad) {
      document.getElementById(FIELD_IDS[firstBad])?.focus();
      return;
    }

    // Everything passed. Inputs give text, so turn the numbers into numbers.
    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      quantity: Number(form.quantity),
      threshold: Number(form.threshold),
    };

    if (isEdit) {
      updateProduct(existing.id, data);
    } else {
      addProduct(data);
    }
    goBack();
  }

  // Edit address with an id that does not exist (for example a deleted product).
  if (isEdit && !existing) {
    return (
      <section className="inv-page">
        <h1 className="inv-title">Product not found</h1>
        <p>This product no longer exists. It may have been deleted.</p>
        <div className="inv-empty-actions">
          <Button variant="secondary" icon={ArrowLeft} onClick={goBack}>
            Back to Inventory
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="inv-page">
      <div className="inv-back">
        <Button variant="secondary" icon={ArrowLeft} onClick={goBack}>
          Back to Inventory
        </Button>
      </div>

      <h1 className="inv-title">{isEdit ? "Edit product" : "Add product"}</h1>

      <Card className="pf-card">
        <form onSubmit={handleSubmit} noValidate className="pf-form">
          <Input
            id={FIELD_IDS.name}
            label="Product name"
            value={form.name}
            onChange={update("name")}
            hint="Enter the name customers know it by."
            error={errors.name}
            required
          />

          <Select
            id={FIELD_IDS.category}
            label="Category"
            options={CATEGORY_OPTIONS}
            value={form.category}
            onChange={update("category")}
            hint="Pick the group this product belongs to."
            error={errors.category}
            required
          />

          <div className="pf-row">
            <Input
              id={FIELD_IDS.price}
              label="Price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={update("price")}
              hint="Price per unit. Must be above 0."
              error={errors.price}
              required
            />
            <Input
              id={FIELD_IDS.quantity}
              label="Quantity in stock"
              type="number"
              min="0"
              step="1"
              value={form.quantity}
              onChange={update("quantity")}
              hint="Whole number, 0 or more."
              error={errors.quantity}
              required
            />
          </div>

          <Input
            id={FIELD_IDS.threshold}
            label="Low-stock threshold"
            type="number"
            min="0"
            step="1"
            value={form.threshold}
            onChange={update("threshold")}
            hint="You get a low-stock alert when quantity falls below this number"
            error={errors.threshold}
            required
          />

          <div className="pf-buttons">
            <Button type="submit">Save product</Button>
            <Button variant="secondary" onClick={goBack}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}
