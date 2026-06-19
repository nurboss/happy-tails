import { ProductsManager } from "@/components/admin/products-manager";

export default function AdminProductsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Products</h1>
      <p className="mt-1 text-muted-foreground">
        Add, edit, or remove store products shown in the shop.
      </p>
      <div className="mt-6">
        <ProductsManager />
      </div>
    </div>
  );
}
