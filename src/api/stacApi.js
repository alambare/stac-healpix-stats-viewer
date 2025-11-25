import config from '../../config.json';
import { formatDateStart, formatDateEnd, formatTemporalInterval, boundsToBbox } from '../utils/formatUtils';

/**
 * Fetch available collections from STAC API
 */
export const fetchCollections = async () => {
  const response = await fetch(`${config.stacApi.baseUrl}/collections`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
};

/**
 * Fetch collection metadata
 */
export const fetchCollectionMetadata = async (collectionId) => {
  const response = await fetch(
    `${config.stacApi.baseUrl}/collections/${collectionId}`
  );
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
};

/**
 * Fetch aggregations for a collection
 */
export const fetchAggregations = async (collectionId) => {
  const response = await fetch(
    `${config.stacApi.baseUrl}/collections/${collectionId}/aggregations`
  );
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
};


/**
 * Build basic datetime interval string for STAC API
 */
const buildDatetimeInterval = (temporalFilter) => {
  if (!temporalFilter.start && !temporalFilter.end) return null;
  const start = formatDateStart(temporalFilter.start) || '..';
  const end = formatDateEnd(temporalFilter.end) || '..';
  return `${start}/${end}`;
};

/**
 * Fetch aggregation data with spatial and temporal filters
 */
export const fetchAggregationData = async ({
  collection,
  aggregationName,
  bounds,
  temporalFilter
}) => {
  const bbox = bounds ? boundsToBbox(bounds) : null;
  const requestBody = {
    collections: [collection],
    aggregations: [aggregationName]
  };
  // Use s_intersects spatial filter if bbox is present
  const spatialFilter = bbox ? buildSpatialFilter(bbox) : null;
  if (spatialFilter) requestBody.filter = spatialFilter;
  // Use basic datetime property for temporal filter
  const datetime = buildDatetimeInterval(temporalFilter);
  if (datetime && datetime !== '../..') requestBody.datetime = datetime;
  const response = await fetch(
    `${config.stacApi.baseUrl}/aggregate`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    }
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return await response.json();
};

/**
 * Build CQL2 spatial filter (reusable for both aggregate and search)
 */
const buildSpatialFilter = (bbox) => {
  if (!bbox) return null;
  
  const lonSpan = bbox[2] - bbox[0];
  
  // Only add spatial filter if not global view
  if (lonSpan <= 180 && bbox[0] <= bbox[2]) {
    return {
      op: "s_intersects",
      args: [
        { property: "geometry" },
        {
          type: "Polygon",
          coordinates: [[
            [bbox[0], bbox[1]],
            [bbox[2], bbox[1]],
            [bbox[2], bbox[3]],
            [bbox[0], bbox[3]],
            [bbox[0], bbox[1]]
          ]]
        }
      ]
    };
  }
  
  return null;
};

/**
 * Combine CQL2 filters with AND operator
 */
const combineFilters = (filters) => {
  const validFilters = filters.filter(f => f !== null);
  
  if (validFilters.length === 0) return null;
  if (validFilters.length === 1) return validFilters[0];
  
  return {
    op: "and",
    args: validFilters
  };
};

/**
 * Search for STAC items with spatial and temporal filters
 */
export const searchItems = async ({
  collection,
  bounds,
  temporalFilter,
  limit = config.search.itemLimit
}) => {
  const bbox = boundsToBbox(bounds, config.performance.viewportBufferPercent);
  const requestBody = {
    collections: [collection],
    limit: limit
  };
  // Use s_intersects spatial filter if bbox is present
  const spatialFilter = bbox ? buildSpatialFilter(bbox) : null;
  if (spatialFilter) requestBody.filter = spatialFilter;
  // Use basic datetime property for temporal filter
  const datetime = buildDatetimeInterval(temporalFilter);
  if (datetime && datetime !== '../..') requestBody.datetime = datetime;
  const response = await fetch(
    `${config.stacApi.baseUrl}/search`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    }
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return await response.json();
};
