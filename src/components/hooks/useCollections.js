// src/components/hooks/useCollections.js
import { useEffect, useState } from 'react';
import config from '../../../config.json';
import { fetchCollections } from '../../api/stacApi';

export function useCollections() {
  const [availableCollections, setAvailableCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [collectionMetadata, setCollectionMetadata] = useState(null);

  useEffect(() => {
    const loadCollections = async () => {
      try {
        const data = await fetchCollections();
        const collections = data.collections || [];
        setAvailableCollections(collections);
        const initialCollection = collections.find(c => c.id === config.stacApi.collection) || collections[0];
        if (initialCollection) {
          setSelectedCollection(initialCollection.id);
          setCollectionMetadata(initialCollection);
        }
      } catch (err) {
        setSelectedCollection(config.stacApi.collection);
        setAvailableCollections([{ id: config.stacApi.collection, title: config.stacApi.collection }]);
      }
    };
    loadCollections();
  }, []);

  return {
    availableCollections,
    selectedCollection,
    setSelectedCollection,
    collectionMetadata,
    setCollectionMetadata
  };
}
