import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const BuilderContext = createContext();

export const BuilderProvider = ({ children }) => {
  // Map of category -> Selected Product Object
  const [selectedComponents, setSelectedComponents] = useState({
    CPU: null,
    Motherboard: null,
    GPU: null,
    RAM: null,
    Storage: null,
    PSU: null,
    Cabinet: null,
    Cooling: null,
    Monitor: null,
    Peripheral: null
  });

  const [compatibility, setCompatibility] = useState({
    isFullyCompatible: true,
    score: 100,
    totalWatts: 50,
    recommendedPsu: 550,
    errors: [],
    warnings: []
  });

  const selectComponent = (category, product) => {
    setSelectedComponents(prev => ({
      ...prev,
      [category]: product
    }));
  };

  const removeComponent = (category) => {
    setSelectedComponents(prev => ({
      ...prev,
      [category]: null
    }));
  };

  const clearBuild = () => {
    setSelectedComponents({
      CPU: null,
      Motherboard: null,
      GPU: null,
      RAM: null,
      Storage: null,
      PSU: null,
      Cabinet: null,
      Cooling: null,
      Monitor: null,
      Peripheral: null
    });
  };

  const loadPresetBuild = (buildComponents) => {
    setSelectedComponents(prev => ({
      ...prev,
      ...buildComponents
    }));
  };

  // Live evaluation whenever selectedComponents change
  useEffect(() => {
    const evaluate = async () => {
      try {
        const res = await axios.post('/api/builder/compatibility', { components: selectedComponents });
        setCompatibility(res.data);
      } catch (err) {
        console.error('Failed to evaluate compatibility locally/server', err);
      }
    };
    evaluate();
  }, [selectedComponents]);

  // Derived state calculations
  const totalPrice = Object.values(selectedComponents).reduce((acc, curr) => acc + (curr ? curr.price : 0), 0);
  const totalCount = Object.values(selectedComponents).filter(Boolean).length;

  return (
    <BuilderContext.Provider value={{
      selectedComponents,
      selectComponent,
      removeComponent,
      clearBuild,
      loadPresetBuild,
      compatibility,
      totalPrice,
      totalCount
    }}>
      {children}
    </BuilderContext.Provider>
  );
};

export const useBuilder = () => useContext(BuilderContext);
