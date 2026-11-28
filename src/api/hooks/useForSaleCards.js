
import {
  useState,
  useEffect,
  useCallback,
} from "react";

import MyAxios from "../MyAxios";

const EMPTY_CARDS = [];

export default function useForSaleCards() {

  const [result, setResult] = useState(null);

  const [attempt, setAttempt] = useState(0);

  /* =====================================
     Eladó paklik lekérése
     ===================================== */

  useEffect(() => {

    const controller = new AbortController();

    MyAxios.get("/api/cards/for-sale", {
      signal: controller.signal,
      timeout: 15000,
    })

      .then((response) => {

        if (controller.signal.aborted) return;

        if (
          !Array.isArray(response.data) ||
          !response.data.every(
            (card) =>
              card &&
              card.card_id != null &&
              card.is_for_sale === true
          )
        ) {
          throw new Error(
            "Érvénytelen API-válasz."
          );
        }

        setResult({
          attempt,
          cards: response.data,
          error: null,
        });

      })

      .catch((error) => {

        if (controller.signal.aborted) return;

        console.error(
          "Eladó paklik lekérési hiba:",
          error
        );

        setResult({
          attempt,
          cards: EMPTY_CARDS,
          error:
            "Az eladó paklik betöltése nem sikerült.",
        });

      });

    return () => controller.abort();

  }, [attempt]);

  /* =====================================
     Aktuális állapot
     ===================================== */

  const currentResult =
    result?.attempt === attempt
      ? result
      : null;

  const forSaleLoading =
    currentResult === null;

  const forSaleCards =
    currentResult?.cards ?? EMPTY_CARDS;

  const forSaleError =
    currentResult?.error ?? null;

  /* Van-e eladó pakli? */

  const hasCardsForSale =
    forSaleCards.length > 0;

  /* =====================================
     Lista frissítése
     ===================================== */

  const refreshForSaleCards = useCallback(() => {

    setAttempt(
      (previous) => previous + 1
    );

  }, []);

  /* =====================================
     Visszaadott adatok
     ===================================== */

  return {
    forSaleCards,
    forSaleLoading,
    forSaleError,
    hasCardsForSale,
    refreshForSaleCards,
  };
}
