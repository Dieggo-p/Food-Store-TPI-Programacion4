import { api } from '@/shared/api/axiosInstance'
import type {
  FiltrosProductos,
  ProductoCreate,
  ProductoRead,
  ProductosPaginados,
  ProductoStockUpdate,
  ProductoUpdate,
} from '@/features/productos/types'

export async function listarProductos(filtros: FiltrosProductos): Promise<ProductosPaginados> {
  const { data } = await api.get<ProductosPaginados>('/productos', { params: filtros })
  return data
}

export async function obtenerProducto(id: number): Promise<ProductoRead> {
  const { data } = await api.get<ProductoRead>(`/productos/${id}`)
  return data
}

export async function crearProducto(datos: ProductoCreate): Promise<ProductoRead> {
  const { data } = await api.post<ProductoRead>('/productos', datos)
  return data
}

export async function actualizarProducto(id: number, datos: ProductoUpdate): Promise<ProductoRead> {
  const { data } = await api.put<ProductoRead>(`/productos/${id}`, datos)
  return data
}

export async function actualizarStock(id: number, datos: ProductoStockUpdate): Promise<ProductoRead> {
  const { data } = await api.patch<ProductoRead>(`/productos/${id}/stock`, datos)
  return data
}

export async function eliminarProducto(id: number): Promise<void> {
  await api.delete(`/productos/${id}`)
}
