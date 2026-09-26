import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SortOption } from "@/lib/products";

interface FilterSortBarProps {
  itemCount: number;
  sortBy: SortOption;
  setSortBy: (value: SortOption) => void;
}

const FilterSortBar = ({
  itemCount,
  sortBy,
  setSortBy,
}: FilterSortBarProps) => {
  return (
      <section className="w-full px-4 md:px-8 border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs uppercase tracking-wider text-muted-foreground sm:inline">Sort</span>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger aria-label="Sort products" className="h-10 w-[160px] border-border bg-transparent text-xs font-semibold uppercase shadow-none rounded-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="shadow-none border-none rounded-none bg-background">
                <SelectItem value="featured" className="hover:bg-transparent hover:underline data-[state=checked]:bg-transparent data-[state=checked]:underline pl-2 [&>span:first-child]:hidden">Featured</SelectItem>
                <SelectItem value="price-low" className="hover:bg-transparent hover:underline data-[state=checked]:bg-transparent data-[state=checked]:underline pl-2 [&>span:first-child]:hidden">Price: Low to High</SelectItem>
                <SelectItem value="price-high" className="hover:bg-transparent hover:underline data-[state=checked]:bg-transparent data-[state=checked]:underline pl-2 [&>span:first-child]:hidden">Price: High to Low</SelectItem>
                <SelectItem value="newest" className="hover:bg-transparent hover:underline data-[state=checked]:bg-transparent data-[state=checked]:underline pl-2 [&>span:first-child]:hidden">Newest</SelectItem>
                <SelectItem value="name" className="hover:bg-transparent hover:underline data-[state=checked]:bg-transparent data-[state=checked]:underline pl-2 [&>span:first-child]:hidden">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>
  );
};

export default FilterSortBar;
