import { Goon } from "@/data";
import React, { createContext, ReactNode, useContext, useState } from "react";

interface FavouritesContextType {
  favourites: Goon[];
  addFavourite: (goon: Goon) => void;
  removeFavourite: (goonId: string) => void;
  isFavourite: (goonId: string) => boolean;
}

const FavouritesContext = createContext<FavouritesContextType | undefined>(
  undefined
);

export function FavouritesProvider({ children }: { children: ReactNode }) {
  const [favourites, setFavourites] = useState<Goon[]>([]);

  const addFavourite = (goon: Goon) => {
    setFavourites((prev) => {
      if (prev.some((item) => item.id === goon.id)) return prev;
      return [...prev, goon];
    });
  };

  const removeFavourite = (goonId: string) => {
    setFavourites((prev) => prev.filter((item) => item.id !== goonId));
  };

  const isFavourite = (goonId: string) => {
    return favourites.some((item) => item.id === goonId);
  };

  return (
    <FavouritesContext.Provider
      value={{ favourites, addFavourite, removeFavourite, isFavourite }}
    >
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites() {
  const context = useContext(FavouritesContext);
  if (context === undefined) {
    throw new Error("useFavourites must be used within a FavouritesProvider");
  }
  return context;
}
