/** The places of the app that show the recently viewed products. */
export type RecentlyViewedProductsArea = 'cart' | 'favorites' | 'search' | 'product';

export interface RecentlyViewedProductsState {
  /** The ids of the base products, last viewed first. */
  productIds: string[];
}
