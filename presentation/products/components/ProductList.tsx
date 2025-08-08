import { useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';

import { Product } from '@/core/products/interfaces/product.interface';
import { ProductCard } from './ProductCard';
import { useQueryClient } from '@tanstack/react-query';

interface Props {
  products: Product[];
  loadNextPage: () => void;
}

const ProductList = ({ products, loadNextPage }: Props) => {
  const [isrefreshing, setIsrefreshing] = useState(false);
  const queryClient = useQueryClient();

  const onPullToRefresh = async () => {
    setIsrefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 200));

    queryClient.invalidateQueries({
      queryKey: ['products', 'infinite'],
    });

    setIsrefreshing(false);
  };

  return (
    <FlatList
      data={products}
      numColumns={2}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ProductCard product={item} />}
      onEndReached={loadNextPage}
      onEndReachedThreshold={0.8}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isrefreshing} onRefresh={onPullToRefresh} />
      }
    />
  );
};

export default ProductList;
