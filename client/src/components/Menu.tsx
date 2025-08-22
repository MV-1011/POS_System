import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { MenuItem } from '../types';
import { menuApi } from '../api/posApi';
import { formatCurrency } from '../config/currency';

const MenuContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
`;

const CategoryTabs = styled.div`
  display: flex;
  background: white;
  border-bottom: 1px solid #dee2e6;
  overflow-x: auto;
`;

const CategoryTab = styled.button<{ active: boolean }>`
  padding: 12px 24px;
  border: none;
  background: ${props => props.active ? '#007bff' : 'transparent'};
  color: ${props => props.active ? 'white' : '#495057'};
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  border-bottom: 2px solid ${props => props.active ? '#007bff' : 'transparent'};
  
  &:hover {
    background: ${props => props.active ? '#0056b3' : '#e9ecef'};
  }
`;

const SearchBox = styled.input`
  width: 100%;
  padding: 12px;
  border: none;
  border-bottom: 1px solid #dee2e6;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-bottom-color: #007bff;
  }
`;

const MenuGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  padding: 16px;
  overflow-y: auto;
  flex: 1;
`;

const MenuItemCard = styled.div<{ available: boolean; backgroundImage?: string }>`
  background: ${props => props.backgroundImage 
    ? `linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.6) 100%), url(${props.backgroundImage})`
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  };
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  cursor: ${props => props.available ? 'pointer' : 'not-allowed'};
  opacity: ${props => props.available ? 1 : 0.6};
  transition: all 0.3s ease;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  
  &:hover {
    ${props => props.available && `
      transform: translateY(-4px) scale(1.02);
      box-shadow: 0 8px 20px rgba(0,0,0,0.25);
    `}
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: ${props => !props.backgroundImage 
      ? 'transparent' 
      : 'linear-gradient(135deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.5) 100%)'
    };
    z-index: 1;
  }
  
  > * {
    position: relative;
    z-index: 2;
  }
`;

const ItemName = styled.h3`
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 700;
  color: white;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.7);
`;

const ItemDescription = styled.p`
  margin: 0 0 12px 0;
  font-size: 13px;
  color: rgba(255,255,255,0.9);
  line-height: 1.4;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.7);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ItemPrice = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #ffd700;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
  background: rgba(0,0,0,0.3);
  padding: 4px 12px;
  border-radius: 20px;
  display: inline-block;
`;

const ItemTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
`;

const Tag = styled.span`
  background: rgba(255,255,255,0.2);
  color: white;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255,255,255,0.3);
`;

const SpicyIndicator = styled.div<{ level: number }>`
  color: #ff6b6b;
  font-size: 14px;
  margin-top: 4px;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.7);
`;

const ItemContent = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const ItemHeader = styled.div`
  flex: 1;
`;

const ItemFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 12px;
  gap: 8px;
`;

interface MenuProps {
  onItemSelect: (item: MenuItem) => void;
}

const Menu: React.FC<MenuProps> = ({ onItemSelect }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMenuData();
  }, []);

  const loadMenuData = async () => {
    try {
      setLoading(true);
      const [itemsResponse, categoriesResponse] = await Promise.all([
        menuApi.getMenuItems({ isAvailable: true }),
        menuApi.getCategories()
      ]);

      setMenuItems(itemsResponse.items || []);
      setCategories(['all', ...(categoriesResponse.categories || [])]);
    } catch (error) {
      console.error('Error loading menu data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.description?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getSpicyIndicator = (level: number) => {
    if (level === 0) return null;
    return '🌶️'.repeat(Math.min(level, 5));
  };

  if (loading) {
    return (
      <MenuContainer>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          Loading menu...
        </div>
      </MenuContainer>
    );
  }

  return (
    <MenuContainer>
      <SearchBox
        type="text"
        placeholder="Search menu items..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      
      <CategoryTabs>
        {categories.map(category => (
          <CategoryTab
            key={category}
            active={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
          >
            {category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' ')}
          </CategoryTab>
        ))}
      </CategoryTabs>

      <MenuGrid>
        {filteredItems.map(item => (
          <MenuItemCard
            key={item._id}
            available={item.isAvailable}
            backgroundImage={item.image}
            onClick={() => item.isAvailable && onItemSelect(item)}
          >
            <ItemContent>
              <ItemHeader>
                <ItemName>{item.name}</ItemName>
                {item.description && (
                  <ItemDescription>{item.description}</ItemDescription>
                )}
                
                {item.spicyLevel && item.spicyLevel > 0 && (
                  <SpicyIndicator level={item.spicyLevel}>
                    {getSpicyIndicator(item.spicyLevel)}
                  </SpicyIndicator>
                )}
              </ItemHeader>
              
              <ItemFooter>
                <ItemPrice>{formatCurrency(item.price)}</ItemPrice>
                
                {item.tags && item.tags.length > 0 && (
                  <ItemTags>
                    {item.tags.slice(0, 2).map((tag, index) => (
                      <Tag key={index}>{tag}</Tag>
                    ))}
                  </ItemTags>
                )}
              </ItemFooter>
            </ItemContent>
          </MenuItemCard>
        ))}
      </MenuGrid>

      {filteredItems.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          No menu items found
        </div>
      )}
    </MenuContainer>
  );
};

export default Menu;