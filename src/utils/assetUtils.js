/**
 * Utility functions for working with STAC item assets
 */

/**
 * Check if an asset is a COG or visual image asset
 */
export const isCogAsset = (key, asset) => {
  const type = asset.type?.toLowerCase() || '';
  return (
    type.includes('image/tiff') || 
    type.includes('geotiff') ||
    type.includes('cloud-optimized') ||
    type.includes('cog') ||
    type.includes('image/') ||
    asset.roles?.includes('visual') ||
    key.toLowerCase().includes('cog') ||
    key.toLowerCase().includes('visual')
  ) && asset.href;
};

/**
 * Check if an asset has a data role
 */
export const isDataAsset = (asset) => {
  return asset.roles?.includes('data') && asset.href;
};

/**
 * Find the first COG asset in a STAC item
 */
export const findCogAsset = (item) => {
  return Object.entries(item.assets || {}).find(([key, asset]) => 
    isCogAsset(key, asset)
  );
};

/**
 * Find the first data asset in a STAC item
 */
export const findDataAsset = (item) => {
  return Object.entries(item.assets || {}).find(([key, asset]) => 
    isDataAsset(asset)
  );
};

/**
 * Filter item based on asset type selection
 */
export const shouldRenderItem = (item, selectedAsset) => {
  if (!selectedAsset || selectedAsset === 'all') {
    return true;
  }
  
  if (selectedAsset === 'cog') {
    return findCogAsset(item) !== undefined;
  }
  
  if (selectedAsset === 'data') {
    return findDataAsset(item) !== undefined;
  }
  
  return true;
};
