import { useEffect, useState } from "react";
import { useProducts } from "../context/ProductsContext";
import {
  getProducts,
  addProduct as saveProduct,
  updateProduct as saveChanges,
  deleteProduct as removeProduct,
} from "../data/productService";

// Gives the Inventory pages one place to read and change products.
//
// Nana's ProductsContext only holds the list and starts empty, and it does not
// save anything. So this hook:
//   1. loads Alfred's saved products into the context once,
//   2. saves every add, edit and delete through Alfred's service (localStorage),
//   3. then updates the context so every screen shows the change at once.
//
// `loading` is true until step 1 has run, so the page can show "Loading
// products" instead of flashing "No products found".
//
// If Nana later loads the products inside ProductsProvider herself, step 1
// does nothing (the list is no longer empty) and everything else still works.
export default function useInventory() {
  const { products, dispatch } = useProducts();
  const [loaded, setLoaded] = useState(products.length > 0);

  useEffect(() => {
    if (products.length === 0) {
      dispatch({ type: "SET_PRODUCTS", payload: getProducts() });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoaded(true);
  }, [products.length, dispatch]);

  // data: { name, category, price, quantity, threshold }
  function addProduct(data) {
    const product = saveProduct(data);
    dispatch({ type: "ADD_PRODUCT", payload: product });
    return product;
  }

  function updateProduct(id, changes) {
    const product = saveChanges(id, changes);
    if (product) dispatch({ type: "UPDATE_PRODUCT", payload: product });
    return product;
  }

  function deleteProduct(id) {
    if (removeProduct(id)) {
      dispatch({ type: "DELETE_PRODUCT", payload: id });
    }
  }

  return { products, loading: !loaded, addProduct, updateProduct, deleteProduct };
}