import { useRef } from 'react';
import { Alert } from 'react-native';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useCameraStore } from '@/presentation/store/useCameraStore';
import { getProductsById } from '@/core/products/actions/get-product-by-id.action';
import { updateCreateProduct } from '@/core/products/actions/create-update-product.action';
import { Product } from '@/core/products/interfaces/product.interface';

export const useProduct = (productId: string) => {
  const { clearImages } = useCameraStore();

  const queryClient = useQueryClient();
  const productIdRef = useRef(productId);

  const productQuery = useQuery({
    queryKey: ['products', productId],
    queryFn: () => getProductsById(productId),
    staleTime: 1000 * 60 * 60, //1 hour
  });

  //mutation
  const productMutation = useMutation({
    mutationFn: async (data: Product) =>
      updateCreateProduct({
        ...data,
        id: productIdRef.current,
      }),

    onSuccess(data: Product) {
      productIdRef.current = data.id;

      clearImages();

      queryClient.invalidateQueries({
        queryKey: ['products', 'infinite'],
      });
      queryClient.invalidateQueries({
        queryKey: ['products', data.id],
      });

      Alert.alert('Producto guardado', `${data.title} se guardo correctamente`);
    },
  });

  //mantener el id del producto en ccaso de ser uno nuevo

  return {
    productQuery,
    productMutation,
  };
};
