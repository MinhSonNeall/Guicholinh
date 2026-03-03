import React from 'react';
import type { Category } from '../../types';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import './CategoryCard.css';

interface CategoryCardProps {
    category: Category;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
    // Dynamically get icon component
    const IconComponent = category.icon
        ? (Icons as any)[category.icon] || Icons.Package
        : Icons.Package;

    return (
        <Link to={`/danh-muc/${category.id}`} className="category-card">
            <div className="category-card__icon">
                <IconComponent size={32} />
            </div>
            <h3 className="category-card__name">{category.name}</h3>
            <p className="category-card__description">{category.description}</p>
        </Link>
    );
};

export default CategoryCard;
