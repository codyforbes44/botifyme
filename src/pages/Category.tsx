import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import CategoryHeader from "../components/category/CategoryHeader";
import FilterSortBar from "../components/category/FilterSortBar";
import ProductGrid from "../components/category/ProductGrid";
import { fetchProducts, type SortOption } from "@/lib/products";

const Category = () => {
  const { category } = useParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const categorySlug = category?.toLowerCase();

  const { data: products = [] } = useQuery({
    queryKey: ["products", categorySlug ?? "all", sortBy],
    queryFn: () => fetchProducts({ categorySlug, sort: sortBy }),
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-6">
        <CategoryHeader
          category={
            category
              ? category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
              : "All Products"
          }
        />

        <FilterSortBar
          filtersOpen={filtersOpen}
          setFiltersOpen={setFiltersOpen}
          itemCount={products.length}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        <ProductGrid categorySlug={categorySlug} sortBy={sortBy} />
      </main>

      <Footer />
    </div>
  );
};

export default Category;
