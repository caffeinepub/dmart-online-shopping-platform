import { Badge } from '@/components/ui/badge';
import type { Category } from '../backend';

interface CategoryChipsProps {
  categories: Category[];
  selectedCategoryId?: bigint | null;
  onSelectCategory: (categoryId: bigint | null) => void;
}

export default function CategoryChips({ categories, selectedCategoryId, onSelectCategory }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge
        variant={selectedCategoryId === null ? 'default' : 'outline'}
        className="cursor-pointer hover:bg-primary/90 transition-colors"
        onClick={() => onSelectCategory(null)}
      >
        All Products
      </Badge>
      {categories.map((category) => (
        <Badge
          key={category.id.toString()}
          variant={selectedCategoryId?.toString() === category.id.toString() ? 'default' : 'outline'}
          className="cursor-pointer hover:bg-primary/90 transition-colors"
          onClick={() => onSelectCategory(category.id)}
        >
          {category.name}
        </Badge>
      ))}
    </div>
  );
}
